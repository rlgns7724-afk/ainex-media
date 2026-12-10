// ================= 핼리팩스 대폭발 (1917) : 구경하던 창가 =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'hfx_timeline.json';
const grad = (() => { const d = new Uint8Array([95, 175, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
const hemi = new THREE.HemisphereLight(0xfff2e2, 0x6a4f8a, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.2); sun.position.set(-25, 45, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 200 }); scene.add(sun); scene.add(sun.target);
const SKY = new THREE.Color(0xbcd4e6), DUSK = new THREE.Color(0x4a4a78), SEPIA = new THREE.Color(0xd8c39a), WINTER = new THREE.Color(0xc8d6e2);
// ---------------- harbour set ----------------
const WATM = NO_OL(MM(0x3d6f98, { transparent: true, opacity: .92 }));
const water = add(mesh(new THREE.PlaneGeometry(300, 120, 1, 1), WATM), 0, 0, 14); water.rotation.x = -Math.PI / 2; water.castShadow = false;
const bed = add(mesh(new THREE.PlaneGeometry(300, 120), MM(0x24405a)), 0, -6, 14); bed.rotation.x = -Math.PI / 2;
const STONE = MM(0xb9ab92), DARK = MM(0x3a3a44), SNOWG = MM(0xd9dcd0);
add(box(300, 7.6, 12, STONE), 0, -2.6, -16); // quay
const plank = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#9c7650'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(50,30,15,.45)'; x.lineWidth = 4; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } }, 40, 2);
const deckW = add(mesh(new THREE.PlaneGeometry(300, 12), MM(0xffffff, { map: plank })), 0, 1.22, -16); deckW.rotation.x = -Math.PI / 2;
for (let x = -40; x <= 40; x += 10) add(cyl(.35, .45, .9, DARK, 10), x, 1.6, -10.6);
// hillside terraces (Richmond)
for (let r = 0; r < 4; r++) add(box(300, 2.6 * (r + 1), 10, MM([0x9fa58a, 0x93997e, 0x878d74, 0x7b816a][r])), 0, 1.2 + 1.3 * (r + 1) - 1.3, -27 - r * 10);
const HC = [0xc9583a, 0xe0c890, 0x6a8aa8, 0xd9d2c0, 0x8a6a4a, 0x5a7a5a, 0xc0a070];
const WIN = [], GLASSM = NO_OL(MM(0x9fc4e0, { emissive: 0x1a2a40 })), WBROKE = NO_OL(MM(0x1a1a24));
const roofG = new THREE.CylinderGeometry(3.2, 3.2, 5.6, 3); roofG.rotateZ(Math.PI / 2);
for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const x = -60 + i * 11 + (r % 2) * 5, y = 1.2 + 2.6 * (r + 1) - 1.2, z = -27 - r * 10;
  if (r == 0 && i == 6) continue; // hero house slot
  const h = 4 + ((i + r) % 3) * .8, hb = group(x, y, z); add(box(5, h, 4.5, MM(HC[(i * 3 + r) % 7])), 0, h / 2, 0, hb);
  const rf = add(mesh(roofG, MM(0x4a3a3a)), 0, h + 1.1, 0, hb); rf.scale.set(1, .55, .85);
  [-1.2, 1.2].forEach(dx => { const w = add(mesh(new THREE.PlaneGeometry(1.1, 1.3), GLASSM), dx, h * .58, 2.27, hb); WIN.push(w); }); }
// hero house (open window) at front row slot
const HX = 6, HY = 1.4, HZ = -27; const HERO = group(HX, HY, HZ); const HCOL = MM(0xe0c890);
add(box(8, 1.6, 6, HCOL), 0, .8, 0, HERO); add(box(8, 2.2, 6, HCOL), 0, 5.9, 0, HERO); add(box(2.2, 3.4, 6, HCOL), -2.9, 3.3, 0, HERO); add(box(2.2, 3.4, 6, HCOL), 2.9, 3.3, 0, HERO);
const hr = add(mesh(roofG, MM(0x4a3a3a)), 0, 8.2, 0, HERO); hr.scale.set(1.45, .7, 1.1);
add(box(8.2, .3, 6.2, MM(0xfaf6ea)), 0, 1.65, .05, HERO); // sill
add(box(3.6, 3.4, 2, NO_OL(MM(0x3a2a30))), 0, 3.3, -1.6, HERO); // dark interior back
const HGLASS = add(mesh(new THREE.PlaneGeometry(3.6, 3.4), NO_OL(new THREE.MeshPhysicalMaterial({ color: 0xcfe6ff, transparent: true, opacity: .28, roughness: .05 }))), 0, 3.3, 2.95, HERO); HGLASS.castShadow = false;
[[0, 3.3, .14, 3.4], [0, 3.3, 3.6, .14]].forEach(([x, y, w, h]) => add(box(w, h, .2, MM(0xfaf6ea)), x, y, 3.0, HERO));
// far shore (Dartmouth)
add(box(300, 3, 30, MM(0x8f9a7a)), 0, -.4, 82); for (let i = 0; i < 10; i++) { const h = 3 + (i % 3); add(box(5, h, 4, MM(HC[i % 7])), -55 + i * 12, 1 + h / 2, 72); }
// ---------------- ships ----------------
function ship(hullC, upC, len, wid, name) { const g = group(); const hs = new THREE.Shape(); const L = len / 2; hs.moveTo(-L, -1.4); hs.lineTo(L - 2, -1.4); hs.quadraticCurveTo(L + 1, -1, L + 2, 2.2); hs.lineTo(-L - .4, 2.2); hs.quadraticCurveTo(-L - 1, .4, -L, -1.4);
  const hg = new THREE.ExtrudeGeometry(hs, { depth: wid, bevelEnabled: false }); hg.translate(0, 0, -wid / 2); g.add(mesh(hg, MM(hullC)));
  add(box(len + 1, .3, wid + .1, NO_OL(MM(0xb8452f))), 0, -1.1, 0, g);
  add(box(len * .22, 2.6, wid * .8, MM(upC)), -L * .55, 3.5, 0, g); add(box(len * .24, .4, wid * .9, MM(0xd8d4c8)), -L * .55, 4.9, 0, g);
  add(cyl(.7, .75, 4.2, MM(0x222222), 14), -L * .3, 5.2, 0, g); add(cyl(.12, .12, 9, DARK, 6), L * .45, 6.5, 0, g); add(cyl(.12, .12, 8, DARK, 6), -L * .85, 6, 0, g);
  const nb = canvasTex(512, 96, (x, w, h) => { x.fillStyle = '#f4f2ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f2430'; x.font = 'bold 66px serif'; x.textAlign = 'center'; x.fillText(name, w / 2, 72); });
  [-1, 1].forEach(s => { const p = add(mesh(new THREE.PlaneGeometry(6, 1.1), NO_OL(new THREE.MeshBasicMaterial({ map: nb }))), L * .35, 1.2, s * (wid / 2 + .03), g); p.rotation.y = s > 0 ? 0 : Math.PI; });
  return g; }
const MB = ship(0x34383e, 0xf4f2ea, 24, 5, 'MONT-BLANC');
const DRUMS = group(0, 0, 0, MB); for (let i = 0; i < 18; i++) add(cyl(.45, .45, 1, MM(i % 3 ? 0x8a3a2a : 0x6a6a5a), 10), 2 + (i % 6) * 1.3, 2.7, -1.4 + Math.floor(i / 6) * 1.4, DRUMS);
const IMO = ship(0x7a8490, 0xf4f2ea, 28, 5.6, 'IMO');
// fire + smoke on MB
const FIRE = group(8, 2.4, 0, MB); const FM = NO_OL(new THREE.MeshBasicMaterial({ color: 0xff8a1a, toneMapped: false })), FM2 = NO_OL(new THREE.MeshBasicMaterial({ color: 0xffd23a, toneMapped: false }));
const FL = []; for (let i = 0; i < 9; i++) { const f = add(new THREE.Mesh(new THREE.ConeGeometry(.9, 3, 8), i % 2 ? FM : FM2), (i % 3 - 1) * 1.2, 1.5, (Math.floor(i / 3) - 1) * 1.1, FIRE); FL.push(f); }
const SMM = NO_OL(MM(0x3a3640, { transparent: true, opacity: .85 })); const SMK = []; for (let i = 0; i < 16; i++) { const s = add(mesh(new THREE.SphereGeometry(1, 10, 8), SMM), 0, 0, 0); s.castShadow = false; SMK.push(s); }
// lifeboat
const LB = group(); { const b = add(mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MM(0xfafafa)), 0, .5, 0, LB); b.scale.set(2.4, .7, .9); for (let i = 0; i < 5; i++) { const p = add(cyl(.2, .22, .8, MM([0x3a3f55, 0x2f5fa8, 0xd9443a][i % 3]), 6), -1.6 + i * .8, .9, 0, LB); add(mesh(new THREE.SphereGeometry(.2, 8, 6), MM(0xf1c7a6)), 0, .55, 0, p); } }
// explosion
const BALLM = NO_OL(new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, toneMapped: false })), BALL = add(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), BALLM), 0, -99, 0);
const B2M = NO_OL(new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, toneMapped: false })), BALL2 = add(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), B2M), 0, -99, 0);
const RINGM = NO_OL(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false })), SRING = add(new THREE.Mesh(new THREE.TorusGeometry(1, .06, 8, 64), RINGM), 0, -99, 0); SRING.rotation.x = Math.PI / 2;
const CLM = NO_OL(MM(0x6a6470, { transparent: true })), CLOUD = []; for (let i = 0; i < 22; i++) { const s = add(mesh(new THREE.SphereGeometry(1, 12, 10), CLM), 0, -99, 0); s.castShadow = false; CLOUD.push(s); }
// ---------------- paper characters ----------------
const INK = '#1d1a22';
function drawChar(spx, pose, fr) { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = INK; const col = spx.col, skin = '#f3dcc6';
  const legA = pose == 'walk' ? (fr ? .35 : -.35) : .06;
  [legA, -legA].forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 22, 330); x.rotate(a); x.fillStyle = spx.pants || '#2b2a35'; x.beginPath(); x.roundRect(-14, 0, 28, 150, 12); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(sd * 6, 150, 26, 13, 0, 0, 7); x.fill(); x.restore(); });
  if (spx.bag) { x.fillStyle = spx.bag; x.beginPath(); x.roundRect(150, 220, 60, 80, 10); x.fill(); x.stroke(); }
  x.fillStyle = col; if (spx.coat) { x.beginPath(); x.moveTo(78, 196); x.lineTo(178, 196); x.lineTo(194, 400); x.lineTo(62, 400); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(128, 200); x.lineTo(128, 400); x.stroke(); } else { x.beginPath(); x.roundRect(68, 190, 120, 160, 34); x.fill(); x.stroke(); }
  if (spx.tie) { x.fillStyle = spx.tie; x.beginPath(); x.moveTo(128, 196); x.lineTo(118, 240); x.lineTo(128, 252); x.lineTo(138, 240); x.fill(); }
  if (spx.scarf) { x.fillStyle = spx.scarf; x.beginPath(); x.roundRect(82, 182, 92, 28, 12); x.fill(); x.stroke(); }
  let arms = [-.25, .25]; if (pose == 'shock') arms = [-2.5, 2.6]; if (pose == 'point') arms = [-.2, 2.2]; if (pose == 'walk') arms = fr ? [-.45, .45] : [.35, -.35];
  arms.forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 58, 210); x.rotate(a); x.fillStyle = col; x.beginPath(); x.roundRect(-14, 0, 28, 120, 12); x.fill(); x.stroke(); x.fillStyle = skin; x.beginPath(); x.arc(0, 128, 15, 0, 7); x.fill(); x.stroke(); x.restore(); });
  x.fillStyle = skin; x.beginPath(); x.ellipse(128, 120, 66, 74, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; const big = pose == 'shock' || pose == 'look';
  [-24, 24].forEach(d => { x.beginPath(); x.arc(128 + d, 116, big ? 10 : 6, 0, 7); x.fill(); }); x.lineWidth = 6; x.beginPath(); if (pose == 'shock') x.ellipse(128, 158, 12, 16, 0, 0, 7); else if (pose == 'look') x.ellipse(128, 152, 9, 7, 0, 0, 7); else x.arc(128, 146, 14, .2, Math.PI - .2); x.stroke();
  x.lineWidth = 9; const h = spx.hat;
  if (h == 'hair') { x.fillStyle = spx.hatc || '#3a2a1a'; x.beginPath(); x.ellipse(128, 70, 66, 34, 0, Math.PI, 0); x.fill(); x.stroke(); }
  if (h == 'bowler') { x.fillStyle = spx.hatc || '#1f1d24'; x.beginPath(); x.ellipse(128, 64, 84, 14, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.ellipse(128, 60, 54, 44, 0, Math.PI, 0); x.fill(); x.stroke(); }
  if (h == 'cap') { x.fillStyle = spx.hatc || '#5a4a3a'; x.beginPath(); x.ellipse(128, 66, 70, 40, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(170, 66, 46, 10, 0, 0, 7); x.fill(); x.stroke(); }
  if (h == 'bonnet') { x.fillStyle = spx.hatc || '#a83a4a'; x.beginPath(); x.ellipse(128, 76, 80, 56, 0, Math.PI, 0); x.fill(); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const TEXC = {}; function texOf(spx, p, fr) { const k = spx.id + p + fr; if (!TEXC[k]) TEXC[k] = drawChar(spx, p, fr); return TEXC[k]; }
const CH = []; const blobM = NO_OL(new THREE.MeshBasicMaterial({ color: 0x1a1430, transparent: true, opacity: .3, depthWrite: false }));
function makeChar(id, spx, parent, s = 1) { spx.id = id; const g = new THREE.Group(); const m = NO_OL(new THREE.MeshBasicMaterial({ map: texOf(spx, 'idle', 0), transparent: true, alphaTest: .5, side: THREE.DoubleSide, toneMapped: false }));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.95 * s, 1.9 * s), m); pl.position.y = .95 * s; pl.castShadow = true; g.add(pl);
  pl.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: .5 });
  const bl = new THREE.Mesh(new THREE.CircleGeometry(.42 * s, 16), blobM); bl.rotation.x = -Math.PI / 2; bl.position.y = .03; g.add(bl);
  parent.add(g); const o = { g, pl, m, sp: spx, s }; CH.push(o); return o; }
function pose(o, p, fr = 0) { const tx = texOf(o.sp, p, fr); if (o.m.map !== tx) { o.m.map = tx; o.m.needsUpdate = true; o.pl.customDepthMaterial.map = tx; o.pl.customDepthMaterial.needsUpdate = true; } }
const SPX = [{ col: '#3a3f55', hat: 'bowler', tie: '#d9443a', coat: 1 }, { col: '#c9583a', hat: 'bonnet', hatc: '#5a3a6a' }, { col: '#6a7a5a', hat: 'cap', hatc: '#3a3a3a' }, { col: '#2f5fa8', hat: 'hair', scarf: '#d9a441' }, { col: '#8a5a3a', hat: 'bowler', coat: 1 }, { col: '#d9a441', hat: 'cap' }, { col: '#5a3a6a', hat: 'hair', hatc: '#8a5a2a', scarf: '#c9583a' }, { col: '#3a5a4a', hat: 'bowler' }];
const CROWD = [[-16, -13.5], [-12, -15], [-8.5, -13.2], [-4, -14.6], [10, -13.4], [13.5, -15], [17, -13.6], [21, -14.8]].map(([x, z], i) => { const o = makeChar('c' + i, SPX[i], scene, 1.6); o.g.position.set(x, 1.22, z); return o; });
const WORKER = makeChar('w', { col: '#3a3f55', hat: 'bowler', tie: '#d9443a', coat: 1 }, scene, 1.7);
const KIDS = [makeChar('k0', { col: '#d9443a', hat: 'hair', hatc: '#6a3a1a', bag: '#2f5fa8', scarf: '#f2f0ea' }, scene, 1.15), makeChar('k1', { col: '#2f7f7c', hat: 'cap', hatc: '#d9a441', bag: '#c9583a' }, scene, 1.1), makeChar('k2', { col: '#d9a441', hat: 'bonnet', hatc: '#2f5fa8', bag: '#5a3a6a' }, scene, 1.05)];
const INSIDE = [makeChar('h0', { col: '#5a3a6a', hat: 'bonnet', hatc: '#c9583a', scarf: '#f2f0ea' }, HERO, 1.7), makeChar('h1', { col: '#2f5fa8', hat: 'hair', hatc: '#3a2a1a' }, HERO, 1.15)];
INSIDE[0].g.position.set(-.8, 1.0, .5); INSIDE[1].g.position.set(.9, 1.7, .9); INSIDE.forEach(o => o.g.children[1].visible = false);
const effect = new OutlineEffect(R, { defaultThickness: .0045, defaultColor: [.06, .05, .12] });
// ---------------- state ----------------
const MODE = t => t < S.cargo.start ? 'harbor' : t < S.drift.start ? 'flat' : t < S.biggest.start ? 'harbor' : t < S.toll.start ? 'paper' : t < S.twist.start ? 'flat' : t < S.gap.start ? 'typo' : t < S.nobody.start ? 'clock' : t < S.glass.start ? 'harbor' : t < S.outro.start ? 'glass' : 'harbor';
const MB0 = [-34, 9], MBH = [0, 9], MBQ = [-6, -1.5];
function story(t) { // returns ship situation for a given film time
  if (t < C.rewind) return { app: 1, drift: 1, fire: 1, exp: pr(t, .25, 3.4), hook: 1 };
  if (t < S.drift.start) return { app: pr(t, C.rewind + .2, C.hit), drift: 0, fire: t > C.hit + .3 ? pr(t, C.hit + .3, C.hit + 1.2) * .5 : 0, exp: -1 };
  if (t < S.biggest.start) return { app: 1, drift: E.io(pr(t, C.fire - .3, C.boom)), fire: .5 + .5 * pr(t, C.fire, C.m20), exp: t > C.boom - .05 ? pr(t, C.boom - .05, C.boom + 3.0) : -1, lb: pr(t, C.crew - .3, C.boom + .5) };
  if (t < S.outro.start) return { app: 1, drift: .55 + .15 * pr(t, S.nobody.start, S.glass.start), fire: 1, exp: -1, lb: .6 };
  return { app: 1, drift: 1, fire: 0, exp: 1, after: 1 }; }
function state(t) { const md = MODE(t);
  const out = t >= S.outro.start; scene.background = out ? DUSK.clone() : (t >= C.rewind && t < S.collide.start ? SEPIA.clone() : WINTER.clone());
  hemi.intensity = out ? .8 : 1.25; sun.intensity = out ? 1.2 : 2.2;
  if (md != 'harbor') return { md };
  const st = story(t);
  // ship positions
  const a = E.io(cl(st.app)); let mx = lerp(MB0[0], MBH[0], a), mz = MB0[1];
  if (st.drift > 0) { mx = lerp(MBH[0], MBQ[0], st.drift); mz = lerp(MBH[1], MBQ[1], st.drift); }
  MB.position.set(mx, .2 + .08 * Math.sin(t * 1.7), mz); MB.rotation.y = st.drift > 0 ? .25 * st.drift : 0;
  let ix = 44; if (t < S.drift.start) ix = t < C.hit ? lerp(80, 25, a) : lerp(25, 34, pr(t, C.hit + .3, S.collide.end + 2)); else if (t < S.biggest.start) ix = lerp(34, 44, pr(t, S.drift.start, C.boom));
  IMO.position.set(ix, .2, 3.2); IMO.rotation.y = .12; IMO.visible = !st.hook && !st.after && !(st.exp > .02);
  const exploded = st.exp >= 0; MB.visible = !st.after && !(exploded && st.exp > .02);
  FIRE.visible = st.fire > 0; FL.forEach((f, i) => { const k = st.fire * (0.8 + .35 * Math.sin(t * 13 + i * 1.7)); f.scale.set(k, k * (1 + .3 * Math.sin(t * 9 + i)), k); });
  const MP = MB.localToWorld(new THREE.Vector3(8, 4, 0));
  SMK.forEach((s, i) => { if (!(st.fire > .05) || !MB.visible) { s.position.y = -99; return; } const ph = ((t * .35 + i / SMK.length) % 1); s.position.set(MP.x - ph * 9 + Math.sin(i) * 1.2, MP.y + ph * 16, MP.z - ph * 3); s.scale.setScalar((.8 + ph * 3.2) * st.fire); });
  // lifeboat
  LB.visible = st.lb > 0 && st.lb < 1.2 && !st.hook; if (LB.visible) { const q = E.out(cl(st.lb)); LB.position.set(lerp(MP.x - 2, 6, q), .1 + .1 * Math.sin(t * 3), lerp(MP.z + 4, 28, q)); LB.rotation.y = -1.2; }
  // explosion
  const ex = st.exp; const E0 = st.hook ? MB.localToWorld(new THREE.Vector3(0, 0, 0)) : new THREE.Vector3(MP.x - 8, 0, MP.z);
  if (st.after) { BALL.position.y = BALL2.position.y = SRING.position.y = -99; CLOUD.forEach((s, i) => { const h = i / CLOUD.length; s.position.set(MBQ[0] + Math.sin(i * 2.3) * (3 + h * 10), 4 + h * 40 + Math.sin(t + i) * .4, MBQ[1] + Math.cos(i * 2.3) * 3); s.scale.setScalar(4 + h * 7); }); CLM.opacity = .75; }
  else if (ex >= 0 && ex < 1) { const b = E.out(pr(ex, 0, .35)); BALL.position.copy(E0).setY(2); BALL.scale.setScalar(2 + b * 15); BALLM.opacity = 1 - pr(ex, .2, .55); BALL2.position.copy(E0).setY(4 + ex * 10); BALL2.scale.setScalar(2 + E.out(pr(ex, .05, .6)) * 16); B2M.opacity = 1 - pr(ex, .45, .9);
    SRING.position.copy(E0).setY(.4); SRING.scale.setScalar(2 + E.out(ex) * 110); RINGM.opacity = 1 - ex;
    CLOUD.forEach((s, i) => { const h = i / CLOUD.length, g = E.out(pr(ex, .1, 1)); const stem = i < 10; s.position.set(E0.x + Math.sin(i * 2.3) * (stem ? 2 : 6 + 8 * g), stem ? 3 + h * 30 * g : 8 + 32 * g + Math.cos(i) * 2, E0.z + Math.cos(i * 2.3) * (stem ? 2 : 5 * g)); s.scale.setScalar((stem ? 2.5 : 4 + 5 * g) * cl(g * 3)); }); CLM.opacity = .9 * pr(ex, .08, .3); }
  else { BALL.position.y = BALL2.position.y = SRING.position.y = -99; CLOUD.forEach(s => s.position.y = -99); }
  const broke = st.after || (ex > .12); WIN.forEach(w => w.material = broke ? WBROKE : GLASSM); HGLASS.visible = !broke;
  // crowd
  const crowdOn = (t >= S.nobody.start && t < S.glass.start) || (st.hook && false); const fl = Math.floor(t * 4) % 2;
  CROWD.forEach((o, i) => { o.g.visible = (crowdOn && !(t >= S.watch.start && t < S.window.start && i >= 4)) || (t >= S.drift.start && t < C.boom && t > C.fire + 1.5 && i < 4); pose(o, t > C.what && t < S.watch.start && i % 3 == 0 ? 'point' : 'look'); });
  const wOn = t >= S.watch.start && t < S.glass.start; [WORKER, ...KIDS].forEach((o, i) => { o.g.visible = wOn; if (!wOn) return; const tA = i == 0 ? C.work : C.kids + (i - 1) * .2, stopT = C.stop + i * .15;
    const p = pr(t, tA - .6, stopT); const x0 = i == 0 ? 2 : 30 + i * 2, x1 = i == 0 ? 12 : 14 + i * 2; o.g.position.set(lerp(x0, x1, E.out(p)), 1.22, i == 0 ? -12.6 : -12.2 - i * .5); pose(o, t < stopT ? 'walk' : (t > C.look ? (i == 0 ? 'point' : 'look') : 'idle'), fl); });
  INSIDE.forEach(o => pose(o, 'look'));
  water.position.y = .05 * Math.sin(t * 2);
  return { md, st }; }
const KEYS = () => [
  [0, [26, 20, 92], [-4, 12, -12], 42], [C.rewind - .01, [22, 18, 86], [-4, 12, -12], 40],
  [C.rewind, [-50, 22, 64], [-24, 3, 6], 40], [C.halifax, [-28, 20, 58], [-10, 4, 2], 42],
  [S.collide.start, [22, 16, 50], [-4, 3, 8], 42], [C.hit, [28, 12, 44], [6, 2.5, 7], 40], [S.collide.end - .01, [26, 11, 40], [6, 2.5, 7], 40],
  [S.drift.start, [20, 16, 46], [2, 4, 4], 42], [C.crew, [14, 24, 64], [0, 1, 20], 44], [S.blast.start, [24, 20, 76], [-2, 8, -4], 44], [C.boom, [30, 26, 96], [-4, 12, -6], 46], [S.blast.end - .01, [32, 28, 100], [-4, 14, -6], 46],
  [S.nobody.start, [-2, 9, 22], [-2, 4, -10], 44], [C.what, [-6, 12, 30], [-4, 4, -2], 46], [S.nobody.end - .01, [-4, 10, 26], [-2, 4, -6], 44],
  [S.watch.start, [14, 7, 8], [12, 2.6, -13], 46], [C.stop, [17, 7, 8], [15, 2.6, -13], 46], [C.look, [30, 15, 30], [4, 3, -6], 46], [S.watch.end - .01, [31, 16, 32], [4, 3, -6], 46],
  [S.window.start + .3, [6, 6.2, -12.5], [6, 4.4, -24], 44], [S.window.end, [6, 5.6, -17.2], [6, 4.6, -24], 42],
  [S.outro.start, [30, 26, 92], [-4, 14, -10], 42], [TL.TOTAL, [26, 30, 100], [-4, 16, -10], 42]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; const jump = t1 - t0 < .05; const p = jump ? 0 : E.io(pr(t, t0, t1));
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p));
  let sh = 0; const st = story(t); if (st.exp >= 0 && st.exp < .3 && !st.after) sh = 1 - st.exp / .3; if (t > C.hit && t < C.hit + .5) sh = .5 * (1 - (t - C.hit) / .5);
  if (sh > 0) { P[0] += Math.sin(t * 83) * .9 * sh; P[1] += Math.cos(t * 71) * .7 * sh; }
  cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T);
  CH.forEach(o => o.pl.quaternion.copy(cam.quaternion)); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
