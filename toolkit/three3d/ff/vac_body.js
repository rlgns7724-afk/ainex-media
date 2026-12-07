// ================= 우주에서 헬멧을 벗으면 (과학 what-if) =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'vac_timeline.json';
const grad = (() => { const d = new Uint8Array([120, 190, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
const ORG = 0xff5a1f, TEAL = 0x2f8f8a, GRY = 0xcfd2d6, DK = 0x2a2d33;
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
const SPACEBG = new THREE.Color(0x0b1026), LABBG = new THREE.Color(0xdde4ea);
const glassMat = NO_OL(new THREE.MeshToonMaterial({ color: 0xbfe6ff, gradientMap: grad, transparent: true, opacity: .32, depthWrite: false }));
const whiteM = MM(0xf2f2ee), metal = MM(0x8d98a6), dark = MM(0x2a2d33);
// ---------- A: orbit ----------
const space = group(0, 0, 0);
const earth = group(6, -24, -30, space); add(mesh(new THREE.SphereGeometry(22, 40, 30), NO_OL(MM(0x2f7fd0))), 0, 0, 0, earth);
[[6, 14, 15], [-9, 12, 16], [2, 19, 9], [-4, 6, 20]].forEach(([x, y, z]) => add(mesh(new THREE.SphereGeometry(4.5, 12, 10), NO_OL(MM(0x5fae3a))), x, y, z, earth).scale.set(1.3, .5, .9));
for (let i = 0; i < 90; i++) add(mesh(new THREE.SphereGeometry(.07 + (i % 3) * .03, 5, 4), NO_OL(new THREE.MeshBasicMaterial({ color: 0xffffff }))), -40 + (i * 37.3 % 80), -4 + (i * 13.1 % 40), -45 - (i % 5), space);
const station = group(-4.5, 4.2, -9, space);
add(cyl(1, 1, 6, whiteM, 16), 0, 0, 0, station).rotation.z = Math.PI / 2; add(cyl(.8, .8, 2.4, metal, 14), 0, 0, 0, station).rotation.x = Math.PI / 2;
[-1, 1].forEach(sd => { add(box(.25, .25, 7, dark), sd * 2.4, 0, 0, station); [-1, 1].forEach(sz => { const p = add(box(1.6, .06, 2.8, MM(0x2b4fa8)), sd * 2.4, 0, sz * 2.3, station); }); });
add(box(1.2, 1.2, 1.2, MM(0xd9a441), .1), 3.4, 0, 0, station);
const astro = makeMascot(1.3, { col: '#f4f4f2', hat: 'hood', pants: '#d6d6d6' });
const helmet = group(0, 0, 0); add(mesh(new THREE.SphereGeometry(.62, 24, 18), glassMat), 0, 0, 0, helmet); { const r = add(mesh(new THREE.TorusGeometry(.5, .08, 8, 24), MM(0xbfc4cc)), 0, -.5, 0, helmet); r.rotation.x = Math.PI / 2; }
add(mesh(new THREE.SphereGeometry(.63, 20, 14, 0, Math.PI * 2, 0, Math.PI * .28), NO_OL(MM(0xe0ad45, { transparent: true, opacity: .55 }))), 0, 0, 0, helmet).rotation.x = .25;
const tether = { m: null }; function setTether(a, b) { if (tether.m) { scene.remove(tether.m); tether.m.geometry.dispose(); } const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .6, (a[2] + b[2]) / 2]; tether.m = tubeOf([a, mid, b], .035, MM(0xf0e6c8)).m; tether.m.castShadow = false; scene.add(tether.m); }
const PUFF = Array.from({ length: 7 }, () => { const p = add(mesh(new THREE.SphereGeometry(.12, 10, 8), NO_OL(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 })))); p.visible = false; return p; });
// ---------- B: vacuum chamber ----------
const CX = 40;
const lab = group(CX, 0, 0); add(box(30, .5, 22, MM(0xcfd6dd)), 0, -.25, -4, lab);
for (let k = 0; k < 7; k++) add(box(30, .02, .08, NO_OL(MM(0xaab3bd))), 0, .01, -12 + k * 3, lab);
add(box(30, 12, .5, MM(0xe9edf0)), 0, 6, -12, lab);
const ch = group(0, 0, -2, lab); const CR = 3.6, CH = 6;
add(mesh(new THREE.CylinderGeometry(CR, CR, CH, 28, 1, true, Math.PI / 2, Math.PI), new THREE.MeshToonMaterial({ color: 0x9aa7b4, gradientMap: grad, side: THREE.DoubleSide })), 0, CH / 2, 0, ch);
add(cyl(CR + .3, CR + .3, .4, MM(0x6c7682), 28), 0, .2, 0, ch); add(cyl(CR, CR, .05, MM(0xbfc7cf), 28), 0, .42, 0, ch);
[-1, 1].forEach(sd => add(box(.4, CH, .4, MM(0x6c7682)), sd * CR, CH / 2, 0, ch));
const portL = add(mesh(new THREE.TorusGeometry(.6, .12, 8, 20), MM(0x2a2d33)), -1.6, 4.2, -CR + .35, ch); add(mesh(new THREE.CircleGeometry(.55, 20), NO_OL(MM(0x2c3e5a))), -1.6, 4.2, -CR + .33, ch);
const lamp = add(mesh(new THREE.SphereGeometry(.3, 12, 8), NO_OL(new THREE.MeshBasicMaterial({ color: 0x55ff88 }))), 2.2, CH - .5, -2.4, ch);
const vent = add(cyl(.5, .5, .5, dark, 14), 2.6, 1.2, -2.2, ch); vent.rotation.x = Math.PI / 2;
const panelB = add(box(1.4, 1.8, .2, MM(0x3a3f48), .08), -2.7, 2.6, -2.1, ch); panelB.rotation.y = .5;
const tech = makeMascot(1.25, { col: '#f4f4f2', hat: 'hood', pants: '#d6d6d6' }); tech.g.position.set(CX, .45, -1.4);
const pack = add(box(.9, 1.1, .4, MM(0xd0d4da), .08), 0, 0, 0);
const hoseA = [CX - 2.7, 2.2, -3.6]; let hoseM = null; function setHose(b) { if (hoseM) { scene.remove(hoseM); hoseM.geometry.dispose(); } const mid = [(hoseA[0] + b[0]) / 2 - .2, Math.min(hoseA[1], b[1]) - .9, (hoseA[2] + b[2]) / 2]; hoseM = tubeOf([hoseA, mid, b], .09, MM(0x2f2f33)).m; scene.add(hoseM); }
const mate = makeMascot(1.2, { col: '#3d8fd6', hat: 'cap', hatc: '#2b3a6a' }); mate.g.position.set(CX + 5.6, 0, 1.8);
const BUBS = Array.from({ length: 10 }, () => { const b = add(mesh(new THREE.SphereGeometry(.05, 8, 6), NO_OL(MM(0xe8f6ff)))); b.visible = false; return b; });
// ---------- state ----------
function state(t) {
  const inLab = t >= S.boil.start && t < S.outro.start; scene.background = inLab ? LABBG : SPACEBG; scene.fog = null; hemi.intensity = inLab ? 1.6 : 1.25;
  space.visible = !inLab; astro.g.visible = !inLab; helmet.visible = !inLab; lab.visible = inLab; [tech.g, mate.g, pack].forEach(o => o.visible = inLab); if (hoseM) hoseM.visible = inLab; if (tether.m) tether.m.visible = !inLab;
  // A
  { const out = t >= S.outro.start; const fl = .12 * Math.sin(t * 1.3); astro.g.position.set(0, .4 + fl, 0); astro.pl.rotation.z = .05 * Math.sin(t * .9);
    const hx = 0, hy = .4 + fl + 2.0, hz = .05;
    if (!out) { const u = E.io(pr(t, .35, 2.7)); helmet.position.set(hx + 2.2 * u, hy + 1.3 * u, hz + .5 * u); helmet.rotation.set(u * 1.2, u * 2.0, u * .8); setTex(astro, t > 1.0 ? 'shock' : 'idle', 0); }
    else { helmet.position.set(hx + 2.4, hy + 1.2 + .1 * Math.sin(t), hz + .5); helmet.rotation.set(1.2, 2 + t * .2, .8); setTex(astro, t > C.o3 ? 'smug' : t > C.o2b ? 'idle' : 'sus', 0); }
    setTether([-1.3, 3.6, -7], [-.15, .4 + fl + 1.1, -.1]);
    PUFF.forEach((p, k) => { const s0 = C.o3 - .2 + k * .28; const u = pr(t, s0, s0 + 1.6); p.visible = out && u > 0 && u < 1; p.position.set(.15 + 1.6 * u, hy - .15 + .3 * u, .4 + .6 * u); p.scale.setScalar(.6 + 2.4 * u); p.material.opacity = .8 * (1 - u); }); }
  // B
  { const fall = E.io(pr(t, C.faint, C.faint + .7)) * (1 - E.io(pr(t, C.alive, C.alive + .8)));
    tech.g.position.set(CX + .2, .45 - .35 * fall, -1.2); tech.pl.rotation.z = -1.35 * fall; tech.pl.position.x = .55 * fall;
    setTex(tech, t > C.alive + .4 ? 'smug' : t > C.leak ? 'shock' : 'idle', 0);
    pack.position.set(CX + .2 + .55 * fall * 0, .45 + 1.25 - .5 * fall, -1.55); pack.visible = false;
    const det = E.out(pr(t, C.leak, C.leak + .5)); setHose([lerp(CX + .1, CX - 1.0, det), lerp(1.7, .7, det), lerp(-1.6, -1.2, det)]);
    setTex(mate, t > C.refill ? 'point' : t > C.faint ? 'shock' : 'idle', 0);
    const alarm = t > C.leak && t < C.alive; lamp.material.color.set(alarm ? (Math.floor(t * 4) % 2 ? 0xff3333 : 0x661111) : 0x55ff88);
    BUBS.forEach((b, k) => { const u = ((t - C.spit) * .9 + k / 10) % 1; b.visible = t > C.spit && t < C.faint; b.position.set(CX + .2 + .25 * Math.sin(k * 2.3), .45 + 1.25 * 1.55 + .5 * u, -1.0 + .1 * Math.cos(k)); b.scale.setScalar(.6 + 1.2 * u); }); }
  return {}; }
const LX = CX + .2;
const KEYS = () => [
  [0, [.9, 2.7, 6.2], [0, 2.3, 0], 40], [2.9, [1.6, 3.2, 7.6], [.8, 2.8, 0], 42],
  [S.lab.start, [LX + 2, 5.2, 13.5], [LX, 3.0, -2], 46], [C.leak - .2, [LX + 1.5, 4.2, 10], [LX, 2.6, -1.6], 42], [C.spit, [LX + .6, 2.6, 4.2], [LX, 2.2, -1.2], 40], [C.faint - .2, [LX + .6, 2.6, 4.4], [LX, 2.1, -1.2], 40],
  [C.faint + .8, [LX + 1.5, 3.4, 7], [LX + .2, 1.4, -1.2], 42], [C.refill, [LX + 2.5, 4.6, 11], [LX + 1, 2.4, -1.5], 44], [C.alive + .8, [LX + 1.2, 3.2, 7], [LX + .2, 2.0, -1.2], 42], [S.culprit.start, [LX + 1, 3.1, 6.6], [LX + .2, 2.0, -1.2], 42],
  [S.outro.start, [1.4, 3.0, 7.8], [.6, 2.4, 0], 42], [63.9, [1.0, 2.8, 5.8], [.6, 2.3, 0], 40]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; const p = E.io(pr(t, t0, t1));
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p)); cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T); CARDS.forEach(o => o.g.quaternion.copy(cam.quaternion)); sun.position.set(T[0] - 6, T[1] + 14, 9); sun.target.position.set(T[0], T[1] - 2, 0); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
