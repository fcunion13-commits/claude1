// Pixel-history test: 3D scene rendered at low resolution + palette/dither/outline shader = moving pixel art.
import { THREE, W, H, clamp, lerp, ease, v3, srand, rnd, mat, rbox, box, canvasTex, makeChar, pose, baseScene, skyTex } from "../../../.claude/skills/tiktok-in-this-town/scripts/lib3d.js";
import { glowSprite } from "../../../.claude/skills/tiktok-in-this-town/scripts/look2.js";

const S = window.SEG, TOTAL = window.TOTAL;
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const cam = new THREE.PerspectiveCamera(45, W / H, .1, 400);

// ---------- pixel post ----------
const RTS = {}; const rtFor = (px) => RTS[px] || (RTS[px] = new THREE.WebGLRenderTarget(Math.round(W / px), Math.round(H / px), { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, colorSpace: THREE.SRGBColorSpace }));
const postMat = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2() }, levels: { value: 9 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 res; uniform float levels; varying vec2 vUv;
    float bayer(vec2 p){ int x = int(mod(p.x,4.)), y = int(mod(p.y,4.)); int i = x + y*4;
      int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return float(m[i]) / 16. - .5; }
    float lum(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
    void main(){ vec2 cell = floor(vUv * res); vec2 uv = (cell + .5) / res; vec3 c = pow(texture2D(tDiffuse, uv).rgb, vec3(1./2.2));
      float l = lum(c); vec3 q = vec3(1./2.2); float n = lum(pow(texture2D(tDiffuse, uv + vec2(1.,0.)/res).rgb,q)) + lum(pow(texture2D(tDiffuse, uv - vec2(1.,0.)/res).rgb,q)) + lum(pow(texture2D(tDiffuse, uv + vec2(0.,1.)/res).rgb,q)) + lum(pow(texture2D(tDiffuse, uv - vec2(0.,1.)/res).rgb,q));
      float edge = smoothstep(.07, .2, abs(n * .25 - l));
      vec3 g = vec3(lum(c)); c = mix(g, c, 1.25);                       // a bit more saturation
      c = floor(c * levels + bayer(cell) * .55 + .5) / levels;            // palette + ordered dither
      c *= 1. - edge * .55;                                              // dark pixel outlines
      gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` });
const postScene = new THREE.Scene(); postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat)); const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
function renderPixel(sc, px) { const rt = rtFor(px); renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.setRenderTarget(null); postMat.uniforms.tDiffuse.value = rt.texture; postMat.uniforms.res.value.set(rt.width, rt.height); renderer.render(postScene, postCam); }

// ---------- cats ----------
const catFace = (fur) => canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256);
  for (const s of [-1, 1]) { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(128 + s * 50, 112, 26, 30, 0, 0, 7); g.fill(); g.fillStyle = "#c8a020"; g.beginPath(); g.ellipse(128 + s * 50, 114, 18, 24, 0, 0, 7); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.ellipse(128 + s * 50, 114, 6, 20, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(128 + s * 46, 104, 5, 0, 7); g.fill();
    g.strokeStyle = "#222"; g.lineWidth = 4; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(128 + s * 40, 160 + k * 10); g.lineTo(128 + s * 110, 154 + k * 16); g.stroke(); } }
  g.fillStyle = "#f08a9a"; g.beginPath(); g.moveTo(116, 148); g.lineTo(140, 148); g.lineTo(128, 162); g.closePath(); g.fill();
  g.strokeStyle = "#331"; g.lineWidth = 5; g.beginPath(); g.arc(118, 166, 10, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(138, 166, 10, 0, Math.PI); g.stroke(); });
const FURS = ["#e8913a", "#8a8a92", "#2a2a2e", "#f0e6d6", "#b06a32", "#c9c9cf"];
function cat(sc, o = {}) { const fur = o.fur || FURS[0];
  const c = makeChar({ skin: fur, shirt: o.shirt || "#8a2a20", pants: o.pants || "#5a3a24", hairStyle: "none", scale: o.scale || .8, shoes: fur });
  c.face.material.map = catFace(fur); c.face.material.needsUpdate = true; c.setExpr = () => {};
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.15, .3, 4), mat(fur)); e.position.set(s * .25, .78, 0); e.rotation.z = -s * .25; c.head.add(e); const ei = new THREE.Mesh(new THREE.ConeGeometry(.08, .18, 4), mat("#f0a0a8")); ei.position.set(s * .25, .76, .07); ei.rotation.z = -s * .25; c.head.add(ei); }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, .7, 8), mat(fur)); tail.position.set(0, .55, -.3); tail.rotation.x = -.9; c.rig.add(tail);
  if (o.helmet) { const h = new THREE.Mesh(new THREE.SphereGeometry(.44, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat("#c8902a", { metalness: .5, roughness: .4 })); h.position.y = .62; h.scale.set(1, .8, 1); c.head.add(h); const cr = box(.08, .28, .7, "#c0281e"); cr.position.y = .98; c.head.add(cr); }
  if (o.shield) { const sh = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .05, 16), mat(o.shield)); sh.rotation.z = Math.PI / 2; sh.position.set(-.12, -.25, .1); c.arms[0].add(sh); }
  if (o.spear) { const sp = box(.04, 1.8, .04, "#6a4a2a"); sp.position.set(0, -.2, .1); c.arms[1].add(sp); const tip = new THREE.Mesh(new THREE.ConeGeometry(.06, .2, 4), mat("#ccc")); tip.position.y = .7; sp.add(tip); }
  if (o.cloak) { const cl = rbox(.6, .8, .06, .03, o.cloak); cl.position.set(0, .6, -.22); c.rig.add(cl); }
  sc.add(c.root); return c; }

// ---------- Troy set ----------
const sc = baseScene({ sky: ["#3a2a5a", "#ff8a3a"], sun: 2.2, amb: .6 });
sc.userData.dl.color.set("#ffc080"); sc.userData.dl.position.set(-20, 12, 8); sc.fog = new THREE.Fog("#c86a3a", 40, 140);
const SKIES = { sunset: sc.background, night: skyTex("#0a0c24", "#2a2a5a") };
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#b08a5a")); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; sc.add(g);
  const stone = mat("#c8b898"), stoneD = mat("#a8987a");
  const wallZ = -18;
  for (let i = -6; i <= 6; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(6, 9, 3), i % 2 ? stone : stoneD); w.position.set(i * 6, 4.5, wallZ); w.castShadow = w.receiveShadow = true; sc.add(w);
    for (let k = 0; k < 3; k++) { const m = box(1.2, 1.1, 3, stone); m.position.set(i * 6 - 2 + k * 2, 9.5, wallZ); sc.add(m); } }
  for (const x of [-30, -15, 15, 30]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 14, 12), stoneD); t.position.set(x, 7, wallZ); t.castShadow = true; sc.add(t); const r = new THREE.Mesh(new THREE.ConeGeometry(3.8, 3, 12), mat("#8a3a2a")); r.position.set(x, 15.5, wallZ); sc.add(r); }
  const gate = box(5, 6.5, 3.2, "#5a3a20"); gate.position.set(0, 3.25, wallZ + .2); sc.add(gate);
  for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(3 + (i % 3), 3 + (i % 4) * 1.5, 3), mat(["#e8dcc0", "#d8c8a8", "#f0e4c8"][i % 3])); b.position.set(-28 + i * 3.4, 6 + (i % 4) * .7, wallZ - 6 - (i % 3) * 4); sc.add(b); }
  const temple = box(10, 6, 7, "#f0e8d8"); temple.position.set(-4, 12, wallZ - 18); sc.add(temple); const tr = new THREE.Mesh(new THREE.ConeGeometry(7, 2.5, 4), mat("#c04a2a")); tr.rotation.y = Math.PI / 4; tr.position.set(-4, 16.2, wallZ - 18); sc.add(tr);
  srand(4); for (let i = 0; i < 14; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.8, 4), mat(["#e8dcc0", "#c8b8a0"][i % 2])); t.position.set((rnd() - .5) * 60, .9, 6 + rnd() * 18); t.rotation.y = .8; sc.add(t); } }
// wooden horse
const horse = new THREE.Group(); horse.position.set(0, 0, -6); sc.add(horse);
{ const wd = mat("#8a5a2a"), wl = mat("#6a4020");
  const plat = box(5, .5, 8, wl); plat.position.y = 1; horse.add(plat); for (const [x, z] of [[-2.6, -3], [2.6, -3], [-2.6, 3], [2.6, 3]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .4, 14), wl); wh.rotation.z = Math.PI / 2; wh.position.set(x, .9, z); horse.add(wh); }
  const body = rbox(3.6, 3.4, 7, .4, wd); body.position.y = 6.2; horse.add(body); for (let i = 0; i < 6; i++) { const pl = box(3.7, .08, 7.05, wl); pl.position.y = 4.8 + i * .55; horse.add(pl); }
  for (const [x, z] of [[-1.1, -2.5], [1.1, -2.5], [-1.1, 2.5], [1.1, 2.5]]) { const l = box(.9, 3.6, .9, wd); l.position.set(x, 3, z); horse.add(l); }
  const neck = box(1.8, 4.5, 1.8, wd); neck.position.set(0, 9.4, 3.2); neck.rotation.x = .35; horse.add(neck); const head = box(1.8, 1.8, 3.4, wd); head.position.set(0, 11.6, 4.6); horse.add(head);
  const mane = box(.4, 3.5, 1.2, wl); mane.position.set(0, 10, 2.4); mane.rotation.x = .35; horse.add(mane); for (const s of [-1, 1]) { const ear = box(.4, .9, .4, wl); ear.position.set(s * .55, 12.8, 3.8); horse.add(ear); const eye = box(.3, .3, .3, "#111"); eye.position.set(s * .92, 11.9, 5.2); horse.add(eye); }
  const tail = box(.5, 3, .5, wl); tail.position.set(0, 5.5, -3.8); tail.rotation.x = -.4; horse.add(tail); horse.traverse(m => { if (m.isMesh) m.castShadow = true; }); }
const smokes = []; srand(7); for (let i = 0; i < 6; i++) { const col = []; const x = (rnd() - .5) * 50, z = -18 - rnd() * 14; for (let k = 0; k < 10; k++) { const s = glowSprite("#2a2224", 4, .8); s.material.blending = THREE.NormalBlending; s.userData = { x, z, k }; sc.add(s); col.push(s); } smokes.push(col); }
const fires = []; for (let i = 0; i < 8; i++) { const f = glowSprite("#ff8a2a", 2.4, .9); f.position.set(-25 + i * 7, 9.5, -16.5); sc.add(f); fires.push(f); }
// army + defenders
const army = []; srand(11); for (let i = 0; i < 40; i++) { const c = cat(sc, { fur: FURS[i % 6], shirt: ["#8a2a20", "#2a4a8a", "#6a6a2a"][i % 3], helmet: true, shield: ["#c0281e", "#2a5aa8", "#d8a020"][i % 3], spear: i % 2 === 0, scale: .9 }); c.home = [(rnd() - .5) * 26, 1 + rnd() * 12]; army.push(c); }
const archers = []; for (let i = 0; i < 12; i++) { const c = cat(sc, { fur: FURS[(i + 2) % 6], shirt: "#4a2a6a", helmet: true, scale: .9 }); c.root.position.set(-26 + i * 4.6, 9, -17.2); archers.push(c); }
const ladders = []; for (const x of [-12, 6, 20]) { const l = new THREE.Group(); l.position.set(x, 0, -16.2); l.rotation.x = -.18; sc.add(l); for (const s of [-.5, .5]) { const r = box(.15, 10, .15, "#6a4a2a"); r.position.set(s, 5, 0); l.add(r); } for (let k = 0; k < 12; k++) { const r = box(1, .1, .1, "#6a4a2a"); r.position.y = .5 + k * .8; l.add(r); } ladders.push(l); }
const climbers = ladders.map((l, i) => cat(sc, { fur: FURS[i], shirt: "#8a2a20", helmet: true, shield: "#c0281e", scale: .9 }));
const rocks = []; for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 0), mat("#777")); sc.add(r); rocks.push(r); }
// tent (Odysseus' idea)
const tent = new THREE.Group(); tent.position.set(60, 0, 40); sc.add(tent);
{ const cloth = new THREE.Mesh(new THREE.ConeGeometry(9, 7, 6, 1, true), mat("#d8c8a0", { side: THREE.DoubleSide })); cloth.position.y = 3.5; tent.add(cloth);
  const tb = box(4, .2, 2.4, "#6a4a2a"); tb.position.set(0, 1.4, 0); tent.add(tb); for (const [x, z] of [[-1.8, -1], [1.8, -1], [-1.8, 1], [1.8, 1]]) { const l = box(.15, 1.4, .15, "#5a3a20"); l.position.set(x, .7, z); tent.add(l); }
  const map = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2), new THREE.MeshStandardMaterial({ map: canvasTex(340, 200, (g) => { g.fillStyle = "#e8d8a8"; g.fillRect(0, 0, 340, 200); g.fillStyle = "#4a8ac8"; g.fillRect(0, 140, 340, 60); g.strokeStyle = "#6a4a2a"; g.lineWidth = 6; g.strokeRect(120, 40, 120, 70); g.fillStyle = "#c0281e"; for (let i = 0; i < 6; i++) g.fillRect(40 + i * 45, 150, 16, 10); g.strokeStyle = "#c0281e"; g.lineWidth = 4; g.beginPath(); g.moveTo(170, 150); g.lineTo(180, 115); g.stroke(); }) }));
  map.rotation.x = -Math.PI / 2; map.position.y = 1.52; tent.add(map);
  const lamp = new THREE.PointLight("#ffb060", 60, 16); lamp.position.set(0, 4, 2); tent.add(lamp); const lg = glowSprite("#ffb060", 1.2, .9); lg.position.set(-1.6, 2, -.8); tent.add(lg); }
const mini = horse.clone(); mini.scale.setScalar(.06); mini.position.set(.3, 1.5, 0); tent.add(mini);
const odys = cat(sc, { fur: "#8a8a92", shirt: "#5a2a1a", cloak: "#a8281e", scale: 1 }); const gen1 = cat(sc, { fur: "#e8913a", shirt: "#2a4a8a", helmet: true, scale: 1 }); const gen2 = cat(sc, { fur: "#2a2a2e", shirt: "#6a6a2a", helmet: true, scale: 1 });

// ---------- shots ----------
const C = (p, l) => ({ p, l });
const shots = [
  { t0: 0, from: C([12, 5, 30], [0, 7, -8]), to: C([10, 5.5, 25], [0, 7.5, -8]), mood: "sunset" },
  { t0: 2.9, from: C([15, 3.5, 3], [7, 6.5, -17]), to: C([13, 4.5, -1], [7, 7.2, -17]), mood: "sunset" },
  { t0: S.troja.start - .05, from: C([0, 30, 30], [0, 6, -18]), to: C([0, 24, 22], [0, 7, -20]), mood: "sunset" },
  { t0: S.idee.start - .05, from: C([62.8, 3.0, 42.9], [60.2, 1.6, 40]), to: C([62.2, 2.6, 42.2], [60.3, 1.6, 40]), mood: "night" },
];
const cuts = shots.slice(1).map(s => s.t0);
function draw(t) {
  let i = 0; while (i + 1 < shots.length && shots[i + 1].t0 <= t) i++;
  const s = shots[i], t1 = i + 1 < shots.length ? shots[i + 1].t0 : TOTAL, k = ease((t - s.t0) / (t1 - s.t0));
  cam.position.copy(v3(s.from.p).lerp(v3(s.to.p), k)); cam.lookAt(v3(s.from.l).lerp(v3(s.to.l), k));
  sc.background = SKIES[s.mood]; sc.userData.dl.intensity = s.mood === "night" ? .25 : 2.2; sc.userData.hemi.intensity = s.mood === "night" ? .45 : .9;
  army.forEach((c, j) => { c.root.position.set(c.home[0], 0, c.home[1]); c.root.rotation.y = Math.PI; pose(c, j % 3 ? "walk" : "point", t + j * .4, .7); });
  archers.forEach((c, j) => { pose(c, "point", t + j); c.root.rotation.y = 0; });
  climbers.forEach((c, j) => { const l = ladders[j], h = ((t * .9 + j * .7) % 1) * 7; c.root.position.set(l.position.x, h, -15.4 + h * .18); c.root.rotation.y = Math.PI; pose(c, "cheer", t * 2 + j); });
  rocks.forEach((r, j) => { const ph = (t * .8 + j * .37) % 1; r.position.set(-12 + j * 8, 9.5 - ph * ph * 10, -16 + ph * 2); r.rotation.set(t * 3, t * 2, 0); });
  smokes.forEach(col => col.forEach(s => { const u = s.userData, ph = ((t * .15 + u.k / 10) % 1); s.position.set(u.x + Math.sin(ph * 6) * 1.5, 10 + ph * 26, u.z); s.scale.setScalar(3 + ph * 7); s.material.opacity = .8 * (1 - ph); }));
  fires.forEach((f, j) => f.scale.setScalar(2.2 + Math.sin(t * 9 + j) * .3));
  odys.root.position.set(58.9, 0, 39.0); odys.root.rotation.y = .77; pose(odys, t > S.idee.start + .6 ? "point" : "idle", t); gen1.root.position.set(58.4, 0, 40.8); gen1.root.rotation.y = 1.9; pose(gen1, "idle", t); gen2.root.position.set(61.2, 0, 37.6); gen2.root.rotation.y = -.2; pose(gen2, "idle", t);
  // mosaic transition around every cut
  let px = 6; cuts.forEach(c => { const d = Math.abs(t - c); if (d < .3) px = Math.max(px, Math.round(lerp(30, 6, d / .3) / 2) * 2); });
  renderPixel(sc, px);
}

// ---------- overlays ----------
const tl = gsap.timeline({ paused: true }); const capsEl = document.getElementById("caps"); let prev = null;
window.CAPS.forEach(c => { const d = document.createElement("div"); d.className = "pcap"; d.innerHTML = c.html.toUpperCase(); capsEl.appendChild(d);
  tl.set(d, { opacity: 0 }, 0); tl.set(d, { opacity: 1 }, c.t0); tl.set(d, { opacity: 0 }, c.t1); if (prev) tl.set(prev, { opacity: 0 }, c.t0); prev = d; });
cuts.forEach(c => tl.fromTo("#dots", { opacity: .9 }, { opacity: 0, duration: .45, immediateRender: false }, c - .15));
tl.fromTo("#big", { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: .15, immediateRender: false }, 3.55); tl.set("#big", { opacity: 0 }, 5.2);
tl.fromTo("#plaque", { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: .25, immediateRender: false }, S.troja.start + .3); tl.set("#plaque", { opacity: 0 }, S.idee.start - .1);
const clock = { t: 0 }; tl.to(clock, { t: TOTAL, duration: TOTAL, ease: "none", onUpdate: () => draw(clock.t) }, 0);
window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl; tl.seek(0); draw(0);
