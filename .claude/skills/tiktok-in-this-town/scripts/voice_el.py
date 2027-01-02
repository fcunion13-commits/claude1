#!/usr/bin/env python3
"""ElevenLabs voiceover + word-exact timings for story/comedy videos.

Reads <project>/script.json:
  {"model": "eleven_multilingual_v2", "lead_in": 0.0, "tail": 1.2,
   "voices": {"narrator": "<voice_id>", "boss": "<voice_id>"},
   "settings": {"stability": .4, "similarity_boost": .8, "style": .35},
   "segments": [{"id": "s1", "text": "...", "voice": "narrator", "pause": .3, "say": "optional spoken variant", "settings": {...}}]}
Writes <project>/assets/voice.wav and <project>/timings.js (window.SEG, WORDS, CAPS, TOTAL) like voice_en.py.
The API key is never read here: requests go through the environment's proxy, which injects the xi-api-key header
(send a placeholder header). Segments are cached in <project>/.tts_el/ by text+voice+settings.
Usage: python3 voice_el.py <project>
"""
import base64, hashlib, json, os, re, subprocess, sys, urllib.request, wave
import numpy as np

proj = sys.argv[1]
cfg = json.load(open(os.path.join(proj, "script.json"), encoding="utf-8"))
tmp = os.path.join(proj, ".tts_el"); os.makedirs(tmp, exist_ok=True); os.makedirs(os.path.join(proj, "assets"), exist_ok=True)
RATE = 44100

def tts(text, voice_id, settings, model):
    body = json.dumps({"text": text, "model_id": model, "voice_settings": settings}).encode()
    key = hashlib.sha1(body + voice_id.encode()).hexdigest()[:16]
    jp = os.path.join(tmp, key + ".json")
    if not os.path.exists(jp):
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128", data=body,
                                     headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
        with urllib.request.urlopen(req, timeout=120) as r: open(jp, "wb").write(r.read())
    d = json.load(open(jp))
    mp3 = os.path.join(tmp, key + ".mp3"); wavp = os.path.join(tmp, key + ".wav")
    if not os.path.exists(wavp):
        open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", str(RATE), wavp], check=True)
    with wave.open(wavp) as w: a = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    al = d.get("normalized_alignment") or d["alignment"]
    return a, al

def words_from(al, t0):
    chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, cur, cs = [], "", None
    for ch, s, e in zip(chars, st, en):
        if ch.isspace():
            if cur: out.append({"w": cur, "t0": round(t0 + cs, 3), "t1": round(t0 + pe, 3)}); cur = ""
            continue
        if not cur: cs = s
        cur += ch; pe = e
    if cur: out.append({"w": cur, "t0": round(t0 + cs, 3), "t1": round(t0 + pe, 3)})
    return out

model = cfg.get("model", "eleven_multilingual_v2"); base = cfg.get("settings", {"stability": .4, "similarity_boost": .8, "style": .35, "use_speaker_boost": True})
t = cfg.get("lead_in", 0.0); chunks = [np.zeros(int(RATE * t), np.int16)]; SEG, WORDS, CAPS = {}, [], []
for seg in cfg["segments"]:
    vid = cfg["voices"][seg.get("voice", "narrator")]; st = {**base, **seg.get("settings", {})}
    a, al = tts(seg.get("say", seg["text"]), vid, st, model)
    nz = np.where(np.abs(a) > 250)[0]; off = 0
    if len(nz): off = max(0, nz[0] - 400); a = a[off: nz[-1] + 1500]
    ws = words_from(al, t - off / RATE)
    if "say" in seg:   # map spoken words back onto display words (same count expected)
        disp = seg["text"].split()
        if len(disp) == len(ws): [w.update(w=d) for w, d in zip(ws, disp)]
    for w in ws: w["seg"] = seg["id"]
    d = len(a) / RATE; SEG[seg["id"]] = {"start": round(t, 3), "end": round(t + d, 3), "voice": seg.get("voice", "narrator")}
    WORDS += ws; chunks.append(a); t += d
    p = seg.get("pause", .3); chunks.append(np.zeros(int(RATE * p), np.int16)); t += p
tail = cfg.get("tail", 1.2); chunks.append(np.zeros(int(RATE * tail), np.int16)); t += tail
audio = np.concatenate(chunks)
with wave.open(os.path.join(proj, "assets", "voice.wav"), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(audio.tobytes())
# captions: 1-3 words, break on punctuation, never across segments
for sid in SEG:
    ws = [w for w in WORDS if w["seg"] == sid]; i = 0
    while i < len(ws):
        grp = [ws[i]]; i += 1
        while i < len(ws) and len(grp) < 3 and not re.search(r"[.!?,:…]$", grp[-1]["w"]) and len(" ".join(x["w"] for x in grp + [ws[i]])) <= 16: grp.append(ws[i]); i += 1
        CAPS.append({"t0": grp[0]["t0"], "t1": grp[-1]["t1"], "text": " ".join(x["w"] for x in grp), "seg": sid})
for k in range(len(CAPS) - 1): CAPS[k]["t1"] = max(CAPS[k]["t1"], min(CAPS[k + 1]["t0"], CAPS[k]["t1"] + .35))
TOTAL = round(t, 3)
open(os.path.join(proj, "timings.js"), "w").write(f"window.TOTAL = {TOTAL};\nwindow.SEG = {json.dumps(SEG, indent=1)};\nwindow.WORDS = {json.dumps(WORDS)};\nwindow.CAPS = {json.dumps(CAPS)};\n")
ix = os.path.join(proj, "index.html")
if os.path.exists(ix):
    h = open(ix).read(); h = re.sub(r'(data-sync-total[^>]*?data-duration=")[\d.]+|(data-duration=")[\d.]+("[^>]*data-sync-total)', lambda m: (m.group(1) or m.group(2)) + str(TOTAL) + (m.group(3) or ""), h); open(ix, "w").write(h)
for k, v in SEG.items(): print(f"  {k:6s} {v['start']:6.2f} – {v['end']:6.2f}  [{v['voice']}]")
print("TOTAL", TOTAL)
