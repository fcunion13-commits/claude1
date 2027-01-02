// "You're so f*cking geeked" – full episode (ElevenLabs voices, clay style) (round clay heads, 3D eyes, heavy lids, puppy sidekick, word captions, stamps).
import { THREE, W, H, clamp, lerp, ease, easeOut, v3, srand, rnd, mat, rbox, box, canvasTex, pose, baseScene, house, tree } from "../../../.claude/skills/tiktok-in-this-town/scripts/lib3d.js";
import { cineLights, makePost, shake, woodTex, texMat, fabricTex } from "../../../.claude/skills/tiktok-in-this-town/scripts/look2.js";
import { makeClay, clayCurls, clayBuzz, makeDog, clayMat, bucketHat, nameTag, alive, contactShadow, product, shelfUnit, fridge, poster, fxBurst } from "../../../.claude/skills/tiktok-in-this-town/scripts/toon.js";

const TOTAL = window.TOTAL;
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const cam = new THREE.PerspectiveCamera(38, W / H, .05, 300);
const GREEN = "#1f9a5a";
const ME = { skin: "#f0b48a", shirt: "#f2b81e", pants: "#2a4aa0", shoes: "#f4f4f4", hoodie: true, blinkSeed: 0, red: true, iris: ["#2a5a2a", "#9ad87a"], browCol: "#7a2a14" };
const BOSS = { skin: "#f2c8a0", shirt: "#f4f4f2", pants: "#24304a", shoes: "#2a2a2a", blinkSeed: 1.3, iris: ["#2a1a10", "#7a5030"] };
const BUD = { skin: "#9a5a34", shirt: "#7a4ad8", pants: "#5a3ab8", shoes: "#f4f4f4", blinkSeed: 2.1, iris: ["#1a0c06", "#6a4020"] };
function mkMe(sc) { const c = makeClay(ME); clayCurls(c, "#b8401c", "#d0542a"); sc.add(c.root); contactShadow(c.root, 1.1, .9); return c; }
function mkBoss(sc) { const c = makeClay(BOSS); clayBuzz(c, "#2a1a14"); const stripe = box(.57, .12, .37, GREEN); stripe.position.y = .82; c.rig.add(stripe);
  const tie = box(.08, .34, .03, "#d8282a"); tie.position.set(0, .8, .2); c.rig.add(tie); nameTag(c, "BOSS"); sc.add(c.root); contactShadow(c.root, 1.1, .9); return c; }
function mkBud(sc) { const c = makeClay(BUD); bucketHat(c, "#f0c030"); c.head.children.slice(-4).forEach(m => m.position.y += .02); sc.add(c.root); return c; }
const EXTRA = [{ skin: "#f2c9a0", shirt: "#e63946", pants: "#2b2d42" }, { skin: "#8d5a3b", shirt: "#2a9df4", pants: "#3a3a44" }, { skin: "#f7d7b8", shirt: "#06d6a0", pants: "#264653" }, { skin: "#c98f63", shirt: "#ffd23f", pants: "#2b2d42" }, { skin: "#e0ac7e", shirt: "#9b5de5", pants: "#1f2937" }];

const S = window.SEG;
// ================= EP2: the driving test =================
const sc = baseScene({ sky: ["#7cc4ff", "#e6f6ff"], sun: 1.9, amb: .95 }); cineLights(sc, { key: "#fff0d8", keyI: 1.6, rim: "#cfe6ff", rimI: 1.3, amb: .95, hemiSky: "#cfe8ff", hemiGround: "#8a9a6a", keyPos: [6, 10, 8] });
const tex = (w, h, d) => canvasTex(w, h, d);
{ const grass = new THREE.Mesh(new THREE.PlaneGeometry(200, 400), mat("#7ac25a")); grass.rotation.x = -Math.PI / 2; grass.position.set(0, -.01, 90); grass.receiveShadow = true; sc.add(grass);
  const asT = tex(128, 128, (g) => { g.fillStyle = "#5a5c62"; g.fillRect(0, 0, 128, 128); srand(4); for (let i = 0; i < 260; i++) { g.fillStyle = rnd() > .5 ? "#626469" : "#535559"; g.fillRect(rnd() * 128, rnd() * 128, 2, 2); } }); asT.wrapS = asT.wrapT = THREE.RepeatWrapping; asT.repeat.set(4, 100);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(12, 300), new THREE.MeshStandardMaterial({ map: asT, roughness: .9 })); road.rotation.x = -Math.PI / 2; road.position.set(0, .005, 90); road.receiveShadow = true; sc.add(road);
  for (let z = -58; z < 240; z += 5) { const l = box(.18, .01, 2.4, "#f2c230"); l.position.set(0, .02, z); sc.add(l); }
  for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 300), mat("#d8d4cc")); side.rotation.x = -Math.PI / 2; side.position.set(s * 7.6, .03, 90); side.receiveShadow = true; sc.add(side); const curb = box(.25, .16, 300, "#bdb8ae"); curb.position.set(s * 6.05, .08, 90); sc.add(curb); }
  for (let z = -20, i = 0; z < 170; z += 13, i++) for (const s of [-1, 1]) { if (s < 0 && z > -8 && z < 14) continue; house(sc, s * 15, z + (s > 0 ? 6 : 0), { wall: ["#f4c08a", "#e8a0a0", "#a8c8e8", "#f0e0a0", "#c8e8b0", "#e8c0f0", "#b0e0e0"][(i * 3 + (s > 0 ? 2 : 0)) % 7], roof: ["#c0402a", "#5a6a8a", "#8a4a2a"][i % 3], h: 4.6, w: 5, d: 5, ry: s < 0 ? Math.PI / 2 : -Math.PI / 2 }); }
  for (let z = -30, i = 0; z < 170; z += 9, i++) for (const s of [-1, 1]) tree(sc, s * (10.5 + (i % 2) * .6), z + (s > 0 ? 4 : 0), .9 + (i % 3) * .12);
  // test centre
  const tc = new THREE.Group(); tc.position.set(-13, 0, 3); sc.add(tc); const wall = rbox(6, 4.2, 12, .2, "#ecebe4"); wall.position.y = 2.1; tc.add(wall); const band = box(6.1, .7, 12.1, "#2f6fd8"); band.position.y = 3.6; tc.add(band);
  const signT = tex(600, 120, (g) => { g.fillStyle = "#2f6fd8"; g.fillRect(0, 0, 600, 120); g.fillStyle = "#fff"; g.font = "900 62px Inter"; g.textAlign = "center"; g.fillText("DRIVING TEST CENTER", 300, 84); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(10, 2), new THREE.MeshBasicMaterial({ map: signT })); sg.rotation.y = Math.PI / 2; sg.position.set(3.08, 3.6, 0); tc.add(sg);
  const door = box(.1, 2.4, 1.8, "#3a5a7a"); door.position.set(3.02, 1.2, 0); tc.add(door); for (const z of [-3.6, 3.6]) { const w = box(.1, 1.4, 2.4, "#9fd3ff"); w.position.set(3.02, 1.7, z); tc.add(w); }
  for (let i = 0; i < 7; i++) { const cone = new THREE.Mesh(new THREE.ConeGeometry(.22, .6, 16), mat("#ff7a1a")); cone.position.set(-7.2 + (i % 2) * .3, .33, -6 + i * 2.4); sc.add(cone); const st = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .08, 16), mat("#fff")); st.position.set(cone.position.x, .4, cone.position.z); sc.add(st); }
  for (const z of [-14, 20, 44, 80, 110]) { const p = box(.12, 4, .12, "#4a4a50"); p.position.set(-6.5, 2, z); sc.add(p); const h = box(.9, .12, .25, "#4a4a50"); h.position.set(-6.1, 4, z); sc.add(h); } }

// ---------- the student car ----------
const car = new THREE.Group(); sc.add(car); const wheels = [];
const paint = clayMat("#62b0ea"), dark = clayMat("#2a2e38"), seatM = new THREE.MeshStandardMaterial({ map: fabricTex("#3a3e4a", { seam: true }), roughness: .95 });
{ const body = rbox(2.7, .62, 5.2, .28, paint); body.position.y = .56; car.add(body); const hood = rbox(2.5, .2, 1.6, .1, paint); hood.position.set(0, .9, 1.75); car.add(hood); const trunk = rbox(2.5, .2, 1.0, .1, paint); trunk.position.set(0, .9, -2.15); car.add(trunk);
  for (const [x, z] of [[-1.25, 1.6], [1.25, 1.6], [-1.25, -1.65], [1.25, -1.65]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .32, 22), dark); w.rotation.z = Math.PI / 2; w.position.set(x, .42, z); car.add(w); wheels.push(w); const hub = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .34, 14), mat("#d8d8dc")); hub.rotation.z = Math.PI / 2; hub.position.copy(w.position); car.add(hub); }
  for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), mat("#fff8d8", { emissive: "#fff2b0", emissiveIntensity: .6 })); hl.scale.z = .5; hl.position.set(s * .85, .72, 2.62); car.add(hl); const tl = box(.4, .16, .06, "#e63946"); tl.position.set(s * .9, .8, -2.62); car.add(tl);
    const mir = rbox(.28, .2, .1, .04, paint); mir.position.set(s * 1.45, 1.2, .95); car.add(mir);
    for (const [z, tilt] of [[1.0, .35], [-.75, 0], [-2.2, -.3]]) { const p = box(.1, 1.35, .12, "#4a9ad8"); p.position.set(s * 1.2, 1.55, z); p.rotation.x = tilt; car.add(p); } }
  const roof = car.userData.roof = rbox(2.5, .12, 3.0, .06, paint); roof.position.set(0, 2.24, -.6); car.add(roof);
  const rsT = tex(300, 100, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 300, 100); g.fillStyle = "#e63946"; g.font = "900 40px Inter"; g.textAlign = "center"; g.fillText("STUDENT", 150, 46); g.fillText("DRIVER", 150, 88); });
  const rs = car.userData.rs = rbox(1.1, .38, .14, .04, "#fff"); rs.position.set(0, 2.5, .1); car.add(rs); for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .33), new THREE.MeshBasicMaterial({ map: rsT })); p.position.set(0, 2.5, .1 + s * .075); if (s < 0) p.rotation.y = Math.PI; car.add(p); }
  const plT = tex(200, 64, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 200, 64); g.strokeStyle = "#2a2e38"; g.lineWidth = 6; g.strokeRect(3, 3, 194, 58); g.fillStyle = "#2a2e38"; g.font = "900 40px Inter"; g.textAlign = "center"; g.fillText("L-2GKD", 100, 46); });
  const pl_ = new THREE.Mesh(new THREE.PlaneGeometry(.7, .22), new THREE.MeshBasicMaterial({ map: plT })); pl_.position.set(0, .5, 2.61); car.add(pl_);
  const dash = rbox(2.4, .2, .5, .08, dark); dash.position.set(0, .92, 1.0); car.add(dash);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.24, .045, 10, 28), dark); wheel.position.set(.6, 1.08, .72); wheel.rotation.x = -.5; car.add(wheel); car.userData.wheel = wheel; const col = box(.06, .06, .35, "#2a2e38"); col.position.set(.6, .98, .88); col.rotation.x = -.5; car.add(col);
  const rvm = car.userData.rvm = rbox(.4, .14, .06, .03, dark); rvm.position.set(0, 2.05, .85); car.add(rvm);
  for (const x of [-.62, .62]) { const bk = rbox(.95, 1.05, .22, .1, seatM); bk.position.set(x, 1.1, -.42); car.add(bk); const hr = rbox(.5, .3, .18, .08, seatM); hr.position.set(x, 1.78, -.44); car.add(hr); }
  const bench = rbox(2.3, .5, .9, .1, seatM); bench.position.set(0, .95, -1.55); car.add(bench); const bb = rbox(2.3, 1.2, .22, .1, seatM); bb.position.set(0, 1.5, -2.0); car.add(bb);
  contactShadow(car, 3.2, 5.8, .5); car.userData.signs = car.children.filter(c => Math.abs(c.position.y - 2.5) < .01); }
function carPose(t) { let x = -2.2, z = 0, ry = 0, bob = 0; const d0 = S.s6.start - .1, p0 = S.s8.start - .1, p1 = S.s9.start - .1, e0 = S.s17.start - .15;
  if (t >= d0 && t < p0) { const u = t - d0; z = u < 1 ? 4.5 * u * u : 4.5 + 9 * (u - 1); bob = .015; }
  else if (t >= p0 && t < p1) { const u = (t - p0) / (p1 - p0), w = Math.sin(u * Math.PI * 7); x = lerp(-2.6, -4.2, clamp(u * 1.4)) + w * .3; z = 61 + w * 1.4; ry = w * .2; }
  else if (t >= p1 && t < e0) { x = -4.2; z = 61; }
  else if (t >= e0) { const u = t - e0; x = lerp(-4.2, -2.2, clamp(u)); z = 61 + 3.2 * u * u; ry = u < 1 ? .18 * Math.sin(u * Math.PI) : 0; bob = .015; }
  car.position.set(x, Math.abs(Math.sin(t * 13)) * bob, z); car.rotation.set(0, ry, 0); wheels.forEach(w => w.rotation.x = z * 1.3); car.updateMatrixWorld(true); }
const parked = (z, c) => { const g = new THREE.Group(); g.position.set(-4.2, 0, z); sc.add(g); const b = rbox(2.5, .7, 4.8, .28, clayMat(c)); b.position.y = .6; g.add(b); const top = rbox(2.2, .75, 2.4, .25, clayMat(c)); top.position.set(0, 1.25, -.3); g.add(top); const gl = rbox(2.24, .5, 2.2, .2, mat("#9fd3ff")); gl.position.set(0, 1.3, -.3); g.add(gl);
  for (const [x, zz] of [[-1.2, 1.5], [1.2, 1.5], [-1.2, -1.5], [1.2, -1.5]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .3, 18), dark); w.rotation.z = Math.PI / 2; w.position.set(x, .4, zz); g.add(w); } contactShadow(g, 3, 5.4, .45); };
parked(54.6, "#e63946"); parked(67.6, "#ffd23f");

// ---------- cast ----------
const me = makeClay(ME); clayCurls(me, "#b8401c", "#d0542a"); car.add(me.root);
const kyle = makeClay({ skin: "#f7d2b0", shirt: "#3a8ad8", pants: "#2b2d42", shoes: "#333", blinkSeed: .5, iris: ["#1a2a4a", "#5a8ad8"] }); clayBuzz(kyle, "#e0b040"); { const gm = clayMat("#1e1e24", .4); for (const s of [-1, 1]) { const g2 = new THREE.Mesh(new THREE.TorusGeometry(.14, .018, 8, 24), gm); g2.position.set(s * .16, .44, .49); kyle.head.add(g2); } const br = box(.1, .02, .02, "#1e1e24"); br.position.set(0, .45, .52); kyle.head.add(br); } car.add(kyle.root);
const boss = mkBoss(sc);
const vest = makeClay({ skin: "#c98f63", shirt: "#ff9f1c", pants: "#2b2d42", shoes: "#333", blinkSeed: 1.7, iris: ["#1a0c06", "#6a4020"] }); clayBuzz(vest, "#1a1410"); { const st = box(.62, .06, .4, "#f4f4f4"); st.position.y = .62; vest.rig.add(st); } sc.add(vest.root);
const dog = makeDog(); dog.scale.setScalar(.66); car.add(dog);
const sweatFx = fxBurst(car, "sweat", 7), qFx = fxBurst(car, "q", 3), heartFx = fxBurst(car, "heart", 7), starFx = fxBurst(car, "star", 10), tearFx = fxBurst(car, "sweat", 8);
// clipboard (form -> frog)
const formDraw = (frog) => (g) => { g.fillStyle = "#fbfaf2"; g.fillRect(0, 0, 256, 340); g.fillStyle = "#2a2e38"; g.font = "900 24px Inter"; g.textAlign = "center"; g.fillText("DRIVING TEST", 128, 40); g.font = "700 15px Inter"; g.textAlign = "left";
  ["Mirrors", "Signals", "Speed", "Parking"].forEach((t, i) => { g.fillStyle = "#555"; g.fillText(t, 48, 78 + i * 26); g.strokeStyle = "#888"; g.lineWidth = 2; g.strokeRect(20, 65 + i * 26, 16, 16); });
  if (!frog) { g.strokeStyle = "#bbb"; for (let y = 200; y < 330; y += 22) { g.beginPath(); g.moveTo(20, y); g.lineTo(236, y); g.stroke(); } return; }
  g.lineWidth = 6; g.strokeStyle = "#1e7a2e"; g.fillStyle = "#7ad06a"; g.beginPath(); g.ellipse(128, 262, 82, 56, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  for (const x of [92, 164]) { g.fillStyle = "#7ad06a"; g.beginPath(); g.arc(x, 212, 26, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, 210, 16, 0, Math.PI * 2); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.arc(x + 3, 212, 8, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "#1e5a24"; g.beginPath(); g.arc(128, 262, 40, .2, Math.PI - .2); g.stroke(); g.fillStyle = "#ff8fab"; g.beginPath(); g.arc(80, 272, 10, 0, 7); g.fill(); g.beginPath(); g.arc(176, 272, 10, 0, 7); g.fill(); };
const formA = tex(256, 340, formDraw(false)), formB = tex(256, 340, formDraw(true));
const clip = new THREE.Group(); car.add(clip); { const bd = rbox(.42, .56, .025, .02, texMat(woodTex("#b07a44"))); clip.add(bd); const pap = new THREE.Mesh(new THREE.PlaneGeometry(.38, .5), new THREE.MeshStandardMaterial({ map: formA, roughness: .9 })); pap.position.z = .016; pap.position.y = -.015; clip.add(pap); clip.userData.pap = pap; const cl = rbox(.16, .06, .04, .01, mat("#c8c8cc", { metalness: .7, roughness: .3 })); cl.position.set(0, .26, .03); clip.add(cl); }
const setClip = (frog, p = [-.6, 1.02, .5], r = [-1.05, 0, 0]) => { clip.visible = true; clip.userData.pap.material.map = frog ? formB : formA; clip.position.set(...p); clip.rotation.set(...r); };
// license cards
const lic = ["KYLE", "DOG", "BOSS"].map((n, i) => { const t = tex(240, 150, (g) => { g.fillStyle = "#dff0ff"; g.fillRect(0, 0, 240, 150); g.fillStyle = "#2f6fd8"; g.fillRect(0, 0, 240, 34); g.fillStyle = "#fff"; g.font = "900 20px Inter"; g.fillText("DRIVER LICENSE", 14, 24); g.fillStyle = ["#f7d2b0", "#b8763e", "#f2c8a0"][i]; g.beginPath(); g.arc(56, 92, 36, 0, 7); g.fill(); g.fillStyle = "#1a2a4a"; g.font = "900 30px Inter"; g.fillText(n, 110, 90); g.fillStyle = "#1f9a5a"; g.font = "900 22px Inter"; g.fillText("PASSED ✔", 110, 124); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .39), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); car.add(m); return m; });

// ---------- helpers ----------
const WORDS = window.WORDS; const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
const at = (seg, w, fb = 0, n = 0) => { const s = S[seg]; const xs = WORDS.filter(q => q.seg === seg && norm(q.w).startsWith(w)); const x = xs[n]; return x ? x.t0 : s.start + fb; };
const talk = (seg, t) => (S[seg] && t >= S[seg].start && t <= S[seg].end) ? 1 : 0;
const pl = (c, x, z, ry = 0, y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); };
const seat = (c, x, z, t, y = .1) => { pl(c, x, z, 0, y); pose(c, "sit", t); c.rig.position.y = -.12; c.legs.forEach(l => l.rotation.x = -1.4); };
const frontSeats = (t) => { seat(me, -.62, -.12, t); seat(kyle, .62, -.12, t); me.arms.forEach((a, i) => a.rotation.set(-1.05, 0, (i ? 1 : -1) * .12)); me.hands("grab"); kyle.arms.forEach((a, i) => a.rotation.set(-1.25, 0, (i ? -1 : 1) * .1)); kyle.hands("grab"); };
const dogBack = (t, x = -.35) => { dog.visible = true; dog.position.set(x, 1.2, -1.5); dog.rotation.set(0, 0, 0); dog.tick(t); };
const shaky = (c, t, a = .012) => { c.rig.position.x += Math.sin(t * 57) * a; c.head.rotation.z += Math.sin(t * 43) * a * 2; };
const post = makePost(renderer, sc, cam, { bloom: [.2, .35, .9] });
const shots = []; const C = (p, l) => ({ p, l });
const shot = (t0, from, to, update, o = {}) => shots.push({ t0, from, to, update, focus: 2.5, ap: .003, shake: 0, rel: true, ...o });
function reset(t) { [me, kyle].forEach(c => c.root.visible = true); boss.root.visible = false; vest.root.visible = false; clip.visible = false; lic.forEach(m => m.visible = false); dog.visible = true; car.add(boss.root); car.userData.wheel.rotation.z = 0; car.userData.roof.visible = car.userData.rvm.visible = true; car.userData.signs.forEach(m => m.visible = true);
  frontSeats(t); dogBack(t); dog.f({ open: .8 }); me.f({ red: true, open: .5, mouth: "smile" }); kyle.f({ open: 1, mouth: "wobble", brow: -.6, tiny: true }); }
const W_ = (id) => S[id];

// s1 – hook: geeked in the passenger seat
shot(0, C([-.5, 1.38, 2.2], [-.62, 1.28, -.1]), C([-.52, 1.36, 1.95], [-.62, 1.28, -.1]), (lt, t) => { alive(me, t, 1); me.f({ red: true, open: .5, mouth: "open", look: [.3, .05] }); me.tick(t); kyle.tick(t); setClip(false); clip.visible = false; }, { focus: 2.1, ap: .006, shake: .004 });
shot(at("s1", "and", 1.8) - .05, C([-9, 3.2, 9], [-4, 1.3, 0]), C([-8.2, 2.8, 8], [-4, 1.3, 0]), (lt, t) => { me.f({ red: true, open: .5, mouth: "smile" }); me.tick(t); kyle.tick(t); shaky(kyle, t); }, { rel: false, focus: 9 });
// s2 – passenger seat, clipboard handed in
shot(S.s2.start - .1, C([-2.4, 1.9, 5.0], [-1.0, 1.35, -.1]), C([-2.2, 1.85, 4.6], [-1.0, 1.35, -.1]), (lt, t) => { const k = t > at("s2", "someone", 2.2); vest.root.visible = true; car.add(vest.root); pl(vest, -2.5, 1.6, -Math.PI / 2 - .5 + Math.PI); pose(vest, "idle", t); vest.arms[1].rotation.set(-1.5, 0, .2); vest.hands("relax", "grab"); vest.f({ open: .8, mouth: "smile" }); vest.tick(t);
  me.f({ red: true, open: .5, mouth: "smile", look: [-.4, 0] }); me.tick(t); kyle.tick(t); shaky(kyle, t); if (k) { setClip(false); starFx(at("s2", "clipboard", 3), t, [-.6, 1.3, .6], .14, .6); } }, { lift: 0, focus: 3.6 });
// s3 – the guy at the wheel is shaking
shot(S.s3.start - .1, C([.72, 1.42, 2.35], [.62, 1.3, -.1]), C([.7, 1.41, 2.15], [.62, 1.3, -.1]), (lt, t) => { kyle.f({ open: 1, mouth: "wobble", brow: -.7, tiny: true, look: [-.5, 0] }); kyle.tick(t); shaky(kyle, t, .02); sweatFx(S.s3.start + .3, t, [.95, 1.9, .25], .1, .6); setClip(false); me.tick(t); }, { focus: 2.2, ap: .006 });
// e1 – should I start the engine?
shot(S.e1.start - .1, C([.2, 1.5, 3.6], [0, 1.28, -.2]), C([.15, 1.48, 3.3], [0, 1.28, -.2]), (lt, t) => { kyle.f({ open: 1, mouth: "wobble", brow: -.7, tiny: true, look: [-.6, 0] }); kyle.tick(t, talk("e1", t)); shaky(kyle, t, .018); setClip(false); me.f({ red: true, open: .45, mouth: "flat", look: [.2, 0] }); me.tick(t); }, { focus: 3.4 });
// s4 – you nod. very slowly.
shot(S.s4.start - .1, C([-.55, 1.38, 2.3], [-.62, 1.26, -.1]), C([-.56, 1.37, 2.1], [-.62, 1.26, -.1]), (lt, t) => { me.head.rotation.x = (1 - Math.cos(clamp(lt / 1.4) * Math.PI * 2)) * .14; me.f({ red: true, open: .35, mouth: "flat" }); me.tick(t); setClip(false); kyle.tick(t); }, { focus: 2.2, ap: .006 });
// s5 – the dog in the back seat
shot(S.s5.start - .1, C([-2.9, 1.9, -.6], [-.35, 1.5, -1.5]), C([-2.7, 1.85, -.9], [-.35, 1.5, -1.5]), (lt, t) => { dog.f({ look: [.6, 0], open: .85, tilt: lt > 1.6 ? .3 : 0 }); dogBack(t); me.tick(t); kyle.tick(t); setClip(false); }, { lift: 0, focus: 2.6, ap: .005 });
// s5b – mirror, other mirror, first mirror again
shot(S.s5b.start - .1, C([.7, 1.42, 2.4], [.62, 1.32, -.1]), C([.68, 1.41, 2.2], [.62, 1.32, -.1]), (lt, t) => { const a = at("s5b", "mirror", .4), b = at("s5b", "other", 1.8), c = at("s5b", "first", 3.3);
  const yaw = t < a ? 0 : t < b ? .6 : t < c ? -.6 : .6, pitch = t > b - .5 && t < b ? -.35 : 0; kyle.head.rotation.y = yaw; kyle.head.rotation.x = pitch; kyle.f({ open: 1, mouth: "flat", brow: -.4, look: [yaw > 0 ? 1 : yaw < 0 ? -1 : 0, 0] }); kyle.tick(t); shaky(kyle, t, .008); setClip(false); me.tick(t); }, { focus: 2.3, ap: .005 });
// s6 – he drives perfectly
shot(S.s6.start - .1, C([4.5, 1.8, 7.5], [0, 1.1, 0]), C([3.8, 1.6, 6.5], [0, 1.1, 0]), (lt, t) => { kyle.f({ open: .9, mouth: "flat", brow: -.3 }); kyle.tick(t); setClip(false); me.f({ red: true, open: .45, mouth: "smile" }); me.tick(t); }, { lift: 0, focus: 7 });
// s7 – "Interesting."
shot(S.s7.start - .08, C([-.56, 1.34, 2.5], [-.62, 1.3, -.1]), C([-.6, 1.32, 1.95], [-.62, 1.3, -.1]), (lt, t) => { me.f({ red: true, open: .28, mouth: "flat", brow: .9 }); me.tick(t); setClip(false); kyle.tick(t); }, { focus: 2.1, ap: .007 });
// e3 – good interesting or bad interesting?
shot(S.e3.start - .1, C([.68, 1.4, 2.3], [.62, 1.3, -.1]), C([.66, 1.39, 2.1], [.62, 1.3, -.1]), (lt, t) => { kyle.head.rotation.y = -.45; kyle.f({ open: 1, mouth: "wobble", brow: -.8, tiny: true, look: [-1, 0] }); kyle.tick(t, talk("e3", t)); shaky(kyle, t, .02); sweatFx(S.e3.start, t, [.95, 1.9, .25], .1, .6); setClip(false); me.tick(t); }, { focus: 2.2, ap: .006 });
// s8 – parallel parking for eleven minutes
shot(S.s8.start - .1, C([3.5, 11, 72], [-3.4, 0, 61]), C([3, 10, 70], [-3.4, 0, 61]), (lt, t) => { kyle.f({ open: 1, mouth: "wobble", brow: -.7, tiny: true }); kyle.tick(t); me.tick(t); setClip(false); }, { rel: false, focus: 14 });
// s9 – clipboard: it's a frog
shot(S.s9.start - .1, C([-.5, 1.75, 1.35], [-.6, 1.0, .5]), C([-.52, 1.65, 1.2], [-.6, 1.0, .5]), (lt, t) => { setClip(t > at("s9", "frog", 2)); me.tick(t); kyle.tick(t); if (t > at("s9", "frog", 2)) starFx(at("s9", "frog", 2), t, [-.6, 1.3, .6], .09, .5); }, { focus: .9, ap: .008 });
// e2 – is the frog bad?
shot(S.e2.start - .1, C([.68, 1.4, 2.3], [.62, 1.3, -.1]), C([.66, 1.39, 2.1], [.62, 1.3, -.1]), (lt, t) => { kyle.head.rotation.y = -.5; kyle.head.rotation.x = .2; kyle.f({ open: 1, mouth: "wobble", brow: -1, tiny: true, look: [-1, -.4] }); kyle.tick(t, talk("e2", t)); shaky(kyle, t, .015); setClip(true); me.tick(t); qFx(S.e2.start + .2, t, [.9, 2.0, .2], .16, .5); }, { focus: 2.2, ap: .006 });
// s10 – dead in the eyes: the frog is vibes
shot(S.s10.start - .1, C([-.6, 1.33, 2.6], [-.62, 1.3, -.1]), C([-.6, 1.32, 2.05], [-.62, 1.3, -.1]), (lt, t) => { me.head.rotation.y = .35; me.f({ red: true, open: .38, mouth: t > at("s10", "the", 1.6, 0) ? "smile" : "flat", look: [1, 0] }); me.tick(t); setClip(true); kyle.tick(t); }, { focus: 2.1, ap: .007 });
// s11 – he cries, attempt #12
shot(S.s11.start - .1, C([.68, 1.4, 2.35], [.62, 1.3, -.1]), C([.66, 1.39, 2.15], [.62, 1.3, -.1]), (lt, t) => { kyle.f({ open: .15, mouth: "wobble", brow: -1 }); kyle.tick(t); shaky(kyle, t, .01); tearFx(S.s11.start + .2, t, [.62, 1.35, .3], .09, .5); setClip(true); me.tick(t); }, { focus: 2.2, ap: .006 });
// s12 – pass, hug, the dog passes too
shot(S.s12.start - .1, C([0, 1.55, 4.2], [0, 1.3, -.2]), C([0, 1.5, 3.8], [0, 1.3, -.2]), (lt, t) => { const h = t > at("s12", "he", 1); if (h) { kyle.rig.rotation.z = .35; kyle.arms.forEach(a => a.rotation.set(-1.4, 0, 0)); kyle.arms[1].rotation.z = .9; } kyle.f({ happy: h, open: .3, mouth: "grin", blush: true }); kyle.tick(t);
  me.f({ red: true, open: .45, mouth: "smile", blush: h }); me.tick(t); setClip(true, [-.75, 1.02, .5]); if (h) heartFx(at("s12", "he", 1), t, [0, 1.9, .2], .16, .8); const d = t > at("s12", "dog", 1.8); dog.f({ open: .9, wag: d, tilt: d ? .25 : 0 }); dogBack(t, 0); if (d) starFx(at("s12", "dog", 1.8), t, [0, 2.0, -1.5], .14, .6); }, { focus: 4 });
// s13 – someone knocks: the real examiner
shot(S.s13.start - .1, C([-3.8, 1.85, 3.2], [-1.4, 1.45, -.2]), C([-3.5, 1.8, 2.9], [-1.4, 1.45, -.2]), (lt, t) => { car.add(boss.root); pl(boss, -2.05, -.15, Math.PI / 2); pose(boss, "idle", t); alive(boss, t); const k = t > at("s13", "knocks", .6) && t < at("s13", "knocks", .6) + 1.1; boss.arms[0].rotation.set(k ? -1.6 + Math.abs(Math.sin(t * 16)) * .35 : -.2, 0, 0); boss.hands(k ? "fist" : "relax");
  boss.f({ open: .6, brow: 1.2, mouth: "flat", stache: true }); boss.tick(t); me.head.rotation.y = -.8; me.f({ red: true, open: .6, mouth: "o" }); me.tick(t); kyle.tick(t); setClip(true); }, { lift: 0, focus: 2.9, ap: .004 });
// b1 / s14 / b2 – the boss (again)
const bossWin = (seg, face, zoom = 0) => (lt, t) => { car.add(boss.root); pl(boss, -2.05, -.15, .3); pose(boss, "idle", t); alive(boss, t); boss.arms[0].rotation.set(-.3, 0, -.2); boss.f(face(t)); boss.tick(t, talk(seg, t)); me.tick(t); kyle.tick(t); setClip(true); };
shot(S.b1.start - .08, C([-1.5, 1.75, 2.35], [-2.05, 1.7, -.15]), C([-1.55, 1.75, 2.15], [-2.05, 1.7, -.15]), bossWin("b1", () => ({ open: 1, brow: 1.4, mouth: "open", stache: true, tiny: true })), { focus: 2.2, ap: .006, shake: .008 });
shot(S.s14.start - .1, C([-3.2, 1.8, 4.4], [-1.6, 1.3, -.2]), C([-3.0, 1.75, 4.0], [-1.6, 1.3, -.2]), bossWin("s14", () => ({ open: .7, brow: 1, mouth: "flat", stache: true })), { focus: 4.5 });
shot(S.b2.start - .1, C([-1.5, 1.75, 2.35], [-2.05, 1.7, -.15]), C([-1.53, 1.75, 2.2], [-2.05, 1.7, -.15]), (lt, t) => { bossWin("b2", () => ({ open: .45, brow: -.4, mouth: "o", stache: true, look: [.6, -.5] }))(lt, t); setClip(true, [-1.2, 1.55, .4], [-.2, -1.0, 0]); me.arms[0].rotation.set(-1.9, 0, -.6); }, { lift: 0, lift: 0, lift: 0, focus: 2.2, ap: .006 });
// s15 – he gets in the back seat
shot(S.s15.start - .1, C([0, 3.5, 5.6], [0, 1.55, -1.0]), C([0, 3.4, 5.2], [0, 1.55, -1.0]), (lt, t) => { car.userData.roof.visible = car.userData.rvm.visible = false; car.userData.signs.forEach(m => m.visible = false); const inCar = t > at("s15", "he", 1.2); if (inCar) { seat(boss, .15, -1.5, t, .75); boss.f({ open: .55, mouth: "flat", stache: true, brow: .3 }); (dogBack(t, -.75), dog.position.y = 1.55); }
  else { pl(boss, -2.05, -.15, Math.PI / 2); pose(boss, "idle", t); boss.f({ open: .6, mouth: "o", stache: true, look: [.5, -.4] }); } boss.tick(t); setClip(true, [-1.0, 1.5, .3], [-.2, -1.2, 0]); me.arms[0].rotation.set(-1.9, 0, -.5); me.tick(t); kyle.f({ happy: true, open: .4, mouth: "grin", blush: true }); kyle.tick(t); }, { lift: 0, focus: 4 });
// s16 – three licenses, none yours
shot(S.s16.start - .1, C([0, 3.5, 5.4], [0, 1.7, -1.0]), C([0, 3.45, 5.1], [0, 1.7, -1.0]), (lt, t) => { car.userData.roof.visible = car.userData.rvm.visible = false; car.userData.signs.forEach(m => m.visible = false); seat(boss, .15, -1.5, t, .75); boss.f({ open: .7, mouth: "smile", stache: true }); boss.tick(t); (dogBack(t, -.75), dog.position.y = 1.55); dog.f({ open: .9, wag: true }); kyle.f({ happy: true, open: .4, mouth: "grin", blush: true }); kyle.tick(t);
  me.f({ red: true, open: .45, mouth: "flat" }); me.tick(t); setClip(true);
  [[.5, 2.1, .55], [-.8, 2.75, -1.0], [.75, 2.55, -1.3]].forEach(([x, y, z], i) => { const a = S.s16.start + .2 + i * .25; const m = lic[i]; m.visible = t > a; const k = clamp((t - a) / .2); m.position.set(x, y + Math.sin(t * 3 + i) * .03, z); m.scale.setScalar(.2 + .8 * easeOut(k)); m.rotation.set(-.3, 0, (i - 1) * .08); }); }, { lift: 0, focus: 4 });
// s17 – the dog drives home
shot(S.s17.start - .15, C([-1.0, 2.2, 14], [-3.2, 1.4, 64]), C([-1.0, 2.0, 15], [-2.4, 1.4, 66]), (lt, t) => { seat(kyle, .5, -1.5, t, .5); kyle.f({ happy: true, open: .4, mouth: "grin" }); kyle.tick(t); seat(boss, -.5, -1.5, t, .5); boss.f({ open: .6, mouth: "smile", stache: true }); boss.tick(t);
  dog.visible = true; dog.position.set(.62, 1.05, -.05); dog.rotation.set(0, 0, 0); dog.f({ open: .9, look: [0, 0] }); dog.tick(t); car.userData.wheel.rotation.z = Math.sin(t * 3) * .5; me.f({ red: true, open: .45, mouth: "smile" }); me.tick(t); setClip(true); }, { rel: false, focus: 6 });
// last: fix the s17 camera to chase the car (world)
shots.sort((a, b) => a.t0 - b.t0);
function draw(t) { let i = 0; while (i + 1 < shots.length && shots[i + 1].t0 <= t) i++; const s = shots[i], t1 = i + 1 < shots.length ? shots[i + 1].t0 : TOTAL, k = ease((t - s.t0) / (t1 - s.t0));
  carPose(t); reset(t); [sweatFx, qFx, heartFx, starFx, tearFx].forEach(f => f(1e9, t, [0, 0, 0]));
  s.update(t - s.t0, t);
  let P = v3(s.from.p).lerp(v3(s.to.p), k), L = v3(s.from.l).lerp(v3(s.to.l), k); if (s.rel) { P.y += s.lift ?? .22; L.y += s.lift ?? .22; P = car.localToWorld(P); L = car.localToWorld(L); }
  cam.position.copy(P); cam.lookAt(L); cam.position.x += Math.sin(t * .9) * .008; cam.position.y += Math.sin(t * 1.3 + 1) * .006; shake(cam, t, s.shake);
  if (s === shots[shots.length - 1]) { cam.position.set(car.position.x + 1.2, 1.9, car.position.z + 9 - (t - s.t0) * 1.5); cam.lookAt(car.position.x, 1.35, car.position.z); }
  post.render(sc, s.focus, s.ap); }

// ---------- captions, title, stamps ----------
const KEY = new Set(["geeked", "driving", "test", "passenger", "clipboard", "shaking", "examiner", "nod", "slowly", "dog", "mirror", "perfectly", "interesting", "panics", "eleven", "minutes", "frog", "bad", "vibes", "crying", "pass", "passes", "knocks", "real", "boss", "second", "job", "licenses", "yours", "drives", "home", "again"]);
const root = document.getElementById("root"); gsap.set(".stamp", { xPercent: -50 }); const tl = gsap.timeline({ paused: true }); let prev = null; const hookEnd = at("s1", "and", 1.8);
window.CAPS.forEach(c => { if (c.t0 < hookEnd - .05) return; const d = document.createElement("div"); const quote = S[c.seg].voice !== "narrator";
  const html = c.text.split(" ").map(w => KEY.has(norm(w)) ? `<span class="y">${w}</span>` : w).join(" ");
  d.className = "wcap"; d.innerHTML = quote ? `“${html}”` : html; root.appendChild(d);
  tl.set(d, { opacity: 0 }, 0); tl.fromTo(d, { opacity: 1, scale: .8 }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(3)", immediateRender: false }, c.t0); tl.set(d, { opacity: 0 }, c.t1 + .05); if (prev) tl.set(prev, { opacity: 0 }, c.t0); prev = d; });
tl.set("#hook", { opacity: 1 }, 0); tl.set("#hook", { opacity: 0 }, hookEnd);
const ST = (id, a, b) => { tl.fromTo(id, { opacity: 0, scale: 1.6, rotation: -8 }, { opacity: 1, scale: 1, rotation: -3, duration: .16, ease: "back.out(3)", immediateRender: false }, a); tl.set(id, { opacity: 0 }, b); };
ST("#s1", at("s1", "driving", 2.2), S.s2.start - .05); ST("#s2", at("s3", "thinks", 2), S.e1.end + .1); ST("#s3", at("s5", "nobody", 1.5), S.s5b.start - .1); ST("#s4", at("s5b", "then", 1.5, 1), S.s6.start - .1); ST("#s5", at("s8", "parallel", 1), S.s9.start - .1);
ST("#s6", at("s10", "vibes", 2.5), S.s11.start - .1); ST("#s7", at("s11", "failed", 1.5), S.s12.start - .1); ST("#s8", S.s12.start + .15, S.s13.start - .1); ST("#s9", at("s14", "second", 1.2), S.b2.start - .1); ST("#s10", S.s16.start + .3, S.s17.start - .1);
[0.02, S.s7.start, S.b1.start].forEach(x => tl.fromTo("#flash", { opacity: .4 }, { opacity: 0, duration: .14, immediateRender: false }, x));
const clock = { t: 0 }; tl.to(clock, { t: TOTAL, duration: TOTAL, ease: "none", onUpdate: () => draw(clock.t) }, 0);
window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl; tl.seek(0); draw(0);
