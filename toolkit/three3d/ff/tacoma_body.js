// ================= 타코마 해협 다리 (1940) : 깎아 낸 5.2m =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'tacoma_timeline.json';
const grad = (() => { const d = new Uint8Array([95, 175, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
// ---------------- lights ----------------
const hemi = new THREE.HemisphereLight(0xfff2e2, 0x6a4f8a, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.4); sun.position.set(-40, 60, 50); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 40, bottom: -40, near: 1, far: 220 }); scene.add(sun);
const SKY = new THREE.Color(0xbcd4e6), STORM = new THREE.Color(0x93a6b8), NAVYC = new THREE.Color(0x14203a);
// ---------------- bridge set (1 unit = 10 m) ----------------
const BR = group();
const L = 85, HALF = L / 2, DY = 6, SIDE = 33, DW = 1.2, DD = .24, CUT = 9;
const waterTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#3f86ad'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 4; for (let i = 0; i < 40; i++) { const cx = rnd() * w, cy = rnd() * h; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + 20, cy - 8, cx + 40, cy); x.stroke(); } }, 24, 24);
const water = add(mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshToonMaterial({ map: waterTex, gradientMap: grad })), 0, 0, 0, BR); water.rotation.x = -Math.PI / 2; water.castShadow = false;
// shores
const GRASS = MM(0x6f9a52), ROCK = MM(0x8a7a6a), DGRN = MM(0x3f6a3a);
[-1, 1].forEach(s => { const g = group(s * 95, 0, 0, BR); add(box(50, 7.5, 60, ROCK), 0, 3.75, 0, g); add(box(50.4, .6, 60.4, GRASS), 0, 7.6, 0, g);
  for (let i = 0; i < 26; i++) { const tx = (rnd() - .5) * 44, tz = (rnd() - .5) * 54; if (Math.abs(tz) < 3) continue; const h = 2 + rnd() * 2.5; add(mesh(new THREE.ConeGeometry(.9 + rnd() * .5, h, 7), DGRN), tx, 7.9 + h / 2, tz, g); } });
// far hills
for (let i = 0; i < 9; i++) { const hm = mesh(new THREE.SphereGeometry(20 + rnd() * 14, 14, 10), MM(i % 2 ? 0x5d7d78 : 0x6c8a84)); hm.scale.y = .45; add(hm, -160 + i * 40, -2, -150 - rnd() * 30, BR); }
// towers
const STEEL = MM(0x6d8c78), CON = MM(0xbdb6a8), DARK = MM(0x2a2d33);
[-1, 1].forEach(s => { const g = group(s * HALF, 0, 0, BR); add(box(3.2, 1.8, 3.2, CON), 0, .9, 0, g);
  [-1, 1].forEach(z => add(box(.55, 19.2, .55, STEEL), 0, 1.8 + 9.6, z * .75, g));
  [3.8, 12.4, 19.6].forEach(y => add(box(.45, .5, 1.8, STEEL), 0, y, 0, g)); add(box(.5, .5, 1.6, STEEL), 0, DY - .4, 0, g); });
// cables
function cabY(x) { const ax = Math.abs(x); if (ax <= HALF) return DY + .35 + 13.9 * Math.pow(x / HALF, 2); const s = (ax - HALF) / SIDE; return lerp(20.25, 8.2, s) - 1.6 * Math.sin(Math.PI * s); }
const CABLE = MM(0x3c4a44);
[-1, 1].forEach(z => { const pts = []; for (let x = -HALF - SIDE; x <= HALF + SIDE + .01; x += 1.5) pts.push([x, cabY(x), z * .75]); add(tubeOf(pts, .09, CABLE).m, 0, 0, 0, BR); });
// road texture
const roadTex = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#5a5d63'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8e2d0'; x.fillRect(0, 3, w, 4); x.fillRect(0, h - 7, w, 4); x.fillStyle = '#f0c419'; for (let i = 0; i < 4; i++) x.fillRect(i * 64 + 8, h / 2 - 2, 36, 4); });
const GIRD = MM(0x5f7f6a);
function deckPiece(x0, x1) { const len = x1 - x0, seg = Math.max(2, Math.round(len * 2)); const geo = new THREE.BoxGeometry(len, DD, DW, seg, 1, 2); geo.translate((x0 + x1) / 2, 0, 0);
  const rt = roadTex.clone(); rt.needsUpdate = true; rt.repeat.set(len / 3, 1); const m = mesh(geo, [GIRD, GIRD, MM(0xffffff, { map: rt }), GIRD, GIRD, GIRD]);
  const base = Float32Array.from(geo.attributes.position.array); const g = group(0, 0, 0, BR); g.add(m); return { g, m, geo, base, x0, x1 }; }
const DL = deckPiece(-HALF, -CUT), DC = deckPiece(-CUT, CUT), DR = deckPiece(CUT, HALF);
[-1, 1].forEach(s => { const sd = add(box(SIDE, DD, DW, [GIRD, GIRD, MM(0xffffff, { map: (() => { const r = roadTex.clone(); r.needsUpdate = true; r.repeat.set(SIDE / 3, 1); return r; })() }), GIRD, GIRD, GIRD]), s * (HALF + SIDE / 2), DY, 0, BR);
  for (let k = 1; k < 5; k++) add(box(.5, DY - .1, .5, CON), s * (HALF + k * SIDE / 5), (DY - .1) / 2, 0, BR); });
// suspenders
const SUSX = []; for (let x = -HALF + 1.5; x < HALF - .5; x += 1.5) SUSX.push(x);
const susGeo = new THREE.BufferGeometry(); susGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SUSX.length * 2 * 2 * 3), 3));
add(new THREE.LineSegments(susGeo, NO_OL(new THREE.LineBasicMaterial({ color: 0x2a3330 }))), 0, 0, 0, BR);
// cars
const CARC = [0x2f6fc0, 0xd9443a, 0x2a2d33, 0xd9a441];
function makeCar(c) { const g = group(0, 0, 0, BR); add(box(.42, .14, .2, MM(c), .04), 0, .1, 0, g); add(box(.24, .1, .18, MM(c), .04), -.03, .21, 0, g); [-.13, .13].forEach(x => [-.1, .1].forEach(z => { const w = add(cyl(.05, .05, .04, DARK, 8), x, .04, z, g); w.rotation.x = Math.PI / 2; })); g.scale.setScalar(1.6); return g; }
const CARS = CARC.map(makeCar);
// splash
const SPL = []; for (let i = 0; i < 26; i++) { const s = add(mesh(new THREE.SphereGeometry(.4, 10, 8), NO_OL(new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: grad, transparent: true, opacity: .9 }))), 0, -5, 0, BR); s.userData = { a: rnd() * 6.28, v: 2 + rnd() * 5, u: 4 + rnd() * 6, x: (rnd() - .5) * 16 }; SPL.push(s); }
// ---------------- paper-doll characters ----------------
const INK = '#1d1a22';
function drawChar(spx, pose, fr) { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = INK; const col = spx.col, skin = '#f3dcc6';
  const legA = pose == 'run' || pose == 'pump' ? (fr ? .45 : -.45) : .06;
  [legA, -legA].forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 22, 330); x.rotate(a); x.fillStyle = spx.pants || '#2b2a35'; x.beginPath(); x.roundRect(-14, 0, 28, 150, 12); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(sd * 6, 150, 26, 13, 0, 0, 7); x.fill(); x.restore(); });
  x.fillStyle = col; x.beginPath(); x.roundRect(68, 190, 120, 160, 34); x.fill(); x.stroke();
  if (spx.tie) { x.fillStyle = spx.tie; x.beginPath(); x.moveTo(128, 196); x.lineTo(118, 240); x.lineTo(128, 252); x.lineTo(138, 240); x.fill(); }
  let arms = [-.25, .25]; if (pose == 'shock') arms = [-2.5, 2.6]; if (pose == 'point') arms = [-.2, 2.2]; if (pose == 'cam') arms = [-1.9, 1.9];
  arms.forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 58, 210); x.rotate(a); x.fillStyle = col; x.beginPath(); x.roundRect(-14, 0, 28, 120, 12); x.fill(); x.stroke(); x.fillStyle = skin; x.beginPath(); x.arc(0, 128, 15, 0, 7); x.fill(); x.stroke(); x.restore(); });
  x.fillStyle = skin; x.beginPath(); x.ellipse(128, 120, 66, 74, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; const big = pose == 'shock';
  [-24, 24].forEach(d => { x.beginPath(); x.arc(128 + d, 116, big ? 10 : 6, 0, 7); x.fill(); }); x.lineWidth = 6; x.beginPath(); if (big) x.ellipse(128, 158, 12, 16, 0, 0, 7); else x.arc(128, 146, 14, .2, Math.PI - .2); x.stroke();
  if (pose == 'cam') { x.fillStyle = '#2a2d33'; x.beginPath(); x.roundRect(88, 96, 80, 50, 8); x.fill(); x.stroke(); x.fillStyle = '#8ab0e8'; x.beginPath(); x.arc(128, 121, 14, 0, 7); x.fill(); }
  x.lineWidth = 9; const h = spx.hat;
  if (h == 'hair') { x.fillStyle = spx.hatc || '#3a2a1a'; x.beginPath(); x.ellipse(128, 70, 66, 34, 0, Math.PI, 0); x.fill(); x.stroke(); }
  if (h == 'fedora') { x.fillStyle = spx.hatc || '#5a4a3a'; x.beginPath(); x.ellipse(128, 62, 96, 18, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.roundRect(78, 14, 100, 50, 18); x.fill(); x.stroke(); x.fillStyle = INK; x.fillRect(80, 46, 96, 10); }
  if (h == 'cap') { x.fillStyle = spx.hatc || '#2f6fc0'; x.beginPath(); x.ellipse(128, 66, 66, 40, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(170, 66, 46, 10, 0, 0, 7); x.fill(); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const TEXC = {}; function texOf(spx, p, fr) { const k = spx.id + p + fr; if (!TEXC[k]) TEXC[k] = drawChar(spx, p, fr); return TEXC[k]; }
const CH = []; const blobM = NO_OL(new THREE.MeshBasicMaterial({ color: 0x1a1430, transparent: true, opacity: .3, depthWrite: false }));
function makeChar(id, spx, parent, s = 1) { spx.id = id; const g = new THREE.Group(); const m = NO_OL(new THREE.MeshBasicMaterial({ map: texOf(spx, 'idle', 0), transparent: true, alphaTest: .5, side: THREE.DoubleSide, toneMapped: false }));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.95 * s, 1.9 * s), m); pl.position.y = .95 * s; g.add(pl);
  const bl = new THREE.Mesh(new THREE.CircleGeometry(.42 * s, 16), blobM); bl.rotation.x = -Math.PI / 2; bl.position.y = .03; g.add(bl);
  parent.add(g); const o = { g, pl, m, sp: spx }; CH.push(o); return o; }
function pose(o, p, fr = 0) { const tx = texOf(o.sp, p, fr); if (o.m.map !== tx) { o.m.map = tx; o.m.needsUpdate = true; } }
// spectators on the west bluff (scale: they are drawn big enough to read)
const SPEC = [makeChar('a', { col: '#e8e2d6', hat: 'fedora', tie: '#d9443a' }, BR, 1.4), makeChar('b', { col: '#7aa0d0', hat: 'hair', hatc: '#5a3a2a' }, BR, 1.4), makeChar('c', { col: '#d9a441', hat: 'cap', hatc: '#2f6fc0' }, BR, 1.4)];
[[-72.5, 8, 4.0], [-74, 8, 5.4], [-71.2, 8, 6.2]].forEach(([x, y, z], i) => SPEC[i].g.position.set(x, y, z));
// ---------------- cross-section set (x = 400, 1 unit = 1 m) ----------------
const XS = group(400, 0, 0);
const gridTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#16233f'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,200,255,.35)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }, 12, 12);
add(mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshToonMaterial({ map: gridTex, gradientMap: grad })), 0, 0, 0, XS).rotation.x = -Math.PI / 2;
const SEC = group(0, 9, 0, XS); // pivot at road level
const SLEN = 14, SW = 12;
const ROADM = MM(0xffffff, { map: (() => { const r = roadTex.clone(); r.needsUpdate = true; r.repeat.set(SLEN / 6, 1); return r; })() });
add(box(SLEN, .35, SW, [MM(0x8a8f96), MM(0x8a8f96), ROADM, MM(0x8a8f96), MM(0x8a8f96), MM(0x8a8f96)]), 0, 0, 0, SEC);
// truss (7.6 m deep) on both sides
const TRUSS = group(0, 0, 0, SEC), TRM = MM(0xd9a441);
[-1, 1].forEach(s => { const z = s * (SW / 2 + .15); add(box(SLEN, .35, .35, TRM), 0, -.2, z, TRUSS); add(box(SLEN, .35, .35, TRM), 0, -7.6, z, TRUSS);
  for (let k = 0; k <= 7; k++) { const x = -SLEN / 2 + k * 2; add(box(.3, 7.6, .3, TRM), x, -3.9, z, TRUSS); if (k < 7) { const d = add(box(.25, Math.hypot(2, 7.4), .25, TRM), x + 1, -3.9, z, TRUSS); d.rotation.z = (k % 2 ? 1 : -1) * Math.atan2(2, 7.4); } } });
for (let k = 0; k <= 7; k += 1) add(box(.25, .25, SW, TRM), -SLEN / 2 + k * 2, -7.6, 0, TRUSS);
// plate girder (2.4 m deep)
const GIR = group(0, 0, 0, SEC), GIRM = MM(0x5f9a7a);
[-1, 1].forEach(s => { const z = s * (SW / 2 + .15); add(box(SLEN, 2.4, .3, GIRM), 0, -1.35, z, GIR); add(box(SLEN, .2, .9, GIRM), 0, -2.5, z, GIR); for (let k = 0; k <= 7; k++) add(box(.12, 2.2, .5, MM(0x4f8a6a)), -SLEN / 2 + k * 2, -1.35, z - s * .3, GIR); });
// person for scale (1.8 m)
const MAN = makeChar('m', { col: '#e8e2d6', hat: 'fedora', tie: '#3d6fb6' }, SEC, 1.0); MAN.g.position.set(-3, .18, 1.5);
const effect = new OutlineEffect(R, { defaultThickness: .0045, defaultColor: [.06, .05, .12] });
// ---------------- deck motion ----------------
let AMP = 0, OM = 2 * Math.PI * .45, PH = 0, VB = 0, FALL = -1;
const thAt = (x, t) => AMP * Math.sin(2 * Math.PI * (x + HALF) / L) * Math.sin(OM * t + PH);
const vAt = (x, t) => VB * Math.sin(Math.PI * (x + HALF) / L * 2) * Math.cos(OM * .5 * t);
function droop(x) { if (FALL < 0) return 0; const d = Math.abs(x) < CUT + 6 ? (1 - (Math.abs(x) - CUT) / 6) : 0; return -2.2 * cl(d) * cl(FALL * 1.5); }
function deform(P, t) { const a = P.geo.attributes.position, b = P.base; for (let i = 0; i < a.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2]; const th = thAt(x, t), c = Math.cos(th), s = Math.sin(th);
    a.array[i * 3] = x; a.array[i * 3 + 1] = DY + vAt(x, t) + droop(x) + y * c - z * s; a.array[i * 3 + 2] = y * s + z * c; } a.needsUpdate = true; P.geo.computeVertexNormals(); P.geo.computeBoundingSphere(); }
function deckPt(x, z, t, yo = DD / 2) { const th = thAt(x, t); return [x, DY + vAt(x, t) + droop(x) + yo * Math.cos(th) - z * Math.sin(th), yo * Math.sin(th) + z * Math.cos(th)]; }
// ---------------- state ----------------
const MODE = t => t < S.myth.start ? 'bridge' : t < S.twist.start ? 'book' : t < S.probe.start ? 'typo' : t < S.design.start ? 'probe' : t < S.swing.start ? 'xs' : t < S.outro.start ? 'swing' : 'bridge';
function state(t) { const md = MODE(t); BR.visible = md == 'bridge'; XS.visible = md == 'xs';
  const hook = t < C.rewind, when = !hook && t < S.twistup.start, tw = t >= S.twistup.start && t < S.myth.start, out = t >= S.outro.start;
  scene.background = md == 'xs' ? NAVYC.clone() : (tw || hook || out ? STORM.clone() : SKY.clone());
  const fr = Math.floor(t * 4) % 2;
  if (md == 'bridge') {
    let vt = t, fallAt = 1e9;
    if (hook) { AMP = .62; VB = .25; fallAt = 3.2; vt = t; }
    else if (when) { AMP = .0; VB = .12; }
    else if (tw) { AMP = lerp(.04, .3, E.io(pr(t, C.morning, C.twisty + 1))) + .48 * E.io(pr(t, C.twisty + 1, C.deg45 + .6)) - .06 * pr(t, C.hour, C.fall); VB = .2; fallAt = C.fall - .3; }
    else if (out) { AMP = .05; VB = .05; fallAt = -100; }
    FALL = t > fallAt ? t - fallAt : -1;
    deform(DL, vt); deform(DR, vt);
    if (FALL < 0) { deform(DC, vt); DC.g.position.set(0, 0, 0); DC.g.rotation.set(0, 0, 0); DC.g.visible = true; }
    else { deform(DC, fallAt); const q = FALL, y = -4.9 * q * q * .55; DC.g.position.set(0, Math.max(-DY - 2, y), 0); DC.g.rotation.set(q * .35, 0, q * .08); DC.g.visible = y > -DY - 1.5; }
    // suspenders
    const pa = susGeo.attributes.position.array; let k = 0;
    SUSX.forEach(x => [-1, 1].forEach(s => { const top = [x, cabY(x), s * .75]; let bot = deckPt(x, s * DW / 2, vt, DD / 2);
      if (FALL >= 0 && Math.abs(x) < CUT) bot = [x, cabY(x) - 1.2 - (x * 7 % 1), s * .75];
      pa.set(top, k); pa.set(bot, k + 3); k += 6; })); susGeo.attributes.position.needsUpdate = true;
    // cars
    CARS.forEach((c, i) => { let x, z = i % 2 ? .28 : -.28; if (when) { const u = ((t - C.when) * 5 + i * 30) % 120; x = i % 2 ? 60 - u : u - 60; } else x = [-3.5, -30, 26, -55][i];
      if (!when && i == 0) z = .25; c.visible = !(FALL >= 0 && Math.abs(x) < CUT && DC.g.position.y < -DY); const P = deckPt(x, z, vt);
      if (FALL >= 0 && Math.abs(x) < CUT) { const v = new THREE.Vector3(...P); DC.g.localToWorld(v); c.position.copy(v); c.rotation.set(thAt(x, fallAt) + DC.g.rotation.x, i % 2 ? Math.PI : 0, DC.g.rotation.z); }
      else { c.position.set(...P); c.rotation.set(Math.abs(x) <= HALF ? thAt(x, vt) : 0, (when && i % 2) ? Math.PI : 0, 0); if (Math.abs(x) > HALF) c.position.y = DY + DD / 2; } });
    // splash
    const hitT = fallAt + 1.0; SPL.forEach(s => { const u = s.userData, q = t - hitT; s.visible = q > 0 && q < 2.2 && !out; if (!s.visible) return; s.position.set(u.x + Math.cos(u.a) * u.v * q, u.u * q - 4.9 * q * q, Math.sin(u.a) * u.v * q * .5); s.scale.setScalar(.6 + q * .5); s.material.opacity = .9 * (1 - q / 2.2); });
    SPEC.forEach((o, i) => pose(o, tw || hook ? (i == 1 ? 'cam' : 'shock') : 'idle'));
    if (t >= C.fall + .8 && tw) SPEC.forEach((o, i) => pose(o, i == 1 ? 'cam' : 'shock'));
  }
  if (md == 'xs') { const thin = pr(t, C.thin, C.thin + .9), k = E.io(thin);
    TRUSS.scale.y = Math.max(.001, 1 - k); TRUSS.visible = k < .99; GIR.scale.y = Math.max(.001, E.back(k)); GIR.visible = k > .01;
    const fl = t >= S.flutter.start; let th = 0; if (fl) { const A = lerp(.03, .62, E.io(pr(t, C.self - .4, S.swing.start - .3))); th = A * Math.sin(2 * Math.PI * .9 * (t - S.flutter.start)); }
    SEC.rotation.x = th; MAN.g.visible = !fl; pose(MAN, t > C.thin + .5 ? 'shock' : 'idle'); }
  return { md }; }
const KEYS = () => [
  [0, [-24, 10, 9], [6, 5.5, -1], 48], [C.rewind - .01, [-18, 9, 7.5], [6, 5.5, -1], 46],
  [C.rewind, [-100, 24, 34], [10, 8, 0], 44], [C.third - .3, [-70, 18, 20], [-20, 10, 0], 44], [C.third + .5, [-58, 16, 15], [-40, 13, 0], 46], [S.twistup.start - .01, [-56, 15, 16], [-36, 12, 0], 46],
  [S.twistup.start, [-34, 11, 11], [4, 6, 0], 46], [C.deg45, [-15, 8.5, 7], [4, 6, 0], 48], [C.hour, [-48, 20, 30], [0, 7, 0], 46], [C.m180, [0, 13, 52], [0, 6, 0], 44], [S.myth.start - .01, [4, 10, 48], [0, 4, 0], 44],
  [S.design.start, [400 + 28, 11, 33], [400, 4, 0], 44], [C.thin, [400 + 24, 9, 28], [400, 5, 0], 44], [S.flutter.start - .01, [400 + 22, 8, 26], [400, 6, 0], 44],
  [S.flutter.start, [400 + 46, 9, 0.01], [400, 6, 0], 44], [S.swing.start - .01, [400 + 42, 9, 0.01], [400, 6, 0], 44],
  [S.outro.start, [-62, 18, 26], [6, 6, 0], 46], [TL.TOTAL, [-50, 15, 21], [6, 6, 0], 46]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; const jump = Math.hypot(P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]) > 25 && t1 - t0 < .05; const p = jump ? 0 : E.io(pr(t, t0, t1));
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p)); cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T);
  const shake = (t > 3.2 && t < 4.6) || (t > C.fall && t < C.fall + 1.6) ? .25 : 0; if (shake) { cam.position.x += Math.sin(t * 70) * shake; cam.position.y += Math.cos(t * 63) * shake; }
  CH.forEach(o => o.pl.quaternion.copy(cam.quaternion)); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
