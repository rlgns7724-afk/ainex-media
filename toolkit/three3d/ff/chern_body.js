// ================= 체르노빌 (1986) : 비상 정지 버튼 =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'chern_timeline.json';
const grad = (() => { const d = new Uint8Array([95, 175, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
// ---------------- lights ----------------
const hemi = new THREE.HemisphereLight(0xfff2e2, 0x6a4f8a, 1.2); hemi.layers.enableAll(); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.0); sun.position.set(-20, 50, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 200 }); scene.add(sun); scene.add(sun.target);
const NIGHT = new THREE.Color(0x1c2448), ROOM = new THREE.Color(0x3a4a48), HALLC = new THREE.Color(0x2a2438), LAB = new THREE.Color(0x16202e);
const INK = '#1d1a22';
// ================= PLANT (x=0) =================
const PL = group(0, 0, 0);
const grassTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#4a5a3a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${i % 2 ? 30 : 90},${i % 2 ? 50 : 110},40,.35)`; x.fillRect((i * 97) % w, (i * 61) % h, 5, 5); } }, 30, 30);
const gnd = add(mesh(new THREE.PlaneGeometry(400, 400), MM(0xffffff, { map: grassTex })), 0, 0, 0, PL); gnd.rotation.x = -Math.PI / 2; gnd.castShadow = false;
const winTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#c9c4b8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { x.fillStyle = (i * 7 + j * 3) % 5 ? '#ffd878' : '#4a4a5a'; x.fillRect(10 + i * 31, 20 + j * 40, 16, 22); } }, 2, 1);
const WALLM = MM(0xffffff, { map: winTex }), CONC = MM(0xb8b4aa), DARKC = MM(0x6a6a72);
add(box(22, 22, 18, WALLM), 0, 11, 0, PL); add(box(22.6, 1, 18.6, DARKC), 0, 22.5, 0, PL);
add(box(70, 13, 14, CONC), -6, 6.5, -20, PL);
for (let i = 0; i < 4; i++) add(box(14, 16, 14, i == 3 ? WALLM : CONC), -52 + i * 16, 8, 4, PL).visible = i < 3;
// vent stack red/white
const STK = group(14, 0, -4, PL); for (let i = 0; i < 10; i++) add(cyl(1.9 - i * .08, 2 - i * .08, 4, MM(i % 2 ? 0xd9443a : 0xf2f0ea), 18), 0, 2 + i * 4, 0, STK);
for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; const b = add(box(.3, 38, .3, DARKC), Math.cos(a) * 3, 19, Math.sin(a) * 3, STK); b.rotation.z = Math.cos(a) * .06; b.rotation.x = -Math.sin(a) * .06; }
for (let i = 0; i < 8; i++) { const lp = add(cyl(.12, .12, 6, DARKC, 6), -30 + i * 9, 3, 18, PL); add(mesh(new THREE.SphereGeometry(.45, 8, 6), NO_OL(new THREE.MeshBasicMaterial({ color: 0xffe2a0 }))), -30 + i * 9, 6.2, 18, PL); }
// ================= CONTROL ROOM (x=300) =================
const CR = group(300, 0, 0);
const panelTex = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#a8b4a2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6a7464'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 7; j++) { const c = ['#e8463a', '#ffd23a', '#7ad07a', '#f2f0ea', '#3a4a5a'][(i * 3 + j * 7) % 5]; x.fillStyle = '#2a302a'; x.fillRect(14 + i * 31, 14 + j * 34, 22, 22); x.fillStyle = c; x.beginPath(); x.arc(25 + i * 31, 25 + j * 34, 7, 0, 7); x.fill(); } });
const floorTex = tile('#c8b89a', '#b8a888', 8, 'rgba(60,50,40,.3)'); floorTex.repeat.set(6, 6);
const crf = add(mesh(new THREE.PlaneGeometry(40, 40), MM(0xffffff, { map: floorTex })), 0, 0, 0, CR); crf.rotation.x = -Math.PI / 2; crf.castShadow = false;
add(box(40, 8, .5, MM(0x8a9a8a)), 0, 4, -9, CR);
for (let i = -3; i <= 3; i++) { const a = i * .28; const p = add(box(2.9, 2.6, .5, [MM(0xffffff, { map: panelTex }), MM(0x8a948a)][0]), Math.sin(a) * 8, 1.6, -7 + (1 - Math.cos(a)) * 8, CR); p.rotation.y = -a; p.rotation.x = -.08;
  const top = add(box(2.9, .9, .5, NO_OL(MM(0xf2f0ea, { map: panelTex }))), Math.sin(a) * 8.3, 3.4, -7.3 + (1 - Math.cos(a)) * 8.3, CR); top.rotation.y = -a; }
// desk + button
add(box(5, .12, 1.6, MM(0x7a8a7a)), 0, .95, -1, CR); add(box(4.8, .9, 1.4, MM(0x9aa89a)), 0, .45, -1, CR);
const BTNBASE = add(box(.5, .06, .5, NO_OL(MM(0xffd23a))), .3, 1.04, -.9, CR);
for (let k = -2; k <= 2; k++) { const s = add(box(.08, .062, .52, NO_OL(MM(0x1d1a22))), .3 + k * .1, 1.045, -.9, CR); s.rotation.y = .6; s.scale.z = .9; }
const BTN = add(cyl(.16, .17, .12, MM(0xe02a20, { emissive: 0x400000 }), 22), .3, 1.12, -.9, CR);
const BTNLAB = add(box(.5, .02, .14, NO_OL(new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1a22'; x.font = 'bold 48px sans-serif'; x.textAlign = 'center'; x.fillText('AZ-5', w / 2, 50); }) }))), .3, 1.02, -.5, CR);
for (let k = 0; k < 5; k++) add(cyl(.06, .06, .08, MM([0xffd23a, 0x7ad07a, 0xf2f0ea][k % 3]), 10), -1.6 + k * .35, 1.04, -1.2, CR);
// ================= HALL (x=600) =================
const HL = group(600, 0, 0);
const hallF = add(box(46, 1, 46, MM(0x8a8a82)), 0, -.5, 0, HL);
add(box(46, 16, 1, MM(0x6e6a78)), 0, 8, -23, HL); add(box(1, 16, 46, MM(0x6e6a78)), -23, 8, 0, HL);
add(box(46, 2, 1, MM(0x5a5664)), 0, 6, 23, HL); add(box(1, 3, 46, MM(0x5a5664)), 23, 1.5, 0, HL);
const CRANE = add(box(46, 1.2, 1.6, MM(0xe0a030)), 0, 14, -6, HL);
const PIT = add(cyl(7.2, 7.2, .4, NO_OL(new THREE.MeshBasicMaterial({ color: 0xff7a20 })), 40), 0, .05, 0, HL); PIT.castShadow = false;
const pitLight = new THREE.PointLight(0xff7a30, 0, 60, 1.4); pitLight.position.set(0, 2, 0); HL.add(pitLight);
const LID = group(0, .3, 0, HL); add(cyl(7.3, 7.3, 1.1, MM(0x8a8f96), 48), 0, .25, 0, LID);
{ const geo = new THREE.BoxGeometry(.46, .3, .46); const pts = []; for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) { const x = i * .5, z = j * .5; if (x * x + z * z < 6.9 * 6.9) pts.push([x, z]); }
  const im = new THREE.InstancedMesh(geo, MM(0xffffff), pts.length); const mm = new THREE.Matrix4(), col = new THREE.Color();
  pts.forEach(([x, z], k) => { mm.makeTranslation(x, .95, z); im.setMatrixAt(k, mm); const r = Math.hypot(x, z); col.set(r < 2 ? 0xd9c24a : ((Math.round(x * 2) + Math.round(z * 2)) % 7 == 0 ? 0x5a8fc8 : 0xc8ccd2)); im.setColorAt(k, col); }); im.castShadow = true; LID.add(im); }
const GR = []; for (let i = 0; i < 34; i++) { const b = add(box(.7 + (i % 3) * .3, .5 + (i % 2) * .3, .7, NO_OL(MM(0x3a2a20, { emissive: 0xff5a10, emissiveIntensity: .9 }))), 0, -50, 0, HL); GR.push(b); }
const SMOKEM = NO_OL(MM(0x8a8490, { transparent: true, opacity: .85 })), SMK = []; for (let i = 0; i < 46; i++) { const s = add(mesh(new THREE.SphereGeometry(1, 12, 9), SMOKEM), 0, -50, 0, HL); s.castShadow = false; SMK.push(s); }
// ================= CORE CUTAWAY (x=900) =================
const CO = group(900, 0, 0);
const labF = add(box(60, 1, 30, MM(0x2a3446)), 0, -3.5, 0, CO);
const graphTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#4a4e56'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2e3138'; x.lineWidth = 5; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } }, 4, 2);
const BACKP = add(box(17, 7, .4, NO_OL(MM(0xffffff, { map: graphTex }))), 0, 3.5, -1.6, CO);
const COREG = add(new THREE.Mesh(new THREE.BoxGeometry(17, 7, 3.2), NO_OL(new THREE.MeshPhysicalMaterial({ color: 0xa0c8e8, transparent: true, opacity: .12, roughness: .1, depthWrite: false }))), 0, 3.5, 0, CO);
const STEELC = MM(0x46505e); [[-8.5, 0], [8.5, 0]].forEach(([x]) => add(box(.3, 7.4, .3, STEELC), x, 3.5, 1.6, CO)); [0, 7].forEach(y => add(box(17.3, .3, .3, STEELC), 0, y, 1.6, CO));
add(box(17.3, .5, 3.6, MM(0x5a6070)), 0, -.25, 0, CO); add(box(17.3, .5, 3.6, MM(0x5a6070)), 0, 7.25, 0, CO);
const WATC = NO_OL(MM(0x3a8fd0, { transparent: true, opacity: .55 })), CHG = NO_OL(new THREE.MeshPhysicalMaterial({ color: 0xdde8f0, transparent: true, opacity: .22, depthWrite: false }));
const OTHER = []; for (let i = -5; i <= 5; i++) { if (i == 0) continue; const x = i * 1.45; add(cyl(.32, .32, 7, CHG, 14), x, 3.5, .4, CO); add(cyl(.26, .26, 7, WATC, 12), x, 3.5, .4, CO);
  if (i % 2 == 0) { const r = add(cyl(.24, .24, 5, MM(0x2a2d36), 12), x, 9.5, .4, CO); OTHER.push(r); } }
// highlighted rod channel at x=0
const CH0 = add(cyl(.62, .62, 12, CHG, 20), 0, 3, 1, CO);
const ROD = group(0, 0, 1, CO);
const ABS = add(cyl(.5, .5, 5, MM(0x2a2d36), 20), 0, 9.5, 0, ROD);
const LINK = add(cyl(.12, .12, 1.25, MM(0x8a8f96), 8), 0, 6.375, 0, ROD);
const DISP = add(cyl(.5, .5, 4.5, MM(0xb8bcc4), 20), 0, 3.5, 0, ROD);
[1.5, 2.5, 3.5, 4.5, 5.5].forEach(y => add(cyl(.52, .52, .06, NO_OL(MM(0x6a6e76)), 20), 0, y, 0, ROD));
const BWAT = add(cyl(.5, .5, 1, NO_OL(MM(0x2f8fe0, { transparent: true, opacity: .85 })), 20), 0, .625, 1, CO);
const TWAT = add(cyl(.5, .5, 1.25, NO_OL(MM(0x2f8fe0, { transparent: true, opacity: .6 })), 20), 0, 6.375, 1, CO);
const GLOW = add(new THREE.Mesh(new THREE.BoxGeometry(16.6, 2, 3), NO_OL(new THREE.MeshBasicMaterial({ color: 0xff4020, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))), 0, 1, 0, CO);
const coreLight = new THREE.PointLight(0xff5a30, 0, 30, 1.5); coreLight.position.set(0, 1, 3); CO.add(coreLight);
// ---------------- 2D paper characters ----------------
function drawChar(spx, pose, fr) { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = INK; const col = spx.col, skin = '#f3dcc6';
  [.06, -.06].forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 22, 330); x.rotate(a); x.fillStyle = spx.pants || '#2b2a35'; x.beginPath(); x.roundRect(-14, 0, 28, 150, 12); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(sd * 6, 150, 26, 13, 0, 0, 7); x.fill(); x.restore(); });
  x.fillStyle = col; x.beginPath(); x.moveTo(78, 196); x.lineTo(178, 196); x.lineTo(194, 400); x.lineTo(62, 400); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(128, 200); x.lineTo(128, 400); x.stroke();
  let arms = [-.25, .25]; if (pose == 'shock') arms = [-2.5, 2.6]; if (pose == 'press') arms = [-.25, 1.15]; if (pose == 'point') arms = [-.2, 2.2];
  arms.forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 58, 210); x.rotate(a); x.fillStyle = col; x.beginPath(); x.roundRect(-14, 0, 28, 120, 12); x.fill(); x.stroke(); x.fillStyle = skin; x.beginPath(); x.arc(0, 128, 15, 0, 7); x.fill(); x.stroke(); x.restore(); });
  x.fillStyle = skin; x.beginPath(); x.ellipse(128, 120, 66, 74, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; const big = pose == 'shock';
  [-24, 24].forEach(d => { x.beginPath(); x.arc(128 + d, 116, big ? 10 : 6, 0, 7); x.fill(); }); x.lineWidth = 6; x.beginPath(); if (big) x.ellipse(128, 158, 12, 16, 0, 0, 7); else x.arc(128, 146, 14, .2, Math.PI - .2); x.stroke();
  x.lineWidth = 9; if (spx.hat == 'cap') { x.fillStyle = spx.hatc; x.beginPath(); x.ellipse(128, 70, 70, 44, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.roundRect(58, 62, 140, 18, 8); x.fill(); x.stroke(); }
  if (spx.hat == 'hair') { x.fillStyle = spx.hatc; x.beginPath(); x.ellipse(128, 70, 66, 34, 0, Math.PI, 0); x.fill(); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const TEXC = {}; function texOf(spx, p) { const k = spx.id + p; if (!TEXC[k]) TEXC[k] = drawChar(spx, p); return TEXC[k]; }
const CH = []; const blobM = NO_OL(new THREE.MeshBasicMaterial({ color: 0x1a1430, transparent: true, opacity: .3, depthWrite: false }));
function makeChar(id, spx, parent, s = 1) { spx.id = id; const g = new THREE.Group(); const m = NO_OL(new THREE.MeshBasicMaterial({ map: texOf(spx, 'idle'), transparent: true, alphaTest: .5, side: THREE.DoubleSide, toneMapped: false }));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.95 * s, 1.9 * s), m); pl.position.y = .95 * s; pl.castShadow = true; g.add(pl);
  pl.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: .5 });
  const bl = new THREE.Mesh(new THREE.CircleGeometry(.42 * s, 16), blobM); bl.rotation.x = -Math.PI / 2; bl.position.y = .03; g.add(bl);
  parent.add(g); const o = { g, pl, m, sp: spx, s }; CH.push(o); return o; }
function pose(o, p) { const tx = texOf(o.sp, p); if (o.m.map !== tx) { o.m.map = tx; o.m.needsUpdate = true; o.pl.customDepthMaterial.map = tx; o.pl.customDepthMaterial.needsUpdate = true; } }
const OP = makeChar('op', { col: '#f2f0ea', hat: 'cap', hatc: '#f2f0ea' }, CR, 1.0); OP.g.position.set(-.45, 0, .05);
const OP2 = makeChar('op2', { col: '#f2f0ea', hat: 'cap', hatc: '#f2f0ea' }, CR, 1.0); OP2.g.position.set(2.1, 0, -.3);
const BOSS = makeChar('boss', { col: '#3a3f55', hat: 'hair', hatc: '#3a2a1a' }, CR, 1.02); BOSS.g.position.set(-2.4, 0, .6);
const effect = new OutlineEffect(R, { defaultThickness: .0045, defaultColor: [.06, .05, .12] });
// ---------------- state ----------------
function MODE(t) { if (t < S.when.start) return t < C.blow - .1 ? 'ctrl' : 'hall'; const n = TL.scenes.find(s => t >= s.start && t < s.end)?.name || 'outro';
  return { when: 'plant', press: 'ctrl', surge: 'graph', blast: 'hall', toll: 'map', twist: 'typo', rod: 'core', push: 'core', rule: 'rule', pedal: 'pedal', jam: 'core', outro: 'ctrl' }[n]; }
function rodD(t) { if (t < S.push.start) return 0; if (t < S.jam.start) return 1.3 * E.io(pr(t, C.down, C.gone + .4)); return 1.3 + 2.2 * E.io(pr(t, C.half - .3, C.stop)); }
function blastK(vt) { return pr(vt, C.lid - .2, C.lid + 1.4); }
function state(t) { const md = MODE(t); PL.visible = md == 'plant'; CR.visible = md == 'ctrl'; HL.visible = md == 'hall'; CO.visible = md == 'core';
  scene.background = ({ plant: NIGHT, ctrl: ROOM, hall: HALLC, core: LAB }[md] || ROOM).clone();
  if (md == 'ctrl') { const pt = t < S.when.start ? C.button : (t < S.surge.start ? C.az5 : C.btn); const pk = pr(t, pt - .15, pt) * (1 - pr(t, pt + .5, pt + .8));
    BTN.position.y = 1.12 - .05 * pk; BTN.material.emissive.setHex(pk > .3 ? 0xff2000 : 0x400000);
    pose(OP, t > pt - .5 && t < pt + 1.2 ? 'press' : (t >= S.outro.start ? 'idle' : 'idle')); pose(OP2, t < S.when.start && t > C.button + .4 ? 'shock' : 'idle'); pose(BOSS, t >= S.press.start && t < S.surge.start && t < C.az5 ? 'point' : 'idle'); }
  if (md == 'hall') { const vt = t < S.when.start ? C.lid + (t - (C.blow - .1)) * 1.1 : t; const k = blastK(vt), ke = E.out(k);
    LID.position.y = .3 + 13 * ke - 4 * Math.max(0, vt - C.lid - 1.4) * .2; LID.rotation.set(1.1 * ke, 0, .35 * ke); pitLight.intensity = 60 * k + (k > 0 ? 25 * Math.sin(vt * 20) * .3 : 0); PIT.visible = k > 0;
    GR.forEach((b, i) => { if (k <= 0) { b.position.y = -50; return; } const a = i * 2.39, s = 4 + (i % 5) * 1.6, tt = Math.max(0, vt - C.lid + .1); b.position.set(Math.cos(a) * s * tt * 1.3, 1 + (9 + (i % 4) * 3) * tt - 4.9 * tt * tt * .8, Math.sin(a) * s * tt * 1.3); if (b.position.y < .3) b.position.y = .3; b.rotation.set(tt * 4 + i, tt * 3, i); });
    SMK.forEach((s, i) => { if (k <= 0) { s.position.y = -50; return; } const tt = Math.max(0, vt - C.lid - i * .04); const a = i * 1.7; s.position.set(Math.cos(a) * (1 + i % 4) * .9, 1 + tt * (5 + i % 5), Math.sin(a) * (1 + i % 3)); s.scale.setScalar(Math.min(4.5, .5 + tt * 1.4 + (i % 3) * .3)); });
    SMOKEM.opacity = .85; }
  if (md == 'core') { const d = rodD(t); ROD.position.y = -d; const bw = Math.max(.02, 1.25 - d); BWAT.scale.y = bw; BWAT.position.y = bw / 2;
    const react = t >= S.push.start ? pr(t, C.gone - .3, C.react + .3) : 0; GLOW.material.opacity = .45 * react * (0.8 + .2 * Math.sin(t * 9)); coreLight.intensity = 40 * react;
    OTHER.forEach((r, i) => r.position.y = 9.5); }
  return { md }; }
const KEYS = () => [
  [0, [300.95, 1.75, .55], [300.3, 1.05, -.9], 30], [C.blow - .11, [300.8, 1.6, .2], [300.3, 1.05, -.9], 28],
  [C.blow - .1, [626, 18, 30], [600, 4, 0], 46], [C.rewind - .01, [634, 24, 38], [600, 8, 0], 48],
  [C.rewind, [-40, 12, 70], [0, 12, 0], 44], [C.unit4, [-24, 14, 60], [2, 12, 0], 42], [S.press.start - .01, [-18, 16, 54], [2, 13, 0], 40],
  [S.press.start, [302, 3.4, 6.5], [300, 1.4, -2], 44], [C.op, [300.9, 2.4, 3.8], [299.8, 1.3, -.8], 40], [C.az5 - .3, [301.1, 1.9, 1.0], [300.3, 1.05, -.9], 34], [S.surge.start, [300.9, 1.75, .6], [300.3, 1.05, -.9], 30],
  [S.blast.start, [628, 14, 26], [600, 2, 0], 44], [C.lid, [630, 16, 30], [600, 4, 0], 46], [C.graphite, [636, 22, 40], [600, 8, 0], 48], [C.sky, [646, 30, 56], [600, 14, 0], 50], [S.toll.start, [650, 34, 62], [600, 16, 0], 50],
  [S.rod.start, [900, 5, 22], [900, 4, 0], 40], [C.brake, [903, 8.5, 12], [900, 7.5, 0], 36], [C.tip, [903.5, 4.5, 11], [900, 3.5, 0], 38], [S.push.start, [903.5, 3.5, 11.5], [900, 3, 0], 40], [C.gone, [903, 1.8, 9.5], [900, 1.2, 0], 38], [C.react, [906, 4, 17], [900, 2.5, 0], 42], [S.rule.start, [906, 4, 17], [900, 2.5, 0], 42],
  [S.jam.start, [904, 6, 18], [900, 3, 0], 42], [C.stop, [903.5, 5, 15], [900, 3.4, 0], 40], [S.outro.start, [904, 5.5, 17], [900, 3.4, 0], 40],
  [S.outro.start + .01, [302.6, 3.2, 5.2], [300, 1.4, -1.5], 42], [C.btn - .4, [301.2, 2.0, 1.2], [300.3, 1.05, -.9], 34], [TL.TOTAL, [300.95, 1.7, .5], [300.3, 1.05, -.9], 30]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; const jump = Math.hypot(P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]) > 25 && t1 - t0 < .05; const p = jump ? 0 : E.io(pr(t, t0, t1));
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p));
  let sh = 0; const bt = t < S.when.start ? C.blow - .1 : C.lid; if (t > bt && t < bt + .7) sh = 1 - (t - bt) / .7; if (t > C.stop && t < C.stop + .35) sh = .5 * (1 - (t - C.stop) / .35);
  if (sh > 0) { P[0] += Math.sin(t * 83) * .5 * sh; P[1] += Math.cos(t * 71) * .4 * sh; }
  cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T);
  CH.forEach(o => o.pl.quaternion.copy(cam.quaternion)); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
