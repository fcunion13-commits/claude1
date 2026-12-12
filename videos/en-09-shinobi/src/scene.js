// "The Last Shinobi" – cinematic dark style (Look v2 + reference learnings): colour worlds, face close-ups, glitch cuts.
import {
  THREE, W, H, clamp, lerp, ease, easeOut, back, v3, srand, rnd, mat, rbox, box, makeChar, pose, baseScene, pine, skyTex,
} from "../../../.claude/skills/tiktok-in-this-town/scripts/lib3d.js";
import {
  sandTex, woodTex, stoneTex, texMat, dress, cineLights, makePost, shieldDome, shake, glowSprite, fabricTex,
} from "../../../.claude/skills/tiktok-in-this-town/scripts/look2.js";

const S = window.SEG, WORDS = window.WORDS, CAPS = window.CAPS, TOTAL = window.TOTAL;
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg, w, fb = 0, nth = 0) => { const s = S[seg]; const xs = WORDS.filter(q => q.t0 >= s.start - .05 && q.t0 <= s.end + .05 && norm(q.w).startsWith(w)); return xs[nth] ? xs[nth].t0 : s.start + fb; };
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const cam = new THREE.PerspectiveCamera(40, W / H, .05, 300);
const PURPLE = "#b45cff", GOLD = "#ffd27a";

// ---------- characters ----------
const kneel = (c, t, bow = .35) => { pose(c, "idle", t); c.rig.position.y = -.4; c.legs.forEach(l => l.rotation.set(1.5, 0, 0)); c.rig.rotation.x = .18; c.head.rotation.x = bow; c.arms.forEach((a, i) => a.rotation.set(-.5, 0, i ? .15 : -.15)); };
function addEyes(c, color = PURPLE) { const g = []; for (const s of [-1, 1]) { const sp = glowSprite(color, .32, 0); sp.material.depthTest = false; sp.renderOrder = 5; sp.position.set(s * .12, .4, .4); c.head.add(sp); const core = new THREE.Mesh(new THREE.PlaneGeometry(.045, .03), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false })); core.position.set(s * .12, .405, .352); c.head.add(core); g.push(sp, core); }
  c.eyes = (k, col) => g.forEach((m, i) => { if (col) m.material.color.set(i % 2 ? "#ffffff" : col); m.visible = k > 0; m.material.opacity = i % 2 ? k * .7 : k * .95; if (!(i % 2)) m.scale.setScalar((.22 + k * .22) * (m.material.color.getHex() === 0xffd27a ? .7 : 1)); }); c.eyes(0); return c; }
function shinobi(sc, o) { const c = dress(makeChar({ hairStyle: "spiky", bold: true, scale: .82, ...o }));
  const belt = rbox(.6, .08, .4, .03, o.belt || "#2b2b33"); belt.position.y = .56; c.rig.add(belt);
  if (o.mask) { const m = rbox(.74, .26, .06, .04, new THREE.MeshStandardMaterial({ map: fabricTex(o.maskCol || "#1d1f2b", { seam: false }), roughness: .9 })); m.position.set(0, .2, .36); c.head.add(m); c.maskPart = m; }
  if (o.band) { const b = rbox(.82, .1, .72, .03, o.band); b.position.set(0, .6, 0); c.head.add(b); }
  for (const a of c.arms) { const wr = rbox(.19, .1, .22, .03, "#d8d2c4"); wr.position.y = -.36; a.add(wr); }
  sc.add(c.root); return addEyes(c); }
const SH = [["#1f2a44", "#14182a"], ["#2a2f3a", "#1a1d24"], ["#33263f", "#1e1726"], ["#203a36", "#142522"], ["#3a2a22", "#221812"]];
const SKIN = ["#f2c9a0", "#c98f63", "#8d5a3b", "#f7d7b8", "#e0ac7e"];

// ---------- village ----------
const vil = baseScene({ sky: ["#1a1030", "#5a2a6a"], sun: 1.6, amb: .4 });
const rimV = cineLights(vil, { key: "#c8b0ff", keyI: 1.6, rim: PURPLE, rimI: 3, keyPos: [6, 9, 8], rimPos: [-4, 6, -10], hemiSky: "#6a5aa0", hemiGround: "#2a1a2a" });
const SKY = { purple: skyTex("#0d0820", "#4a1e6a"), dawn: skyTex("#5a6a86", "#d8c8c0"), red: skyTex("#2a0606", "#c0401a"), void: skyTex("#020104", "#0a0614") };
const MOODS = {
  purple: { sky: "purple", key: "#b9a6ff", keyI: 1.3, rim: PURPLE, rimI: 3.2, hemi: ["#5a4a90", "#1a1020"], hemiI: .45, fog: ["#2a1640", 14, 60], lantern: 1 },
  dawn: { sky: "dawn", key: "#e8e0ff", keyI: 1.5, rim: "#9fb8ff", rimI: 1.8, hemi: ["#a8b8d8", "#3a3a48"], hemiI: .6, fog: ["#8a94aa", 18, 80], lantern: .35 },
  red: { sky: "red", key: "#ff9a6a", keyI: 2.0, rim: "#ff4a2a", rimI: 2.6, hemi: ["#a04a3a", "#2a0a0a"], hemiI: .45, fog: ["#5a1a10", 14, 60], lantern: .8 },
  void: { sky: "void", key: "#6a5aa0", keyI: .4, rim: GOLD, rimI: 3, hemi: ["#1a1030", "#000000"], hemiI: .15, fog: ["#05030a", 4, 18], lantern: 0 },
};
const lanterns = [];
function mood(sc, name) { const m = MOODS[name]; sc.background = SKY[m.sky]; const u = sc.userData; u.dl.color.set(m.key); u.dl.intensity = m.keyI; u.rim.color.set(m.rim); u.rim.intensity = m.rimI;
  u.hemi.color.set(m.hemi[0]); u.hemi.groundColor.set(m.hemi[1]); u.hemi.intensity = m.hemiI; sc.fog = new THREE.Fog(...m.fog); if (sc === vil) lanterns.forEach(l => { l.material.opacity = .85 * m.lantern; }); }
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), texMat(stoneTex("#8a8478"), [40, 40])); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; vil.add(g);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 60), texMat(sandTex("#9a8a70"), [2, 20])); road.rotation.x = -Math.PI / 2; road.position.set(0, .01, -8); road.receiveShadow = true; vil.add(road);
  const roofM = texMat(woodTex("#2a2430"), [3, 3]), wallM = texMat(woodTex("#c9b48e"), [2, 2]), beamM = mat("#3a2418");
  const houseJ = (x, z, ry, w = 4, h = 2.6) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; vil.add(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3.2), wallM); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    for (const s of [-1, 1]) { const p = box(.18, h, .18, beamM); p.position.set(s * w / 2, h / 2, 1.62); g.add(p); }
    const bm = box(w + .2, .16, .18, beamM); bm.position.set(0, h - .1, 1.62); g.add(bm);
    const r1 = new THREE.Mesh(new THREE.ConeGeometry(w * .85, 1.3, 4), roofM); r1.position.y = h + .6; r1.rotation.y = Math.PI / 4; r1.scale.set(1, 1, .82); r1.castShadow = true; g.add(r1);
    const r2 = new THREE.Mesh(new THREE.ConeGeometry(w * .45, .9, 4), roofM); r2.position.y = h + 1.4; r2.rotation.y = Math.PI / 4; g.add(r2);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1, .7), new THREE.MeshStandardMaterial({ color: "#ffd9a0", emissive: "#ffb060", emissiveIntensity: 1.2 })); win.position.set(w * .22, h * .55, 1.61); g.add(win);
    const dr = box(.9, 1.6, .05, "#4a3020"); dr.position.set(-w * .2, .8, 1.62); g.add(dr);
    const ln = glowSprite("#ff6a3a", .9, .85); ln.position.set(w * .45, h - .4, 1.9); g.add(ln); lanterns.push(ln); const lc = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .3, 10), mat("#d0402a", { emissive: "#a02010" })); lc.position.copy(ln.position); g.add(lc); };
  for (let i = 0; i < 6; i++) { houseJ(-6.5, -2 - i * 5.5, Math.PI / 2, 4 + (i % 2) * .8, 2.4 + (i % 3) * .5); houseJ(6.5, -2 - i * 5.5, -Math.PI / 2, 4 + ((i + 1) % 2) * .8, 2.4 + ((i + 1) % 3) * .5); }
  // gate (own design)
  const gate = new THREE.Group(); gate.position.set(0, 0, -36); vil.add(gate); const red = mat("#7a1a14", { roughness: .6 });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, 6, 12), red); p.position.set(s * 3, 3, 0); p.castShadow = true; gate.add(p); }
  const top = rbox(8.4, .45, .6, .1, "#1a1418"); top.position.y = 6.2; gate.add(top); const top2 = rbox(7, .3, .4, .08, red); top2.position.y = 5.2; gate.add(top2);
  // bell tower
  const tw = new THREE.Group(); tw.position.set(-4, 0, -22); vil.add(tw);
  for (const [x, z] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) { const p = box(.2, 5, .2, beamM); p.position.set(x, 2.5, z); tw.add(p); }
  const tr = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1, 4), roofM); tr.position.y = 5.5; tr.rotation.y = Math.PI / 4; tw.add(tr);
  vil.userData.bell = new THREE.Group(); vil.userData.bell.position.set(0, 4.8, 0); tw.add(vil.userData.bell); const bl = new THREE.Mesh(new THREE.CylinderGeometry(.35, .6, .9, 16, 1, true), mat("#b08a3a", { metalness: .6, roughness: .35, side: THREE.DoubleSide })); bl.position.y = -.5; vil.userData.bell.add(bl);
  srand(3); for (let i = 0; i < 24; i++) { const x = (rnd() < .5 ? -1 : 1) * (11 + rnd() * 10), z = 6 - rnd() * 50; pine(vil, x, z, 1.4 + rnd() * .8, false); }
  const moon = glowSprite("#e8d8ff", 7, .8); moon.position.set(-18, 22, -70); vil.add(moon); }
const embers = []; srand(9); for (let i = 0; i < 120; i++) { const e = glowSprite(i % 4 ? PURPLE : "#ffffff", .08, .8); e.userData = { x: (rnd() - .5) * 14, z: 4 - rnd() * 16, y: rnd() * 6, v: .3 + rnd() * .6, ph: rnd() * 6 }; vil.add(e); embers.push(e); }
const domeV = shieldDome(1, PURPLE); vil.add(domeV);
// cast in the village
const ren = shinobi(vil, { shirt: "#1f2a50", pants: "#151a2e", hair: "#151018", skin: "#f2c9a0", band: "#2f5fa0" }); { const sc = rbox(.62, .16, .44, .06, "#e8792a"); sc.position.y = 1.03; ren.rig.add(sc); }
const dad = shinobi(vil, { shirt: "#141218", pants: "#0d0c10", hair: "#1a1418", hairStyle: "long", skin: "#e8c09a", belt: "#6a2aa0", scale: .9 });
const dadMask = rbox(.74, .66, .08, .1, new THREE.MeshStandardMaterial({ color: "#2a2630", roughness: .4, metalness: .3 })); dadMask.position.set(0, .36, .38); dad.head.add(dadMask);
for (const s of [-1, 1]) { const sl = new THREE.Mesh(new THREE.PlaneGeometry(.16, .04), new THREE.MeshBasicMaterial({ color: "#e6c8ff" })); sl.position.set(s * .14, .06, .045); sl.rotation.z = s * -.2; dadMask.add(sl); const gs = glowSprite(PURPLE, .7, .9); gs.position.set(s * .14, .06, .06); dadMask.add(gs); }
const cape = rbox(.7, .9, .06, .03, "#1a1020"); cape.position.set(0, .55, -.22); dad.rig.add(cape);
const leader = shinobi(vil, { shirt: "#6a6a72", pants: "#3a3a44", hair: "#e8e8e8", hairStyle: "long", skin: "#e8c9a8", beard: true, scale: .88 });
{ const hat = new THREE.Mesh(new THREE.ConeGeometry(.75, .35, 20), mat("#c8a86a")); hat.position.y = .9; leader.head.add(hat); }
const crowd = []; srand(21);
for (let i = 0; i < 34; i++) { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2); const [sh, pa] = SH[i % 5];
  const c = shinobi(vil, { shirt: sh, pants: pa, hair: ["#111", "#2a1d14", "#3a2a20"][i % 3], hairStyle: ["spiky", "short", "bun"][i % 3], skin: SKIN[i % 5], mask: i % 3 !== 0, maskCol: ["#1d1f2b", "#2a2030", "#20262a"][i % 3], scale: .8 });
  c.home = [side * (1.9 + (row % 2) * 1.1 + rnd() * .3), 3 - row * 1.9 + rnd() * .4]; crowd.push(c); }

// ---------- forest ----------
const fo = baseScene({ sky: ["#05030c", "#1a0d30"], sun: .9, amb: .55 }); cineLights(fo, { key: "#9a8ae0", keyI: 1.1, rim: PURPLE, rimI: 2.4, hemiSky: "#2a2050", hemiGround: "#05030a" });
fo.fog = new THREE.Fog("#140a26", 6, 34);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), texMat(sandTex("#2a3a24"), [30, 30])); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; fo.add(g);
  srand(5); for (let i = 0; i < 70; i++) { const x = (rnd() - .5) * 40, z = 6 - rnd() * 40; if (Math.abs(x - .5) < 3.2 && z > -22) continue; pine(fo, x, z, 1.2 + rnd() * 1.2, false); } }
const fLight = glowSprite(PURPLE, 6, .9); fLight.position.set(1.5, 1.6, -16); fo.add(fLight); const fCore = glowSprite("#ffffff", 1.2, .8); fCore.position.copy(fLight.position); fo.add(fCore);
const fFill = new THREE.PointLight("#c8a8ff", 8, 10); fFill.position.set(0, 2.5, 1); fo.add(fFill); const fPL = new THREE.PointLight(PURPLE, 30, 25); fPL.position.set(1.5, 2, -15); fo.add(fPL);
const flies = []; srand(8); for (let i = 0; i < 60; i++) { const f = glowSprite(i % 3 ? "#d8b0ff" : "#ffffff", .07, .9); f.userData = { x: (rnd() - .5) * 10, y: .3 + rnd() * 3, z: 2 - rnd() * 18, ph: rnd() * 6 }; fo.add(f); flies.push(f); }
const renF = shinobi(fo, { shirt: "#1f2a50", pants: "#151a2e", hair: "#151018", skin: "#f2c9a0", band: "#2f5fa0" }); { const sc = rbox(.62, .16, .44, .06, "#e8792a"); sc.position.y = 1.03; renF.rig.add(sc); }
const friend = shinobi(fo, { shirt: "#2f4a2a", pants: "#1a2618", hair: "#6a3a1a", hairStyle: "bun", skin: "#c98f63", band: "#7a3a2a" });
const ghost = shinobi(fo, { shirt: "#0a080c", pants: "#050406", hair: "#0a080c", hairStyle: "long", skin: "#1a1420", scale: 1.6 }); ghost.root.traverse(m => { if (m.isMesh && m.material.transparent !== true) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = .85; } });

// ---------- void ----------
const vo = baseScene({ sky: ["#000000", "#07040e"], sun: .3, amb: .1 }); cineLights(vo, { key: "#6a5aa0", keyI: .3, rim: GOLD, rimI: 2.5, hemiSky: "#120a20", hemiGround: "#000" });
const renV = shinobi(vo, { shirt: "#1f2a50", pants: "#151a2e", hair: "#151018", skin: "#f2c9a0", band: "#2f5fa0" });
const giantEyes = []; for (const s of [-1, 1]) { const e = glowSprite(GOLD, 3, 0); e.position.set(s * 2.2, 5.2, -5.6); vo.add(e); const c = glowSprite("#ffffff", .9, 0); c.position.copy(e.position); vo.add(c); giantEyes.push(e, c); }
const giantShade = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: "#000000" })); giantShade.position.set(0, 5, -11); vo.add(giantShade);

// ---------- post + helpers ----------
const post = makePost(renderer, vil, cam, { bloom: [.55, .5, .78] });
const shots = []; const C = (p, l) => ({ p, l });
const shot = (t0, sc, from, to, update, o = {}) => shots.push({ t0, sc, from, to, update, focus: 4, ap: .003, shake: 0, fov: 40, ...o });
const pl = (c, x, z, ry = 0, y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); };
const tMaskOff = at("mask", "removed", 1) - .1, tKneel2 = at("power", "every", 2.8), tExplode = at("power", "exploded", .7), tGlow = at("glow", "eyes", .4), tDefeat = at("f3", "defeated", 5.1);
function village(t, { m = "purple", dadAt = [0, -1.4, 0], dadMask = true, renGlow = 0, renCol = PURPLE, kneelAll = true, leaderAt = null, walkZ = null, face = 0 } = {}) {
  mood(vil, m); vil.userData.bell.rotation.z = 0;
  embers.forEach(e => { const u = e.userData; e.visible = m !== "dawn"; e.position.set(u.x + Math.sin(t + u.ph) * .3, ((u.y + t * u.v) % 6), u.z); });
  crowd.forEach((c, i) => { pl(c, c.home[0], c.home[1], c.home[0] > 0 ? -1.3 : 1.3); const kn = walkZ === null ? kneelAll : c.home[1] > walkZ - 1.2; if (kn) kneel(c, t + i); else { pose(c, "idle", t + i); c.setExpr("shock"); } c.eyes(0); c.setExpr(kn ? "sad" : "shock"); });
  pl(ren, 0, 2.2, face); pose(ren, "idle", t); ren.eyes(renGlow, renCol);
  pl(dad, dadAt[0], dadAt[1], dadAt[2]); pose(dad, "idle", t); dadMask.visible = dadMask; dad.eyes(dadMask ? 0 : .55, PURPLE);
  if (leaderAt) { pl(leader, ...leaderAt); pose(leader, "point", t); leader.setExpr("angry"); } else leader.root.visible = false;
  domeV.userData.set(0); }
const dadMaskObj = dadMask;

// HOOK – everyone kneels except Ren (frame 1 = strongest image)
shot(0, vil, C([1.3, .85, 6.4], [0, 1.15, .4]), C([1.1, .82, 5.6], [0, 1.15, .4]), (lt, t) => { village(t, { dadAt: [.5, -1.2, 0] }); ren.setExpr("angry"); dadMaskObj.visible = true; }, { focus: 4.0, ap: .003, fov: 42 });
shot(at("hook", "everyone", 4) - .1, vil, C([.35, 1.05, 3.6], [0, 1.02, 2.2]), C([.3, 1.03, 3.3], [0, 1.02, 2.2]), (lt, t) => { village(t, {}); ren.setExpr("angry"); }, { focus: 1.3, ap: .006, fov: 32 });
// LOOP – masked stranger
shot(S.loop.start - .1, vil, C([.5, 1.35, .9], [0, 1.25, -1.4]), C([.4, 1.32, .5], [0, 1.27, -1.4]), (lt, t) => { village(t, {}); }, { focus: 2.2, ap: .006, fov: 30, shake: .004 });
// FOREST
shot(S.forest.start - .1, fo, C([1.6, 1.4, 6], [0, 1, -4]), C([1.2, 1.3, 4.6], [0, 1, -5]), (lt, t) => {
  pl(renF, -.5, 0, Math.PI); pose(renF, "walk", t); pl(friend, .6, .3, Math.PI); pose(friend, "walk", t + 1); renF.root.position.z = -lt * .3; friend.root.position.z = .3 - lt * .3; ghost.root.visible = false; renF.eyes(0); friend.eyes(0);
  flies.forEach(f => { const u = f.userData; f.position.set(u.x + Math.sin(t * .7 + u.ph) * .4, u.y + Math.sin(t + u.ph) * .2, u.z); }); fLight.scale.setScalar(6 + Math.sin(t * 3) * .4);
}, { focus: 5, ap: .003, fov: 45 });
shot(at("forest", "rens", 2.7) - .1, fo, C([-.2, 1.12, -.2], [.6, 1.08, -1.4]), C([-.15, 1.1, -.4], [.6, 1.1, -1.4]), (lt, t) => {
  pl(renF, -.5, -1.2, Math.PI * .9); pose(renF, "idle", t); pl(friend, .6, -1.4, -.4); pose(friend, "hold", t); friend.setExpr("sad"); renF.setExpr("smile"); ghost.root.visible = false;
  flies.forEach(f => { const u = f.userData; f.position.set(u.x + Math.sin(t * .7 + u.ph) * .4, u.y + Math.sin(t + u.ph) * .2, u.z); });
}, { focus: 1.3, ap: .006, fov: 32 });
shot(at("forest", "legends", 5.6) - .1, fo, C([0, .8, -6], [1.5, 2.6, -16]), C([0, .9, -7.5], [1.5, 2.8, -16]), (lt, t) => {
  renF.root.visible = friend.root.visible = false; pl(ghost, 1.5, -15.2, 0); pose(ghost, "idle", t); ghost.eyes(clamp(lt / 1.5), PURPLE); ghost.setExpr("angry");
  flies.forEach(f => { const u = f.userData; f.position.set(u.x + Math.sin(t * .7 + u.ph) * .4, u.y + Math.sin(t + u.ph) * .2, u.z); }); fLight.scale.setScalar(8 + Math.sin(t * 3) * .5);
}, { focus: 9, ap: .003, fov: 38, shake: .003 });
// GATE – dawn, alarm bells, figure at the gate, glowing eyes
shot(S.gate.start - .1, vil, C([-2.2, 3.6, -18.5], [-4, 4.4, -22]), C([-2.4, 3.8, -19.2], [-4, 4.4, -22]), (lt, t) => { village(t, { m: "dawn", kneelAll: false, dadAt: [0, -35, 0] }); crowd.forEach(c => { pose(c, "idle", t); c.setExpr("shock"); }); vil.userData.bell.rotation.z = Math.sin(t * 9) * .5; ren.root.visible = false; }, { focus: 4, fov: 40, shake: .012 });
shot(at("gate", "a", 2.6) - .1, vil, C([0, 1.6, -22], [0, 2.5, -35]), C([0, 1.6, -24], [0, 2.4, -35]), (lt, t) => { village(t, { m: "dawn", dadAt: [0, -34.5, 0], kneelAll: false }); crowd.forEach(c => c.root.visible = false); ren.root.visible = false; }, { focus: 11, ap: .002, fov: 38 });
shot(at("gate", "his", 5.1) - .1, vil, C([.3, 1.35, -32.6], [0, 1.25, -34.5]), C([.25, 1.33, -33.0], [0, 1.27, -34.5]), (lt, t) => { village(t, { m: "dawn", dadAt: [0, -34.5, 0], kneelAll: false }); crowd.forEach(c => c.root.visible = false); ren.root.visible = false; }, { focus: 1.9, ap: .006, fov: 28 });
// WALK – shinobi kneel as he passes
shot(S.walk.start - .1, vil, C([3.2, 2.6, -2], [0, 1, -10]), C([2.8, 2.4, -3], [0, 1, -8]), (lt, t) => { const z = lerp(-12, -4, clamp(lt / 4.6)); village(t, { m: "dawn", dadAt: [0, z, 0], walkZ: z }); pose(dad, "walk", t * .7); ren.root.visible = false; }, { focus: 9, ap: .002, fov: 45 });
shot(at("walk", "every", 1.6) - .1, vil, C([-1.2, 1.15, -6.2], [-2.0, 1.0, -8.1]), C([-1.3, 1.12, -6.6], [-2.0, .9, -8.1]), (lt, t) => {
  village(t, { m: "dawn", dadAt: [-.3, -6.5, -2.3], kneelAll: false }); const c = crowd.reduce((b, x) => Math.hypot(x.home[0] + 2, x.home[1] + 8) < Math.hypot(b.home[0] + 2, b.home[1] + 8) ? x : b, crowd[0]);
  pl(c, -2.0, -8.1, .6); if (t > at("walk", "dropped", 3.3)) { kneel(c, t); c.setExpr("sad"); } else { pose(c, "idle", t); c.setExpr("shock"); } ren.root.visible = false;
}, { focus: 2.2, ap: .005, fov: 34 });
// STOP – in front of Ren (over the shoulder)
shot(S.stop.start - .1, vil, C([-.95, 1.45, 3.8], [0, 1.25, .8]), C([-.85, 1.42, 3.5], [0, 1.27, .8]), (lt, t) => { village(t, { m: "dawn", dadAt: [0, .9, 0], face: Math.PI }); ren.setExpr("shock"); }, { focus: 2.6, ap: .004, fov: 34 });
shot(S.w1.start - .1, vil, C([.85, 1.38, 2.25], [0, 1.3, .9]), C([.75, 1.36, 2.05], [0, 1.31, .9]), (lt, t) => { village(t, { m: "dawn", dadAt: [0, .9, 0], face: Math.PI }); }, { focus: 1.4, ap: .007, fov: 28 });
// MASK – reveal father
shot(tMaskOff - .05, vil, C([.85, 1.38, 2.25], [0, 1.3, .9]), C([.75, 1.36, 2.05], [0, 1.31, .9]), (lt, t) => {
  const k = easeOut(clamp(lt / .9)); village(t, { face: Math.PI, m: "red", dadAt: [0, .9, 0], dadMask: true }); dadMaskObj.position.set(lerp(0, .5, k), lerp(.36, -.2, k), lerp(.38, .7, k)); dadMaskObj.rotation.set(0, k * .8, k * .5); dad.arms[1].rotation.set(-2.2 + k * .8, 0, .3); dad.eyes(k * .55, PURPLE); dad.setExpr("closed");
  if (k >= 1) dadMaskObj.visible = false;
}, { focus: 1.5, ap: .006, fov: 30 });
shot(at("mask", "it", 1.6) - .1, vil, C([.85, 1.38, 2.25], [0, 1.3, .9]), C([.75, 1.36, 2.05], [0, 1.31, .9]), (lt, t) => { village(t, { face: Math.PI, m: "red", dadAt: [0, .9, 0], dadMask: false }); dadMaskObj.visible = false; dad.setExpr("smile"); }, { focus: 1.9, ap: .006, fov: 32 });
shot(S.r1.start - .1, vil, C([-.8, 1.18, .95], [0, 1.12, 2.0]), C([-.72, 1.16, 1.1], [0, 1.12, 2.0]), (lt, t) => { village(t, { face: Math.PI, m: "red", dadAt: [0, .9, 0], dadMask: false }); dadMaskObj.visible = false; ren.setExpr("shock"); }, { focus: 1.2, ap: .007, fov: 30 });
shot(S.f1.start - .1, vil, C([.85, 1.38, 2.25], [0, 1.3, .9]), C([.75, 1.36, 2.05], [0, 1.31, .9]), (lt, t) => { village(t, { face: Math.PI, m: "red", dadAt: [0, .9, 0], dadMask: false }); dadMaskObj.visible = false; dad.setExpr("smile"); }, { focus: 1.25, ap: .007, fov: 28 });
// LEADER
shot(S.l1.start - .1, vil, C([3.2, 1.6, 5.6], [0, 1.1, 1.6]), C([2.8, 1.5, 5.0], [0, 1.1, 1.6]), (lt, t) => { village(t, { face: Math.PI, m: "red", dadAt: [0, .9, 0], dadMask: false, leaderAt: [1.4, lerp(6, 3.6, easeOut(clamp(lt / 1.2))), -2.6] }); dadMaskObj.visible = false; ren.root.rotation.y = lerp(Math.PI, Math.PI * .5, clamp(lt)); ren.setExpr("shock"); }, { focus: 4.5, ap: .003, fov: 42 });
shot(at("l1", "that", 3.2) - .1, vil, C([.9, 1.25, 2.4], [1.4, 1.32, 3.6]), C([.95, 1.24, 2.6], [1.4, 1.33, 3.6]), (lt, t) => { village(t, { face: Math.PI, m: "red", dadAt: [0, .9, 0], dadMask: false, leaderAt: [1.4, 3.6, -2.6] }); dadMaskObj.visible = false; leader.root.lookAt(0, 0, 0); pose(leader, "point", t); }, { focus: 1.3, ap: .006, fov: 40, shake: .006 });
shot(S.r2.start - .1, vil, C([-.8, 1.18, .95], [0, 1.12, 2.0]), C([-.72, 1.16, 1.1], [0, 1.12, 2.0]), (lt, t) => { village(t, { face: Math.PI, m: "red", dadAt: [0, .9, 0], dadMask: false }); dadMaskObj.visible = false; ren.setExpr("sad"); }, { focus: 1.2, ap: .007, fov: 30 });
shot(S.f2.start - .1, vil, C([.85, 1.38, 2.25], [0, 1.3, .9]), C([.75, 1.36, 2.05], [0, 1.31, .9]), (lt, t) => { village(t, { face: Math.PI, m: "red", dadAt: [0, .9, 0], dadMask: false }); dadMaskObj.visible = false; dad.setExpr("sad"); dad.head.rotation.x = .3; }, { focus: 1.3, ap: .007, fov: 28 });
// POWER – explosion
shot(tExplode - .15, vil, C([4.5, 2.2, 7.5], [0, 1.2, 1]), C([5.5, 3.2, 9.5], [0, 1.4, 1]), (lt, t) => {
  village(t, { m: "purple", dadAt: [0, .9, 0], dadMask: false, leaderAt: [1.4, 3.6, -2.6] }); dadMaskObj.visible = false; dad.eyes(1, PURPLE); pose(dad, "shrug", t);
  const k = easeOut(clamp(lt / 1.6)); domeV.position.set(0, 0, .9); domeV.userData.set(1); domeV.scale.setScalar(.5 + k * 9);
  if (t > tKneel2) { kneel(leader, t); leader.setExpr("sad"); }
}, { focus: 8, ap: .002, fov: 45, shake: .05 });
shot(at("power", "except", 4.8) - .1, vil, C([.4, .55, 4.2], [0, 1.2, 2.2]), C([.35, .5, 3.8], [0, 1.25, 2.2]), (lt, t) => { village(t, { m: "purple", dadAt: [0, .9, 0], dadMask: false, leaderAt: [1.4, 3.6, -2.6] }); dadMaskObj.visible = false; kneel(leader, t); ren.setExpr("angry"); dad.eyes(1, PURPLE); }, { focus: 2, ap: .004, fov: 36, shake: .01 });
// GLOW – Ren's eyes
shot(S.glow.start - .1, vil, C([.25, 1.08, 3.55], [0, 1.08, 2.2]), C([.2, 1.07, 3.3], [0, 1.08, 2.2]), (lt, t) => { village(t, { m: "purple", dadAt: [0, .9, 0], dadMask: false, renGlow: easeOut(clamp((t - tGlow) / .9)), kneelAll: true }); dadMaskObj.visible = false; ren.setExpr("angry"); }, { focus: 1.1, ap: .008, fov: 28, shake: .004 });
shot(S.f3.start - .1, vil, C([.85, 1.38, 2.25], [0, 1.3, .9]), C([.75, 1.36, 2.05], [0, 1.31, .9]), (lt, t) => { village(t, { face: Math.PI, m: "purple", dadAt: [0, .9, 0], dadMask: false, renGlow: 1 }); dadMaskObj.visible = false; dad.setExpr("shock"); dad.eyes(.8, PURPLE); }, { focus: 1.3, ap: .007, fov: 28 });
shot(at("f3", "you", 1, 0) - .1, vil, C([1.7, 1.3, 1.55], [0, 1.22, 1.55]), C([1.55, 1.28, 1.55], [0, 1.22, 1.55]), (lt, t) => { village(t, { face: Math.PI, m: "purple", dadAt: [0, .9, 0], dadMask: false, renGlow: 1 }); dadMaskObj.visible = false; dad.setExpr("sad"); dad.arms[1].rotation.set(-1.4, 0, -.3); ren.setExpr("angry"); }, { focus: 2.2, ap: .005, fov: 34 });
shot(at("f3", "you", 3, 1) - .1, vil, C([.25, 1.08, 3.6], [0, 1.08, 2.2]), C([.15, 1.07, 3.2], [0, 1.08, 2.2]), (lt, t) => {
  const g = clamp((t - tDefeat) / .5); village(t, { m: g > .5 ? "void" : "purple", dadAt: [0, .9, 0], dadMask: false, renGlow: 1, renCol: g > .5 ? GOLD : PURPLE }); dadMaskObj.visible = false; ren.setExpr("angry");
}, { focus: 1.0, ap: .008, fov: 26, shake: .006 });
// VOICE / DARK – void, something awakens
shot(S.voice.start - .1, vo, C([0, 1.05, 3.4], [0, 1.2, 0]), C([0, 1.1, 2.6], [0, 1.4, 0]), (lt, t) => { pl(renV, 0, 0, 0); pose(renV, "idle", t); renV.eyes(1, GOLD); renV.setExpr("angry"); giantEyes.forEach(e => e.material.opacity = 0); }, { focus: 2.8, ap: .004, fov: 36 });
shot(S.dark.start - .1, vo, C([0, 1.4, 6], [0, 3, -6]), C([0, 1.6, 7.5], [0, 3.6, -6]), (lt, t) => { pl(renV, 0, 0, Math.PI); pose(renV, "idle", t); renV.eyes(1, GOLD); const k = easeOut(clamp(lt / 1.2)); giantEyes.forEach((e, i) => { e.material.opacity = k * (i % 2 ? 1 : .95); e.scale.set((i % 2 ? .9 : 3) * (1 + k * .2), (i % 2 ? .9 : 3) * (.15 + k * .85), 1); }); }, { focus: 6, ap: .002, fov: 42, shake: .008 });
// CTA – wide: Ren standing with golden eyes, everyone kneeling
shot(S.cta.start - .15, vil, C([1.1, .9, 5.2], [0, 1.15, .6]), C([1.6, 1.6, 7.4], [0, 1.1, .4]), (lt, t) => { village(t, { m: "purple", dadAt: [.6, .2, 0], dadMask: false, renGlow: 1, renCol: GOLD }); dadMaskObj.visible = false; kneel(dad, t, .2); dad.setExpr("shock"); }, { focus: 7, ap: .002, fov: 42 });
shots.sort((a, b) => a.t0 - b.t0);

const allC = [ren, dad, leader, renF, friend, ghost, renV, ...crowd];
function draw(t) {
  let i = 0; while (i + 1 < shots.length && shots[i + 1].t0 <= t) i++;
  const s = shots[i], t1 = i + 1 < shots.length ? shots[i + 1].t0 : TOTAL, k = ease((t - s.t0) / Math.max(.01, t1 - s.t0));
  const fv = s.fov <= 34 ? 36 : s.fov; if (cam.fov !== fv) { cam.fov = fv; cam.updateProjectionMatrix(); }
  const L = v3(s.from.l).lerp(v3(s.to.l), k); cam.position.copy(v3(s.from.p).lerp(v3(s.to.p), k));
  if (s.fov <= 34) { const d = cam.position.clone().sub(L), D = lerp(2.45, 2.2, k); if (d.length() < D) cam.position.copy(L).add(d.setLength(D)); }
  cam.lookAt(L); shake(cam, t, s.shake);
  allC.forEach(c => { c.root.rotation.x = 0; c.root.rotation.z = 0; c.head.rotation.set(0, 0, 0); });
  dadMaskObj.visible = true; dadMaskObj.position.set(0, .36, .38); dadMaskObj.rotation.set(0, 0, 0);
  s.update(t - s.t0, t);
  if (s.sc === vil) crowd.forEach(c => { if (Math.hypot(c.root.position.x - cam.position.x, c.root.position.z - cam.position.z) < 1.1) c.root.visible = false; });
  post.render(s.sc, s.focus, s.ap);
}

// ---------- overlays ----------
const KEY = new Set(["shinobi", "knees", "ren", "mask", "purple", "forest", "warrior", "sealed", "alarm", "glowing", "eyes", "father", "dad", "kingdom", "protect", "exploded", "glow", "impossible", "power", "defeated", "awake", "voice"]);
const SPEAKER = { w1: "THE STRANGER", r1: "REN", f1: "FATHER", l1: "VILLAGE LEADER", r2: "REN", f2: "FATHER", f3: "FATHER", dark: "???" };
const capsEl = document.getElementById("caps"); const tl = gsap.timeline({ paused: true }); let prev = null;
CAPS.forEach(c => { if (c.t0 < 3.9) return; const d = document.createElement("div"); d.className = "cap"; d.innerHTML = c.text.split(" ").map(w => KEY.has(norm(w)) ? `<span class="hk">${w}</span>` : w).join(" "); capsEl.appendChild(d);
  tl.set(d, { opacity: 0 }, 0); tl.fromTo(d, { opacity: 1, scale: .86 }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(3)", immediateRender: false }, c.t0); tl.set(d, { opacity: 0 }, c.t1); if (prev) tl.set(prev, { opacity: 0 }, c.t0); prev = d; });
const root = document.getElementById("root");
Object.entries(SPEAKER).forEach(([id, who]) => { const d = document.createElement("div"); d.className = "spk" + (id === "dark" ? " gold" : ""); d.textContent = who; root.appendChild(d);
  tl.fromTo(d, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .15, immediateRender: false }, S[id].start - .05); tl.set(d, { opacity: 0 }, S[id].end + .1); });
const glitch = (x, d = .22) => { tl.fromTo("#glitch", { opacity: .9 }, { opacity: 0, duration: d, ease: "steps(4)", immediateRender: false }, x); tl.fromTo("#gl", { x: -18 }, { x: 0, duration: d, ease: "steps(5)", immediateRender: false }, x); };
[S.loop.start, S.forest.start, S.gate.start, tMaskOff, tExplode, tDefeat, S.dark.start].forEach(x => glitch(x));
[tExplode, tGlow + .5, S.dark.start + .2].forEach(x => tl.fromTo("#flash", { opacity: .7 }, { opacity: 0, duration: .35, immediateRender: false }, x));
tl.fromTo("#hook", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: .2, ease: "back.out(2.5)", immediateRender: false }, 0); tl.set("#hook", { opacity: 0 }, 3.9);
tl.fromTo("#q", { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .3, ease: "back.out(2.5)", immediateRender: false }, S.cta.start);
tl.fromTo("#follow", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .3, ease: "back.out(2)", immediateRender: false }, S.cta.end + .2);
const clock = { t: 0 }; tl.to(clock, { t: TOTAL, duration: TOTAL, ease: "none", onUpdate: () => draw(clock.t) }, 0);
window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl; tl.seek(0); draw(0);
