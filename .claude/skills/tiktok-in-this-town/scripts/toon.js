// toon.js – detailed cartoon characters + comedy props (built for the "geeked" comedy format, reusable for all series).
// Characters: big expressive heads (blink, gaze, talking mouth, red eyes, sweat), real hands with fingers (open/fist/point/peace/thumb/grab),
// shoes with soles + laces, curls / buzz cut / bun hair, accessories. Props: products, shelves with price tags, fridges, checkout belt,
// contact shadows, comedy FX (sweat drops, ?, stars, hearts).
import { THREE, mat, rbox, box, canvasTex, redraw, makeChar, srand, rnd, clamp } from "./lib3d.js";
import { dress, fabricTex, glowSprite } from "./look2.js";

// ---------------- faces ----------------
export function drawFace(g, o) {
  const ey = 116, skin = o.skin; g.clearRect(0, 0, 256, 256);
  const open = Math.min(o.open ?? 1, o.blink ?? 1);
  for (const s of [-1, 1]) { const x = 128 + s * 50;
    if (o.happy) { g.strokeStyle = "#2a1a14"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.arc(x, ey + 10, 22, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else {
      g.save(); g.beginPath(); g.ellipse(x, ey, 34, 40, 0, 0, 7); g.clip();
      const wg = g.createRadialGradient(x, ey - 10, 4, x, ey, 44); wg.addColorStop(0, o.red ? "#fff0ee" : "#ffffff"); wg.addColorStop(1, o.red ? "#f6b8b0" : "#dfe4ec"); g.fillStyle = wg; g.fillRect(x - 40, ey - 46, 80, 92);
      if (o.red) { g.strokeStyle = "rgba(210,30,30,.8)"; g.lineWidth = 2.2; srand(s + 3); for (let i = 0; i < 12; i++) { const a = rnd() * 6.28; g.beginPath(); g.moveTo(x + Math.cos(a) * 36, ey + Math.sin(a) * 42); g.quadraticCurveTo(x + Math.cos(a + .35) * 24, ey + Math.sin(a + .35) * 28, x + Math.cos(a - .1) * 16, ey + Math.sin(a - .1) * 19); g.stroke(); } }
      const [lx, ly] = o.look || [0, 0], ps = o.tiny ? .55 : 1, ix = x + lx * 12, iy = ey + 4 + ly * 10;
      const ig = g.createRadialGradient(ix, iy - 6, 2, ix, iy, 20 * ps); ig.addColorStop(0, o.iris2 || "#7a4a2a"); ig.addColorStop(1, o.iris || "#2a160c"); g.fillStyle = ig; g.beginPath(); g.arc(ix, iy, 19 * ps, 0, 7); g.fill();
      g.fillStyle = "#0a0604"; g.beginPath(); g.arc(ix, iy, 9.5 * ps, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(ix + 6, iy - 8, 6 * ps, 0, 7); g.fill(); g.beginPath(); g.arc(ix - 6, iy + 6, 2.5 * ps, 0, 7); g.fill();
      const lid = 1 - open; g.fillStyle = skin; g.fillRect(x - 40, ey - 46, 80, 4 + lid * 84);
      g.fillStyle = "rgba(0,0,0,.10)"; g.fillRect(x - 40, ey - 42 + lid * 84, 80, 10);
      g.restore();
      g.strokeStyle = "#2a1a14"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 33, ey - 38 + lid * 82); g.quadraticCurveTo(x, ey - 46 + lid * 82, x + 34, ey - 38 + lid * 82); g.stroke();
      if (o.red) { g.strokeStyle = "rgba(230,70,70,.55)"; g.lineWidth = 5; g.beginPath(); g.ellipse(x, ey + 2, 34, 39, 0, Math.PI * .15, Math.PI * .85); g.stroke(); }
      g.strokeStyle = "rgba(60,30,20,.25)"; g.lineWidth = 3; g.beginPath(); g.ellipse(x, ey + 4, 32, 38, 0, Math.PI * .2, Math.PI * .8); g.stroke(); }
    const b = o.brow || 0, rz = o.raise || 0; g.strokeStyle = o.browCol || "#2a1a14"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 30, ey - 62 - rz + s * b * 14); g.quadraticCurveTo(x, ey - 70 - rz, x + 28, ey - 62 - rz - s * b * 14); g.stroke(); }
  if (o.blush) { g.fillStyle = "rgba(255,110,110,.35)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 78, ey + 52, 20, 11, 0, 0, 7); g.fill(); } }
  if (o.bags) { g.strokeStyle = "rgba(120,60,90,.35)"; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 50, ey + 30, 26, Math.PI * .2, Math.PI * .8); g.stroke(); } }
  if (o.stache) { g.fillStyle = "#2a1a14"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, ey + 66); g.quadraticCurveTo(128 + s * 30, ey + 58, 128 + s * 52, ey + 80); g.quadraticCurveTo(128 + s * 26, ey + 84, 128, ey + 76); g.fill(); } }
  const my = ey + 100, talk = o.talk || 0; g.strokeStyle = "#3a1414"; g.fillStyle = "#5a1218"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath();
  const m = talk > .05 ? "talk" : o.mouth;
  if (m === "talk") { const h = 6 + talk * 26, w = 22 - talk * 4; g.ellipse(128, my, w, h, 0, 0, 7); g.fill(); g.fillStyle = "#e86a7a"; g.beginPath(); g.ellipse(128, my + h * .5, w * .6, h * .35, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(114, my - h + 2, 28, 6); }
  else if (m === "smile") { g.arc(128, my - 22, 28, Math.PI * .2, Math.PI * .8); g.stroke(); }
  else if (m === "grin") { g.moveTo(90, my - 14); g.quadraticCurveTo(128, my + 36, 166, my - 14); g.closePath(); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(98, my - 12); g.lineTo(158, my - 12); g.lineTo(154, my - 2); g.lineTo(102, my - 2); g.fill(); g.fillStyle = "#e86a7a"; g.beginPath(); g.ellipse(128, my + 10, 16, 6, 0, 0, 7); g.fill(); }
  else if (m === "open") { g.ellipse(128, my, 20, 26, 0, 0, 7); g.fill(); g.fillStyle = "#e86a7a"; g.beginPath(); g.ellipse(128, my + 12, 12, 8, 0, 0, 7); g.fill(); }
  else if (m === "o") { g.ellipse(128, my, 9, 11, 0, 0, 7); g.fill(); }
  else if (m === "smirk") { g.moveTo(104, my); g.quadraticCurveTo(140, my + 6, 158, my - 12); g.stroke(); }
  else if (m === "wobble") { g.moveTo(98, my); for (let i = 0; i <= 6; i++) g.lineTo(98 + i * 10, my + (i % 2 ? 6 : -4)); g.stroke(); }
  else if (m === "frown") { g.arc(128, my + 20, 24, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else { g.moveTo(108, my); g.lineTo(148, my); g.stroke(); }
  if (o.sweat) { g.fillStyle = "#7ec8ff"; g.beginPath(); g.moveTo(216, 30); g.quadraticCurveTo(238, 68, 216, 80); g.quadraticCurveTo(194, 68, 216, 30); g.fill(); g.fillStyle = "#e8f6ff"; g.beginPath(); g.arc(210, 64, 4, 0, 7); g.fill(); }
}

// ---------------- hands ----------------
const FINGER_POSES = { open: [0, 0, 0, 0, 0], fist: [1.5, 1.5, 1.5, 1.5, .9], point: [0, 1.5, 1.5, 1.5, .9], peace: [0, 0, 1.5, 1.5, .9], thumb: [1.5, 1.5, 1.5, 1.5, -.4], grab: [.9, .9, .9, .9, .5], relax: [.35, .45, .55, .65, .3] };
function makeHand(skin, side) {
  const g = new THREE.Group(); const sm = mat(skin, { roughness: .6 });
  const palm = rbox(.17, .14, .09, .04, sm); palm.position.y = -.05; g.add(palm);
  const fingers = [];
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-.06 + i * .04, -.11, 0); g.add(f);
    const seg = new THREE.Mesh(new THREE.CapsuleGeometry(.019, .06 - Math.abs(i - 1.5) * .008, 4, 8), sm); seg.position.y = -.04; f.add(seg); fingers.push(f); }
  const th = new THREE.Group(); th.position.set(side * .085, -.04, .02); g.add(th); const ts = new THREE.Mesh(new THREE.CapsuleGeometry(.021, .05, 4, 8), sm); ts.position.y = -.035; th.add(ts); th.rotation.z = side * .7;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.userData = { fingers, th, side };
  g.set = (name) => { const p = FINGER_POSES[name] || FINGER_POSES.relax; fingers.forEach((f, i) => f.rotation.x = p[i]); th.rotation.x = p[4]; th.rotation.z = side * (name === "thumb" ? .1 : .7); if (name === "thumb") th.rotation.x = -.2; };
  g.set("relax"); return g;
}

// ---------------- characters ----------------
export function makeToon(o) {
  const c = dress(makeChar({ hairStyle: "none", scale: 1, ...o }));
  c.head.scale.setScalar(o.headScale || 1.18);
  // remove block hands + shoes from lib3d, add real ones
  c.arms.forEach((sho, i) => { [...sho.children].forEach(ch => { if (Math.abs(ch.position.y + .47) < .02) sho.remove(ch); }); const h = makeHand(o.skin, i ? 1 : -1); h.position.y = -.42; sho.add(h); c[i ? "handR" : "handL"] = h; const cuff = rbox(.19, .07, .22, .03, o.cuff || o.shirt); cuff.position.y = -.4; sho.add(cuff); });
  c.legs.forEach(hip => { [...hip.children].forEach(ch => { if (Math.abs(ch.position.y + .44) < .02) hip.remove(ch); });
    const sole = rbox(.25, .06, .36, .025, o.sole || "#f4f4f4"); sole.position.set(0, -.48, .04); hip.add(sole);
    const up = rbox(.23, .12, .32, .06, o.shoes || "#2a2a2a"); up.position.set(0, -.4, .03); hip.add(up);
    for (let k = 0; k < 3; k++) { const l = box(.12, .012, .015, "#f4f4f4"); l.position.set(0, -.35 + k * .0, .09 + k * .045); l.rotation.x = -.5; hip.add(l); } });
  // nose + ears
  const sm = mat(o.skin, { roughness: .6 });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.085, 16, 12), sm); nose.scale.set(1, .85, .9); nose.position.set(0, .28, .37); c.head.add(nose);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 10), sm); e.scale.set(.5, 1, .8); e.position.set(s * .4, .34, .02); c.head.add(e); }
  // face texture with blink + talk
  const tex = canvasTex(256, 256, (g) => drawFace(g, { skin: o.skin })); c.face.material.map = tex; c.face.material.needsUpdate = true;
  let key = "", base = {}; c.setExpr = () => {};
  c.f = (fo) => { base = fo; };
  c.tick = (t, talk = 0) => { const ph = (t + (o.blinkSeed || 0)) % 3.4, bl = ph < .14 ? Math.abs(ph - .07) / .07 : 1;
    const fo = { skin: o.skin, ...base, blink: base.happy ? 1 : Math.round(bl * 4) / 4, talk: talk ? Math.round((.5 + .5 * Math.sin(t * 22) * Math.sin(t * 7.3 + 1)) * 4) / 4 * talk : 0 };
    const k = JSON.stringify(fo); if (k !== key) { key = k; redraw(tex, (g) => drawFace(g, fo)); } };
  c.hands = (l, r = l) => { c.handL.set(l); c.handR.set(r); };
  c.hands("relax");
  // hoodie details
  if (o.hoodie) { const hd = rbox(.62, .24, .32, .11, new THREE.MeshStandardMaterial({ map: fabricTex(o.shirt), roughness: .95 })); hd.position.set(0, 1.04, -.17); c.rig.add(hd);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .22, 6), mat("#f4f4f4")); st.position.set(s * .07, .9, .19); c.rig.add(st); const tip = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .04, 6), mat("#bbb")); tip.position.set(s * .07, .78, .19); c.rig.add(tip); }
    const pk = rbox(.42, .15, .03, .03, new THREE.MeshStandardMaterial({ map: fabricTex(o.shirt), roughness: .95 })); pk.position.set(0, .64, .19); c.rig.add(pk); }
  return c;
}
export function hairCurls(c, col, col2) { srand(5); const m1 = mat(col, { roughness: .8 }), m2 = mat(col2 || col, { roughness: .8 });
  for (let i = 0; i < 70; i++) { const a = rnd() * Math.PI * 2, r = rnd() * .42, y = .62 + (1 - r / .42) * .2 + rnd() * .06; if (r > .38 && Math.sin(a) > .4) continue;
    const s = new THREE.Mesh(new THREE.SphereGeometry(.07 + rnd() * .05, 9, 7), i % 3 ? m1 : m2); s.position.set(Math.cos(a) * r, y, Math.sin(a) * r * .95 - .05); s.castShadow = true; c.head.add(s); }
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.075, 9, 7), i % 2 ? m1 : m2); s.position.set(-.34 + i * .085, .6 - Math.abs(i - 4) * .006, .3); c.head.add(s); }
  for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), m1); s.position.set(sd * .4, .55 - i * .045, .1 - i * .06); c.head.add(s); } }
export function hairBuzz(c, col) { const t = canvasTex(128, 128, (g) => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); srand(2); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < .5 ? "rgba(0,0,0,.25)" : "rgba(255,255,255,.06)"; g.fillRect(rnd() * 128, rnd() * 128, 2, 2); } });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.5), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); cap.position.set(0, .55, -.05); cap.scale.set(1.02, .72, 1.02); c.head.add(cap); }
export function bucketHat(c, col) { const m = new THREE.MeshStandardMaterial({ map: fabricTex(col, { seam: true }), roughness: .9 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(.6, .66, .08, 32, 1, true), m); brim.position.y = .73; c.head.add(brim); const brimIn = new THREE.Mesh(new THREE.RingGeometry(.38, .66, 32), mat(col, { side: THREE.DoubleSide })); brimIn.rotation.x = -Math.PI / 2; brimIn.position.y = .7; c.head.add(brimIn);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.38, .46, .32, 32), m); top.position.y = .9; c.head.add(top); const band = new THREE.Mesh(new THREE.CylinderGeometry(.465, .465, .06, 32), mat("#c89a20")); band.position.y = .79; c.head.add(band); }
export function nameTag(c, text, col = "#1f9a5a") { const t = new THREE.Mesh(new THREE.PlaneGeometry(.18, .07), new THREE.MeshBasicMaterial({ map: canvasTex(180, 70, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 180, 70); g.fillStyle = col; g.fillRect(0, 0, 180, 18); g.fillStyle = "#222"; g.font = "900 34px Inter"; g.textAlign = "center"; g.fillText(text, 90, 56); }) })); t.position.set(.15, .92, .185); c.rig.add(t); }
// idle "life": weight shift, head tilt, optional geeked wobble
export function alive(c, t, wobble = 0) { c.rig.rotation.z += Math.sin(t * .9 + c.root.id) * .02 + Math.sin(t * 1.7) * .05 * wobble; c.head.rotation.z += Math.sin(t * 1.1 + 1) * .04 + Math.sin(t * 1.3) * .08 * wobble; c.head.rotation.x += Math.sin(t * .7) * .03 * wobble; }

// ---------------- props ----------------
export function contactShadow(parent, w = 1, d = 1, op = .45) { const t = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .012; parent.add(m); return m; }
const LABELS = {};
function labelTex(kind, col, txt) { const k = kind + col + txt; return LABELS[k] || (LABELS[k] = canvasTex(128, 192, (g) => { g.fillStyle = col; g.fillRect(0, 0, 128, 192); g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.ellipse(64, 86, 50, 34, 0, 0, 7); g.fill(); g.fillStyle = col; g.font = "900 30px Inter"; g.textAlign = "center"; g.fillText(txt, 64, 98); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 160, 128, 32); g.fillStyle = "#fff"; g.font = "700 16px Inter"; g.fillText(kind.toUpperCase(), 64, 182); })); }
const PCOL = ["#e63946", "#ffd23f", "#2a9df4", "#f4a261", "#9b5de5", "#06d6a0", "#ff8fab", "#ff6b1a"], PTXT = ["YUM", "ZAP", "CRNCH", "POP", "MEGA", "FIZZ", "OATS", "BOOM"];
export function product(kind, i) { const col = PCOL[i % 8], txt = PTXT[(i * 3) % 8];
  if (kind === "can") { const m = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .2, 14), [new THREE.MeshStandardMaterial({ map: labelTex("soda", col, txt), roughness: .3, metalness: .4 }), mat("#cfcfd4", { metalness: .7, roughness: .3 }), mat("#cfcfd4", { metalness: .7, roughness: .3 })]); return m; }
  if (kind === "bottle") { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .26, 14), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .8, roughness: .1 })); b.position.y = .02; g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(.025, .05, .08, 12), b.material); n.position.y = .19; g.add(n); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.027, .027, .03, 10), mat("#fff")); cap.position.y = .24; g.add(cap); const lb = new THREE.Mesh(new THREE.CylinderGeometry(.071, .071, .1, 14, 1, true), new THREE.MeshStandardMaterial({ map: labelTex("juice", col, txt) })); lb.position.y = 0; g.add(lb); return g; }
  const m = new THREE.Mesh(new THREE.BoxGeometry(.16, .26, .07), new THREE.MeshStandardMaterial({ map: labelTex("cereal", col, txt), roughness: .7 })); return m; }
export function shelfUnit(parent, x, z, ry = 0, seed = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const fr = rbox(1.9, 2.1, .55, .03, "#f4f4f2"); fr.position.y = 1.05; g.add(fr); const back = box(1.86, 2, .02, "#e6e6e2"); back.position.set(0, 1.05, -.2); g.add(back);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .3), new THREE.MeshBasicMaterial({ map: canvasTex(380, 60, (gg) => { gg.fillStyle = "#1f9a5a"; gg.fillRect(0, 0, 380, 60); gg.fillStyle = "#fff"; gg.font = "900 34px Inter"; gg.textAlign = "center"; gg.fillText(["SNACKS", "DRINKS", "CEREAL", "SWEETS"][seed % 4], 190, 44); }) })); top.position.set(0, 2.27, .28); g.add(top);
  const kinds = ["box", "can", "bottle", "box"];
  for (let k = 0; k < 4; k++) { const y = .18 + k * .5; const pl = box(1.84, .03, .5, "#d4d4d0"); pl.position.set(0, y, .04); g.add(pl);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.84, .05), new THREE.MeshBasicMaterial({ map: canvasTex(368, 10, (gg) => { gg.fillStyle = "#fff8c8"; gg.fillRect(0, 0, 368, 10); for (let j = 0; j < 6; j++) { gg.fillStyle = j % 3 ? "#222" : "#e63946"; gg.fillRect(8 + j * 60, 2, 34, 6); } }) })); tag.position.set(0, y - .01, .3); g.add(tag);
    const kind = kinds[(k + seed) % 4];
    for (let j = 0; j < 9; j++) { if ((j * 7 + k * 3 + seed) % 11 === 0) continue; const p = product(kind, j + k * 2 + seed); p.position.set(-.8 + j * .2, y + .02 + (kind === "box" ? .13 : kind === "can" ? .1 : .1), .05 + ((j + k) % 2) * .04); p.castShadow = true; g.add(p); } }
  contactShadow(g, 2.4, .9, .35); return g; }
export function fridge(parent, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const body = rbox(2.4, 2.3, .8, .04, "#e8e8ea"); body.position.y = 1.15; g.add(body); const inside = box(2.2, 1.9, .05, "#cfe6f4"); inside.position.set(0, 1.15, .1); g.add(inside);
  const light = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .06), new THREE.MeshBasicMaterial({ color: "#ffffff" })); light.position.set(0, 2.05, .2); g.add(light);
  for (let k = 0; k < 4; k++) { const pl = box(2.1, .02, .5, "#b8c8d4"); pl.position.set(0, .4 + k * .45, .2); g.add(pl); for (let j = 0; j < 12; j++) { const p = product(k % 2 ? "can" : "bottle", j + k); p.position.set(-.95 + j * .17, .5 + k * .45 + (k % 2 ? 0 : .03), .25); g.add(p); } }
  for (let d = 0; d < 3; d++) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(.72, 1.95), new THREE.MeshStandardMaterial({ color: "#d8f0ff", transparent: true, opacity: .22, roughness: .05, metalness: .3 })); gl.position.set(-.74 + d * .74, 1.15, .42); g.add(gl); const h = box(.03, .4, .04, "#999"); h.position.set(-.74 + d * .74 + .3, 1.15, .45); g.add(h); }
  contactShadow(g, 3, 1.2, .35); return g; }
export function poster(parent, text, sub, col, x, y, z, ry = 0, w = 1, h = 1.4) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(200, 280, (g) => { g.fillStyle = col; g.fillRect(0, 0, 200, 280); g.fillStyle = "#fff"; g.font = "900 64px Inter"; g.textAlign = "center"; g.fillText(text, 100, 120); g.font = "800 28px Inter"; g.fillText(sub, 100, 170); g.strokeStyle = "#fff"; g.lineWidth = 8; g.strokeRect(10, 10, 180, 260); }) })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }
// comedy FX: flying sweat drops, ?, stars, hearts (sprites)
export function fxBurst(parent, kind, n = 6) { const ps = []; const draw = { sweat: (g) => { g.fillStyle = "#7ec8ff"; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(58, 44, 32, 60); g.quadraticCurveTo(6, 44, 32, 4); g.fill(); }, q: (g) => { g.fillStyle = "#ffd23f"; g.strokeStyle = "#000"; g.lineWidth = 6; g.font = "900 56px Inter"; g.textAlign = "center"; g.strokeText("?", 32, 54); g.fillText("?", 32, 54); }, star: (g) => { g.fillStyle = "#ffd23f"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 12 : 28; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); }, heart: (g) => { g.fillStyle = "#ff4d6d"; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-10, 26, 14, -4, 32, 18); g.bezierCurveTo(50, -4, 74, 26, 32, 56); g.fill(); } }[kind];
  const tex = canvasTex(64, 64, draw); for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.userData = { a: (i / n) * Math.PI * 2 + .3, v: .6 + (i % 3) * .2 }; s.visible = false; parent.add(s); ps.push(s); }
  return (t0, t, origin, size = .14, spread = .5) => { const k = t - t0; ps.forEach(s => { s.visible = k >= 0 && k < 1.2; if (!s.visible) return; const u = s.userData, kk = k / 1.2; s.position.set(origin[0] + Math.cos(u.a) * spread * kk * u.v, origin[1] + Math.sin(u.a) * spread * .6 * kk + (kind === "sweat" ? -kk * kk * .5 : kk * .3), origin[2]); s.scale.setScalar(size * (kind === "star" ? 1 + Math.sin(t * 20) * .2 : 1)); s.material.opacity = 1 - kk * kk; }); };
}

// =====================================================================
// CLAY style (after the @whatifmonday-style reference, Dec 2026): round clay heads, real 3D eyes with heavy lids,
// red-rimmed "geeked" eyes, 3D brows, curved mouth patch, clay noise surface, puppy sidekick.
// =====================================================================
let _clayBump = null;
const clayBump = () => _clayBump || (_clayBump = (() => { const t = canvasTex(256, 256, (g) => { g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256); srand(9); for (let i = 0; i < 1400; i++) { const v = 110 + rnd() * 50; g.fillStyle = `rgb(${v},${v},${v})`; g.globalAlpha = .35; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 2 + rnd() * 6, 0, 7); g.fill(); } g.globalAlpha = 1; }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t; })());
const CLAY = {};
export const clayMat = (color, rough = .78) => CLAY[color + rough] || (CLAY[color + rough] = new THREE.MeshStandardMaterial({ color, roughness: rough, bumpMap: clayBump(), bumpScale: .9 }));
function eyeTex(red, iris) { return canvasTex(256, 128, (g) => { g.fillStyle = red ? "#fbe6e2" : "#fbfbf8"; g.fillRect(0, 0, 256, 128);
  if (red) { g.strokeStyle = "rgba(205,40,45,.85)"; g.lineWidth = 1.6; srand(4); for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r0 = 30 + rnd() * 10; g.beginPath(); g.moveTo(64 + Math.cos(a) * 60, 64 + Math.sin(a) * 60); g.quadraticCurveTo(64 + Math.cos(a + .3) * 45, 64 + Math.sin(a + .3) * 45, 64 + Math.cos(a) * r0, 64 + Math.sin(a) * r0); g.stroke(); } }
  const ig = g.createRadialGradient(64, 60, 3, 64, 64, 26); ig.addColorStop(0, iris[1]); ig.addColorStop(1, iris[0]); g.fillStyle = ig; g.beginPath(); g.arc(64, 64, 26, 0, 7); g.fill();
  g.fillStyle = "#070505"; g.beginPath(); g.arc(64, 64, 14, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(57, 55, 6, 0, 7); g.fill(); g.beginPath(); g.arc(71, 72, 2.5, 0, 7); g.fill(); }); }
function clayEye(skinM, o) { const g = new THREE.Group(); const r = o.eyeR || .12;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), new THREE.MeshStandardMaterial({ map: eyeTex(o.red, o.iris || ["#2a5a2a", "#8ad07a"]), roughness: .15 })); g.add(ball);
  const lidG = new THREE.Group(); g.add(lidG); const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), skinM); lidG.add(lid);
  const lidEdge = new THREE.Mesh(new THREE.TorusGeometry(r * 1.07, r * .07, 8, 28, Math.PI), clayMat(o.lidEdge || "#3a2018")); lidEdge.rotation.set(Math.PI / 2, 0, 0); lidG.add(lidEdge);
  const low = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 28, 10, 0, Math.PI * 2, Math.PI * .72, Math.PI * .28), skinM); g.add(low);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * .97, r * .09, 8, 28), new THREE.MeshStandardMaterial({ color: "#d85a68", roughness: .6 })); rim.position.z = r * .25; rim.scale.set(1, 1, .5); g.add(rim);
  g.userData = { ball, lidG, rim }; return g; }
function mouthDraw(g, o) { g.clearRect(0, 0, 256, 128); const W_ = 256;
  if (o.blush) { g.fillStyle = "rgba(255,105,105,.38)"; for (const x of [46, 210]) { g.beginPath(); g.ellipse(x, 30, 26, 13, 0, 0, 7); g.fill(); } }
  if (o.stache) { g.fillStyle = "#2a1a14"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, 50); g.quadraticCurveTo(128 + s * 34, 40, 128 + s * 62, 66); g.quadraticCurveTo(128 + s * 30, 66, 128, 60); g.fill(); } }
  const my = 80, talk = o.talk || 0; g.strokeStyle = "#3a1414"; g.fillStyle = "#4a0e14"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); const m = talk > .05 ? "talk" : o.mouth;
  if (m === "talk") { const h = 4 + talk * 18; g.ellipse(128, my, 16, h, 0, 0, 7); g.fill(); g.fillStyle = "#e0607a"; g.beginPath(); g.ellipse(128, my + h * .5, 9, h * .35, 0, 0, 7); g.fill(); }
  else if (m === "smile") { g.arc(128, my - 18, 22, Math.PI * .22, Math.PI * .78); g.stroke(); }
  else if (m === "grin") { g.moveTo(98, my - 10); g.quadraticCurveTo(128, my + 26, 158, my - 10); g.closePath(); g.fill(); g.fillStyle = "#fff"; g.fillRect(104, my - 9, 48, 7); }
  else if (m === "open") { g.ellipse(128, my, 15, 20, 0, 0, 7); g.fill(); }
  else if (m === "o") { g.ellipse(128, my, 7, 9, 0, 0, 7); g.fill(); }
  else if (m === "frown") { g.arc(128, my + 16, 18, Math.PI * 1.22, Math.PI * 1.78); g.stroke(); }
  else { g.moveTo(112, my); g.lineTo(144, my); g.stroke(); } }
export function makeClay(o) {
  const c = makeChar({ hairStyle: "none", scale: 1, ...o }); const skinM = clayMat(o.skin, .7);
  const shirtM = clayMat(o.shirt), pantsM = clayMat(o.pants), shoeM = clayMat(o.shoes || "#f4f4f4");
  c.root.traverse(m => { if (!m.isMesh) return; const col = "#" + m.material.color.getHexString(); });
  const origShirt = mat(o.coat ? "#f4f6f8" : o.shirt), origPants = mat(o.pants), origSkin = mat(o.skin);
  c.root.traverse(m => { if (!m.isMesh) return; if (m.material === origShirt) m.material = shirtM; else if (m.material === origPants) m.material = pantsM; else if (m.material === origSkin) m.material = skinM; });
  // round head replaces the box head + flat face
  [...c.head.children].forEach(ch => c.head.remove(ch));
  const R = .43; const head = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), skinM); head.position.y = .38; head.scale.set(1.04, .96, .96); head.castShadow = true; c.head.add(head);
  c.head.scale.setScalar(o.headScale || 1.25);
  const mouthTex = canvasTex(256, 128, (g) => mouthDraw(g, {})); const patch = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 32, 12, Math.PI / 2 - .9, 1.8, Math.PI / 2 - .1, .9), new THREE.MeshStandardMaterial({ map: mouthTex, transparent: true, roughness: .7, depthWrite: false }));
  patch.position.copy(head.position); patch.scale.copy(head.scale); c.head.add(patch);
  const eyes = [-1, 1].map(s => { const e = clayEye(skinM, { eyeR: .13, ...o }); e.position.set(s * .16, .44, .355); c.head.add(e); return e; });
  const brows = [-1, 1].map(s => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.024, .13, 4, 8), clayMat(o.browCol || "#3a2018")); b.rotation.z = Math.PI / 2; b.position.set(s * .17, .64, .4); c.head.add(b); return b; });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.075, 18, 14), skinM); nose.scale.set(1.1, .9, .95); nose.position.set(0, .33, .43); c.head.add(nose);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 10), skinM); e.scale.set(.55, 1, .8); e.position.set(s * .44, .36, 0); c.head.add(e); }
  // mitten-ish clay hands
  c.arms.forEach((sho, i) => { [...sho.children].forEach(ch => { if (Math.abs(ch.position.y + .47) < .02) sho.remove(ch); }); const h = makeHand(o.skin, i ? 1 : -1); h.traverse(m => { if (m.isMesh) m.material = skinM; }); h.position.y = -.42; sho.add(h); c[i ? "handR" : "handL"] = h; });
  c.legs.forEach(hip => { [...hip.children].forEach(ch => { if (Math.abs(ch.position.y + .44) < .02) hip.remove(ch); }); const sh = new THREE.Mesh(new THREE.SphereGeometry(.15, 16, 12), shoeM); sh.scale.set(.85, .55, 1.25); sh.position.set(0, -.45, .05); sh.castShadow = true; hip.add(sh); });
  if (o.hoodie) { const hd = new THREE.Mesh(new THREE.TorusGeometry(.26, .09, 10, 24), shirtM); hd.rotation.x = Math.PI / 2; hd.position.set(0, 1.06, -.02); c.rig.add(hd); for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .24, 6), clayMat("#f4f4f4")); st.position.set(s * .07, .9, .2); c.rig.add(st); } const pk = rbox(.42, .15, .03, .03, shirtM); pk.position.set(0, .64, .19); c.rig.add(pk); }
  let state = {}, key = ""; c.setExpr = () => {}; c.f = (fo) => { state = fo; };
  c.tick = (t, talk = 0) => { const ph = (t + (o.blinkSeed || 0)) % 3.6, bl = ph < .16 ? Math.abs(ph - .08) / .08 : 1; const open = Math.min(state.open ?? 1, bl), happy = state.happy;
    eyes.forEach((e, i) => { const u = e.userData; u.lidG.rotation.x = happy ? 1.45 : lerp(1.3, -1.15, open); u.rim.visible = !!state.red; const [lx, ly] = state.look || [0, 0]; u.ball.rotation.set(-ly * .35, lx * .4, 0); e.scale.setScalar(state.tiny ? 1.08 : 1); });
    const b = state.brow || 0, rz = (state.raise || 0) * .004; brows.forEach((br, i) => { const s = i ? 1 : -1; br.rotation.z = Math.PI / 2 - s * b * .35; br.position.y = .64 + rz - (b > 0 ? .02 : 0); });
    const fo = { mouth: state.mouth, stache: state.stache, blush: state.blush, talk: talk ? Math.round((.5 + .5 * Math.sin(t * 22) * Math.sin(t * 7.3 + 1)) * 4) / 4 * talk : 0 }; const k = JSON.stringify(fo); if (k !== key) { key = k; redraw(mouthTex, (g) => mouthDraw(g, fo)); } };
  c.hands = (l, r = l) => { c.handL.set(l); c.handR.set(r); }; c.hands("relax"); c.headMesh = head;
  return c; }
const lerp = (a, b, k) => a + (b - a) * k;
export function clayCurls(c, col, col2, { top = 1.15 } = {}) { srand(7); const m1 = clayMat(col), m2 = clayMat(col2 || col); const R = .45;
  for (let i = 0; i < 120; i++) { const th = rnd() * top, ph = rnd() * Math.PI * 2; const x = Math.sin(th) * Math.cos(ph), z = Math.sin(th) * Math.sin(ph), y = Math.cos(th); if (z > .25 && th > .72) continue;
    const s = new THREE.Mesh(new THREE.SphereGeometry(.06 + rnd() * .045, 10, 8), i % 3 ? m1 : m2); s.position.set(x * R * 1.04, .38 + y * R * .96, z * R * .98); s.castShadow = true; c.head.add(s); } }
export function clayBuzz(c, col) { const cap = new THREE.Mesh(new THREE.SphereGeometry(.452, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2.9), clayMat(col, .9)); cap.position.y = .38; cap.scale.set(1.04, .96, .96); cap.rotation.x = -.25; c.head.add(cap); }
export function makeDog(o = {}) { const g = new THREE.Group(); const fur = clayMat(o.fur || "#b8763e"), lite = clayMat(o.lite || "#f4e6d4"), dark = clayMat("#2a1810");
  const body = new THREE.Mesh(new THREE.SphereGeometry(.32, 24, 18), fur); body.scale.set(1, 1.15, 1.1); body.position.y = .38; g.add(body); const chest = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 14), lite); chest.position.set(0, .42, .2); g.add(chest);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.SphereGeometry(.09, 14, 10), lite); p.scale.set(1, .7, 1.3); p.position.set(s * .14, .07, .22); g.add(p); }
  const head = new THREE.Group(); head.position.set(0, .86, .08); g.add(head); const hd = new THREE.Mesh(new THREE.SphereGeometry(.3, 28, 20), fur); hd.scale.set(1.1, .95, .95); head.add(hd);
  const blaze = new THREE.Mesh(new THREE.SphereGeometry(.302, 20, 14, Math.PI / 2 - .25, .5, .3, 1.2), lite); blaze.scale.copy(hd.scale); head.add(blaze);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(.14, 18, 14), lite); snout.scale.set(1.3, .85, 1); snout.position.set(0, -.08, .25); head.add(snout); const nose = new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), dark); nose.scale.set(1.3, .9, .9); nose.position.set(0, -.02, .38); head.add(nose);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), clayMat("#8a5228")); ear.scale.set(.55, 1.3, .9); ear.position.set(s * .3, -.02, -.02); ear.rotation.z = s * .25; head.add(ear); }
  const eyes = [-1, 1].map(s => { const e = clayEye(fur, { eyeR: .085, iris: ["#1a0c06", "#5a3a20"], lidEdge: "#5a3218" }); e.position.set(s * .12, .06, .2); head.add(e); return e; });
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(.04, .18, 4, 8), fur); tail.position.set(0, .3, -.34); tail.rotation.x = -.8; g.add(tail);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  let st = {}; g.userData = { head, tail, eyes };
  g.f = (fo) => { st = fo; }; g.tick = (t) => { const ph = (t + 1.1) % 3.1, bl = ph < .16 ? Math.abs(ph - .08) / .08 : 1, open = Math.min(st.open ?? 1, bl);
    eyes.forEach(e => { e.userData.lidG.rotation.x = lerp(1.5, -1.0, open); e.userData.rim.visible = false; const [lx, ly] = st.look || [0, 0]; e.userData.ball.rotation.set(-ly * .35, lx * .4, 0); });
    tail.rotation.z = Math.sin(t * (st.wag ? 14 : 2)) * (st.wag ? .5 : .1); head.rotation.z = Math.sin(t * .8) * .06 + (st.tilt || 0); };
  return g; }
