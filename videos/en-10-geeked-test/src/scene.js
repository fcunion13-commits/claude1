// "You're so f*cking geeked" – detailed v2 (toon.js characters + detailed sets, no narrator).
import { THREE, W, H, clamp, lerp, ease, easeOut, v3, srand, rnd, mat, rbox, box, canvasTex, pose, baseScene, house, tree } from "../../../.claude/skills/tiktok-in-this-town/scripts/lib3d.js";
import { cineLights, makePost, shake, woodTex, texMat, fabricTex } from "../../../.claude/skills/tiktok-in-this-town/scripts/look2.js";
import { makeToon, hairCurls, hairBuzz, bucketHat, nameTag, alive, contactShadow, product, shelfUnit, fridge, poster, fxBurst } from "../../../.claude/skills/tiktok-in-this-town/scripts/toon.js";

const TOTAL = window.TOTAL;
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const cam = new THREE.PerspectiveCamera(38, W / H, .05, 300);
const GREEN = "#1f9a5a";

// ---------- cast ----------
const ME = { skin: "#f3c9a4", shirt: "#f07a1e", pants: "#3a4a6a", shoes: "#2a2a2a", sole: "#4a4a50", hoodie: true, blinkSeed: 0 };
const BOSS = { skin: "#f6d3b0", shirt: "#f4f4f2", pants: "#24304a", shoes: "#1a1a1a", sole: "#333", blinkSeed: 1.3 };
const BUD = { skin: "#b97a4e", shirt: "#7a4ad8", pants: "#5a3ab8", shoes: "#f4f4f4", sole: "#e63946", blinkSeed: 2.1 };
function mkMe(sc) { const c = makeToon(ME); hairCurls(c, "#5a3218", "#6e4024"); sc.add(c.root); contactShadow(c.root, 1.1, .9); return c; }
function mkBoss(sc) { const c = makeToon(BOSS); hairBuzz(c, "#2a1a14"); const stripe = box(.57, .12, .37, GREEN); stripe.position.y = .82; c.rig.add(stripe);
  const tie = box(.08, .34, .03, "#d8282a"); tie.position.set(0, .8, .2); c.rig.add(tie); const tk = box(.1, .07, .04, "#d8282a"); tk.position.set(0, .99, .2); c.rig.add(tk); nameTag(c, "BOSS");
  for (const a of c.arms) { const st = box(.18, .08, .21, GREEN); st.position.y = -.1; a.add(st); } sc.add(c.root); contactShadow(c.root, 1.1, .9); return c; }
function mkBud(sc) { const c = makeToon(BUD); bucketHat(c, "#f0c030"); for (const s of [-1, 1]) { const st = box(.03, .55, .2, "#f4f4f4"); st.position.set(s * .29, .78, 0); c.rig.add(st); } const zip = box(.02, .5, .02, "#ddd"); zip.position.set(0, .8, .19); c.rig.add(zip); sc.add(c.root); return c; }
const EXTRA = [{ skin: "#f2c9a0", shirt: "#e63946", pants: "#2b2d42" }, { skin: "#8d5a3b", shirt: "#2a9df4", pants: "#3a3a44" }, { skin: "#f7d7b8", shirt: "#06d6a0", pants: "#264653" }, { skin: "#c98f63", shirt: "#ffd23f", pants: "#2b2d42" }, { skin: "#e0ac7e", shirt: "#9b5de5", pants: "#1f2937" }];
function mkExtra(sc, i) { const c = makeToon({ ...EXTRA[i % 5], blinkSeed: i * .7, shoes: "#333" }); if (i % 2) hairBuzz(c, ["#2a1d14", "#7a3e1d", "#111"][i % 3]); else hairCurls(c, ["#111", "#e3b04b", "#7a3e1d"][i % 3]); c.f({ mouth: ["smile", "flat", "o"][i % 3], look: [(i % 3) - 1, 0] }); sc.add(c.root); contactShadow(c.root, 1, .8, .35); return c; }

// ---------- SET A: living room (detailed) ----------
const lr = baseScene({ sky: ["#8fd0ff", "#e8f6ff"], sun: 1.8, amb: .9 }); cineLights(lr, { key: "#fff2e0", keyI: 2.0, rim: "#cfe6ff", rimI: 1.4, amb: .95, hemiSky: "#ffffff", hemiGround: "#c8a888", keyPos: [3, 6, 5] });
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), texMat(woodTex("#c89a64"), [3, 3])); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; lr.add(f);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.8, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = "#c8506a"; g.fillRect(0, 0, 256, 256); for (let r = 120; r > 0; r -= 18) { g.strokeStyle = r % 36 ? "#f4d0a0" : "#8a2a4a"; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } }), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(.2, .015, -.4); rug.scale.y = .7; lr.add(rug);
  const wallT = canvasTex(256, 256, (g) => { g.fillStyle = "#f2e6d0"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#eadcc2"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 256); }); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(6, 2);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), new THREE.MeshStandardMaterial({ map: wallT })); wall.position.set(0, 2.5, -3); lr.add(wall); const side = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshStandardMaterial({ map: wallT })); side.position.set(-4, 2.5, 0); side.rotation.y = Math.PI / 2; lr.add(side);
  const skirt = box(12, .12, .04, "#fff"); skirt.position.set(0, .06, -2.98); lr.add(skirt);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ map: canvasTex(240, 160, (g) => { const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, "#7cc4ff"); gr.addColorStop(1, "#dff2ff"); g.fillStyle = gr; g.fillRect(0, 0, 240, 160); const cols = ["#f4c08a", "#e8a0a0", "#a8c8e8", "#f0e0a0"]; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 4]; g.fillRect(i * 42, 70 - (i % 3) * 14, 36, 100); g.fillStyle = "#c0402a"; g.beginPath(); g.moveTo(i * 42 - 3, 70 - (i % 3) * 14); g.lineTo(i * 42 + 18, 50 - (i % 3) * 14); g.lineTo(i * 42 + 39, 70 - (i % 3) * 14); g.fill(); g.fillStyle = "#ffe9a0"; g.fillRect(i * 42 + 8, 90 - (i % 3) * 14, 8, 8); } g.strokeStyle = "#fff"; g.lineWidth = 8; g.strokeRect(0, 0, 240, 160); g.beginPath(); g.moveTo(120, 0); g.lineTo(120, 160); g.stroke(); }) })); win.position.set(1.2, 2.3, -2.97); lr.add(win);
  for (const s of [-1, 1]) { const cur = rbox(.5, 2.2, .06, .03, new THREE.MeshStandardMaterial({ map: fabricTex("#f0a040", { seam: false }) })); cur.position.set(1.2 + s * 1.4, 2.1, -2.9); lr.add(cur); } const rod = box(3.6, .05, .05, "#5a3a20"); rod.position.set(1.2, 3.25, -2.9); lr.add(rod);
  poster(lr, "VIBES", "ONLY", "#7a4ad8", -1.9, 2.4, -2.96, 0, .9, 1.25); const frame = box(1, 1.35, .03, "#222"); frame.position.set(-1.9, 2.4, -2.985); lr.add(frame);
  const sofa = new THREE.Group(); sofa.position.set(0, 0, -1.6); lr.add(sofa); const sm = new THREE.MeshStandardMaterial({ map: fabricTex("#2f5fb0", { seam: true }), roughness: .95 });
  const base = rbox(3, .5, 1.1, .1, sm); base.position.y = .3; sofa.add(base); for (const s of [-1, 1]) { const seat = rbox(1.3, .18, .95, .08, sm); seat.position.set(s * .67, .62, .05); sofa.add(seat); } const back_ = rbox(3, .9, .3, .12, sm); back_.position.set(0, .85, -.42); sofa.add(back_); for (const s of [-1, 1]) { const arm = rbox(.3, .75, 1.1, .1, sm); arm.position.set(s * 1.5, .6, 0); sofa.add(arm); }
  const cus = rbox(.5, .45, .18, .1, new THREE.MeshStandardMaterial({ map: fabricTex("#f08a3a") })); cus.position.set(1.05, .85, -.2); cus.rotation.z = .2; sofa.add(cus);
  const blanket = rbox(.9, .08, .7, .04, new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = "#e8e0d0"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#c04a3a"; for (let i = 0; i < 128; i += 32) { g.fillRect(i, 0, 12, 128); g.fillRect(0, i, 128, 12); } }) })); blanket.position.set(-1.0, .74, .1); blanket.rotation.z = -.1; sofa.add(blanket);
  contactShadow(sofa, 3.6, 1.6, .5);
  const ct = rbox(1.4, .08, .7, .03, texMat(woodTex("#7a4a2a"))); ct.position.set(.2, .45, -.05); lr.add(ct); for (const [x, z] of [[-.4, -.3], [.8, -.3], [-.4, .2], [.8, .2]]) { const l = box(.06, .42, .06, "#5a3a20"); l.position.set(x, .21, z); lr.add(l); } contactShadow(lr, 1.8, 1, .3).position.set(.2, .013, -.05);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.18, .12, .1, 16), mat("#f4f4f4")); bowl.position.set(.5, .54, -.05); lr.add(bowl); for (let i = 0; i < 10; i++) { const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(.045), mat("#f0a020")); ch.position.set(.42 + (i % 4) * .05, .6, -.1 + Math.floor(i / 4) * .05); ch.rotation.set(i, i * 2, 0); lr.add(ch); }
  for (let i = 0; i < 5; i++) { const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(.04), mat("#f0a020")); ch.position.set(-.2 + i * .12, .5, .2 - (i % 2) * .1); lr.add(ch); }
  const bag = rbox(.3, .38, .1, .05, new THREE.MeshStandardMaterial({ map: canvasTex(100, 128, (g) => { g.fillStyle = "#e63946"; g.fillRect(0, 0, 100, 128); g.fillStyle = "#ffd23f"; g.font = "900 26px Inter"; g.textAlign = "center"; g.fillText("CHIPZ", 50, 70); }) })); bag.position.set(-.25, .62, -.15); bag.rotation.set(-.6, .3, .2); lr.add(bag);
  for (let i = 0; i < 3; i++) { const can = product("can", i + 1); can.position.set(-.05 + i * .14, .59, .12 - i * .05); if (i === 2) { can.rotation.z = Math.PI / 2; can.position.y = .53; } lr.add(can); }
  const tv = new THREE.Group(); tv.position.set(-2.6, 0, .6); tv.rotation.y = Math.PI / 2; lr.add(tv); const stand = rbox(1.6, .5, .45, .04, texMat(woodTex("#4a3020"))); stand.position.y = .25; tv.add(stand); const scr = rbox(1.5, .9, .06, .03, "#111"); scr.position.y = 1.0; tv.add(scr);
  const glowS = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .8), new THREE.MeshBasicMaterial({ map: canvasTex(280, 160, (g) => { const gr = g.createLinearGradient(0, 0, 280, 160); gr.addColorStop(0, "#5a2ad8"); gr.addColorStop(1, "#2ad8c8"); g.fillStyle = gr; g.fillRect(0, 0, 280, 160); g.fillStyle = "#fff"; g.font = "900 40px Inter"; g.fillText("GAME OVER", 30, 92); }) })); glowS.position.set(0, 1.0, .035); tv.add(glowS);
  const lamp = new THREE.Group(); lamp.position.set(2.1, 0, -2.3); lr.add(lamp); const lp = box(.05, 1.7, .05, "#333"); lp.position.y = .85; lamp.add(lp); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.22, .32, .35, 16, 1, true), mat("#f4e0b0", { side: THREE.DoubleSide, emissive: "#ffd080", emissiveIntensity: .6 })); sh.position.y = 1.8; lamp.add(sh); const ll = new THREE.PointLight("#ffd080", 4, 5); ll.position.y = 1.7; lamp.add(ll);
  const plant = new THREE.Group(); plant.position.set(-2.9, 0, -2.4); lr.add(plant); const pot = new THREE.Mesh(new THREE.CylinderGeometry(.25, .2, .5, 14), mat("#c86a3a")); pot.position.y = .25; plant.add(pot); srand(3); for (let i = 0; i < 9; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), mat(i % 2 ? "#4caf50" : "#3a8a3e")); lf.scale.set(.6, 1.4, .3); lf.position.set((rnd() - .5) * .4, .7 + rnd() * .5, (rnd() - .5) * .4); lf.rotation.z = (rnd() - .5) * 1.2; plant.add(lf); } }
const meL = mkMe(lr);
const phone = new THREE.Group(); { const b = rbox(.2, .38, .03, .03, "#1a1a1e"); phone.add(b); const scr = new THREE.Mesh(new THREE.PlaneGeometry(.17, .33), new THREE.MeshBasicMaterial({ map: canvasTex(170, 330, (g) => { const gr = g.createLinearGradient(0, 0, 0, 330); gr.addColorStop(0, "#2a3a5a"); gr.addColorStop(1, "#0a1020"); g.fillStyle = gr; g.fillRect(0, 0, 170, 330); g.fillStyle = "#fff"; g.font = "800 22px Inter"; g.textAlign = "center"; g.fillText("Incoming call", 85, 60); g.font = "900 44px Inter"; g.fillText("BOSS", 85, 120); g.font = "40px sans-serif"; g.fillText("😡", 85, 175); g.fillStyle = "#e5383b"; g.beginPath(); g.arc(45, 270, 24, 0, 7); g.fill(); g.fillStyle = "#2ac06a"; g.beginPath(); g.arc(125, 270, 24, 0, 7); g.fill(); }) })); scr.position.z = .017; phone.add(scr); }
meL.handR.add(phone); phone.position.set(0, -.12, .07); phone.rotation.set(-1.2, Math.PI, Math.PI);

// ---------- SET B: supermarket ----------
const mk = baseScene({ sky: ["#7cc4ff", "#e2f4ff"], sun: 1.8, amb: 1 }); cineLights(mk, { key: "#ffffff", keyI: 1.7, rim: "#dff0ff", rimI: 1.2, amb: 1.05, hemiSky: "#ffffff", hemiGround: "#d8d8d0", keyPos: [4, 9, 8] });
const belts = [];
{ const tile = canvasTex(256, 256, (g) => { g.fillStyle = "#ecebe6"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#e2e0d8"; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = "#cfcac0"; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(12, 12);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: tile, roughness: .35, metalness: .05 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; mk.add(f);
  const back_ = new THREE.Mesh(new THREE.PlaneGeometry(30, 6), mat("#f2f0ea")); back_.position.set(0, 3, -9); mk.add(back_); const stripe = box(30, .5, .1, GREEN); stripe.position.set(0, 3.6, -8.9); mk.add(stripe);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat("#f8f8f6")); ceil.rotation.x = Math.PI / 2; ceil.position.y = 5; mk.add(ceil); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .3), new THREE.MeshBasicMaterial({ color: "#ffffff" })); lp.rotation.x = Math.PI / 2; lp.position.set(-6 + i * 2.6, 4.98, -6 + j * 3.5); mk.add(lp); }
  for (let r = 0; r < 5; r++) shelfUnit(mk, -7.6 + r * 2.1, -7.6, 0, r);
  for (let r = 0; r < 2; r++) shelfUnit(mk, -6.5 + r * 2.1, -4.6, 0, r + 2);
  fridge(mk, 5.2, -8.2, 0); fridge(mk, 8.2, -6.5, -Math.PI / 2);
  poster(mk, "-50%", "ALL SNACKS", "#e63946", -3, 3.2, -8.95, 0, 1.1, 1.4); poster(mk, "NEW", "MEGA FIZZ", "#2a9df4", 2.4, 3.2, -8.95, 0, 1.1, 1.4);
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(-1 + i * 3, 0, -1.5); mk.add(g); const b = rbox(.9, .9, 2.4, .05, GREEN); b.position.y = .45; g.add(b); const top = box(.95, .05, 2.45, "#f4f4f4"); top.position.y = .92; g.add(top);
    const beltTex = canvasTex(64, 256, (gg) => { gg.fillStyle = "#2a2a2e"; gg.fillRect(0, 0, 64, 256); gg.fillStyle = "#3a3a40"; for (let y = 0; y < 256; y += 16) gg.fillRect(0, y, 64, 6); }); beltTex.wrapS = beltTex.wrapT = THREE.RepeatWrapping; beltTex.repeat.set(1, 4);
    const belt = new THREE.Mesh(new THREE.PlaneGeometry(.6, 1.4), new THREE.MeshStandardMaterial({ map: beltTex, roughness: .6 })); belt.rotation.x = -Math.PI / 2; belt.position.set(0, .955, .4); g.add(belt);
    const items = []; for (let k = 0; k < 4; k++) { const p = product(["box", "can", "bottle", "can"][k], k + i * 2); p.position.set((k % 2 - .5) * .2, 1.05, 1); g.add(p); items.push(p); } belts.push({ tex: beltTex, items });
    const sc_ = box(.45, .04, .3, "#1a1a1a"); sc_.position.set(0, .95, -.5); g.add(sc_); const red = new THREE.Mesh(new THREE.PlaneGeometry(.38, .22), new THREE.MeshBasicMaterial({ color: "#ff3030" })); red.rotation.x = -Math.PI / 2; red.position.set(0, .975, -.5); g.add(red);
    const reg = rbox(.4, .3, .3, .03, "#2a2a2e"); reg.position.set(.2, 1.12, -.95); g.add(reg); const disp = new THREE.Mesh(new THREE.PlaneGeometry(.3, .12), new THREE.MeshBasicMaterial({ color: "#2ad870" })); disp.position.set(.2, 1.3, -.8); g.add(disp);
    const pole = box(.06, 1.6, .06, "#ccc"); pole.position.set(.4, 1.7, -1.1); g.add(pole); const num = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (gg) => { gg.fillStyle = GREEN; gg.fillRect(0, 0, 64, 64); gg.fillStyle = "#fff"; gg.font = "900 44px Inter"; gg.textAlign = "center"; gg.fillText(String(i + 1), 32, 48); }) })); num.position.set(.4, 2.6, -1.08); g.add(num);
    const gum = rbox(.5, .7, .2, .03, "#f4f4f4"); gum.position.set(-.6, .55, -1.1); g.add(gum); for (let k = 0; k < 8; k++) { const p = rbox(.1, .14, .04, .01, ["#e63946", "#ffd23f", "#06d6a0", "#ff8fab"][k % 4]); p.position.set(-.75 + (k % 4) * .1, .4 + Math.floor(k / 4) * .3, -.98); g.add(p); }
    contactShadow(g, 1.4, 3, .35); }
  for (let i = 0; i < 4; i++) { const b = rbox(.9, .7, .6, .05, "#8a6a3a"); b.position.set(-4.2 + (i % 2) * 1, .35, -2.4 + Math.floor(i / 2) * .7); mk.add(b); for (let k = 0; k < 6; k++) { const fr = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), mat(["#e63946", "#ffb020", "#6ac040"][i % 3])); fr.position.set(-4.5 + (i % 2) + (k % 3) * .2, .76, -2.5 + Math.floor(i / 2) * .7 + Math.floor(k / 3) * .2); mk.add(fr); } }
  for (let i = -6; i <= 6; i++) { if (Math.abs(i) <= 1) continue; const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 3.2), new THREE.MeshStandardMaterial({ color: "#bfe6ff", transparent: true, opacity: .22, roughness: .05 })); gl.position.set(i * 2, 1.6, 4); mk.add(gl); const fr = box(.08, 3.2, .1, "#333"); fr.position.set(i * 2 + 1, 1.6, 4); mk.add(fr); }
  const doorL = box(.08, 3.2, .1, "#333"); doorL.position.set(-3, 1.6, 4); mk.add(doorL); const doorR = doorL.clone(); doorR.position.x = 3; mk.add(doorR);
  const lintel = box(26, .7, .3, GREEN); lintel.position.set(0, 3.55, 4); mk.add(lintel);
  const signTex = canvasTex(400, 80, (g) => { g.fillStyle = GREEN; g.fillRect(0, 0, 400, 80); g.fillStyle = "#fff"; g.font = "900 56px Inter"; g.textAlign = "center"; g.fillText("QUIKMART", 200, 60); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4, .8), new THREE.MeshBasicMaterial({ map: signTex })); sign.position.set(0, 3.6, 4.17); mk.add(sign);
  const mat_ = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshStandardMaterial({ map: canvasTex(240, 120, (g) => { g.fillStyle = "#333"; g.fillRect(0, 0, 240, 120); g.fillStyle = "#fff"; g.font = "900 34px Inter"; g.textAlign = "center"; g.fillText("WELCOME", 120, 72); }) })); mat_.rotation.x = -Math.PI / 2; mat_.position.set(0, .014, 4.9); mat_.rotation.z = Math.PI; mk.add(mat_);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), mat("#55575d")); street.rotation.x = -Math.PI / 2; street.position.set(0, .01, 22); mk.add(street); for (let i = -12; i <= 12; i++) { const ln = box(1.4, .01, .15, "#f4f4f4"); ln.position.set(i * 2.5, .02, 12); mk.add(ln); }
  const side = new THREE.Mesh(new THREE.PlaneGeometry(60, 6), texMat(woodTex("#cfcac0"), [20, 2])); side.rotation.x = -Math.PI / 2; side.position.set(0, .02, 7); mk.add(side); const curb = box(60, .15, .2, "#bdb8ae"); curb.position.set(0, .07, 10); mk.add(curb);
  [[-10, 17, "#f4c08a"], [-5, 18, "#e8a0a0"], [0, 17, "#a8c8e8"], [5, 18, "#f0e0a0"], [10, 17, "#c8e8b0"], [15, 18, "#e8c0f0"], [-15, 18, "#b0e0e0"]].forEach(([x, z, w_]) => house(mk, x, z, { wall: w_, roof: "#c0402a", h: 5, w: 4.6, ry: Math.PI, lit: true }));
  tree(mk, -7, 8.4, 1); tree(mk, 7, 8.4, 1);
  for (const x of [-5, 5]) { const bin = new THREE.Mesh(new THREE.CylinderGeometry(.25, .22, .8, 14), mat("#2a6a3a")); bin.position.set(x, .4, 9); mk.add(bin); }
  const bike = new THREE.Group(); bike.position.set(4, 0, 8.6); mk.add(bike); for (const z of [-.45, .45]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.32, .04, 8, 20), mat("#222")); w.position.set(0, .34, z); w.rotation.y = Math.PI / 2; bike.add(w); } const frm = box(.05, .05, .9, "#e63946"); frm.position.y = .55; bike.add(frm); const seat = box(.12, .05, .22, "#222"); seat.position.set(0, .8, -.25); bike.add(seat);
  const car = new THREE.Group(); car.position.set(-6, 0, 13); car.rotation.y = Math.PI / 2; mk.add(car); const cb = rbox(1.8, .7, 3.6, .25, "#ffd23f"); cb.position.y = .6; car.add(cb); const ct = rbox(1.6, .6, 1.8, .25, "#ffd23f"); ct.position.set(0, 1.2, -.2); car.add(ct); const cw = rbox(1.62, .45, 1.6, .2, "#9fd3ff"); cw.position.set(0, 1.22, -.2); car.add(cw); for (const [x, z] of [[-.85, 1.1], [.85, 1.1], [-.85, -1.1], [.85, -1.1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .25, 16), mat("#222")); w.rotation.z = Math.PI / 2; w.position.set(x, .33, z); car.add(w); } }
const meM = mkMe(mk), boss = mkBoss(mk), bud = mkBud(mk);
const extras = [0, 1, 2, 3, 4, 5].map(i => mkExtra(mk, i));
const cart = new THREE.Group(); { const wire = new THREE.MeshStandardMaterial({ color: "#c8c8cc", metalness: .6, roughness: .3, wireframe: true }); const basket = new THREE.Mesh(new THREE.BoxGeometry(.75, .55, 1.05, 4, 3, 5), wire); basket.position.y = .85; cart.add(basket); const solid = box(.75, .02, 1.05, "#9a9aa0"); solid.position.y = .58; cart.add(solid); const handle = box(.8, .06, .06, "#e63946"); handle.position.set(0, 1.25, -.6); cart.add(handle); for (const [x, z] of [[-.3, -.42], [.3, -.42], [-.3, .42], [.3, .42]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .05, 12), mat("#222")); w.rotation.z = Math.PI / 2; w.position.set(x, .07, z); cart.add(w); const leg = box(.03, .5, .03, "#aaa"); leg.position.set(x, .32, z); cart.add(leg); } contactShadow(cart, 1.1, 1.4, .35); } mk.add(cart);
const sweatFx = fxBurst(lr, "sweat", 7), qFx = fxBurst(mk, "q", 3), heartFx = fxBurst(mk, "heart", 6);

// ---------- post + shots ----------
const post = makePost(renderer, lr, cam, { bloom: [.15, .3, .93] });
const shots = []; const C = (p, l) => ({ p, l }); const shot = (t0, sc, from, to, update, o = {}) => shots.push({ t0, sc, from, to, update, focus: 2.5, ap: .003, shake: 0, ...o });
const pl = (c, x, z, ry = 0, y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); };
const onSofa = (c, t) => { pl(c, 0, -1.45, 0, .12); pose(c, "sit", t); c.rig.position.y = -.12; c.rig.rotation.x = -.22; c.legs.forEach(l => l.rotation.x = -1.4); c.head.rotation.z = .12; };
const TALK = { boss1: [3.6, 5.0], me: [5.75, 6.6], boss2: [8.8, 10.3], bud: [10.5, 99] }; const talking = (k, t) => t >= TALK[k][0] && t <= TALK[k][1] ? 1 : 0;
function store(t, { extrasOn = true } = {}) { belts.forEach((b, i) => { b.tex.offset.y = -t * .6; b.items.forEach((p, k) => { const z = 1 - ((t * .35 + k * .35 + i * .2) % 1.4); p.position.z = z; p.visible = z > -.35; }); });
  extras.forEach((c, i) => { c.root.visible = extrasOn; const lane = [[-5.6, -3.2], [-2.6, -5.6], [1.8, -4.2], [3.6, -6.6], [-1, .1], [2, .4]][i]; const walk = i < 3;
    const x = walk ? lane[0] + Math.sin(t * .35 + i) * 1.6 : lane[0], z = lane[1]; c.root.position.set(x, 0, z); c.root.rotation.y = walk ? (Math.cos(t * .35 + i) > 0 ? Math.PI / 2 : -Math.PI / 2) : -.4 + i; pose(c, walk ? "walk" : "idle", t + i); alive(c, t); c.tick(t); }); }
// 1 – geeked on the sofa
shot(0, lr, C([.32, 1.32, 1.55], [0, 1.18, -1.3]), C([.26, 1.3, 1.25], [0, 1.18, -1.3]), (lt, t) => { onSofa(meL, t); alive(meL, t, 1); meL.arms[1].rotation.set(-1.35, 0, .25); meL.arms[0].rotation.set(-.2, 0, -.5); meL.hands("relax", "grab");
  meL.f({ red: true, open: .32, mouth: "smile", look: [.35, .15], bags: true }); meL.tick(t); phone.rotation.set(-1.2 + Math.sin(t * 60) * .06, Math.PI, Math.PI + Math.sin(t * 55) * .08); });
// 2 – phone close-up (camera follows the phone)
shot(1.9, lr, C([0, 0, 0], [0, 0, 0]), C([0, 0, 0], [0, 0, 0]), (lt, t) => { onSofa(meL, t); alive(meL, t, 1); meL.arms[1].rotation.set(-1.35, 0, .25); meL.hands("relax", "grab"); meL.f({ red: true, open: .32, mouth: "smile", bags: true }); meL.tick(t);
  phone.rotation.set(-1.2 + Math.sin(t * 60) * .06, Math.PI, Math.PI + Math.sin(t * 55) * .08); const p = new THREE.Vector3(); phone.getWorldPosition(p); cam.position.set(p.x + .1, p.y + .24, p.z + .8 - lt * .1); cam.lookAt(p.x, p.y + .02, p.z); }, { focus: .62, ap: .009, shake: .003, follow: true });
// 3 – boss on the phone at the checkout
shot(3.4, mk, C([.35, 1.78, 2.5], [0, 1.62, -.5]), C([.28, 1.75, 2.15], [0, 1.64, -.5]), (lt, t) => { store(t); [meM, bud].forEach(c => c.root.visible = false); cart.visible = false; pl(boss, 0, -.5, 0); pose(boss, "idle", t); alive(boss, t);
  boss.arms[1].rotation.set(-2.7, 0, -.55); boss.arms[0].rotation.set(-.6, 0, -.2); boss.hands("relax", "grab"); boss.f({ open: .75, brow: 1, mouth: "flat", stache: true }); boss.tick(t, talking("boss1", t)); }, { focus: 2.7 });
// 4 – you: panic, then "sure" + thumbs up
shot(5.0, lr, C([.28, 1.28, 1.2], [0, 1.17, -1.3]), C([.22, 1.26, 1.0], [0, 1.17, -1.3]), (lt, t) => { onSofa(meL, t); const k = lt > .72; meL.arms[1].rotation.set(-2.55, 0, -.3); meL.hands("relax", "grab");
  if (k) { meL.arms[0].rotation.set(-1.2, 0, -.35); meL.hands("thumb", "grab"); } else meL.arms[0].rotation.set(-.2, 0, -.5);
  meL.f({ red: true, open: k ? .45 : 1, mouth: k ? "grin" : "o", sweat: true, raise: k ? 0 : 14, tiny: !k, bags: true }); meL.tick(t, talking("me", t)); sweatFx(5.02, t, [.25, 1.55, -1.0], .12, .55); }, { focus: 2.5, shake: .004 });
// 5 – you push your buddy in a cart into the store
shot(6.6, mk, C([1.4, 1.5, 1.7], [0, 1.1, 7]), C([1.1, 1.42, 2.3], [0, 1.1, 6]), (lt, t) => { store(t, { extrasOn: false }); boss.root.visible = false; const z = lerp(9, 5.0, clamp(lt / 1.9)); cart.visible = true; cart.position.set(0, 0, z); cart.rotation.y = Math.PI;
  pl(meM, 0, z + 1.05, Math.PI); pose(meM, "walk", t * 1.3); alive(meM, t, .8); meM.arms.forEach(a => a.rotation.set(-1.45, 0, 0)); meM.hands("grab"); meM.f({ red: true, open: .4, mouth: "smile", bags: true }); meM.tick(t);
  pl(bud, 0, z - .05, Math.PI, .45); pose(bud, "sit", t); bud.rig.position.y = -.12; bud.legs.forEach(l => l.rotation.x = -1.3); bud.arms.forEach((a, i) => a.rotation.set(-.3, 0, (i ? 1 : -1) * (2.1 + Math.sin(t * 6) * .15))); bud.hands("peace"); bud.f({ happy: true, mouth: "grin", blush: true }); bud.tick(t); }, { focus: 4.5, ap: .002 });
// 6 – boss stares
shot(8.6, mk, C([-.45, 1.66, 4.75], [0, 1.68, 2.2]), C([-.38, 1.66, 4.45], [0, 1.68, 2.2]), (lt, t) => { store(t); pl(boss, 0, 2.2, 0); pose(boss, "idle", t); alive(boss, t); boss.arms[0].rotation.set(-.9, 0, .9); boss.arms[1].rotation.set(-.9, 0, -.9); boss.hands("fist");
  boss.f({ open: .42, brow: 1.2, mouth: "flat", stache: true, look: [-.5, 0] }); boss.tick(t, talking("boss2", t)); cart.visible = false; meM.root.visible = false; bud.root.visible = false; qFx(9.6, t, [.4, 2.55, 2.3], .22, .45); }, { focus: 2.5, ap: .005 });
// 7 – buddy, totally chill
shot(10.3, mk, C([.45, 1.9, 8.7], [0, 1.58, 4.8]), C([.4, 1.88, 8.4], [0, 1.58, 4.8]), (lt, t) => { store(t, { extrasOn: false }); boss.root.visible = false; meM.root.visible = false; cart.visible = true; cart.position.set(0, 0, 4.85); cart.rotation.y = Math.PI;
  pl(bud, 0, 4.8, 0, .45); pose(bud, "sit", t); alive(bud, t, .5); bud.rig.position.y = -.12; bud.legs.forEach(l => l.rotation.x = -1.3); bud.arms[0].rotation.set(-.5, 0, -.3); bud.arms[1].rotation.set(-2.5, 0, .35); bud.hands("relax", "peace");
  bud.f({ happy: true, mouth: "grin", blush: true }); bud.tick(t, talking("bud", t)); heartFx(10.6, t, [.3, 2.35, 5.0], .16, .6); }, { focus: 3.8, ap: .004 });
shots.sort((a, b) => a.t0 - b.t0);
function draw(t) { let i = 0; while (i + 1 < shots.length && shots[i + 1].t0 <= t) i++; const s = shots[i], t1 = i + 1 < shots.length ? shots[i + 1].t0 : TOTAL, k = ease((t - s.t0) / (t1 - s.t0));
  [meL, meM, boss, bud, ...extras].forEach(c => { c.root.rotation.x = 0; c.root.rotation.z = 0; c.head.rotation.set(0, 0, 0); });
  if (!s.follow) { cam.position.copy(v3(s.from.p).lerp(v3(s.to.p), k)); cam.lookAt(v3(s.from.l).lerp(v3(s.to.l), k)); }
  s.update(t - s.t0, t);
  cam.position.x += Math.sin(t * .9) * .012; cam.position.y += Math.sin(t * 1.3 + 1) * .01; shake(cam, t, s.shake);
  post.render(s.sc, s.focus, s.ap); }

// ---------- overlays ----------
gsap.set(".sb.c", { xPercent: -50 }); const tl = gsap.timeline({ paused: true });
const T = (id, a, b) => { tl.fromTo(id, { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: .14, ease: "back.out(3)", immediateRender: false }, a); tl.set(id, { opacity: 0 }, b); };
T("#t1", 0, 1.9); T("#t2", 1.9, 3.4); T("#b1", 3.6, 5.0); T("#b2", 5.75, 6.6); T("#t3", 6.6, 8.6); T("#b3", 8.8, 10.3); T("#b4", 10.5, TOTAL);
tl.fromTo("#flash", { opacity: .5 }, { opacity: 0, duration: .12, immediateRender: false }, 1.9); tl.fromTo("#flash", { opacity: .35 }, { opacity: 0, duration: .1, immediateRender: false }, 5.0);
const clock = { t: 0 }; tl.to(clock, { t: TOTAL, duration: TOTAL, ease: "none", onUpdate: () => draw(clock.t) }, 0);
window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl; tl.seek(0); draw(0);
