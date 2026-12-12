# Roblox brief v2 – "The Hearts" (cinematic style, ~49.3 s)

Build task for Claude Code on the owner's PC (Roblox_Studio MCP), in the existing town place.
**v2 replaces v1.** Style reference: dark, moody, cinematic Roblox story edits — giant face close-ups, low-key coloured light,
glowing details, slow push-ins, faster cuts towards the climax. Voice, music, captions, HUSS text, glitch transitions and
glowing "heart counter" panels are added later in the cloud pipeline – **the recording has no sound and no text except the hearts.**

## 0. Golden rules for every shot
1. **Faces carry the story.** Close-ups: camera 2.5–4 studs from the face, `Camera.FieldOfView = 30–40`, face fills 60–90 % of the frame.
   Medium shots FOV 45–55, wide shots FOV 60–70. Never the default 70 for close-ups.
2. **Eye level or below.** Camera Y = target Head.Position.Y ± 0.5. Power/threat (mayor on stage) = low angle from below.
   Only the crane (shot 19) and the final (22) come from above, looking down at people.
3. **Nothing between camera and target** – raycast check per shot; move the camera if a pole, wall, stall or person blocks it.
4. **Slow push-in** on every shot (2–6 % closer over the shot), except HUSS shots (hard cut + shake 0.15 studs for 0.2 s).
5. **Expressions change on the beat**: swap face decals (or Dynamic Head moods) – neutral, smile, sad, shocked, angry, crying-happy.
6. **Low-key lighting**: dark surroundings, light only where the story is (faces, hearts, lamps). Glow (Bloom) on hearts, lamps, windows.

## 1. Lighting presets (switched by the director script)
| Preset | ClockTime | Look |
|---|---|---|
| `GOLDEN` (festival, day scenes) | 17.6 | warm orange sun low, long shadows, ColorCorrection Contrast 0.2, Saturation 0.15, TintColor (255,235,215), Bloom Intensity 0.6, SunRays on |
| `NIGHT` (4 AM) | 2 | deep blue-violet: Ambient (40,40,80), OutdoorAmbient (50,45,100), Atmosphere Density 0.35 Color (80,70,140), street lamps PointLight orange (Brightness 2, Range 18), windows glowing; ColorCorrection Contrast 0.3, TintColor (200,190,255) |
| `SUNRISE` | 6.2 | pink-orange sky, soft light, Atmosphere Haze 2 |
| `DRAMA` (fraud accusation) | 18.4 | red-orange sky, TintColor (255,200,190), Contrast 0.35, Saturation -0.1, spotlight on the mayor |

## 2. Cast (R15, own designs)
| Name | Look | Hearts label |
|---|---|---|
| Mayor | dark-blue suit, red sash, top hat, mustache | grey "0" (no heart) → later "❤ 1" |
| Old Ben | grey beard, orange work vest, cap, broom | big glowing red "❤ 412" (pulses 1.0 → 1.08) |
| Me (narrator) | kid ~10, yellow hoodie, brown hair | "❤ 6" |
| Mrs. Lee | purple cardigan, glasses, white bun | "❤ 31" |
| Baker | white apron + hat | "❤ 18" |
| 4 Orphans | small kids, colourful | "❤ 2" … "❤ 5" |
| Townsfolk | varied clothes (no two alike) | "❤ 3" … "❤ 40", small |

Hearts = BillboardGui on the Head, **size in studs** (`UDim2.new(4,0,1.6,0)`; Ben + Mayor `6,0,2.4,0`), StudsOffset (0, 2.2, 0),
AlwaysOnTop, white text, black UIStroke 4, red "❤". Townsfolk labels MaxDistance 35. A PointLight (red, Brightness 1, Range 6)
inside Ben's label part so his heart lights his face from above.

## 3. Recording
- LocalScript `HeartsDirector` in StarterPlayerScripts: Scriptable camera, player character hidden, `StarterGui:SetCore("TopbarEnabled", false)` (retry with pcall), CoreGui all off, chat off.
- Sync: wait 3 s → **white full-screen frame 0.1 s** = t 0. All times below from that flash.
- Device emulator 1080×1920 portrait, fit to window (or 540×960). Record one take until 53 s.

## 4. Shot list (t in s from the flash) – same voice timing as v1
| # | t0 – t1 | Light | Shot | What happens |
|---|---|---|---|---|
| 1 | 0.0 – 2.6 | GOLDEN | **two-shot, eye level**, FOV 40: mayor (left, on stage edge, waving, grey "0") and Ben (right, sweeping, glowing ❤ 412) | strongest image, both faces visible |
| 2 | 2.6 – 5.3 | GOLDEN | slow dolly past townsfolk faces, FOV 45 | hearts above everyone |
| 3 | 5.3 – 6.8 | GOLDEN | **low angle** on mayor, FOV 35 | big smile, waving, "0" above |
| 4 | 6.8 – 10.0 | GOLDEN | **face close-up Ben**, FOV 30, his heart glowing above | tired kind face; people pass behind him, blurred by depth |
| 5 | 10.0 – 13.3 | GOLDEN | over-the-shoulder of the kid behind a stall → Ben far away | kid's face turns curious |
| 6 | 13.3 – 17.8 | DRAMA | low angle mayor pointing at camera (= at Ben), then reverse shot: Ben lowers head (cut at 15.7) | angry mayor face / sad Ben face |
| 7 | 17.8 – 20.0 | NIGHT | wide street, lamps glowing, Ben walks with toolbox; the kid peeks around a corner in the foreground | blue night, orange lamps |
| 8 | 20.06 / 20.30 / 20.56 | NIGHT | **HUSS ×3** hard cuts: (a) hammer hitting nail close-up, (b) Ben's determined face FOV 30, (c) low angle Ben carrying planks | shake |
| 9 | 20.9 – 23.3 | NIGHT | medium shot through the window frame: Ben fixing Mrs. Lee's broken window; pane becomes whole at 22.6 | lamp light on his face |
| 10 | 23.34 / 23.66 | NIGHT | **HUSS ×2**: bread basket in his arms (close), Ben running low angle | shake |
| 11 | 24.0 – 25.8 | NIGHT | wide from across the street: basket at the orphanage door, Ben knocks and hides | door light turns on |
| 12 | 25.86 / 26.12 / 26.36 | NIGHT | **HUSS ×3**: fixing a bench, watering flowers, sweeping – each a face or hands close-up | shake |
| 13 | 26.7 – 30.2 | SUNRISE | Ben alone on a bench, back to camera, sun rising behind the town; then the kid's face close-up, eyes wet (cut at 28.5) | slow pull-back on Ben |
| 14 | 30.2 – 32.6 | GOLDEN | festival wide: stage, balloons, crowd; mayor on stage | |
| 15 | 32.6 – 34.7 | DRAMA | **extreme close-up mayor**, FOV 28, low angle, red light, pointing; slight push | "This man is a fraud." |
| 16 | 34.7 – 36.5 | GOLDEN | Mrs. Lee rises from a bench (medium, eye level) | determined face |
| 17 | 36.5 – 37.6 | GOLDEN | the Baker steps behind Ben (medium) | |
| 18 | 37.6 – 38.9 | GOLDEN | orphans run to Ben, camera at kids' eye height | |
| 19 | 38.9 – 41.9 | GOLDEN | **crane** from Ben's face up to a high wide shot: whole town behind Ben, mayor alone on the stage | hearts everywhere |
| 20 | 41.9 – 44.0 | GOLDEN | **face close-up mayor**, FOV 30, surprised; the grey "0" fades out | |
| 21 | 44.0 – 45.9 | GOLDEN | "❤ 1" pops above the mayor (0 → 1.2 → 1); cut at 45.0 to Ben's face, smiling up at him | |
| 22 | 45.9 – 49.3+ | GOLDEN | final wide from above: town around Ben, mayor looking up at his single heart; hold 3 s | |

## 5. Done when
Play runs the whole film automatically, every cut within ±0.1 s, no shot blocked, faces readable in portrait.
