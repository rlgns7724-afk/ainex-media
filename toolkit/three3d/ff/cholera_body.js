// ================= 런던 소호 콜레라 (1854) : 기저귀 빤 물 =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'cholera_timeline.json';
const grad = (() => { const d = new Uint8Array([95, 175, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
// ---------------- lights ----------------
const hemi = new THREE.HemisphereLight(0xfff2e2, 0x6a4f8a, 1.15); hemi.layers.enableAll(); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.3); sun.position.set(-30, 50, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 }); scene.add(sun);
const SKY = new THREE.Color(0xbcd4e6), SMOG = new THREE.Color(0xaab49a), CUTBG = new THREE.Color(0x2b2438);
scene.fog = new THREE.Fog(0xbcd4e6, 40, 120);
// ---------------- textures ----------------
const cobTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#8a8478'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = 0; i < 12; i++) { const cx = i * 44 + (j % 2) * 22 + 6, cy = j * 32 + 4; x.fillStyle = ['#a39c8e', '#9a9385', '#b0a898', '#948d80'][(i * 7 + j * 3) % 4]; x.beginPath(); x.roundRect(cx, cy, 38, 26, 10); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.roundRect(cx + 4, cy + 3, 22, 8, 4); x.fill(); } }, 30, 30);
const brickTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#7d3b2a'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = 0; i < 5; i++) { x.fillStyle = ['#9a4a33', '#a8553a', '#8e4430'][(i + j * 2) % 3]; x.fillRect(i * 56 + (j % 2) * 28 - 20, j * 16 + 2, 52, 13); } }, 2, 2);
function facade(wall, floors, cols, door, sign) { return canvasTex(256, 64 * floors + 64, (x, w, h) => { x.fillStyle = wall; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < h; y += 10) x.fillRect(0, y, w, 2);
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) { const ww = 46, wx = (c + .5) * w / cols - ww / 2, wy = 14 + f * 64; x.fillStyle = '#f2ece0'; x.fillRect(wx - 5, wy - 5, ww + 10, 46); x.fillStyle = '#34465e'; x.fillRect(wx, wy, ww, 36); x.fillStyle = '#f2ece0'; x.fillRect(wx + ww / 2 - 2, wy, 4, 36); x.fillRect(wx, wy + 16, ww, 4); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(wx + 3, wy + 3, 12, 10); }
  const gy = floors * 64; x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, gy, w, 6); x.fillStyle = door; x.fillRect(w * .62, gy + 12, 44, 52); x.fillStyle = '#e8d9a8'; x.beginPath(); x.arc(w * .62 + 36, gy + 40, 4, 0, 7); x.fill();
  x.fillStyle = '#e8e2d0'; x.fillRect(16, gy + 12, 96, 40); x.fillStyle = '#5d7790'; x.fillRect(22, gy + 16, 84, 32);
  if (sign) { x.fillStyle = '#1f2a22'; x.fillRect(10, gy - 34, w - 20, 30); x.fillStyle = '#f0d27a'; x.font = '24px Jua'; x.textAlign = 'center'; x.fillText(sign, w / 2, gy - 11); } }); }
// ---------------- street set (1 unit = 1 m) ----------------
const ST = group();
const ground = add(mesh(new THREE.PlaneGeometry(240, 240), MM(0xffffff, { map: cobTex })), 0, 0, 0, ST); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
const SLAB = MM(0xb8b0a2);
[-1, 1].forEach(s => add(box(120, .16, 2.6, SLAB), 0, .08, s * 5.2, ST));
const ROOF = MM(0x4a4f5e), CHIM = MM(0x8a5a44);
const WALLS = ['#d9c7a3', '#c9a07a', '#b7c0b0', '#e2d2b4', '#c48a6a', '#a9b4c2', '#d8b890'];
function house(x, z, w, h, d, wall, face, sign, door = '#2f5a46') { const floors = Math.round(h / 3.1) - 1, hg = group(x, 0, z, ST);
  const ft = facade(wall, floors, Math.max(2, Math.round(w / 2.6)), door, sign); const fm = MM(0xffffff, { map: ft }); const sm = MM(new THREE.Color(wall));
  const mats = [sm, sm, sm, sm, face > 0 ? fm : sm, face > 0 ? sm : fm]; add(box(w, h, d, mats), 0, h / 2, 0, hg);
  add(box(w + .3, .5, d + .3, ROOF), 0, h + .25, 0, hg); const nc = Math.max(1, Math.round(w / 4)); for (let i = 0; i < nc; i++) { const cx = (i + .5) * w / nc - w / 2; add(box(.8, 1.4, .8, CHIM), cx, h + 1.1, 0, hg); [-.2, .2].forEach(o => add(cyl(.12, .12, .4, MM(0xb5652e), 8), cx + o, h + 2, 0, hg)); }
  return hg; }
const NORTH = []; { let i = 0; const W0 = [5.8, 6.4, 5.5, 7.0, 6.2, 5.9]; let hx = -3; while (hx > -42) { const w = W0[i % 6]; NORTH.push({ g: house(hx - w / 2, -10, w, 9.5 + (i % 3) * 1.6, 8, WALLS[i % WALLS.length], 1) }); hx -= w; i++; }
  NORTH.push({ g: house(0, -10, 6, 11, 8, '#e6d6b0', 1, null, '#7a2a2a'), h40: true });
  hx = 3; [6.0, 5.6].forEach(w => { NORTH.push({ g: house(hx + w / 2, -10, w, 9.5 + (i % 3) * 1.6, 8, WALLS[i % WALLS.length], 1) }); hx += w; i++; });
  NORTH.push({ g: house(hx + 6.5, -11, 13, 12.5, 10, '#9a4a33', 1, '맥주 공장', '#5a3a1a'), brew: true, x: hx + 6.5 }); hx += 13;
  while (hx < 44) { const w = W0[i % 6]; NORTH.push({ g: house(hx + w / 2, -10, w, 9.5 + (i % 3) * 1.6, 8, WALLS[i % WALLS.length], 1) }); hx += w; i++; } }
// (south row removed: camera stands on that side)
const BREWX = NORTH.find(n => n.brew).x;
// barrels at brewery
const BAR = MM(0x8a5a2e), BAND = MM(0x3a3a3a);
[[-3, 0], [-1.8, 0], [-2.4, 1]].forEach(([dx, row]) => { const b = add(cyl(.45, .45, .95, BAR, 14), BREWX + dx, .5 + row * .95, -4.9, ST); });
[[3.2, -5.2], [4.3, -4.8]].forEach(([dx, z]) => { const b = add(cyl(.45, .45, .95, BAR, 14), BREWX + dx, .48, z, ST); b.rotation.z = Math.PI / 2; });
// lamp posts
[-14, 8, 24].forEach(x => { add(cyl(.08, .1, 3.6, MM(0x1f2430), 8), x, 1.8, -4.3, ST); add(box(.45, .55, .45, MM(0xf2d27a)), x, 3.8, -4.3, ST); });
// ---------------- the pump ----------------
const PUMPM = MM(0x2d4a3a), GOLD = MM(0xc9a441);
function makePump(parent, x, y, z) { const p = group(x, y, z, parent); add(box(.7, .3, .7, MM(0x8f8778)), 0, .15, 0, p); add(cyl(.2, .26, 1.7, PUMPM, 14), 0, 1.15, 0, p);
  add(mesh(new THREE.SphereGeometry(.26, 14, 10), PUMPM), 0, 2.05, 0, p); add(mesh(new THREE.ConeGeometry(.12, .3, 10), GOLD), 0, 2.38, 0, p);
  const sp = add(cyl(.06, .08, .5, PUMPM, 10), 0, 1.0, .3, p); sp.rotation.x = Math.PI / 2.6;
  const H = group(0, 1.75, 0, p); const lv = add(box(1.1, .09, .09, PUMPM), .5, 0, 0, H); add(mesh(new THREE.SphereGeometry(.09, 10, 8), GOLD), 1.05, 0, 0, H); H.rotation.z = -.25;
  return { p, H }; }
const PUMP = makePump(ST, 0, 0, -4.4); const PZ = -4.4;
const DROP = add(mesh(new THREE.SphereGeometry(.07, 12, 10), NO_OL(MM(0x9a8a5a))), 0, -5, 0, ST);
// danger ring
const RINGM = NO_OL(new THREE.MeshBasicMaterial({ color: 0xe8463a, transparent: true, opacity: 0, depthWrite: false }));
const RING = add(new THREE.Mesh(new THREE.RingGeometry(13, 13.8, 72), RINGM), 0, .06, PZ, ST); RING.rotation.x = -Math.PI / 2;
const DISCM = NO_OL(new THREE.MeshBasicMaterial({ color: 0xe8463a, transparent: true, opacity: 0, depthWrite: false }));
const DISC = add(new THREE.Mesh(new THREE.CircleGeometry(13, 72), DISCM), 0, .05, PZ, ST); DISC.rotation.x = -Math.PI / 2;
// ---------------- paper-doll characters ----------------
const INK = '#1d1a22';
function drawChar(spx, pose, fr) { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = INK; const col = spx.col, sick = pose == 'sick'; const skin = sick ? '#cfdcae' : '#f3dcc6';
  if (spx.kind == 'baby') { x.fillStyle = '#f4f0e6'; x.beginPath(); x.ellipse(128, 380, 70, 100, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#cfdcae'; x.beginPath(); x.arc(128, 300, 52, 0, 7); x.fill(); x.stroke();
    x.fillStyle = INK; x.lineWidth = 6; [-18, 18].forEach(d => { x.beginPath(); x.moveTo(128 + d - 9, 296); x.lineTo(128 + d + 9, 296); x.stroke(); }); x.beginPath(); x.arc(128, 330, 10, Math.PI + .3, -.3); x.stroke();
    x.fillStyle = '#e8c4c4'; x.beginPath(); x.ellipse(128, 262, 56, 22, 0, Math.PI, 0); x.fill(); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const legA = pose == 'walk' ? (fr ? .35 : -.35) : .06;
  [legA, -legA].forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 22, 330); x.rotate(a); x.fillStyle = spx.pants || '#2b2a35'; x.beginPath(); x.roundRect(-14, 0, 28, 150, 12); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(sd * 6, 150, 26, 13, 0, 0, 7); x.fill(); x.restore(); });
  x.fillStyle = col; if (spx.dress) { x.beginPath(); x.moveTo(84, 200); x.lineTo(172, 200); x.lineTo(206, 430); x.lineTo(50, 430); x.closePath(); x.fill(); x.stroke(); } else { x.beginPath(); x.roundRect(68, 190, 120, 160, 34); x.fill(); x.stroke(); }
  if (spx.apron) { x.fillStyle = spx.apron; x.beginPath(); x.roundRect(92, 250, 72, spx.dress ? 170 : 110, 12); x.fill(); x.stroke(); }
  if (spx.tie) { x.fillStyle = spx.tie; x.beginPath(); x.moveTo(128, 196); x.lineTo(118, 240); x.lineTo(128, 252); x.lineTo(138, 240); x.fill(); }
  let arms = [-.25, .25]; if (pose == 'shock') arms = [-2.5, 2.6]; if (pose == 'point') arms = [-.2, 2.2]; if (pose == 'cup') arms = [-.3, -2.9]; if (pose == 'sick') arms = [-.8, .8]; if (pose == 'pour') arms = [-.25, 1.1]; if (pose == 'nose') arms = [-.25, 2.75];
  arms.forEach((a, i) => { const sd = i ? 1 : -1; x.save(); x.translate(128 + sd * 58, 210); x.rotate(a); x.fillStyle = spx.dress ? col : col; x.beginPath(); x.roundRect(-14, 0, 28, 120, 12); x.fill(); x.stroke(); x.fillStyle = skin; x.beginPath(); x.arc(0, 128, 15, 0, 7); x.fill(); x.stroke(); x.restore(); });
  const hand = a => [128 + 58 - 128 * Math.sin(a), 210 + 128 * Math.cos(a)];
  if (pose == 'cup') { const [hx, hy] = hand(-2.9); x.fillStyle = '#f0b43a'; x.beginPath(); x.roundRect(hx - 22, hy - 54, 44, 52, 6); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(hx, hy - 56, 26, 12, 0, 0, 7); x.fill(); x.stroke(); }
  if (pose == 'pour') { const [hx, hy] = hand(1.1); x.save(); x.translate(hx - 10, hy + 10); x.rotate(-.7); x.fillStyle = '#8a8f96'; x.beginPath(); x.moveTo(-34, -30); x.lineTo(34, -30); x.lineTo(26, 34); x.lineTo(-26, 34); x.closePath(); x.fill(); x.stroke(); x.restore(); }
  x.fillStyle = skin; x.beginPath(); x.ellipse(128, 120, 66, 74, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; const big = pose == 'shock';
  if (sick) { x.lineWidth = 6; [-24, 24].forEach(d => { x.beginPath(); x.moveTo(128 + d - 10, 112); x.lineTo(128 + d + 10, 120); x.stroke(); }); x.beginPath(); x.moveTo(108, 156); x.quadraticCurveTo(118, 146, 128, 156); x.quadraticCurveTo(138, 166, 148, 156); x.stroke(); }
  else { [-24, 24].forEach(d => { x.beginPath(); x.arc(128 + d, 116, big ? 10 : 6, 0, 7); x.fill(); }); x.lineWidth = 6; x.beginPath(); if (big) x.ellipse(128, 158, 12, 16, 0, 0, 7); else if (pose == 'cup') { x.arc(128, 140, 22, .1, Math.PI - .1); } else if (pose == 'nose') { x.moveTo(110, 160); x.lineTo(146, 160); } else x.arc(128, 146, 14, .2, Math.PI - .2); x.stroke(); }
  x.lineWidth = 9; const h = spx.hat;
  if (h == 'hair') { x.fillStyle = spx.hatc || '#3a2a1a'; x.beginPath(); x.ellipse(128, 70, 66, 34, 0, Math.PI, 0); x.fill(); x.stroke(); }
  if (h == 'top') { x.fillStyle = spx.hatc || '#1f1d24'; x.beginPath(); x.ellipse(128, 60, 88, 16, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.roundRect(84, -4, 88, 62, 8); x.fill(); x.stroke(); x.fillStyle = '#7a3a2a'; x.fillRect(86, 38, 84, 10); }
  if (h == 'cap') { x.fillStyle = spx.hatc || '#5a4a3a'; x.beginPath(); x.ellipse(128, 66, 70, 40, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(170, 66, 46, 10, 0, 0, 7); x.fill(); x.stroke(); }
  if (h == 'bonnet') { x.fillStyle = spx.hatc || '#f2ece0'; x.beginPath(); x.ellipse(128, 104, 86, 92, 0, Math.PI * .92, Math.PI * .08); x.lineTo(196, 150); x.lineTo(60, 150); x.closePath(); x.fill(); x.stroke(); x.fillStyle = skin; x.beginPath(); x.ellipse(128, 124, 54, 58, 0, 0, 7); x.fill();
    x.fillStyle = INK; if (sick) { x.lineWidth = 6; [-20, 20].forEach(d => { x.beginPath(); x.moveTo(128 + d - 9, 116); x.lineTo(128 + d + 9, 123); x.stroke(); }); } else [-20, 20].forEach(d => { x.beginPath(); x.arc(128 + d, 120, big ? 9 : 6, 0, 7); x.fill(); }); x.lineWidth = 6; x.beginPath(); if (sick) { x.moveTo(110, 156); x.quadraticCurveTo(128, 146, 146, 156); } else x.arc(128, 146, 13, .2, Math.PI - .2); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const TEXC = {}; function texOf(spx, p, fr) { const k = spx.id + p + fr; if (!TEXC[k]) TEXC[k] = drawChar(spx, p, fr); return TEXC[k]; }
const CH = []; const blobM = NO_OL(new THREE.MeshBasicMaterial({ color: 0x1a1430, transparent: true, opacity: .3, depthWrite: false }));
function makeChar(id, spx, parent, s = 1) { spx.id = id; const g = new THREE.Group(); const m = NO_OL(new THREE.MeshBasicMaterial({ map: texOf(spx, 'idle', 0), transparent: true, alphaTest: .5, side: THREE.DoubleSide, toneMapped: false }));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.95 * s, 1.9 * s), m); pl.position.y = .95 * s; pl.castShadow = true; g.add(pl);
  pl.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: .5 });
  const bl = new THREE.Mesh(new THREE.CircleGeometry(.42 * s, 16), blobM); bl.rotation.x = -Math.PI / 2; bl.position.y = .03; g.add(bl);
  parent.add(g); const o = { g, pl, m, sp: spx, s, fall: 0, dir: 1 }; CH.push(o); return o; }
function pose(o, p, fr = 0) { const tx = texOf(o.sp, p, fr); if (o.m.map !== tx) { o.m.map = tx; o.m.needsUpdate = true; o.pl.customDepthMaterial.map = tx; o.pl.customDepthMaterial.needsUpdate = true; } }
// townsfolk
const FOLK = [
  [{ col: '#7a8fb0', hat: 'cap' }, -9, 1.5, 11.2, 1], [{ col: '#c98a7a', dress: 1, hat: 'bonnet', apron: '#f2ece0' }, -5.5, -1.8, 12.0, -1], [{ col: '#e2d2b4', hat: 'top', tie: '#3d6fb6' }, -2, 2.2, 11.6, 1],
  [{ col: '#8fae7a', dress: 1, hat: 'bonnet', hatc: '#e8d9a8' }, 2.5, -2.5, 12.6, 1], [{ col: '#b5652e', hat: 'cap', hatc: '#3a3a3a' }, 5.5, 1.2, 13.2, -1], [{ col: '#6a7aa0', hat: 'hair' }, -12, -2.8, 12.9, 1],
  [{ col: '#d9a441', dress: 1, hat: 'bonnet' }, 8.5, -1.0, 13.6, -1], [{ col: '#9a8aa8', hat: 'top', hatc: '#3a2a2a' }, -15, 2.4, 1e9, 1], [{ col: '#c0a080', hat: 'cap', hatc: '#2f6fc0' }, 3.5, 3.4, 1e9, 1], [{ col: '#7aa0a0', dress: 1, hat: 'bonnet', hatc: '#f0c0c0' }, -7.5, 3.0, 14.1, -1]].map(([sp, x, z, ft, dr], i) => { const o = makeChar('f' + i, sp, ST, 1.15); o.g.position.set(x, 0, z); o.x0 = x; o.z0 = z; o.ft = ft; o.dir = dr; o.spd = (i % 2 ? -1 : 1) * (.5 + (i % 3) * .25); return o; });
const BREWERS = [[-1.0, -3.4], [.4, -2.9], [1.8, -3.5]].map(([dx, z], i) => { const o = makeChar('b' + i, { col: ['#8a6a4a', '#5a7a9a', '#a06a5a'][i], hat: 'cap', hatc: '#2a2a2a', apron: '#e8dcc0' }, ST, 1.15); o.g.position.set(BREWX + dx, 0, z); return o; });
// ---------------- cutaway set (x = 300) ----------------
const CU = group(300, 0, 0);
const soilM = NO_OL(new THREE.MeshToonMaterial({ color: 0x8a6a46, gradientMap: grad, transparent: true, opacity: .32, depthWrite: false }));
add(new THREE.Mesh(new THREE.BoxGeometry(20, 7.5, 6), soilM), 0, -3.75, 0, CU);
add(box(20, 7.5, .2, MM(0x4a3626)), 0, -3.75, -3.1, CU);
// soil strata stripes on back
for (let i = 0; i < 5; i++) add(box(20, .08, .05, NO_OL(MM(0x6a5034))), 0, -1.2 - i * 1.3, -2.98, CU);
add(box(9.6, .3, 6, MM(0xffffff, { map: (() => { const t = cobTex.clone(); t.needsUpdate = true; t.repeat.set(2, 1.2); return t; })() })), 5.0, -.15, 0, CU);
const WOOD = MM(0xa87a4a);
add(box(10, .25, 6, WOOD), -5.2, -.12, 0, CU); // ground floor
add(box(10, .2, 6, MM(0x8f8778)), -5.2, -3.1, 0, CU); // basement floor
const BRICKM = MM(0xffffff, { map: brickTex });
add(box(.45, 5.2, 6, BRICKM), 0, -2.6, 0, CU); // basement front wall (between pit and well)
add(box(.35, 3.6, 6, MM(0xe6d6b0)), 0, 1.8, 0, CU); // house front wall above ground
add(box(10, 3.6, .25, MM(0xe6d6b0)), -5.2, 1.8, -2.9, CU); // back wall
add(box(.35, 7, 6, MM(0xe6d6b0)), -10.2, 0, 0, CU);
const win = add(box(.4, 1.2, 1.4, MM(0x34465e)), 0, 1.9, -1.2, CU);
// crib + baby
const CRIB = group(-6, 0, 0, CU); add(box(1.6, .12, .9, WOOD), 0, .55, 0, CRIB); [-1, 1].forEach(s => { add(box(.1, 1.0, .9, WOOD), s * .8, .5, 0, CRIB); }); for (let i = -3; i <= 3; i++) add(box(.06, .5, .06, WOOD), i * .22, .85, .44, CRIB);
const BABY = makeChar('baby', { kind: 'baby', col: '#fff' }, CU, .6); BABY.g.position.set(-6, .62, .1); BABY.g.children[1].visible = false;
const MOM = makeChar('mom', { col: '#7a6a9a', dress: 1, hat: 'bonnet', apron: '#f2ece0' }, CU, 1.0);
// cesspit (below basement floor, next to wall)
const PIT = group(-1.35, 0, 0, CU); [[-1, 0], [1, 0]].forEach(([s]) => add(box(.18, 2.2, 2, BRICKM), s * .95, -4.2, 0, PIT)); add(box(2.08, .18, 2, BRICKM), 0, -5.25, 0, PIT); add(box(1.9, .18, .18, BRICKM), 0, -4.2, -1, PIT);
const SLUDGE = add(box(1.72, 1.4, 1.8, NO_OL(MM(0x6a5a2a))), 0, -4.5, 0, PIT);
// well + pump
const WELLX = 1.7;
const shaft = add(mesh(new THREE.CylinderGeometry(.85, .85, 6.6, 20, 1, true, Math.PI / 2, Math.PI), MM(0xffffff, { map: brickTex, side: THREE.DoubleSide })), WELLX, -3.3, 0, CU);
const WATERM = MM(0x4aa0d8); const WATER = add(cyl(.8, .8, 2.2, WATERM, 20), WELLX, -5.5, 0, CU);
const CPUMP = makePump(CU, WELLX, 0, 0);
// particles: pour + seep
const PRT = []; for (let i = 0; i < 26; i++) { const s = add(mesh(new THREE.SphereGeometry(.09, 10, 8), NO_OL(MM(0x7a6a32))), 0, -50, 0, CU); PRT.push(s); }
const SEEP = [[-.6, -4.25, .4], [0, -4.45, .4], [.75, -4.65, .4], [WELLX - .2, -4.85, .3]];
const effect = new OutlineEffect(R, { defaultThickness: .0045, defaultColor: [.06, .05, .12] });
// ---------------- state ----------------
const MODE = t => t < S.miasma.start ? 'street' : t < S.twist.start ? 'miasma' : t < S.map.start ? 'typo' : t < S.handle.start ? 'map' : t < S.baby.start ? 'street' : t < S.outro.start ? 'cut' : 'street';
const QZ = new THREE.Quaternion(), ZAX = new THREE.Vector3(0, 0, 1);
function segPt(P, u) { const n = P.length - 1, f = cl(u) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i; return P[i].map((v, k) => lerp(v, P[i + 1][k], q)); }
function state(t) { const md = MODE(t); ST.visible = md == 'street'; CU.visible = md == 'cut';
  const hook = t < C.rewind, when = !hook && t < S.spread.start, spread = t >= S.spread.start && t < S.miasma.start, late = t >= S.handle.start;
  scene.background = md == 'cut' ? CUTBG.clone() : (when ? SKY.clone() : SMOG.clone()); scene.fog.color.copy(scene.background); scene.fog.near = md == 'cut' ? 500 : 40; scene.fog.far = md == 'cut' ? 900 : 120;
  const fr = Math.floor(t * 4) % 2;
  if (md == 'street') {
    FOLK.forEach((o, i) => { let x = o.x0, f = 0, p = 'idle';
      if (when) { x = o.x0 + o.spd * (t - C.rewind) - o.spd * 3; p = 'walk'; }
      else if (spread) { const ft = o.ft; x = o.x0 - o.spd * 3 + o.spd * (S.spread.start - C.rewind); if (t < ft) p = t > ft - 1.4 ? 'sick' : 'walk', x += t < ft - 1.4 ? o.spd * (t - S.spread.start) : o.spd * (ft - 1.4 - S.spread.start); else { p = 'sick'; f = E.out(pr(t, ft, ft + .45)); x += o.spd * (ft - 1.4 - S.spread.start); } }
      else { x = o.x0; if (o.ft < 1e8) { p = 'sick'; f = 1; } else p = hook ? 'shock' : 'idle'; if (late && o.ft > 1e8) p = 'idle'; }
      o.g.position.x = x; o.g.visible = !(t >= S.handle.start && t < S.outro.start && Math.abs(x) < 4 && o.z0 < -1); pose(o, p, p == 'walk' ? fr : 0); o.fall = f; });
    BREWERS.forEach((o, i) => pose(o, hook || t > S.outro.start ? 'cup' : (when ? 'idle' : 'idle')));
    // danger ring
    const ra = spread ? pr(t, C.blocks, C.blocks + .6) : (hook ? .8 : 0); RINGM.opacity = .85 * ra; DISCM.opacity = .16 * ra;
    // handle
    const H = PUMP.H; const off = t >= C.off && t < S.outro.start ? t - C.off : (t >= S.outro.start ? 9 : -1);
    if (off < 0) { H.visible = true; H.position.set(0, 1.75, 0); H.rotation.set(0, 0, -.25 + (when ? .35 * Math.sin(t * 5) : 0)); }
    else { const p = E.out(cl(off / 1.1)); H.position.set(.6 * p, 1.75 + 1.6 * p, .4 * p); H.rotation.set(0, p * 1.2, -.25 + p * 2.2); H.visible = off < 1.15; }
    // drip
    if (t >= S.why.start && t < S.baby.start) { const q = ((t - S.why.start) % .9) / .9; DROP.visible = true; DROP.position.set(0, .98 - q * .95, PZ + .48); DROP.scale.setScalar(.8 + q * .6); } else DROP.visible = false;
  }
  if (md == 'cut') { const pitPh = t >= S.pit.start;
    pose(BABY, 'sick'); BABY.g.position.set(-6, .62, .1);
    if (!pitPh) { MOM.g.position.set(-4.4, 0, .4); pose(MOM, t > C.baby + .3 ? 'shock' : 'idle'); }
    else { MOM.g.position.set(-2.75, -3.0, .5); pose(MOM, t > C.pour - .3 ? 'pour' : 'idle'); }
    const murk = pr(t, C.seep + .3, C.seep2 + 1.0); WATERM.color.setRGB(lerp(.1, .38, murk), lerp(.42, .3, murk), lerp(.8, .1, murk));
    PRT.forEach((s, i) => { s.visible = false;
      if (t > C.pour && t < C.crack) { const q = ((t - C.pour) * 1.4 + i / 13) % 1; if (i < 13) { s.visible = true; s.position.set(lerp(-2.15, -1.5, q), -1.9 - 2.4 * q * q - .2 * q, .5); } }
      if (t > C.crack + .4 && i >= 13) { const q = ((t - C.crack - .4) * .5 + (i - 13) / 13) % 1; s.visible = true; s.position.set(...segPt(SEEP, q)); s.scale.setScalar(.9); } }); }
  return { md }; }
const KEYS = () => [
  [0, [-7, 6.5, 15], [3, 2.2, -5], 46], [C.beer0, [2, 6, 13], [BREWX - 2, 2.6, -5], 44], [C.rewind - .01, [5, 5.5, 11], [BREWX, 2.6, -5], 42],
  [C.rewind, [0, 22, 30], [0, 1, -6], 42], [C.chol, [-2, 18, 28], [0, .5, -4], 42], [S.spread.start, [-3, 14, 24], [0, 1, -3], 44], [S.miasma.start, [3, 12, 20], [0, 1, -3], 44],
  [S.handle.start, [2.6, 2.4, .2], [0, 1.6, PZ], 40], [C.off + 1.2, [2.4, 2.8, -.2], [.4, 2.2, PZ], 40], [S.why.start, [1.1, 1.4, -2.3], [0, .9, PZ], 36], [S.baby.start - .01, [.7, 1.0, -2.8], [0, .7, PZ], 32],
  [S.baby.start, [294.5, 1.8, 8.5], [295, 1.0, 0], 44], [S.pit.start - .01, [295.2, 1.6, 8], [295.5, .8, 0], 44],
  [S.pit.start, [299.3, -2.4, 17], [299.3, -3.4, 0], 42], [C.crack, [299.8, -3.6, 13], [300, -4.3, 0], 40], [C.seep2, [300.1, -3.4, 14.5], [300.1, -4.3, 0], 40], [S.outro.start - .01, [300, -2.4, 18], [300, -2.6, 0], 42],
  [S.outro.start, [-9, 9, 17], [0, 1.8, PZ], 44], [TL.TOTAL, [-5, 6.5, 11.5], [0, 1.8, PZ], 42]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; const jump = Math.hypot(P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]) > 25 && t1 - t0 < .05; const p = jump ? 0 : E.io(pr(t, t0, t1));
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p)); cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T);
  CH.forEach(o => { o.pl.quaternion.copy(cam.quaternion); if (o.fall > 0) { QZ.setFromAxisAngle(ZAX, -o.dir * o.fall * Math.PI / 2); o.pl.quaternion.multiply(QZ); } o.pl.position.y = lerp(.95 * o.s, .3 * o.s, o.fall); }); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
