// "You're so f*cking geeked" – comedy test scene (no narrator). Own characters, bright cartoon look.
import { THREE, W, H, clamp, lerp, ease, easeOut, back, v3, srand, rnd, mat, rbox, box, canvasTex, redraw, makeChar, pose, baseScene, skyTex, house, tree } from "../../../.claude/skills/tiktok-in-this-town/scripts/lib3d.js";
import { dress, cineLights, makePost, shake, woodTex, stoneTex, texMat, fabricTex } from "../../../.claude/skills/tiktok-in-this-town/scripts/look2.js";

const TOTAL = window.TOTAL;
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const cam = new THREE.PerspectiveCamera(38, W / H, .05, 300);

// ---------- expressive faces ----------
function drawFace(g, o) { const ey = 116, skin = o.skin;
  g.clearRect(0, 0, 256, 256);
  for (const s of [-1, 1]) { const x = 128 + s * 50;
    if (o.happy) { g.strokeStyle = "#2a1a14"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.arc(x, ey + 10, 22, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else { g.fillStyle = o.red ? "#ffe0dc" : "#ffffff"; g.beginPath(); g.ellipse(x, ey, 34, 40, 0, 0, 7); g.fill();
      if (o.red) { g.strokeStyle = "rgba(220,40,40,.75)"; g.lineWidth = 2.5; srand(s + 3); for (let i = 0; i < 9; i++) { const a = rnd() * 6.28; g.beginPath(); g.moveTo(x + Math.cos(a) * 33, ey + Math.sin(a) * 38); g.quadraticCurveTo(x + Math.cos(a + .3) * 22, ey + Math.sin(a + .3) * 26, x + Math.cos(a) * 15, ey + Math.sin(a) * 17); g.stroke(); } g.strokeStyle = "rgba(230,60,60,.6)"; g.lineWidth = 6; g.beginPath(); g.ellipse(x, ey, 33, 39, 0, 0, 7); g.stroke(); }
      const [lx, ly] = o.look || [0, 0], ps = o.tiny ? .55 : 1; g.fillStyle = "#3a2416"; g.beginPath(); g.arc(x + lx * 12, ey + 4 + ly * 10, 19 * ps, 0, 7); g.fill(); g.fillStyle = "#0d0806"; g.beginPath(); g.arc(x + lx * 12, ey + 4 + ly * 10, 10 * ps, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + lx * 12 + 6, ey - 4 + ly * 10, 6 * ps, 0, 7); g.fill();
      const lid = 1 - (o.open ?? 1); if (lid > 0) { g.save(); g.beginPath(); g.ellipse(x, ey, 35, 41, 0, 0, 7); g.clip(); g.fillStyle = skin; g.fillRect(x - 40, ey - 46, 80, 6 + lid * 80); g.restore(); g.strokeStyle = "#2a1a14"; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 34, ey - 40 + lid * 80); g.quadraticCurveTo(x, ey - 34 + lid * 80, x + 34, ey - 40 + lid * 80); g.stroke(); } }
    const b = o.brow || 0; g.strokeStyle = "#2a1a14"; g.lineWidth = 13; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 30, ey - 60 - (o.raise || 0) + s * b * 14); g.lineTo(x + 28, ey - 60 - (o.raise || 0) - s * b * 14); g.stroke(); }
  if (o.blush) { g.fillStyle = "rgba(255,110,110,.35)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 78, ey + 52, 20, 11, 0, 0, 7); g.fill(); } }
  if (o.stache) { g.fillStyle = "#2a1a14"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 22, ey + 74, 26, 11, s * .25, 0, 7); g.fill(); } }
  const my = ey + 98; g.strokeStyle = "#3a1414"; g.fillStyle = "#6a1a22"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath();
  if (o.mouth === "smile") { g.arc(128, my - 22, 28, Math.PI * .2, Math.PI * .8); g.stroke(); }
  else if (o.mouth === "grin") { g.moveTo(92, my - 12); g.quadraticCurveTo(128, my + 34, 164, my - 12); g.closePath(); g.fill(); g.fillStyle = "#fff"; g.fillRect(104, my - 10, 48, 9); }
  else if (o.mouth === "open") { g.ellipse(128, my, 18, 24, 0, 0, 7); g.fill(); }
  else if (o.mouth === "o") { g.ellipse(128, my, 9, 11, 0, 0, 7); g.fill(); }
  else if (o.mouth === "smirk") { g.moveTo(104, my); g.quadraticCurveTo(140, my + 6, 156, my - 10); g.stroke(); }
  else if (o.mouth === "wobble") { g.moveTo(100, my); for (let i = 0; i <= 6; i++) g.lineTo(100 + i * 9, my + (i % 2 ? 6 : -4)); g.stroke(); }
  else { g.moveTo(108, my); g.lineTo(148, my); g.stroke(); }
  if (o.sweat) { g.fillStyle = "#7ec8ff"; g.beginPath(); g.moveTo(214, 34); g.quadraticCurveTo(236, 70, 214, 80); g.quadraticCurveTo(192, 70, 214, 34); g.fill(); g.fillStyle = "#e8f6ff"; g.beginPath(); g.arc(208, 66, 4, 0, 7); g.fill(); } }
function toon(o) { const c = dress(makeChar({ hairStyle: "none", scale: 1, ...o })); c.head.scale.setScalar(1.18);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.085, 16, 12), mat(o.skin)); nose.scale.set(1, .85, .9); nose.position.set(0, .28, .37); c.head.add(nose);
  const tex = canvasTex(256, 256, (g) => drawFace(g, { skin: o.skin })); c.face.material.map = tex; c.face.material.needsUpdate = true; let key = "";
  c.f = (fo) => { const k = JSON.stringify(fo); if (k !== key) { key = k; redraw(tex, (g) => drawFace(g, { skin: o.skin, ...fo })); } };
  c.setExpr = () => {}; return c; }
const curls = (c, col) => { srand(5); for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, r = .2 + rnd() * .22; const s = new THREE.Mesh(new THREE.SphereGeometry(.13 + rnd() * .05, 10, 8), mat(col)); s.position.set(Math.cos(a) * r, .7 + rnd() * .14, Math.sin(a) * r * .9 - .05); s.castShadow = true; c.head.add(s); } for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), mat(col)); s.position.set(-.33 + i * .11, .62, .26); c.head.add(s); } };
const hoodie = (c, col) => { const hd = rbox(.62, .22, .3, .1, col); hd.position.set(0, 1.05, -.18); c.rig.add(hd); for (const s of [-1, 1]) { const st = box(.025, .22, .02, "#f4f4f4"); st.position.set(s * .07, .88, .19); c.rig.add(st); } const pk = rbox(.4, .14, .03, .03, col); pk.position.set(0, .66, .19); c.rig.add(pk); };

// ---------- cast ----------
const ME = { skin: "#f3c9a4", shirt: "#f07a1e", pants: "#9a9aa4", shoes: "#2a2a2a" };
const BOSS = { skin: "#f6d3b0", shirt: "#f4f4f2", pants: "#24304a", shoes: "#1a1a1a" };
const BUD = { skin: "#b97a4e", shirt: "#7a4ad8", pants: "#5a3ab8", shoes: "#f4f4f4" };
function mkMe(sc) { const c = toon(ME); curls(c, "#5a3218"); hoodie(c, "#f07a1e"); sc.add(c.root); return c; }
function mkBoss(sc) { const c = toon(BOSS); const cap = new THREE.Mesh(new THREE.SphereGeometry(.42, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2.6), mat("#2a1a14")); cap.position.set(0, .56, -.06); cap.scale.set(1.02, .7, 1); c.head.add(cap);
  const stripe = box(.57, .12, .37, "#1f9a5a"); stripe.position.y = .82; c.rig.add(stripe); const tie = box(.08, .36, .03, "#d8282a"); tie.position.set(0, .8, .2); c.rig.add(tie); const tk = box(.1, .07, .04, "#d8282a"); tk.position.set(0, .99, .2); c.rig.add(tk);
  for (const a of c.arms) { const st = box(.18, .08, .21, "#1f9a5a"); st.position.y = -.1; a.add(st); } sc.add(c.root); return c; }
function mkBud(sc) { const c = toon(BUD); const brim = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .04, 24), mat("#f0c030")); brim.position.y = .72; c.head.add(brim); const top = new THREE.Mesh(new THREE.CylinderGeometry(.4, .46, .3, 24), mat("#f0c030")); top.position.y = .88; c.head.add(top);
  for (const s of [-1, 1]) { const st = box(.03, .55, .2, "#f4f4f4"); st.position.set(s * .29, .78, 0); c.rig.add(st); } const zip = box(.02, .5, .02, "#ddd"); zip.position.set(0, .8, .19); c.rig.add(zip); sc.add(c.root); return c; }

// ---------- SET A: living room ----------
const lr = baseScene({ sky: ["#8fd0ff", "#e8f6ff"], sun: 1.8, amb: .9 }); cineLights(lr, { key: "#fff2e0", keyI: 2.2, rim: "#cfe6ff", rimI: 1.4, amb: .9, hemiSky: "#ffffff", hemiGround: "#c8a888" });
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), texMat(woodTex("#c89a64"), [3, 3])); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; lr.add(f);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), mat("#f2e6d0")); wall.position.set(0, 2.5, -3); lr.add(wall); const side = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), mat("#e8d8c0")); side.position.set(-4, 2.5, 0); side.rotation.y = Math.PI / 2; lr.add(side);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ map: canvasTex(240, 160, (g) => { const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, "#7cc4ff"); gr.addColorStop(1, "#dff2ff"); g.fillStyle = gr; g.fillRect(0, 0, 240, 160); const cols = ["#f4c08a", "#e8a0a0", "#a8c8e8", "#f0e0a0"]; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 4]; g.fillRect(i * 42, 70 - (i % 3) * 14, 36, 100); g.fillStyle = "#c0402a"; g.beginPath(); g.moveTo(i * 42 - 3, 70 - (i % 3) * 14); g.lineTo(i * 42 + 18, 50 - (i % 3) * 14); g.lineTo(i * 42 + 39, 70 - (i % 3) * 14); g.fill(); } g.strokeStyle = "#fff"; g.lineWidth = 8; g.strokeRect(0, 0, 240, 160); g.beginPath(); g.moveTo(120, 0); g.lineTo(120, 160); g.stroke(); }) })); win.position.set(.8, 2.3, -2.98); lr.add(win);
  const sofa = new THREE.Group(); sofa.position.set(0, 0, -1.6); lr.add(sofa); const sm = new THREE.MeshStandardMaterial({ map: fabricTex("#2f5fb0", { seam: true }), roughness: .95 });
  const base = rbox(3, .5, 1.1, .1, sm); base.position.y = .3; sofa.add(base); const back_ = rbox(3, .9, .3, .12, sm); back_.position.set(0, .85, -.42); sofa.add(back_); for (const s of [-1, 1]) { const arm = rbox(.3, .75, 1.1, .1, sm); arm.position.set(s * 1.5, .6, 0); sofa.add(arm); } const cus = rbox(.5, .45, .18, .1, "#f08a3a"); cus.position.set(1.05, .78, -.2); cus.rotation.z = .2; sofa.add(cus);
  const ct = rbox(1.4, .08, .7, .03, texMat(woodTex("#7a4a2a"))); ct.position.set(.2, .45, 0); lr.add(ct); for (const [x, z] of [[-.4, -.25], [.8, -.25], [-.4, .25], [.8, .25]]) { const l = box(.06, .42, .06, "#5a3a20"); l.position.set(x, .21, z); lr.add(l); }
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.18, .12, .1, 16), mat("#f4f4f4")); bowl.position.set(.5, .54, 0); lr.add(bowl); for (let i = 0; i < 8; i++) { const ch = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), mat("#f0a020")); ch.position.set(.45 + (i % 4) * .04, .6, -.04 + Math.floor(i / 4) * .06); lr.add(ch); }
  const can = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .16, 12), mat("#2ac06a")); can.position.set(-.1, .57, .1); lr.add(can);
  const plant = new THREE.Mesh(new THREE.SphereGeometry(.35, 12, 10), mat("#4caf50")); plant.position.set(-2.6, 1, -2.4); lr.add(plant); const pot = new THREE.Mesh(new THREE.CylinderGeometry(.25, .2, .5, 12), mat("#c86a3a")); pot.position.set(-2.6, .25, -2.4); lr.add(pot); }
const meL = mkMe(lr);
const phone = new THREE.Group(); { const b = rbox(.2, .38, .03, .03, "#1a1a1e"); phone.add(b); const scr = new THREE.Mesh(new THREE.PlaneGeometry(.17, .33), new THREE.MeshBasicMaterial({ map: canvasTex(170, 330, (g) => { const gr = g.createLinearGradient(0, 0, 0, 330); gr.addColorStop(0, "#2a3a5a"); gr.addColorStop(1, "#0a1020"); g.fillStyle = gr; g.fillRect(0, 0, 170, 330); g.fillStyle = "#fff"; g.font = "800 22px Inter"; g.textAlign = "center"; g.fillText("Incoming call", 85, 60); g.font = "900 44px Inter"; g.fillText("BOSS", 85, 120); g.font = "40px sans-serif"; g.fillText("😡", 85, 175); g.fillStyle = "#e5383b"; g.beginPath(); g.arc(45, 270, 24, 0, 7); g.fill(); g.fillStyle = "#2ac06a"; g.beginPath(); g.arc(125, 270, 24, 0, 7); g.fill(); }) })); scr.position.z = .017; phone.add(scr); } lr.add(phone);

// ---------- SET B: supermarket (inside + entrance) ----------
const mk = baseScene({ sky: ["#7cc4ff", "#e2f4ff"], sun: 1.8, amb: 1 }); cineLights(mk, { key: "#ffffff", keyI: 1.8, rim: "#dff0ff", rimI: 1.2, amb: 1.0, hemiSky: "#ffffff", hemiGround: "#d8d8d0" });
const GREEN = "#1f9a5a";
{ const tile = canvasTex(256, 256, (g) => { g.fillStyle = "#e8e6e0"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#cfcac0"; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(10, 10);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: tile, roughness: .5 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; mk.add(f);
  const back_ = new THREE.Mesh(new THREE.PlaneGeometry(30, 6), mat("#f2f0ea")); back_.position.set(0, 3, -8); mk.add(back_); const stripe = box(30, .5, .1, GREEN); stripe.position.set(0, 3.6, -7.9); mk.add(stripe);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat("#f8f8f6")); ceil.rotation.x = Math.PI / 2; ceil.position.y = 5; mk.add(ceil); for (let i = 0; i < 6; i++) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .3), new THREE.MeshBasicMaterial({ color: "#ffffff" })); lp.rotation.x = Math.PI / 2; lp.position.set(-6 + i * 2.6, 4.98, -3); mk.add(lp); }
  const PC = ["#e63946", "#ffd23f", "#2a9df4", "#f4a261", "#9b5de5", "#06d6a0", "#ff8fab"];
  for (let r = 0; r < 4; r++) { const sh = new THREE.Group(); sh.position.set(-7.5 + r * 2.4, 0, -6.2); mk.add(sh); const fr = rbox(1.9, 2.2, .6, .04, "#f4f4f4"); fr.position.y = 1.1; sh.add(fr); const tp = box(1.95, .14, .62, GREEN); tp.position.y = 2.25; sh.add(tp);
    for (let k = 0; k < 4; k++) { const pl = box(1.8, .04, .55, "#d8d8d8"); pl.position.set(0, .35 + k * .5, .05); sh.add(pl); for (let j = 0; j < 7; j++) { const pr = rbox(.2, .26 + (j % 3) * .06, .2, .03, PC[(j + k + r) % 7]); pr.position.set(-.75 + j * .25, .52 + k * .5, .1); sh.add(pr); } } }
  // checkout counters
  mk.userData.counters = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(-1 + i * 3, 0, -1.5); mk.add(g); const b = rbox(.9, .9, 2.4, .05, GREEN); b.position.y = .45; g.add(b); const top = box(.95, .05, 2.45, "#f4f4f4"); top.position.y = .92; g.add(top); const belt = box(.6, .02, 1.4, "#2a2a2e"); belt.position.set(0, .96, .4); g.add(belt);
    const sc_ = box(.45, .04, .3, "#1a1a1a"); sc_.position.set(0, .95, -.5); g.add(sc_); const red = new THREE.Mesh(new THREE.PlaneGeometry(.38, .22), new THREE.MeshBasicMaterial({ color: "#ff3030" })); red.rotation.x = -Math.PI / 2; red.position.set(0, .975, -.5); g.add(red);
    const pole = box(.06, 1.6, .06, "#ccc"); pole.position.set(.4, 1.7, -1.1); g.add(pole); const num = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (gg) => { gg.fillStyle = GREEN; gg.fillRect(0, 0, 64, 64); gg.fillStyle = "#fff"; gg.font = "900 44px Inter"; gg.textAlign = "center"; gg.fillText(String(i + 1), 32, 48); }) })); num.position.set(.4, 2.6, -1.08); g.add(num); mk.userData.counters.push(g); }
  // glass front + entrance
  for (let i = -6; i <= 6; i++) { if (Math.abs(i) <= 1) continue; const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 3.2), new THREE.MeshStandardMaterial({ color: "#bfe6ff", transparent: true, opacity: .25, roughness: .05 })); gl.position.set(i * 2, 1.6, 4); mk.add(gl); const fr = box(.08, 3.2, .1, "#333"); fr.position.set(i * 2 + 1, 1.6, 4); mk.add(fr); }
  const lintel = box(26, .7, .3, GREEN); lintel.position.set(0, 3.55, 4); mk.add(lintel);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4, .8), new THREE.MeshBasicMaterial({ map: canvasTex(400, 80, (g) => { g.fillStyle = GREEN; g.fillRect(0, 0, 400, 80); g.fillStyle = "#fff"; g.font = "900 56px Inter"; g.textAlign = "center"; g.fillText("QUIKMART", 200, 60); }) })); sign.position.set(0, 3.6, 4.2); sign.rotation.y = Math.PI; mk.add(sign);
  const sign2 = sign.clone(); sign2.rotation.y = 0; sign2.position.z = 4.17; mk.add(sign2);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), mat("#5a5c62")); street.rotation.x = -Math.PI / 2; street.position.set(0, .01, 22); mk.add(street); const side = new THREE.Mesh(new THREE.PlaneGeometry(60, 4), mat("#d8d4cc")); side.rotation.x = -Math.PI / 2; side.position.set(0, .02, 6); mk.add(side);
  [[-9, 14, "#f4c08a"], [-4, 15, "#e8a0a0"], [1, 14, "#a8c8e8"], [6, 15, "#f0e0a0"], [11, 14, "#c8e8b0"]].forEach(([x, z, w_]) => house(mk, x, z, { wall: w_, roof: "#c0402a", h: 4.5, w: 4, ry: Math.PI }));
  tree(mk, -7, 8, 1); tree(mk, 7, 8, 1); }
const meM = mkMe(mk), boss = mkBoss(mk), bud = mkBud(mk);
const cart = new THREE.Group(); { const wire = new THREE.MeshStandardMaterial({ color: "#c8c8cc", metalness: .6, roughness: .3, wireframe: true }); const basket = new THREE.Mesh(new THREE.BoxGeometry(.75, .55, 1.05, 4, 3, 5), wire); basket.position.y = .85; cart.add(basket); const solid = box(.75, .02, 1.05, "#9a9aa0"); solid.position.y = .58; cart.add(solid); const handle = box(.8, .06, .06, "#e63946"); handle.position.set(0, 1.25, -.6); cart.add(handle); for (const [x, z] of [[-.3, -.42], [.3, -.42], [-.3, .42], [.3, .42]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .05, 12), mat("#222")); w.rotation.z = Math.PI / 2; w.position.set(x, .07, z); cart.add(w); const leg = box(.03, .5, .03, "#aaa"); leg.position.set(x, .32, z); cart.add(leg); } } mk.add(cart);

// ---------- post + shots ----------
const post = makePost(renderer, lr, cam, { bloom: [.18, .3, .92] });
const shots = []; const C = (p, l) => ({ p, l }); const shot = (t0, sc, from, to, update, o = {}) => shots.push({ t0, sc, from, to, update, focus: 2.5, ap: .003, shake: 0, ...o });
const pl = (c, x, z, ry = 0, y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); };
const onSofa = (c, t) => { pl(c, 0, -1.45, 0, .1); pose(c, "sit", t); c.rig.position.y = -.12; c.rig.rotation.x = -.22; c.legs.forEach(l => l.rotation.x = -1.4); c.head.rotation.z = .12; };
const phoneInHand = (t, ring) => { const v = new THREE.Vector3(0, -.5, .14); meL.arms[1].localToWorld(v); phone.position.copy(v); phone.rotation.set(-.3 + (ring ? Math.sin(t * 60) * .08 : 0), -.2, ring ? Math.sin(t * 55) * .1 : 0); };
// 1 – geeked on the sofa (hook)
shot(0, lr, C([.3, 1.3, 1.5], [0, 1.15, -1.3]), C([.25, 1.28, 1.25], [0, 1.15, -1.3]), (lt, t) => { onSofa(meL, t); meL.arms[1].rotation.set(-1.3, 0, .2); meL.f({ red: true, open: .35, mouth: "smile", look: [.3, .1] }); phoneInHand(t, true); });
// 2 – phone close-up ringing
shot(1.9, lr, C([.3, 1.08, -.1], [.2, 1.0, -.8]), C([.28, 1.06, -.25], [.2, 1.0, -.8]), (lt, t) => { onSofa(meL, t); meL.arms[1].rotation.set(-1.3, 0, .2); phone.position.set(.2, 1.0, -.8); phone.rotation.set(-.15 + Math.sin(t * 60) * .06, 0, Math.sin(t * 55) * .09); meL.f({ red: true, open: .35, mouth: "smile" }); }, { focus: .7, ap: .008, shake: .004 });
// 3 – boss on the phone in the store
shot(3.4, mk, C([.25, 1.75, 2.3], [0, 1.62, -.5]), C([.2, 1.73, 1.95], [0, 1.62, -.5]), (lt, t) => { [meM, bud].forEach(c => c.root.visible = false); cart.visible = false; pl(boss, 0, -.5, 0); pose(boss, "idle", t); boss.arms[1].rotation.set(-2.6, 0, -.5); boss.f({ open: .75, brow: 1, mouth: "open", stache: true, look: [0, 0] }); }, { focus: 2.6 });
// 4 – you: panic, then "sure"
shot(5.0, lr, C([.25, 1.25, 1.15], [0, 1.15, -1.3]), C([.2, 1.23, .95], [0, 1.15, -1.3]), (lt, t) => { onSofa(meL, t); meL.arms[1].rotation.set(-2.5, 0, -.3); const k = lt > .7; meL.f({ red: true, open: k ? .45 : 1, mouth: k ? "grin" : "o", sweat: true, raise: k ? 0 : 12, tiny: !k }); phoneInHand(t, false); }, { focus: 2.4, shake: .003 });
// 5 – you push your buddy in a shopping cart
shot(6.6, mk, C([1.4, 1.45, 1.6], [0, 1.1, 7]), C([1.1, 1.4, 2.2], [0, 1.1, 6]), (lt, t) => { boss.root.visible = false; const z = lerp(9, 5.0, clamp(lt / 1.9)); cart.visible = true; cart.position.set(0, 0, z); cart.rotation.y = Math.PI;
  pl(meM, 0, z + 1.05, Math.PI); meM.root.rotation.y = Math.PI; pose(meM, "walk", t * 1.3); meM.arms.forEach(a => a.rotation.set(-1.4, 0, 0)); meM.f({ red: true, open: .4, mouth: "smile" });
  pl(bud, 0, z - .05, Math.PI, .45); pose(bud, "sit", t); bud.rig.position.y = -.12; bud.legs.forEach(l => l.rotation.x = -1.3); bud.arms.forEach((a, i) => a.rotation.set(-.3, 0, i ? 1.9 : -1.9)); bud.f({ happy: true, mouth: "smile", blush: true }); }, { focus: 4.5, ap: .002 });
// 6 – boss stares at you
shot(8.6, mk, C([-.4, 1.62, 4.7], [0, 1.65, 2.2]), C([-.35, 1.62, 4.45], [0, 1.65, 2.2]), (lt, t) => { pl(boss, 0, 2.2, 0); pose(boss, "idle", t); boss.arms.forEach(a => a.rotation.set(0, 0, 0)); boss.f({ open: .45, brow: 1.2, mouth: "flat", stache: true, look: [-.5, 0] }); cart.visible = false; meM.root.visible = false; bud.root.visible = false; }, { focus: 2.4, ap: .005 });
// 7 – buddy, totally chill
shot(10.3, mk, C([.45, 1.75, 8.1], [0, 1.45, 4.8]), C([.4, 1.72, 7.8], [0, 1.45, 4.8]), (lt, t) => { boss.root.visible = false; meM.root.visible = false; cart.visible = true; cart.position.set(0, 0, 4.85); cart.rotation.y = Math.PI;
  pl(bud, 0, 4.8, 0, .45); pose(bud, "sit", t); bud.rig.position.y = -.12; bud.legs.forEach(l => l.rotation.x = -1.3); bud.arms.forEach((a, i) => a.rotation.set(-.6, 0, i ? .3 : -.3)); bud.arms[1].rotation.set(-2.4, 0, .4); bud.f({ happy: true, mouth: "grin", blush: true }); }, { focus: 2.5, ap: .004 });
shots.sort((a, b) => a.t0 - b.t0);
function draw(t) { let i = 0; while (i + 1 < shots.length && shots[i + 1].t0 <= t) i++; const s = shots[i], t1 = i + 1 < shots.length ? shots[i + 1].t0 : TOTAL, k = ease((t - s.t0) / (t1 - s.t0));
  cam.position.copy(v3(s.from.p).lerp(v3(s.to.p), k)); cam.lookAt(v3(s.from.l).lerp(v3(s.to.l), k)); shake(cam, t, s.shake);
  [meL, meM, boss, bud].forEach(c => { c.root.rotation.x = 0; c.root.rotation.z = 0; c.head.rotation.set(0, 0, 0); });
  s.update(t - s.t0, t); post.render(s.sc, s.focus, s.ap); }

// ---------- overlays ----------
gsap.set(".sb.c", { xPercent: -50 }); const tl = gsap.timeline({ paused: true }); const T = (id, a, b) => { tl.fromTo(id, { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: .14, ease: "back.out(3)", immediateRender: false }, a); tl.set(id, { opacity: 0 }, b); };
T("#t1", 0, 1.9); T("#t2", 1.9, 3.4); T("#b1", 3.6, 5.0); T("#b2", 5.75, 6.6); T("#t3", 6.6, 8.6); T("#b3", 8.8, 10.3); T("#b4", 10.5, TOTAL);
tl.fromTo("#flash", { opacity: .5 }, { opacity: 0, duration: .12, immediateRender: false }, 1.9);
const clock = { t: 0 }; tl.to(clock, { t: TOTAL, duration: TOTAL, ease: "none", onUpdate: () => draw(clock.t) }, 0);
window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl; tl.seek(0); draw(0);
