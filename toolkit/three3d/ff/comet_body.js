// ================= 코멧 여객기 (1954) : 네모난 창의 모서리 =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'comet_timeline.json';
const grad = (() => { const d = new Uint8Array([95, 175, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
// ---------------- lights ----------------
const hemi = new THREE.HemisphereLight(0xfff2e2, 0x6a4f8a, 1.2); hemi.layers.enableAll(); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.2); sun.position.set(-20, 50, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 }); scene.add(sun); scene.add(sun.target);
const SKY = new THREE.Color(0x8fc0e6), DUSK = new THREE.Color(0x4a5a8a), HANG = new THREE.Color(0x3a4458);
// ---------------- comet airliner (nose +x, 1 unit = 1 m) ----------------
const WHITE = MM(0xf4f4f0), BLUE = NO_OL(MM(0x2f5fa8)), GREY = MM(0xa8b0ba), DARKW = NO_OL(MM(0x1f2a3a)), METAL = MM(0x8a95a3), FIBRE = NO_OL(MM(0x34465e));
function sideWins(parent, x0, x1, step) { for (let x = x0; x <= x1; x += step) [-1, 1].forEach(s => { const w = add(new THREE.Mesh(new RoundedBoxGeometry(.62, .62, .12, 2, .08), DARKW), x, .35, s * 1.47, parent); }); }
function makeComet(parent) { const g = group(0, 0, 0, parent);
  const front = group(4, 0, 0, g), rear = group(4, 0, 0, g);
  // front fuselage x 4..14 (local 0..10)
  const fz = add(cyl(1.5, 1.5, 10, WHITE, 28), 5, 0, 0, front); fz.rotation.z = Math.PI / 2;
  const nose = add(mesh(new THREE.SphereGeometry(1.5, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), WHITE), 10, 0, 0, front); nose.rotation.z = -Math.PI / 2; nose.scale.set(1, 2.4, 1);
  add(box(1.3, .45, 1.9, DARKW, .1), 10.9, .75, 0, front).rotation.z = -.45; // cockpit glass
  [-1, 1].forEach(s => add(box(10, .22, .06, BLUE), 5, -.05, s * 1.5, front));
  sideWins(front, 1.2, 8.2, 1.4);
  // rear fuselage x -14..4 (local -18..0)
  const rz = add(cyl(1.5, 1.5, 14, WHITE, 28), -7, 0, 0, rear); rz.rotation.z = Math.PI / 2;
  const tc = add(cyl(1.5, .35, 5, WHITE, 28), -16.5, .35, 0, rear); tc.rotation.z = Math.PI / 2 + .06;
  [-1, 1].forEach(s => add(box(14, .22, .06, BLUE), -7, -.05, s * 1.5, rear));
  sideWins(rear, -12.6, -1.0, 1.4);
  // wings (swept) with buried engines
  [-1, 1].forEach(s => { const w = add(box(4.8, .32, 15, WHITE), -6.2, -.75, s * 8.6, rear); w.rotation.y = s * .42; w.rotation.x = s * -.05;
    [.55, 1.75].forEach(o => { const e = add(cyl(.42, .42, .8, DARKW, 16), -3.2 + .0 * o, -.6, s * (1.2 + o), rear); e.rotation.z = Math.PI / 2; }); });
  // tail
  const fin = add(box(3.6, 4.2, .26, WHITE), -16.5, 2.6, 0, rear); fin.rotation.z = .5;
  [-1, 1].forEach(s => { const st = add(box(2.6, .2, 4.4, WHITE), -16.8, .8, s * 2.4, rear); st.rotation.y = s * .35; });
  // roof ADF windows (square-ish) just forward of wings, at x≈4 → local front 0.6 & rear -1.4
  const adf1 = add(box(.7, .08, .62, FIBRE), .9, 1.5, 0, front), adf2 = add(box(.7, .08, .62, FIBRE), -1.6, 1.5, 0, rear); [[.9, front], [-1.6, rear]].forEach(([x, p]) => add(box(.86, .05, .78, METAL), x, 1.47, 0, p));
  return { g, front, rear, adf1, adf2 }; }
// ---------------- SKY set ----------------
const SK = group(0, 0, 0);
const PLANE = makeComet(SK);
const CLOUDM = NO_OL(MM(0xffffff, { emissive: 0x8a94a6 })), CLOUDS = [];
for (let i = 0; i < 26; i++) { const c = group(-60 + (i * 37) % 140, -16 - (i % 4) * 3, -30 + (i * 13) % 36, SK); const n = 4 + i % 3; for (let k = 0; k < n; k++) { const s = add(mesh(new THREE.SphereGeometry(2.2 + (k % 3) * .8, 12, 9), CLOUDM), k * 2.4 - n, (k % 2) * .8, (k % 3 - 1) * 1.4, c); s.castShadow = false; } c.userData.x0 = c.position.x; CLOUDS.push(c); }
// propeller plane (lower, slower)
const PP = group(0, -11, -6, SK); { const red = MM(0xc9583a);
  const b = add(cyl(.9, .9, 12, WHITE, 18), 0, 0, 0, PP); b.rotation.z = Math.PI / 2; const nn = add(mesh(new THREE.SphereGeometry(.9, 16, 10), WHITE), 6, 0, 0, PP); nn.scale.set(1.6, 1, 1);
  const tcc = add(cyl(.9, .2, 3, WHITE, 18), -7.4, .2, 0, PP); tcc.rotation.z = Math.PI / 2; add(box(2.4, 2.4, .2, red), -8.2, 1.5, 0, PP);
  add(box(2.6, .25, 18, WHITE), .6, -.3, 0, PP); [-1, 1].forEach(s => add(box(1.6, .15, 4, WHITE), -8.2, .3, s * 1.8, PP));
  [-1, 1].forEach(s => add(box(12, .16, .05, red), 0, 0, s * .9, PP));
  PP.userData.props = [-6.5, -3, 3, 6.5].map(z => { const e = add(cyl(.45, .5, 2.2, METAL, 12), 1.6, -.15, z, PP); e.rotation.z = Math.PI / 2; const pg = group(2.8, -.15, z, PP); [0, 1, 2].forEach(k => { const bl = add(box(.08, 2.2, .3, MM(0x2a2a2a)), 0, 0, 0, pg); bl.rotation.x = k * 2.09; }); return pg; }); }
// debris
const DEB = []; for (let i = 0; i < 22; i++) { const d = add(box(.25 + (i % 3) * .15, .06, .2 + (i % 2) * .2, i % 4 ? WHITE : GREY), 0, -99, 0, SK); DEB.push(d); }
// ---------------- TANK set (x = 300) ----------------
const TK = group(300, 0, 0);
const concTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#9aa0a6'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(40,40,50,.35)'; x.lineWidth = 4; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(w, i * 128); x.stroke(); } for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${.03 + (i % 5) * .01})`; x.fillRect((i * 97) % w, (i * 61) % h, 6, 6); } }, 20, 20);
const floor = add(mesh(new THREE.PlaneGeometry(200, 200), MM(0xffffff, { map: concTex })), 0, -4.2, 0, TK); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
const backWall = add(box(120, 30, 1, MM(0x5a6478)), 0, 10, -22, TK);
for (let i = -5; i <= 5; i++) add(box(.8, 30, .8, MM(0x3a4252)), i * 10, 10, -21.3, TK);
for (let i = -5; i <= 5; i++) add(box(6, 4, .3, NO_OL(MM(0xbfd8ea))), i * 10 + 5, 18, -21.4, TK);
const TPLANE = makeComet(TK); TPLANE.g.position.y = 0;
const TW = 34, TH = 6.6, TD = 7;
const GLASSM = NO_OL(new THREE.MeshPhysicalMaterial({ color: 0x8fc8e8, transparent: true, opacity: .18, roughness: .1, depthWrite: false, side: THREE.DoubleSide }));
const TANKG = add(new THREE.Mesh(new THREE.BoxGeometry(TW, TH, TD), GLASSM), -1.5, -4.2 + TH / 2, 0, TK);
const WATM = NO_OL(new THREE.MeshToonMaterial({ color: 0x3a8fd0, gradientMap: grad, transparent: true, opacity: .42, depthWrite: false }));
const WATER = add(new THREE.Mesh(new THREE.BoxGeometry(TW - .3, 1, TD - .3), WATM), -1.5, -4.2, 0, TK);
const STEEL = MM(0x46505e); const FR = group(0, 0, 0, TK);
[[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => add(box(.35, TH, .35, STEEL), -1.5 + sx * TW / 2, -4.2 + TH / 2, sz * TD / 2, FR));
[-4.2, -4.2 + TH].forEach(y => [-1, 1].forEach(sz => add(box(TW, .3, .3, STEEL), -1.5, y, sz * TD / 2, FR)));
[-4.2 + TH].forEach(y => [-1, 1].forEach(sx => add(box(.3, .3, TD, STEEL), -1.5 + sx * TW / 2, y, 0, FR)));
for (let k = -3; k <= 3; k++) add(box(.22, TH, .22, STEEL), -1.5 + k * TW / 8, -4.2 + TH / 2, TD / 2, FR);
// pump + pipes
const PUMPG = group(-1.5 - TW / 2 - 4, -4.2, 4, TK); add(box(2.6, 2, 2, MM(0x2f7f7c)), 0, 1, 0, PUMPG); add(cyl(.5, .5, 1.2, MM(0x2a5a58), 14), 0, 2.4, 0, PUMPG);
const pipe1 = tubeOf([[-1.5 - TW / 2 - 4, -2.6, 4], [-1.5 - TW / 2 - 1, -2.6, 4], [-1.5 - TW / 2 - .5, -1.2, 2.5], [-1.5 - TW / 2 + .4, -1.2, 0]], .28, MM(0xd9a441)); TK.add(pipe1.m);
const GAUGE = group(-1.5 - TW / 2 - 4, -1.2, 5.1, TK);
// investigators
const INK = '#1d1a22';
function drawChar(spx, pose, fr) { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = INK; const col = spx.col, skin = '#f3dcc6';
  const legA = pose == 'walk' ? (fr ? .35 : -.35) : .06;
  [legA, -legA].forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 22, 330); x.rotate(a); x.fillStyle = spx.pants || '#2b2a35'; x.beginPath(); x.roundRect(-14, 0, 28, 150, 12); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(sd * 6, 150, 26, 13, 0, 0, 7); x.fill(); x.restore(); });
  x.fillStyle = col; if (spx.coat) { x.beginPath(); x.moveTo(78, 196); x.lineTo(178, 196); x.lineTo(194, 400); x.lineTo(62, 400); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(128, 200); x.lineTo(128, 400); x.stroke(); } else { x.beginPath(); x.roundRect(68, 190, 120, 160, 34); x.fill(); x.stroke(); }
  if (spx.tie) { x.fillStyle = spx.tie; x.beginPath(); x.moveTo(128, 196); x.lineTo(118, 240); x.lineTo(128, 252); x.lineTo(138, 240); x.fill(); }
  let arms = [-.25, .25]; if (pose == 'shock') arms = [-2.5, 2.6]; if (pose == 'point') arms = [-.2, 2.2]; if (pose == 'clip') arms = [-.25, 1.3];
  arms.forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 58, 210); x.rotate(a); x.fillStyle = col; x.beginPath(); x.roundRect(-14, 0, 28, 120, 12); x.fill(); x.stroke(); x.fillStyle = skin; x.beginPath(); x.arc(0, 128, 15, 0, 7); x.fill(); x.stroke(); x.restore(); });
  if (pose == 'clip') { x.save(); x.translate(120, 300); x.rotate(-.2); x.fillStyle = '#c9a06a'; x.beginPath(); x.roundRect(-36, -50, 72, 96, 6); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(-26, -36, 52, 72); x.fillStyle = INK; for (let k = 0; k < 4; k++) x.fillRect(-20, -26 + k * 16, 40, 5); x.restore(); }
  x.fillStyle = skin; x.beginPath(); x.ellipse(128, 120, 66, 74, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; const big = pose == 'shock';
  [-24, 24].forEach(d => { x.beginPath(); x.arc(128 + d, 116, big ? 10 : 6, 0, 7); x.fill(); }); x.lineWidth = 6; x.beginPath(); if (big) x.ellipse(128, 158, 12, 16, 0, 0, 7); else x.arc(128, 146, 14, .2, Math.PI - .2); x.stroke();
  if (spx.glasses) { x.lineWidth = 5; [-24, 24].forEach(d => { x.beginPath(); x.arc(128 + d, 116, 17, 0, 7); x.stroke(); }); x.beginPath(); x.moveTo(121, 116); x.lineTo(135, 116); x.stroke(); }
  x.lineWidth = 9; const h = spx.hat;
  if (h == 'hair') { x.fillStyle = spx.hatc || '#3a2a1a'; x.beginPath(); x.ellipse(128, 70, 66, 34, 0, Math.PI, 0); x.fill(); x.stroke(); }
  if (h == 'bowler') { x.fillStyle = spx.hatc || '#1f1d24'; x.beginPath(); x.ellipse(128, 64, 84, 14, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.ellipse(128, 60, 54, 44, 0, Math.PI, 0); x.fill(); x.stroke(); }
  if (h == 'cap') { x.fillStyle = spx.hatc || '#5a4a3a'; x.beginPath(); x.ellipse(128, 66, 70, 40, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(170, 66, 46, 10, 0, 0, 7); x.fill(); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const TEXC = {}; function texOf(spx, p, fr) { const k = spx.id + p + fr; if (!TEXC[k]) TEXC[k] = drawChar(spx, p, fr); return TEXC[k]; }
const CH = []; const blobM = NO_OL(new THREE.MeshBasicMaterial({ color: 0x1a1430, transparent: true, opacity: .3, depthWrite: false }));
function makeChar(id, spx, parent, s = 1) { spx.id = id; const g = new THREE.Group(); const m = NO_OL(new THREE.MeshBasicMaterial({ map: texOf(spx, 'idle', 0), transparent: true, alphaTest: .5, side: THREE.DoubleSide, toneMapped: false }));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.95 * s, 1.9 * s), m); pl.position.y = .95 * s; pl.castShadow = true; g.add(pl);
  pl.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: .5 });
  const bl = new THREE.Mesh(new THREE.CircleGeometry(.42 * s, 16), blobM); bl.rotation.x = -Math.PI / 2; bl.position.y = .03; g.add(bl);
  parent.add(g); const o = { g, pl, m, sp: spx, s }; CH.push(o); return o; }
function pose(o, p, fr = 0) { const tx = texOf(o.sp, p, fr); if (o.m.map !== tx) { o.m.map = tx; o.m.needsUpdate = true; o.pl.customDepthMaterial.map = tx; o.pl.customDepthMaterial.needsUpdate = true; } }
const SPX = [{ col: '#f2f0ea', coat: 1, hat: 'hair', glasses: 1, tie: '#2f5fa8' }, { col: '#3a3f55', hat: 'bowler', tie: '#d9443a' }, { col: '#f2f0ea', coat: 1, hat: 'hair', hatc: '#8a5a2a' }, { col: '#6a7a5a', hat: 'cap', hatc: '#3a3a3a' }];
const MEN = [[-24, 6.2], [-22.2, 7.2], [17.5, 5.8], [19.5, 6.6]].map(([x, z], i) => { const o = makeChar('m' + i, SPX[i], TK, 1.15); o.g.position.set(x, -4.2, z); return o; });
const effect = new OutlineEffect(R, { defaultThickness: .0045, defaultColor: [.06, .05, .12] });
// ---------------- state ----------------
const MODE = t => t < S.elba.start ? 'sky' : t < S.twist.start ? 'map' : t < S.tank.start ? 'typo' : t < S.paper.start ? 'tank' : t < S.outro.start ? 'paper' : 'sky';
const BREAKT = () => C.jet;
function breakup(P, k, t) { // k 0..1
  P.front.position.set(4 + 1.2 * k, -2.5 * k * k, 0); P.front.rotation.set(.15 * k, 0, -.55 * k);
  P.rear.position.set(4 - .8 * k, -1.2 * k * k, 0); P.rear.rotation.set(-.1 * k, 0, .3 * k); }
function state(t) { const md = MODE(t); SK.visible = md == 'sky'; TK.visible = md == 'tank';
  scene.background = md == 'tank' ? HANG.clone() : (t >= S.outro.start ? DUSK.clone() : SKY.clone());
  if (md == 'sky') { const hook = t < C.rewind;
    CLOUDS.forEach((c, i) => { let x = c.userData.x0 - t * 26; x = ((x + 80) % 160 + 160) % 160 - 80; c.position.x = x; });
    const k = hook ? E.out(pr(t, BREAKT(), BREAKT() + 1.6)) : 0; breakup(PLANE, k, t);
    DEB.forEach((d, i) => { if (k <= 0) { d.position.y = -99; return; } const a = i * 2.39, sp = 2 + (i % 5); d.position.set(4 + Math.cos(a) * sp * k * 1.6, 1 + Math.sin(a * 1.3) * sp * k + 2 * k - 3 * k * k, Math.sin(a) * sp * k); d.rotation.set(t * (3 + i % 4), t * 2, i); });
    PP.visible = t >= C.rewind && t < S.elba.start; PP.position.x = 4 - 2.2 * (t - C.prop); PP.userData.props.forEach(p => p.rotation.x = t * 40);
    PLANE.g.position.y = Math.sin(t * 1.3) * .15; }
  if (md == 'tank') { const fill = pr(t, C.tank - .3, C.tank + 1.6); const cyc = t > C.fill ? .5 - .5 * Math.cos((t - C.fill) * 5) : 0;
    const crackPh = t >= S.crack.start; const lv = crackPh ? 1 : fill * (.86 + .14 * (1 - cyc));
    WATER.scale.y = Math.max(.01, lv * (TH - .4)); WATER.position.y = -4.2 + WATER.scale.y / 2; WATM.opacity = crackPh ? .12 : .42; GLASSM.opacity = crackPh ? .06 : .18;
    const sw = crackPh ? 0 : cyc * .035; [TPLANE.front, TPLANE.rear].forEach(p => p.scale.set(1, 1 + sw, 1 + sw));
    const tear = crackPh ? pr(t, C.tear, C.tear + .5) : 0; TPLANE.front.position.set(4 + .25 * E.out(tear), 0, 0); TPLANE.front.rotation.z = -.03 * E.out(tear);
    MEN.forEach((o, i) => pose(o, t > C.tear && t < C.roof ? 'shock' : (i % 2 ? 'clip' : (t > C.roof ? 'point' : 'idle')))); }
  return { md }; }
const RX = 304 + .9; // roof window world x (front adf)
const KEYS = () => [
  [0, [14, 3, 26], [2, 0, 0], 44], [C.jet, [12, 4, 30], [3, -.5, 0], 46], [C.rewind - .01, [10, 7, 38], [3, -2, 0], 48],
  [C.rewind, [-30, 8, 30], [0, -2, 0], 42], [C.comet, [22, 6, 34], [0, -2, 0], 44], [C.prop, [26, -2, 40], [0, -6, -3], 48], [C.dream, [30, 0, 44], [0, -5, -3], 48], [S.elba.start, [32, 1, 46], [0, -5, -3], 48],
  [S.tank.start, [276, 16, 34], [298, -1.5, 0], 44], [C.tank, [280, 14, 32], [299, -1.5, 0], 42], [C.press, [286, 11, 30], [300, -1, 0], 40], [S.crack.start, [292, 9, 22], [302, 0, 0], 38],
  [C.tear, [300, 7.5, 13], [303.5, 1, 0], 36], [C.roof, [RX + 3.5, 5.2, 5.8], [RX, 1.3, 0], 30], [C.corner, [RX + 2.4, 3.8, 3.4], [RX + .5, 1.45, .3], 30], [S.paper.start, [RX + 2.2, 3.6, 3.1], [RX + .5, 1.45, .3], 29],
  [S.outro.start, [16, 6, 30], [2, 0, 0], 44], [TL.TOTAL, [10, 3.5, 26], [2, 0, 0], 42]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; const jump = Math.hypot(P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]) > 25 && t1 - t0 < .05; const p = jump ? 0 : E.io(pr(t, t0, t1));
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p));
  let sh = 0; if (t < C.rewind) sh = Math.max(0, 1 - (t - C.jet) * 2.5) * (t > C.jet ? 1 : 0); if (t > C.tear && t < C.tear + .5) sh = 1 - (t - C.tear) * 2;
  if (sh > 0) { P[0] += Math.sin(t * 83) * .35 * sh; P[1] += Math.cos(t * 71) * .3 * sh; }
  cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T);
  CH.forEach(o => o.pl.quaternion.copy(cam.quaternion)); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
