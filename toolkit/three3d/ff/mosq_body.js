// ================= 빗방울 맞은 모기 (과학 what-if) =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'mosq_timeline.json';
const grad = (() => { const d = new Uint8Array([120, 190, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
const ORG = 0xff5a1f, TEAL = 0x2f8f8a, GRY = 0xcfd2d6, DK = 0x2a2d33;
const BGC = new THREE.Color(0xbfd8ee); scene.background = BGC.clone(); scene.fog = new THREE.Fog(BGC, 26, 60);
const hemi = new THREE.HemisphereLight(0xfff4e6, 0x6a5a8a, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.radius = 4; scene.add(sun, sun.target);
const floorTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#e6d9bf'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,90,50,.18)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }, 40, 8);
const floor = add(mesh(new THREE.PlaneGeometry(240, 48), new THREE.MeshToonMaterial({ map: floorTex, gradientMap: grad })), 60, 0, 0); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
for (let i = 0; i < 40; i++) { const h = 3 + (i * 37 % 9); add(box(3 + (i % 3), h, 3, MM([0x9fb4d0, 0xb8c6dc, 0x8fa6c4, 0xc9b8d8][i % 4])), -10 + i * 3.4, h / 2, -12 - (i % 3) * 2); }
// ---------- paper-doll person (기존 그림체) ----------
const INK = '#1d1a22';
function drawChar(sp, pose, fr) { const PADS = pose.includes('P'), COV = pose.includes('C'); pose = pose.replace(/[PC]/g, ''); const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = INK; const col = sp.col, skin = '#f3dcc6';
  [.06, -.06].forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 22, 330); x.rotate(a); x.fillStyle = sp.pants || '#2b2a35'; x.beginPath(); x.roundRect(-14, 0, 28, 150, 12); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(sd * 6, 150, 26, 13, 0, 0, 7); x.fill(); x.restore(); });
  x.fillStyle = col; x.beginPath(); x.roundRect(68, 190, 120, 160, 34); x.fill(); x.stroke(); if (sp.btn) { x.fillStyle = '#e8e2d6'; [230, 270, 310].forEach(y => { x.beginPath(); x.arc(128, y, 8, 0, 7); x.fill(); x.lineWidth = 4; x.stroke(); x.lineWidth = 9; }); } if (sp.tie) { x.fillStyle = sp.tie; x.beginPath(); x.moveTo(128, 196); x.lineTo(118, 240); x.lineTo(128, 252); x.lineTo(138, 240); x.fill(); }
  let arms = [-.25, .25]; if (pose == 'write') arms = [-.6, .7 + fr * .15]; if (pose == 'shock') arms = [-2.5, 2.6]; if (pose == 'paper') arms = [-1.0, 1.0]; if (pose == 'point') arms = [-.2, 1.5]; if (pose == 'behind') arms = [.3, -.3];
  arms.forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 58, 210); x.rotate(a); x.fillStyle = col; x.beginPath(); x.roundRect(-14, 0, 28, 120, 12); x.fill(); x.stroke(); x.fillStyle = skin; x.beginPath(); x.arc(0, 128, 15, 0, 7); x.fill(); x.stroke(); if (pose == 'write' && i == 1) { x.fillStyle = '#f2c230'; x.fillRect(-4, 130, 8, 40); } x.restore(); });
  if (pose == 'paper') { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(70, 250, 116, 130, 6); x.fill(); x.lineWidth = 6; x.stroke(); x.fillStyle = '#3d8fd6'; [[85, 40], [105, 70], [125, 50], [145, 30], [165, 100]].forEach(([bx, bh], k) => x.fillRect(bx - 8, 365 - bh, 16, bh)); x.fillStyle = '#d9443a'; x.fillRect(157, 265, 16, 100); x.lineWidth = 9; }
  if (COV) { x.fillStyle = 'rgba(255,90,31,.92)'; x.beginPath(); x.roundRect(60, 180, 136, 290, 26); x.fill(); x.lineWidth = 6; x.stroke(); x.lineWidth = 9; }
  if (PADS) { const hp = pose == 'shock' ? [[128 - 58 + Math.sin(-2.5) * -128, 210 + Math.cos(-2.5) * 128], [128 + 58 + Math.sin(2.6) * -128, 210 + Math.cos(2.6) * 128]] : [[128 - 58 + Math.sin(-.25) * -128, 338], [128 + 58 + Math.sin(.25) * -128, 338]]; hp.forEach(([hx, hy]) => { x.fillStyle = '#ff5a1f'; x.beginPath(); x.arc(hx, hy, 24, 0, 7); x.fill(); x.lineWidth = 6; x.stroke(); }); x.lineWidth = 9; }
  x.fillStyle = skin; x.beginPath(); x.ellipse(128, 120, 66, 74, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; const big = pose == 'shock';
  [-24, 24].forEach(d => { x.beginPath(); x.arc(128 + d, 116, big ? 10 : 6, 0, 7); x.fill(); }); x.lineWidth = 6; x.beginPath(); if (big) x.ellipse(128, 158, 12, 16, 0, 0, 7); else if (pose == 'sus') { x.moveTo(110, 150); x.lineTo(146, 146); } else if (pose == 'smug') { x.moveTo(108, 146); x.quadraticCurveTo(130, 160, 150, 140); } else x.arc(128, 146, 14, .2, Math.PI - .2); x.stroke();
  if (pose == 'sus') { x.beginPath(); x.moveTo(98, 98); x.lineTo(118, 104); x.moveTo(158, 98); x.lineTo(138, 104); x.stroke(); }
  if (sp.specs) { x.lineWidth = 6; [-24, 24].forEach(d => { x.beginPath(); x.arc(128 + d, 116, 18, 0, 7); x.stroke(); }); x.beginPath(); x.moveTo(122, 116); x.lineTo(134, 116); x.stroke(); }
  x.lineWidth = 9; const h = sp.hat;
  if (h == 'hair') { x.fillStyle = sp.hatc || '#3a2a1a'; x.beginPath(); x.ellipse(128, 70, 66, 34, 0, Math.PI, 0); x.fill(); x.stroke(); }
  if (h == 'cap') { x.fillStyle = sp.hatc || '#3b4a6a'; x.beginPath(); x.ellipse(128, 62, 70, 26, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(150, 64, 60, 12, 0, 0, 7); x.fill(); x.stroke(); }
  if (h == 'bob') { x.fillStyle = sp.hatc || '#5a3a2a'; x.beginPath(); x.arc(128, 104, 80, Math.PI * 1.02, -.02 * Math.PI); x.lineTo(206, 150); x.lineTo(196, 104); x.moveTo(50, 104); x.lineTo(60, 150); x.lineTo(56, 104); x.fill(); x.stroke(); }
  if (h == 'hood') { x.fillStyle = col; x.beginPath(); x.arc(128, 110, 86, Math.PI * .9, Math.PI * 2.1); x.fill(); x.stroke(); x.fillStyle = skin; x.beginPath(); x.ellipse(128, 124, 60, 64, 0, 0, 7); x.fill(); x.fillStyle = INK; [-22, 22].forEach(d => { x.beginPath(); x.arc(128 + d, 120, 6, 0, 7); x.fill(); }); x.lineWidth = 6; x.beginPath(); x.moveTo(112, 150); x.lineTo(144, 150); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const TEXC = {}; function texOf(sp, p, fr) { const k = sp.id + p + fr; if (!TEXC[k]) TEXC[k] = drawChar(sp, p, fr); return TEXC[k]; }
let PID = 0; const CARDS = [];
function makeMascot(s = 1, sp0) { const sp = Object.assign({ col: '#d9443a', hat: 'hair', hatc: '#3a2a1a', pants: '#2b3a6a' }, sp0 || {}); sp.id = 'p' + (PID++); const g = new THREE.Group(); const m = NO_OL(new THREE.MeshBasicMaterial({ map: texOf(sp, 'idle', 0), transparent: true, alphaTest: .5, side: THREE.DoubleSide, toneMapped: false }));
  const pl = mesh(new THREE.PlaneGeometry(1.0, 2.0), m); pl.position.y = 1.0; pl.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: .5 }); pl.castShadow = true; g.add(pl); g.scale.setScalar(s); scene.add(g);
  const pad = { visible: false }; const arms = [{ userData: { pad }, rotation: {} }, { userData: { pad }, rotation: {} }]; const o = { g, pl, m, sp, arms, legs: [{ rotation: {} }, { rotation: {} }], eyes: [], body: pl, face: true }; CARDS.push(o); return o; }
function setTex(o, p, fr) { const tx = texOf(o.sp, p, fr); if (o.m.map !== tx) { o.m.map = tx; o.pl.customDepthMaterial.map = tx; o.m.needsUpdate = true; } }
function poseM(o, kind, t) { const fr = Math.floor(t * 4) % 2; const p = kind == 'climb' || kind == 'up' ? 'shock' : kind == 'shrug' ? 'point' : 'idle'; o.sp.pads = o.arms[0].userData.pad.visible; setTex(o, p + (o.sp.pads ? 'P' : '') + (o.sp.cover ? 'C' : ''), kind == 'climb' ? fr : 0); }
// ---------- shared ----------
scene.fog = new THREE.Fog(BGC, 50, 120);
const BLUE = 0x3d8fd6, RED3 = 0xe8463a;
const dropMatB = new THREE.MeshToonMaterial({ color: 0x5ab8f5, gradientMap: grad, transparent: true, opacity: .82 });
function bigDrop(r) { const g = new THREE.Group(); const geo = new THREE.SphereGeometry(r, 28, 20); geo.scale(1, .88, 1); const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y < -r * .55) pos.setY(i, -r * .55 + (y + r * .55) * .35); } geo.computeVertexNormals();
  const m = mesh(geo, dropMatB); m.castShadow = false; g.add(m); const hl = add(mesh(new THREE.SphereGeometry(r * .18, 10, 8), NO_OL(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 }))), -r * .4, r * .35, r * .62, g); hl.scale.set(1, 1.6, .5); scene.add(g); return g; }
// toon mosquito (original simple design)
function mosquito(s = 1) { const g = new THREE.Group(); const bodyM = MM(0x5b5560), dark = MM(0x2a2630), stripe = MM(0xe8e2d6);
  const th = add(mesh(new THREE.SphereGeometry(.32, 14, 10), bodyM), 0, 0, 0, g); th.scale.set(1, .9, 1.1);
  const ab = add(mesh(new THREE.SphereGeometry(.24, 14, 10), bodyM), 0, -.1, -.75, g); ab.scale.set(1, .85, 2.3); ab.rotation.x = -.25;
  for (let k = 0; k < 3; k++) { const r = add(mesh(new THREE.TorusGeometry(.2 - k * .03, .03, 6, 16), NO_OL(stripe)), 0, -.13 - k * .04, -.55 - k * .25, g); }
  const hd = add(mesh(new THREE.SphereGeometry(.22, 14, 10), bodyM), 0, .08, .42, g);
  [-1, 1].forEach(sd => { const e = add(mesh(new THREE.SphereGeometry(.12, 12, 10), MM(0xffffff)), sd * .12, .16, .55, g); add(mesh(new THREE.SphereGeometry(.065, 10, 8), NO_OL(MM(0x111111))), sd * .13, .17, .65, g); });
  const pb = add(cyl(.018, .01, .7, NO_OL(dark), 6), 0, -.05, .9, g); pb.rotation.x = Math.PI / 2 + .25;
  const legs = []; [-1, 1].forEach(sd => [.15, 0, -.15].forEach((z, k) => { const l = new THREE.Group(); add(l, sd * .2, -.15, z, g); const a = add(cyl(.016, .016, .7, NO_OL(dark), 5), sd * .3, .12, 0, l); a.rotation.z = sd * 1.1; const b2 = add(cyl(.014, .012, .9, NO_OL(dark), 5), sd * .6, -.3, 0, l); b2.rotation.z = -sd * .35; legs.push(l); }));
  const wm = NO_OL(new THREE.MeshToonMaterial({ color: 0xdff3ff, gradientMap: grad, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }));
  const wings = [-1, 1].map(sd => { const w = new THREE.Group(); add(w, sd * .12, .25, .05, g); const p = add(mesh(new THREE.CircleGeometry(.5, 18), wm), sd * .55, 0, -.25, w); p.scale.set(1, .32, 1); p.rotation.x = -Math.PI / 2; p.rotation.z = sd * -.35; return w; });
  g.scale.setScalar(s); scene.add(g); return { g, wings, legs }; }
function flap(m, t, amp = .7) { m.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * (.25 + amp * Math.sin(t * 60))); }
// ---------- A: rain town (hook) ----------
for (let i = 0; i < 6; i++) { const hx = -7 + i * 2.8, hz = -4 - (i % 2) * 1.6; add(box(2, 1.8, 2, MM([0xf2e3c6, 0xe8c9a8, 0xd9e2cf][i % 3])), hx, .9, hz); const rf = add(mesh(new THREE.ConeGeometry(1.6, 1.2, 4), MM([0xd9443a, 0x3d6fb6, 0x7a9a4a][i % 3])), hx, 2.4, hz); rf.rotation.y = Math.PI / 4; }
const cloudA = group(0, 12, -5); [[0, 0, 0, 2.4], [2.4, -.3, .3, 1.8], [-2.5, -.3, .2, 1.9], [1, .9, -.2, 1.7], [-1, .8, .1, 1.6], [4, -.6, 0, 1.3], [-4.1, -.6, 0, 1.3]].forEach(([x, y, z, r]) => add(mesh(new THREE.SphereGeometry(r, 16, 12), MM(0xd6dde6)), x, y, z, cloudA));
const sDropGeo = new THREE.SphereGeometry(.09, 8, 6); sDropGeo.scale(1, 2.2, 1); const sDropMat = NO_OL(MM(0x6cc4ff));
const RAIN = []; for (let i = 0; i < 70; i++) { const d = add(mesh(sDropGeo, sDropMat), -8 + (i * 7.3 % 16), 5, -3 + (i * 3.1 % 8)); d.userData.ph = (i * .137) % 1; d.castShadow = false; RAIN.push(d); }
const mA = mosquito(1); mA.g.position.set(0, 3.2, 1.5);
const dA = bigDrop(1.05); dA.position.set(0, 8, 1.5);
const puddleA = add(mesh(new THREE.CircleGeometry(2.2, 28), NO_OL(MM(0x8fb8d8))), 2.5, .02, 3); puddleA.rotation.x = -Math.PI / 2;
// ---------- B: lab ----------
const LX = 24;
add(box(10, .3, 6, MM(0xd5dde6)), LX, 1.6, 0); [[-4.6, -2.6], [4.6, -2.6], [-4.6, 2.6], [4.6, 2.6]].forEach(([x, z]) => add(box(.3, 1.6, .3, MM(0x9aa2ab)), LX + x, .8, z));
const cage = group(LX, 1.75, 0); add(mesh(new THREE.BoxGeometry(3.2, 3.2, 3.2), NO_OL(new THREE.MeshToonMaterial({ color: 0xe8f4ff, gradientMap: grad, transparent: true, opacity: .16, depthWrite: false }))), 0, 1.6, 0, cage);
{ const ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, 3.2, 3.2)), new THREE.LineBasicMaterial({ color: 0x2a2d33 })); ed.position.y = 1.6; cage.add(ed);
  const gm = new THREE.LineBasicMaterial({ color: 0x6a7080, transparent: true, opacity: .35 }); const pts = []; for (let k = -1.6; k <= 1.6; k += .4) { pts.push(-1.6, 0, k, -1.6, 3.2, k, k, 0, -1.6, k, 3.2, -1.6, -1.6, k + 1.6, -1.6, 1.6, k + 1.6, -1.6, -1.6, k + 1.6, -1.6, -1.6, k + 1.6, 1.6); } const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); cage.add(new THREE.LineSegments(gg, gm)); }
const nozzle = group(LX, 7.2, 0); add(cyl(.3, .3, 1.2, MM(0x9aa2ab), 12), 0, 0, 0, nozzle); add(cyl(.18, .1, .4, MM(DK), 12), 0, -.8, 0, nozzle); add(box(4, .25, .25, MM(0x9aa2ab)), 1.8, .4, 0, nozzle); add(box(.25, 6.5, .25, MM(0x9aa2ab)), 3.7, -2.7, 0, nozzle);
const camHS = group(LX - 4.2, 1.75, 3.2); add(box(1.1, .8, 1.4, MM(0x2a2d33), .08), 0, 1.6, 0, camHS); add(cyl(.3, .36, .7, MM(0x1a1c20), 18), .0, 1.6, -.95, camHS).rotation.x = Math.PI / 2; add(cyl(.22, .22, .05, NO_OL(MM(0x4aa3e8)), 18), 0, 1.6, -1.31, camHS).rotation.x = Math.PI / 2; add(mesh(new THREE.SphereGeometry(.08, 8, 6), NO_OL(new THREE.MeshBasicMaterial({ color: 0xff3020 }))), .4, 2.05, .4, camHS);
[-1, 0, 1].forEach(k => { const lg = add(cyl(.04, .04, 1.4, MM(DK), 5), k * .3, .6, k == 0 ? .3 : -.15, camHS); lg.rotation.z = k * .25; }); camHS.lookAt(LX, 3, 0);
const mProf = makeMascot(1.55, { col: '#f4f4f2', hat: 'hair', hatc: '#3a2a1a', specs: true, btn: true }); mProf.g.position.set(LX + 2.6, 0, 3.0);
const mB = mosquito(.55); mB.g.position.set(LX, 3.4, 0);
const dB = bigDrop(.42); dB.position.set(LX, 7, 0);
// ---------- C: ride (sky) ----------
const RX = 48;
const cloudC = group(RX, 22, -6); [[0, 0, 0, 3], [3, -.4, .3, 2.2], [-3.1, -.4, .2, 2.3], [1.3, 1.1, -.2, 2.1]].forEach(([x, y, z, r]) => add(mesh(new THREE.SphereGeometry(r, 16, 12), MM(0xeef2f6)), x, y, z, cloudC));
const dC = bigDrop(1.4); dC.position.set(RX, 20, 0);
const mC = mosquito(.62); mC.g.position.set(RX, 18.6, .2);
const ruler = group(RX - 3.2, 0, -.4); const RTOP = 19, RLEN = 12; add(box(.18, RLEN, .18, MM(0xf4f4f2)), 0, RTOP - RLEN / 2, 0, ruler); for (let k = 0; k <= 20; k++) add(box(k % 5 ? .45 : .8, .07, .12, NO_OL(MM(k % 5 ? 0x2a2d33 : RED3))), .25, RTOP - k * RLEN / 20, 0, ruler);
const BG_SKY = []; for (let i = 0; i < 40; i++) { const d = add(mesh(sDropGeo, sDropMat), RX - 9 + (i * 5.3 % 18), 10, -5 + (i * 2.7 % 4)); d.userData.ph = (i * .173) % 1; d.castShadow = false; BG_SKY.push(d); }
// ---------- D: ground ----------
const GX = 72;
add(box(14, .16, 8, MM(0x9c8c6a)), GX, .08, 0); const pud = add(mesh(new THREE.CircleGeometry(2.4, 30), NO_OL(MM(0x7fb0d6))), GX, .18, 1); pud.rotation.x = -Math.PI / 2;
for (let i = 0; i < 12; i++) { const gr = add(mesh(new THREE.ConeGeometry(.12, .7, 4), MM(0x6f9a4a)), GX - 6 + (i * 1.1), .5, -2.5 + (i % 3) * .4); }
const mD = mosquito(.6); mD.g.position.set(GX - 3, .9, 1);
const dD = bigDrop(.9); dD.position.set(GX, 12, 1);
const splash = group(GX, .2, 1); const SPL = []; for (let k = 0; k < 10; k++) { const s = add(mesh(new THREE.SphereGeometry(.14, 8, 6), NO_OL(MM(0x6cc4ff))), 0, 0, 0, splash); SPL.push(s); }
const sring = add(mesh(new THREE.TorusGeometry(1, .06, 6, 30), NO_OL(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }))), GX, .22, 1); sring.rotation.x = Math.PI / 2;
// ---------- state ----------
const effect = new OutlineEffect(R, { defaultThickness: .0045, defaultColor: [.08, .06, .1] });
function rainFall(arr, t, top, bot, sp) { arr.forEach(d => { const u = (d.userData.ph + t * sp) % 1; d.position.y = lerp(top, bot, u); }); }
function state(t) {
  // A hook: giant drop slowly approaches mosquito
  rainFall(RAIN, t, 11, .1, .5); flap(mA, t); mA.g.rotation.set(.1 * Math.sin(t * 2), -.5 + .2 * Math.sin(t * 1.3), 0);
  { const p = pr(t, 0, S.speed.start); dA.position.set(0, lerp(8.4, 4.6, E.out(p)), 1.5); mA.g.position.set(.05 * Math.sin(t * 9), 3.0 + .06 * Math.sin(t * 7), 1.5); }
  // B lab
  flap(mB, t, .6); { const hit = C.hitme, f = pr(t, hit - .5, hit), after = pr(t, hit, hit + .5);
    if (t < hit) { dB.position.set(LX, lerp(6.6, 3.85, f * f), 0); dB.visible = t > hit - .55; mB.g.position.set(LX + .05 * Math.sin(t * 8), 3.4, 0); mB.g.rotation.set(0, -.7, 0); }
    else if (t < hit + .9) { dB.visible = true; dB.position.set(LX + .2 * after, lerp(3.85, 1.9, after), 0); mB.g.position.set(LX + .5 * after, lerp(3.4, 2.5, Math.sin(after * Math.PI) * .7 + after * .2), 0); mB.g.rotation.set(after * 6.28, -.7, after * 3); dB.scale.setScalar(1 - .3 * after); }
    else { dB.visible = false; const r = pr(t, hit + .9, hit + 2); mB.g.position.set(LX + .5 - .5 * E.out(r), lerp(2.7, 3.4, E.out(r)), 0); mB.g.rotation.set(0, -.7, 0); }
    // repeat hits after alive
    if (t > C.hitd) { const k = (t - C.hitd) % 1.6, ph = pr(k, 0, .4); dB.visible = k < .55; dB.scale.setScalar(1); dB.position.set(LX, k < .4 ? lerp(6.6, 3.85, ph * ph) : 3.85 - (k - .4) * 8, 0); const af = pr(k, .4, .9); mB.g.position.set(LX + .4 * Math.sin(af * Math.PI), 3.4 - .7 * Math.sin(af * Math.PI), 0); mB.g.rotation.set(af * 6.28, -.7, 0); } }
  setTex(mProf, t > C.alive ? 'point' : t > C.gt ? 'paper' : 'idle', 0);
  // C ride: drop with mosquito falls, slip at C.slip
  flap(mC, t, t < C.slip ? .15 : .7); rainFall(BG_SKY, t, 22, 2, .6);
  { const a = S.ride.start - .2, b = C.slip + .3; const p = pr(t, a, b); const y = lerp(20, 20 - RLEN * .98, p); dC.position.set(RX, y, 0);
    if (t < C.slip + .1) { mC.g.position.set(RX, y - 1.32, .25); mC.g.rotation.set(-1.2, 0, 0); }
    else { const s = pr(t, C.slip + .1, C.slip + 1.4); mC.g.position.set(RX + 2.4 * E.out(s), lerp(20 - RLEN * .9 - 1.3, 20 - RLEN * .9 + .6, E.out(s)), .25 + .5 * s); mC.g.rotation.set(lerp(-1.2, 0, E.out(s)), -1.4 * E.out(s), 0); }
    if (t > b) dC.position.y = y - (t - b) * 9; }
  // D ground: low-flying mosquito hit into puddle
  { const hit = C.splat + .1; flap(mD, t, t < hit ? .7 : 0); const fl = pr(t, S.ground.start, hit); if (t < hit) { mD.g.position.set(lerp(GX - 3.5, GX, E.out(fl)), .9 + .05 * Math.sin(t * 8), 1); mD.g.rotation.set(0, Math.PI / 2 - .3, 0); mD.g.scale.setScalar(.6); }
    else { mD.g.position.set(GX, .26, 1); mD.g.rotation.set(0, Math.PI / 2 - .3, .3); mD.g.scale.set(.66, .3, .66); }
    const fd = pr(t, hit - .45, hit); dD.visible = t < hit + .05 && t > hit - .5; dD.position.set(GX, lerp(7, 1.4, fd * fd), 1);
    const sp = pr(t, hit, hit + .8); SPL.forEach((s, k) => { const an = k / 10 * 6.28; s.visible = sp > 0 && sp < 1; s.position.set(Math.cos(an) * 1.6 * sp, Math.sin(sp * Math.PI) * 1.1, Math.sin(an) * 1.6 * sp); }); sring.visible = sp > 0 && sp < 1; sring.scale.setScalar(.3 + 2.2 * sp); sring.material.opacity = 1 - sp; }
  return {}; }
const KEYS = () => [
  [0, [2.6, 4.8, 10.5], [0, 4.7, 1.5], 42], [S.speed.start - .1, [2.8, 4.4, 9.2], [0, 4.1, 1.5], 42],
  [S.hit.start, [LX - 1, 5, 13], [LX, 3.4, 0], 42], [C.nodge - .05 + .8, [LX - .5, 4.4, 9], [LX, 3.4, 0], 38], [C.gt - .2, [LX + .5, 4.4, 9], [LX, 3.4, 0], 38], [C.gt + .8, [LX + 2.5, 4.4, 12], [LX + 1.5, 3.0, 0], 44], [C.cam, [LX - 1.5, 4.2, 11], [LX - 1.5, 3.0, 0], 44], [C.hitd, [LX + .2, 4.2, 7], [LX, 3.3, 0], 36], [S.why.start, [LX + .2, 4.2, 6.6], [LX, 3.3, 0], 36],
  [S.ride.start, [RX + 4, 19.4, 11], [RX, 18.3, 0], 42], [C.x20, [RX + 3.5, 15.4, 14], [RX - 1, 14.2, 0], 48], [C.slip, [RX + 3.4, 11.6, 11], [RX, 9.8, 0], 46], [S.force.start, [RX + 4, 11.4, 10.5], [RX + 1.2, 9.6, 0], 44],
  [S.ground.start, [GX - 1, 2.3, 7.5], [GX - 1, .8, 1], 40], [C.splat, [GX, 2.4, 7], [GX, .8, 1], 40], [S.outro.start, [GX, 2.0, 5.5], [GX, .5, 1], 38], [80, [GX, 2.0, 5.5], [GX, .5, 1], 38]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; const p = E.io(pr(t, t0, t1));
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p)); cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T); CARDS.forEach(o => o.g.quaternion.copy(cam.quaternion)); sun.position.set(T[0] - 6, T[1] + 14, 9); sun.target.position.set(T[0], T[1] - 2, 0); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
