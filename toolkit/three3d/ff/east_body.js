// ================= 이스트랜드호 (1915, 시카고 강) : 구명보트의 무게 =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'east_timeline.json';
const grad = (() => { const d = new Uint8Array([95, 175, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
const hemi = new THREE.HemisphereLight(0xfff2e2, 0x6a5a8a, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.2); sun.position.set(-25, 45, 35); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 160 }); scene.add(sun); scene.add(sun.target);
const SKY = new THREE.Color(0x9cc8e8), DUSK = new THREE.Color(0x4a4a78), SEPIA = new THREE.Color(0xd8c39a);
// ---------------- river set ----------------
const WATM = NO_OL(MM(0x3d7fa8, { transparent: true, opacity: .9 }));
const water = add(mesh(new THREE.PlaneGeometry(240, 70, 1, 1), WATM), 0, 0, 8); water.rotation.x = -Math.PI / 2; water.castShadow = false;
const bed = add(mesh(new THREE.PlaneGeometry(240, 70), MM(0x2a4a5a)), 0, -6.2, 8); bed.rotation.x = -Math.PI / 2;
// dock (wharf) along z = -7
const STONE = MM(0xb9ab92), WOOD = MM(0x8a6440), DARK = MM(0x3a3a44);
add(box(240, 7.6, 14, STONE), 0, -2.6, -14);
const plank = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#9c7650'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(50,30,15,.45)'; x.lineWidth = 4; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } }, 30, 2);
const deckW = add(mesh(new THREE.PlaneGeometry(240, 14), MM(0xffffff, { map: plank })), 0, 1.22, -14); deckW.rotation.x = -Math.PI / 2;
const BOLL = []; for (let x = -30; x <= 30; x += 12) { BOLL.push(add(cyl(.35, .45, .9, DARK, 10), x, 1.6, -7.6)); }
// warehouses + city
const CITYC = [0xc9b89a, 0xa8b4c0, 0xd6c6a8, 0x9a8a7a, 0xb8a890, 0xc0a080];
for (let i = 0; i < 14; i++) { const h = 8 + (i * 7) % 14, w = 9 + (i % 3) * 3; const b = add(box(w, h, 9, MM(CITYC[i % 6])), -70 + i * 11, 1.2 + h / 2, -26 - (i % 2) * 6);
  for (let r = 0; r < Math.floor(h / 3); r++) for (let c = 0; c < 3; c++) add(box(1.2, 1.4, .1, NO_OL(MM(0x3a4458))), -w / 2 + 2 + c * (w - 4) / 2, -h / 2 + 2.4 + r * 3, 4.55, b); }
// bridge far right
const BR = group(52, 0, 4); add(box(4, 3, 60, MM(0x5a6a5a)), 0, 6, 0, BR); [-12, 12].forEach(z => add(box(3, 8, 3, MM(0x4a5a4a)), 0, 2, z, BR));
// ---------------- ship ----------------
const HULLC = MM(0x26303c), WHITE = MM(0xf4f2ea), WINM = NO_OL(MM(0x2a3a52)), FUN = MM(0x2a2a2a), REDB = NO_OL(MM(0xb8452f)), BOATM = MM(0xfafafa), RAFTM = MM(0xe0a33a);
const PIV = group(0, 0, -3.2); // pivot near water line, starboard side faces dock (-z)
const SHIP = group(0, 0, 3.2, PIV);
{ const hs = new THREE.Shape(); hs.moveTo(-20, -1.5); hs.lineTo(18, -1.5); hs.quadraticCurveTo(21.5, -1, 23, 2.4); hs.lineTo(-20.5, 2.4); hs.quadraticCurveTo(-21.5, .5, -20, -1.5);
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 6, bevelEnabled: false }); hg.translate(0, 0, -3); const hull = mesh(hg, HULLC); SHIP.add(hull);
  add(box(43, .35, 6.1, REDB), 1, -1.2, 0, SHIP);
  for (let x = -18; x <= 18; x += 2) [-1, 1].forEach(s => add(mesh(new THREE.CircleGeometry(.28, 10), WINM), x, 1.2, s * 3.02, SHIP).rotation.y = s > 0 ? 0 : Math.PI);
  // decks
  const DK = [[2.4, 40, 5.8], [4.6, 34, 5.4], [6.8, 26, 5]];
  DK.forEach(([y, l, w], i) => { add(box(l, 2.0, w, WHITE), -1 - i, y + 1, 0, SHIP); add(box(l + .6, .25, w + .5, MM(0xd8d4c8)), -1 - i, y + 2.05, 0, SHIP);
    for (let x = -l / 2 + 1.5; x < l / 2 - 1; x += 1.6) [-1, 1].forEach(s => add(box(.9, .9, .08, WINM), -1 - i + x, y + 1.1, s * (w / 2 + .02), SHIP)); });
  add(box(5, 2, 4, WHITE), 12, 10, 0, SHIP); add(box(5.2, .7, 4.2, WINM), 12, 10.6, 0, SHIP); // pilot house
  [-2, 4].forEach(x => { add(cyl(1, 1, 5, FUN, 16), x, 11.2, 0, SHIP); add(cyl(1.05, 1.05, .8, REDB, 16), x, 13.3, 0, SHIP); });
  add(cyl(.12, .12, 8, DARK, 6), 17, 12, 0, SHIP); add(cyl(.12, .12, 7, DARK, 6), -14, 11, 0, SHIP);
  // name board
  const nb = canvasTex(512, 96, (x, w, h) => { x.fillStyle = '#f4f2ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f2430'; x.font = 'bold 64px serif'; x.textAlign = 'center'; x.fillText('EASTLAND', w / 2, 70); });
  [-1, 1].forEach(s => { const p = add(mesh(new THREE.PlaneGeometry(7, 1.3), NO_OL(new THREE.MeshBasicMaterial({ map: nb }))), 14, 3.2, s * 2.93, SHIP); p.rotation.y = s > 0 ? 0 : Math.PI; }); }
// crowd on decks
const CROWD = group(0, 0, 0, SHIP); const CC = [0x3a3f55, 0xd9443a, 0xf2f0ea, 0x6a7a5a, 0x2f5fa8, 0xd9a441, 0x5a3a2a];
for (let i = 0; i < 150; i++) { const lv = i % 3, y = [4.6, 6.8, 9.0][lv], l = [36, 30, 22][lv]; const x = -1 - lv + ((i * 37) % 100) / 100 * l - l / 2, z = (((i * 53) % 100) / 100 - .5) * [5.2, 4.8, 4.4][lv];
  const p = add(cyl(.18, .2, .9, MM(CC[i % 7]), 6), x, y + .45, z, CROWD); add(mesh(new THREE.SphereGeometry(.17, 8, 6), MM(0xf1c7a6)), 0, .6, 0, p); }
// lifeboats (top deck) : 11 boats + rafts
function lifeboat(m = BOATM) { const g = new THREE.Group(); const b = add(mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m), 0, .45, 0, g); b.scale.set(2.1, .6, .75); add(box(4, .12, 1.4, MM(0x9c7650)), 0, .46, 0, g); return g; }
const BOATS = [], RAFTS = [];
for (let i = 0; i < 11; i++) { const g = lifeboat(); const s = i % 2 ? 1 : -1; g.position.set(-13 + Math.floor(i / 2) * 5.2, 9.2, s * 1.6); SHIP.add(g); g.userData.p = g.position.clone(); BOATS.push(g); }
for (let i = 0; i < 16; i++) { const g = add(box(1.4, .45, 1, RAFTM, .1), -11 + (i % 8) * 3, 9.3 + .5 * Math.floor(i / 8), (i % 2 ? 1 : -1) * .3, SHIP); g.userData.p = g.position.clone(); RAFTS.push(g); }
// center of gravity marker
const CG = add(mesh(new THREE.SphereGeometry(.9, 20, 14), NO_OL(new THREE.MeshBasicMaterial({ color: 0xffe600, depthTest: false, transparent: true }))), 0, 1.5, 0, SHIP); CG.renderOrder = 10;
// splash
const SPL = []; const SPM = NO_OL(MM(0xffffff, { emissive: 0x88aacc }));
for (let i = 0; i < 40; i++) { const s = add(mesh(new THREE.SphereGeometry(.5 + (i % 3) * .3, 8, 6), SPM), 0, -99, 0); SPL.push(s); }
// rope (dock line)
const ROPEM = MM(0xd9c090); const ROPE = add(cyl(.09, .09, 1, ROPEM, 6), 0, 0, 0); ROPE.castShadow = false;
// paper characters on dock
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
const SPX = [{ col: '#3a3f55', hat: 'bowler', tie: '#d9443a' }, { col: '#c9583a', hat: 'hair', hatc: '#8a5a2a' }, { col: '#f2f0ea', hat: 'cap', hatc: '#3a3a3a' }, { col: '#6a7a5a', hat: 'bowler' }, { col: '#2f5fa8', hat: 'hair' }, { col: '#d9a441', hat: 'cap' }];
const DOCKP = [[-6, -9], [-3.5, -10], [-1, -9.4], [2, -10.2], [5, -9.2], [8, -10.4]].map(([x, z], i) => { const o = makeChar('p' + i, SPX[i], scene, 1.5); o.g.position.set(x, 1.22, z); return o; });
const effect = new OutlineEffect(R, { defaultThickness: .004, defaultColor: [.06, .05, .12] });
// ---------------- state ----------------
const MODE = t => t < S.toll.start ? 'river' : t < S.twist.start ? 'flat' : t < S.heavy.start ? 'typo' : t < S.heavy.end ? 'xsec' : t < S.boats.start ? 'paper' : 'river';
function rollAng(t) { const R90 = Math.PI / 2 * .97;
  if (t < C.rewind) return R90;
  if (t < S.tilt.start) return 0;
  if (t < S.roll.start) return .42 * E.io(pr(t, C.lean - .6, S.roll.start));
  if (t < S.toll.start) return lerp(.42, R90, E.io(pr(t, C.roll - .1, C.side + .2)));
  if (t < S.cog.start) return 0;
  if (t < S.outro.start) return .09 * Math.sin((t - C.lift) * 3.2) * pr(t, C.lift, C.lift + .4);
  return R90 * E.io(pr(t, C.flip - .3, C.flip + 1.6)); }
function state(t) { const md = MODE(t); const riv = md == 'river';
  scene.background = t >= S.outro.start ? DUSK.clone() : (t >= C.rewind && t < S.board.start ? SEPIA.clone() : SKY.clone());
  hemi.intensity = t >= S.outro.start ? .8 : 1.25; sun.intensity = t >= S.outro.start ? 1.3 : 2.2;
  if (!riv) return { md };
  const a = rollAng(t), k = a / (Math.PI / 2); PIV.rotation.x = a; PIV.position.y = 2.6 * k; PIV.position.z = -3.2;
  // boats: in "boats" scene they drop in one by one
  const inBoats = t >= S.boats.start && t < S.cog.start;
  BOATS.forEach((b, i) => { let off = 0, vis = true; if (inBoats) { const tt = C.lb + .1 + i * .28; vis = i < 6 || t > tt - .5; off = i < 6 ? 0 : 6 * (1 - E.out(pr(t, tt - .5, tt))); } b.visible = vis; b.position.y = b.userData.p.y + off; });
  RAFTS.forEach((r, i) => { let off = 0, vis = true; if (inBoats) { const tt = C.raft + .2 + i * .14; vis = t > tt - .4; off = 5 * (1 - E.out(pr(t, tt - .4, tt))); } r.visible = vis; r.position.y = r.userData.p.y + off; });
  const boarding = t >= S.board.start && t < S.board.end; CROWD.visible = t >= C.rewind && (t < S.roll.start + .3) && t < S.toll.start && !(t > S.dock.start);
  if (boarding) CROWD.children.forEach((c, i) => c.visible = i / 150 < pr(t, S.board.start + .3, C.ship + .6)); else CROWD.children.forEach(c => c.visible = true);
  if (t >= S.boats.start) CROWD.visible = false;
  // CG marker
  const cgOn = t >= S.cog.start && t < S.outro.start + 1.5; CG.visible = cgOn; if (cgOn) { const up = E.io(pr(t, C.cgw, C.lift + .3)); CG.position.y = lerp(1.2, 7.5, up); CG.scale.setScalar(1.6 + .15 * Math.sin(t * 8)); }
  // splash
  const sp = (t > C.splash - .3 && t < S.dock.start + .6) ? pr(t, C.splash - .3, C.splash + 1.6) : (t > C.flip + .8 && t < C.flip + 3) ? pr(t, C.flip + .8, C.flip + 2.6) : -1;
  SPL.forEach((s, i) => { if (sp < 0 || sp >= 1) { s.position.y = -99; return; } const an = i * 2.4, r = 4 + (i % 7) * 1.2, x = -18 + (i * 29) % 38; s.position.set(x, Math.max(-1, 7 * sp * (1 - sp) * (1 + (i % 4) * .4)), 6 + Math.sin(an) * r * sp * .5); s.scale.setScalar(1 - sp * .6); });
  // rope from bollard to ship
  PIV.updateMatrixWorld(true); const b0 = new THREE.Vector3(-6, 1.9, -7.6), s0 = SHIP.localToWorld(new THREE.Vector3(-6, 2.2, -2.9)); const ropeOn = t < S.roll.start + .6 || (t >= S.boats.start); ROPE.visible = ropeOn && t >= C.rewind;
  if (ROPE.visible) { const mid = b0.clone().add(s0).multiplyScalar(.5), len = b0.distanceTo(s0); ROPE.position.copy(mid); ROPE.scale.set(1, len, 1); ROPE.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), s0.clone().sub(b0).normalize()); }
  DOCKP.forEach((o, i) => { o.g.visible = t >= C.rewind && t < S.toll.start; pose(o, t > C.roll && t < S.toll.start ? 'shock' : (t > C.lean && i % 2 ? 'point' : 'idle')); });
  water.position.y = .05 * Math.sin(t * 2);
  return { md }; }
const KEYS = () => [
  [0, [52, 30, 66], [0, 1, 2], 40], [C.rewind - .01, [44, 26, 58], [0, 1, 2], 40],
  [C.rewind, [-70, 26, 60], [0, 4, -4], 40], [S.board.start, [-46, 14, 44], [-2, 5, -3], 42], [C.n2500, [-30, 18, 50], [0, 6, -3], 42], [C.ship, [50, 14, 50], [3, 5, -2], 42],
  [S.tilt.start, [56, 10, 56], [0, 4, -1], 42], [S.roll.start, [54, 12, 60], [0, 3, 0], 42], [C.splash, [50, 16, 64], [0, 2, 2], 42],
  [S.dock.start, [-6, 52, 34], [-2, 0, -3], 42], [S.dock.end - .01, [-6, 54, 30], [-2, 0, -3], 40],
  [S.boats.start, [40, 34, 48], [0, 8, 0], 40], [C.top, [28, 30, 38], [-1, 9, 0], 40],
  [S.cog.start, [34, 12, 52], [0, 5, 0], 42], [C.lift, [30, 12, 48], [0, 5.5, 0], 42],
  [S.outro.start, [50, 18, 60], [0, 4, 2], 42], [TL.TOTAL, [56, 24, 68], [0, 3, 2], 42]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; const jump = Math.hypot(P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]) > 20 && t1 - t0 < .05; const p = jump ? 0 : E.io(pr(t, t0, t1));
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p));
  let sh = 0; if (t > C.splash - .3 && t < C.splash + .5) sh = 1 - (t - C.splash + .3) / .8; if (t > C.flip + .6 && t < C.flip + 1.4) sh = 1 - (t - C.flip - .6) / .8;
  if (sh > 0) { P[0] += Math.sin(t * 83) * .4 * sh; P[1] += Math.cos(t * 71) * .35 * sh; }
  cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T);
  CH.forEach(o => o.pl.quaternion.copy(cam.quaternion)); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
