// ================= 물 위를 달리는 사람 (과학 what-if) =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'water_timeline.json';
const grad = (() => { const d = new Uint8Array([120, 190, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
const ORG = 0xff5a1f, TEAL = 0x2f8f8a, GRY = 0xcfd2d6, DK = 0x2a2d33;
const BGC = new THREE.Color(0xbfd8ee); scene.background = BGC.clone(); scene.fog = new THREE.Fog(BGC, 26, 60);
const hemi = new THREE.HemisphereLight(0xfff4e6, 0x6a5a8a, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.radius = 4; scene.add(sun, sun.target);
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
const effect = new OutlineEffect(R, { defaultThickness: .0045, defaultColor: [.08, .06, .1] });
const waterMat = NO_OL(new THREE.MeshToonMaterial({ color: 0x3f9fe0, gradientMap: grad, transparent: true, opacity: .88 }));
const foamMat = NO_OL(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 }));
function splashRing(p) { const r = add(mesh(new THREE.TorusGeometry(1, .05, 6, 28), foamMat.clone()), 0, 0, 0, p); r.rotation.x = Math.PI / 2; r.castShadow = false; return r; }
function setRing(r, x, y, z, u) { r.visible = u > 0 && u < 1; r.position.set(x, y, z); r.scale.setScalar(.15 + 1.1 * u); r.material.opacity = .9 * (1 - u); }
const LIZG = 0x5fae3a, LIZD = 0x3c7a25;
// original toon lizard (upright runner)
function lizard(s = 1) { const g = new THREE.Group(); const body = MM(LIZG), dark = MM(LIZD), belly = MM(0xd8e6a0);
  const torso = add(mesh(new THREE.SphereGeometry(.45, 16, 12), body), 0, 1.15, 0, g); torso.scale.set(.8, 1.35, .85); torso.rotation.x = -.35;
  add(mesh(new THREE.SphereGeometry(.3, 12, 10), belly), 0, 1.1, .2, g).scale.set(.8, 1.4, .6);
  const head = group(0, 1.85, .38, g); add(mesh(new THREE.SphereGeometry(.3, 14, 10), body), 0, 0, 0, head).scale.set(.9, .8, 1.3); add(mesh(new THREE.SphereGeometry(.18, 10, 8), body), 0, -.06, .32, head).scale.set(1, .7, 1);
  [-1, 1].forEach(sd => { add(mesh(new THREE.SphereGeometry(.11, 10, 8), MM(0xffffff)), sd * .2, .1, .18, head); add(mesh(new THREE.SphereGeometry(.06, 8, 6), NO_OL(MM(0x111111))), sd * .24, .11, .26, head); });
  for (let k = 0; k < 4; k++) { const c = add(mesh(new THREE.ConeGeometry(.09 - k * .012, .32 - k * .04, 4), dark), 0, .28 - k * .05, -.1 - k * .17, head); c.rotation.x = -.5; }
  for (let k = 0; k < 5; k++) { const c = add(mesh(new THREE.ConeGeometry(.08, .28, 4), dark), 0, 1.55 - k * .17, -.28 - k * .06, g); c.rotation.x = -.6; }
  const tail = add(mesh(new THREE.ConeGeometry(.2, 2.4, 10), body), 0, .75, -1.35, g); tail.rotation.x = -1.25;
  const arms = [-1, 1].map(sd => { const a = add(cyl(.06, .05, .5, body, 6), sd * .34, 1.3, .25, g); a.rotation.x = -.9; return a; });
  const legs = [-1, 1].map(sd => { const L = group(sd * .25, .95, 0, g); add(cyl(.1, .08, .55, body, 6), 0, -.27, 0, L); const sh = group(0, -.52, 0, L); add(cyl(.07, .06, .5, body, 6), 0, -.25, 0, sh);
    const ft = group(0, -.5, .05, sh); [-.12, 0, .12].forEach(dx => { const toe = add(cyl(.035, .025, .45, dark, 5), dx, 0, .2, ft); toe.rotation.x = Math.PI / 2; toe.rotation.z = dx * 1.5; }); return { L, sh, ft }; });
  g.scale.setScalar(s); scene.add(g); return { g, legs, arms, tail }; }
function runCycle(z, t, f = 9) { z.legs.forEach((l, i) => { const ph = t * f + i * Math.PI; l.L.rotation.x = .9 * Math.sin(ph); l.sh.rotation.x = .6 + .6 * Math.sin(ph + 1.2); }); z.arms.forEach((a, i) => a.rotation.x = -.9 + .4 * Math.sin(t * f + i * Math.PI)); }
function tree(x, z, h = 4, p = scene) { const g = group(x, 0, z, p); add(cyl(.22, .3, h, MM(0x7a5a3a), 7), 0, h / 2, 0, g); [[0, h + .4, 0, 1.5], [.9, h - .2, .3, 1.1], [-.9, h - .1, -.2, 1.2], [0, h + 1.3, -.2, 1]].forEach(([a, b, c, r]) => add(mesh(new THREE.IcosahedronGeometry(r, 0), MM([0x3f8f3a, 0x4fa548, 0x2f7a35][Math.round(r * 10) % 3])), a, b, c, g)); return g; }
// ---------- A: jungle pond ----------
const jungle = group(0, 0, 0);
add(box(40, .4, 30, MM(0x6c9a3c)), 0, -.2, -10, jungle);
const pondA = add(mesh(new THREE.PlaneGeometry(26, 12), waterMat), 0, .05, 1, jungle); pondA.rotation.x = -Math.PI / 2; pondA.receiveShadow = true;
add(box(26, .6, 6, MM(0x6c9a3c)), 0, -.05, 10, jungle);
for (let i = 0; i < 12; i++) tree(-14 + i * 2.6, -7 - (i % 3) * 1.8, 3.5 + (i * 7 % 4), jungle);
for (let i = 0; i < 6; i++) { const lp = add(mesh(new THREE.CircleGeometry(.5 + (i % 2) * .2, 14, .3, 5.6), NO_OL(MM(0x4f9a3a))), -9 + i * 3.7, .08, -2.5 + (i * 1.7 % 5), jungle); lp.rotation.x = -Math.PI / 2; }
for (let i = 0; i < 14; i++) { const r = add(mesh(new THREE.ConeGeometry(.15, 1.2, 4), MM(0x4f8a2a)), -12 + i * 1.8, .5, -4.6 + (i % 2) * .4, jungle); }
const lizA = lizard(.75); const ringsA = Array.from({ length: 8 }, () => splashRing(scene));
const pA = makeMascot(1.25, { col: '#3d8fd6', hat: 'hair', hatc: '#3a2a1a', pants: '#2b3a6a' }); pA.g.position.set(3, 0, 3);
const ringsP = Array.from({ length: 3 }, () => splashRing(scene));
// ---------- B: cutaway tank ----------
const BX = 34, BY = 0;
add(box(16, .5, 10, MM(0xd8cdb5)), BX, -.25, 0);
const tank = group(BX, 0, 0); const TW = 7, TH = 5.2, TD = 3;
add(mesh(new THREE.BoxGeometry(TW, TH, TD), NO_OL(new THREE.MeshToonMaterial({ color: 0x4aa3e8, gradientMap: grad, transparent: true, opacity: .42, depthWrite: false }))), 0, TH / 2, 0, tank);
{ const ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(TW, TH + 1.2, TD)), new THREE.LineBasicMaterial({ color: 0x1f2430 })); ed.position.y = (TH + 1.2) / 2; tank.add(ed); }
const surfB = add(mesh(new THREE.PlaneGeometry(TW, TD), NO_OL(new THREE.MeshToonMaterial({ color: 0x8fd0ff, gradientMap: grad, transparent: true, opacity: .55, side: THREE.DoubleSide }))), 0, TH, 0, tank); surfB.rotation.x = -Math.PI / 2;
const cavMat = NO_OL(new THREE.MeshToonMaterial({ color: 0xf4fbff, gradientMap: grad, transparent: true, opacity: .95 }));
let cavity = null; function setCavity(depth, neck) { if (cavity) { tank.remove(cavity); cavity.geometry.dispose(); } if (depth < .05) { cavity = null; return; }
  const pts = []; const n = 14; for (let i = 0; i <= n; i++) { const u = i / n; const y = -depth * (1 - u); let r = .95 * Math.sin(Math.PI * Math.min(1, (1 - u) * 1.1 + .05)) * (.6 + .4 * (1 - u)); const nk = cl((u - .55) / .45); r *= 1 - neck * Math.sin(nk * Math.PI) * .95; pts.push([Math.max(.02, r), y]); }
  pts[0][0] = .02; cavity = lathe(pts, cavMat, 24); cavity.castShadow = false; cavity.position.y = TH; tank.add(cavity); }
const bigFoot = group(BX, 8, 0); { const fm = MM(LIZG), dk = MM(LIZD); add(cyl(.35, .3, 2.6, fm, 10), 0, 1.4, 0, bigFoot); add(mesh(new THREE.SphereGeometry(.45, 12, 10), fm), 0, .05, 0, bigFoot).scale.set(1.2, .5, 1.3);
  [-.45, -.15, .15, .45].forEach((dx, k) => { const toe = add(cyl(.12, .08, 1.4, fm, 8), dx * 1.5, -.05, .6, bigFoot); toe.rotation.x = Math.PI / 2; toe.rotation.y = dx * .5; add(mesh(new THREE.ConeGeometry(.08, .25, 6), dk), dx * 1.5 + dx * .45, -.05, 1.35, bigFoot).rotation.x = Math.PI / 2; }); }
const BUB = []; for (let k = 0; k < 14; k++) { const b = add(mesh(new THREE.SphereGeometry(.12 + (k % 3) * .06, 8, 6), NO_OL(MM(0xffffff))), 0, 0, 0, tank); b.visible = false; BUB.push(b); }
const ringsB = [splashRing(tank), splashRing(tank)];
// ---------- C: lab pool with harness ----------
const CX = 68;
add(box(22, .5, 14, MM(0xcfd6dd)), CX, -.25, 0);
const poolC = group(CX, 0, 0); add(box(8.4, 1.4, .4, MM(0xf2f2ee)), 0, .7, 2.2, poolC); add(box(8.4, 1.4, .4, MM(0xf2f2ee)), 0, .7, -2.2, poolC); add(box(.4, 1.4, 4.8, MM(0xf2f2ee)), -4.2, .7, 0, poolC); add(box(.4, 1.4, 4.8, MM(0xf2f2ee)), 4.2, .7, 0, poolC);
const wC = add(mesh(new THREE.PlaneGeometry(8, 4), waterMat), 0, 1.2, 0, poolC); wC.rotation.x = -Math.PI / 2;
for (let k = 0; k < 4; k++) add(box(8, .02, .1, NO_OL(MM(0x2f6fb0))), 0, .3, -1.5 + k, poolC);
[-1, 1].forEach(sd => { add(box(.3, 7.4, .3, MM(0x2a2d33)), sd * 3, 3.7, -2.6, poolC); add(box(.3, 7.4, .3, MM(0x2a2d33)), sd * 3, 3.7, 2.6, poolC); add(box(.3, .3, 5.5, MM(0x2a2d33)), sd * 3, 7.4, 0, poolC); }); add(box(6.3, .3, .3, MM(0x2a2d33)), 0, 7.4, 0, poolC);
const pulley = add(cyl(.35, .35, .2, MM(ORG), 16), 0, 7.1, 0, poolC); pulley.rotation.x = Math.PI / 2;
const rope = add(cyl(.04, .04, 1, NO_OL(MM(0xf0e6c8)), 6), 0, 5, 0, poolC);
const weight = group(5.2, 0, 0, poolC); add(box(1, 1.2, 1, MM(0x55595f), .08), 0, 0, 0, weight); add(cyl(.04, .04, 6, NO_OL(MM(0xf0e6c8)), 6), 0, 3.6, 0, weight); add(box(2.6, .2, .2, MM(0x2a2d33)), -2.3, 7.4 - 0, 0, poolC);
const pC = makeMascot(1.4, { col: '#ff7a2a', hat: 'cap', hatc: '#2b3a6a', pants: '#2b2a35' }); 
const harness = add(box(.9, .14, .5, NO_OL(MM(0x1f2430))), 0, 0, 0);
const finMat = NO_OL(MM(0xffd21f)); const fins = [-1, 1].map(sd => add(box(.36, .05, .7, finMat), 0, 0, 0));
const ringsC = [splashRing(scene), splashRing(scene), splashRing(scene)];
const profC = makeMascot(1.4, { col: '#f4f4f2', hat: 'hair', hatc: '#5a3a2a', specs: true, btn: true }); profC.g.position.set(CX - 6, 0, 2.6);
const clip = group(CX - 6.4, 1.6, 3.6); add(box(.7, .9, .08, MM(0xffffff)), 0, 0, 0, clip);
// ---------- D: moon ----------
const DX = 104;
const moonG = group(DX, 0, 0); add(box(60, .5, 40, MM(0xb9b6b0)), 0, -.25, -8, moonG);
for (let i = 0; i < 9; i++) { const cr = add(mesh(new THREE.TorusGeometry(1 + (i % 3) * .7, .25, 6, 20), MM(0x9e9a93)), -14 + i * 3.6, .02, -4 - (i * 2.3 % 9), moonG); cr.rotation.x = Math.PI / 2; cr.scale.z = .4; }
for (let i = 0; i < 10; i++) add(mesh(new THREE.DodecahedronGeometry(.3 + (i % 3) * .2, 0), MM(0x8f8b85)), -10 + i * 2.2, .2, 3 + (i % 3), moonG);
const poolD = group(0, 0, 0, moonG); add(box(7.4, .9, .35, MM(0xe8e8e8)), 0, .45, 1.9, poolD); add(box(7.4, .9, .35, MM(0xe8e8e8)), 0, .45, -1.9, poolD); add(box(.35, .9, 4.1, MM(0xe8e8e8)), -3.7, .45, 0, poolD); add(box(.35, .9, 4.1, MM(0xe8e8e8)), 3.7, .45, 0, poolD);
const wD = add(mesh(new THREE.PlaneGeometry(7.1, 3.5), waterMat), 0, .8, 0, poolD); wD.rotation.x = -Math.PI / 2;
const earth = group(DX + 9, 16, -30); add(mesh(new THREE.SphereGeometry(3.2, 24, 18), NO_OL(MM(0x3d8fd6))), 0, 0, 0, earth); [[1, 1, 2.4], [-1.5, -.6, 2.5], [.6, -1.6, 2.6]].forEach(([x, y, z]) => add(mesh(new THREE.SphereGeometry(1, 10, 8), NO_OL(MM(0x5fae3a))), x, y, z, earth).scale.set(1, .6, .4));
const flag = group(DX - 4.8, 0, -1.2); add(cyl(.05, .05, 3, MM(0xdddddd), 6), 0, 1.5, 0, flag); add(box(1.4, .8, .04, MM(0xff7a2a)), .72, 2.55, 0, flag);
const pD = makeMascot(1.3, { col: '#f4f4f2', hat: 'hood', pants: '#d0d0d0' }); const finsD = [-1, 1].map(() => add(box(.34, .05, .66, finMat), 0, 0, 0)); const ringsD = [splashRing(scene), splashRing(scene), splashRing(scene)];
const STARS = []; for (let i = 0; i < 60; i++) { const s = add(mesh(new THREE.SphereGeometry(.08, 6, 4), NO_OL(new THREE.MeshBasicMaterial({ color: 0xffffff }))), DX - 40 + (i * 13.7 % 80), 6 + (i * 7.3 % 30), -38); STARS.push(s); }
// ---------- state ----------
function lizX(t) { return t < S.intro.start ? lerp(-2.4, -.7, pr(t, 0, S.intro.start)) : lerp(-.7, 3.5, pr(t, S.intro.start, S.belief.start)); }
const SKYA = new THREE.Color(0xbfe3f0), SKYD = new THREE.Color(0x0c1022);
function state(t) {
  const moon = t >= S.outro.start; scene.background = moon ? SKYD : (t >= S.lowg.start ? new THREE.Color(0xe7ecef) : t >= S.secret.start ? new THREE.Color(0xf0e6d2) : SKYA); scene.fog = moon ? null : new THREE.Fog(scene.background, 30, 70);
  hemi.intensity = moon ? 1.2 : 1.6;
  // A: lizard runs across pond (hook+intro)
  { const lx = lizX(t); lizA.g.position.set(lx, .1 + .05 * Math.abs(Math.sin(t * 9)), -.8); lizA.g.rotation.set(.15, Math.PI / 2, 0); runCycle(lizA, t, 12);
    ringsA.forEach((r, k) => { const ts = Math.floor(t * 6) / 6 - k / 6; const u = (t - ts) / (8 / 6); setRing(r, lizX(ts), .08, -.8 + (k % 2 ? .2 : -.2), cl(u)); });
    const sink = pr(t, C.why - .2, C.why + 1.4); pA.g.position.set(1.1, .05 - 1.5 * E.io(sink), 1.6); pA.g.visible = t < S.intro.start + .3; setTex(pA, t > C.why - .2 ? 'shock' : 'idle', 0);
    ringsP.forEach((r, k) => setRing(r, 1.1, .08, 1.6, pr(t, C.why - .1 + k * .35, C.why + 1.1 + k * .35))); }
  // B: foot slap / stroke / cavity / pull
  { let fy = 8, depth = 0, neck = 0; const sl = C.slap + .45, pk = C.pocket, cl0 = C.close, pu = C.pull + .2;
    const cyc = t > pu + 1.2 ? (t - pu - 1.2) % 1.6 : -1;
    if (t < sl) fy = lerp(9, TH + 2.2, E.io(pr(t, S.secret.start, C.hole))) - (TH + 2.2 - TH - .3) * Math.pow(pr(t, sl - .3, sl), 2);
    else if (t < pk) { fy = TH + .3 - .4 * pr(t, sl, sl + .2); depth = .3 * pr(t, sl, sl + .2); }
    else if (t < pu) { const d = E.io(pr(t, pk, pk + 1.4)) * 3.4; fy = TH - .1 - d; depth = d + .3; neck = pr(t, cl0, pu) * .55; }
    else if (cyc < 0) { const u = pr(t, pu, pu + .5); fy = lerp(TH - 3.5, TH + 2.6, E.out(u)); depth = 3.7 * (1 - E.io(pr(t, pu + .1, pu + 1))); neck = .55 + .45 * pr(t, pu, pu + .5); }
    else { // quick repeating cycles
      const u = cyc / 1.6; if (u < .2) { fy = lerp(TH + 2.4, TH + .2, u / .2); } else if (u < .55) { const d = E.io((u - .2) / .35) * 3; fy = TH - d; depth = d + .3; neck = (u - .2) / .35 * .4; } else { const v = (u - .55) / .45; fy = lerp(TH - 3, TH + 2.4, E.out(cl(v * 2))); depth = 3.3 * (1 - cl(v * 1.4)); neck = .4 + .6 * cl(v * 2); } }
    bigFoot.position.set(BX, fy, 0); setCavity(depth, neck);
    const sp = t > C.slap ? pr(t, sl, sl + .7) : 0; setRing(ringsB[0], 0, TH + .02, 0, sp); setRing(ringsB[1], 0, TH + .02, 0, pr(t, sl + .15, sl + .9));
    const bb = pr(t, pu + .3, pu + 1.6); BUB.forEach((b, k) => { b.visible = bb > 0 && bb < 1; b.position.set(Math.sin(k * 2.1) * .7 * bb, TH - 2.6 + (k % 5) * .4 + bb * 2.6, Math.cos(k * 1.7) * .5); }); }
  // C: harness pool
  { const lift = E.io(pr(t, C.wt + .2, C.wt + 1.6)); const jog = t > C.jog - .3; const by = jog ? .02 * Math.abs(Math.sin(t * 10)) : 0; const py = lerp(-.55, 1.2, lift) + by;
    pC.g.position.set(CX, py - .15, .2); setTex(pC, lift < .5 ? 'shock' : jog ? 'point' : 'idle', 0); pC.pl.rotation.z = jog ? .06 * Math.sin(t * 10) : 0;
    rope.scale.y = 7.1 - (py + 1.2); rope.position.set(0, (7.1 + py + 1.2) / 2, -.3); harness.position.set(CX, py + 1.2, .26);
    weight.position.y = lerp(5.6, 2.2, lift); fins.forEach((f, i) => { const k = jog ? .12 * Math.sin(t * 10 + i * Math.PI) : 0; f.position.set(CX + (i ? .22 : -.22) * 1.4, py - .1 + Math.max(0, k), .5); f.rotation.x = k; f.visible = t > C.fin - .2; });
    ringsC.forEach((r, k) => setRing(r, CX + (k - 1) * .4, 1.22, .4, jog ? ((t * 1.6 + k / 3) % 1) : 0)); setTex(profC, t > C.ita ? 'paper' : 'idle', 0); }
  // D: moon runner
  { const fr = t * 9; pD.g.position.set(DX, .82 + .12 * Math.abs(Math.sin(fr)), .2); pD.pl.rotation.z = .07 * Math.sin(fr); setTex(pD, 'point', 0); finsD.forEach((f, i) => { f.position.set(DX + (i ? .3 : -.3), .9 + .12 * Math.abs(Math.sin(fr + i * Math.PI)), .5); });
    ringsD.forEach((r, k) => setRing(r, DX + (k - 1) * .5, .82, .4, (t * 1.4 + k / 3) % 1)); earth.rotation.y = t * .1; }
  return {}; }
const KEYS = () => [
  [0, [-.4, 2.6, 12.5], [-.4, 1.1, 0], 40], [C.why - .3, [-.2, 2.3, 11], [-.2, .9, .5], 40], [S.intro.start, [.8, 1.9, 6], [0, 1.0, -.8], 38], [S.belief.start - .1, [.8, 1.9, 6], [0, 1.0, -.8], 36],
  [S.secret.start, [BX + 1.5, 7.5, 19], [BX, 5.2, 0], 44], [C.hole, [BX + 1.5, 6.8, 17.5], [BX, 4.8, 0], 44], [C.pocket, [BX + 1, 6, 16.5], [BX, 4.2, 0], 44], [C.pull + 1.3, [BX - 1.2, 6.4, 17], [BX, 4.6, 0], 44], [S.human.start, [BX - 1.2, 6.4, 17.5], [BX, 4.6, 0], 44],
  [S.lowg.start, [CX + 4, 5.5, 15], [CX, 3.2, 0], 44], [C.ita, [CX + 2.5, 4.6, 12], [CX - 1, 2.8, 0], 42], [C.wt + 2, [CX + 1.5, 4, 12], [CX, 2.6, 0], 40], [C.jog, [CX + 1, 3.6, 10.5], [CX, 2.5, 0], 40], [S.result.start, [CX + .6, 3.4, 10], [CX, 2.5, 0], 40],
  [S.outro.start, [DX + 1, 4.5, 14], [DX, 3.6, 0], 44], [S.outro.start + 3, [DX + 3, 3.4, 10], [DX + 1, 3, 0], 40], [70, [DX + 3.5, 3.2, 9], [DX + 1, 3, 0], 40]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; const p = E.io(pr(t, t0, t1));
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p)); cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T); CARDS.forEach(o => o.g.quaternion.copy(cam.quaternion)); sun.position.set(T[0] - 6, T[1] + 14, 9); sun.target.position.set(T[0], T[1] - 2, 0); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
