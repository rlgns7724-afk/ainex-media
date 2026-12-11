// ================= 딱따구리는 왜 뇌진탕이 안 걸릴까 (과학 what-if) =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'wood_timeline.json';
const grad = (() => { const d = new Uint8Array([120, 190, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
const hemi = new THREE.HemisphereLight(0xfff4e6, 0x6a8a6a, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 80 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);
const effect = new OutlineEffect(R, { defaultThickness: .0045, defaultColor: [.08, .06, .1] });
const FOREST = new THREE.Color(0xbfe3d0), SHOP = new THREE.Color(0xf2e6cf);
scene.fog = new THREE.Fog(0xbfe3d0, 14, 40);
// ---------- forest ----------
const barkTex = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#8a5a36'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.strokeStyle = i % 2 ? '#6e4426' : '#9c6a42'; x.lineWidth = 6 + (i % 4) * 3; const xx = (i * 53) % w; x.beginPath(); x.moveTo(xx, 0); x.bezierCurveTo(xx + 14, h * .3, xx - 14, h * .6, xx + 6, h); x.stroke(); } }, 2, 2);
add(mesh(new THREE.CircleGeometry(60, 40), MM(0x7fbf6a)), 0, 0, 0).rotation.x = -Math.PI / 2;
const trunk = add(mesh(new THREE.CylinderGeometry(.62, .78, 14, 20), new THREE.MeshToonMaterial({ map: barkTex, gradientMap: grad })), 0, 7, 0);
// hole being pecked
const hole = add(NO_OL(new THREE.Mesh(new THREE.CircleGeometry(.07, 14), new THREE.MeshBasicMaterial({ color: 0x2a160a }))), 0, 3.52, .755); hole.scale.y = 1.3;
for (let i = 0; i < 14; i++) { const a = rnd() * Math.PI * 2, d = 9 + rnd() * 18, s = .7 + rnd() * .6; const g = group(Math.cos(a) * d, 0, Math.sin(a) * d - 6);
  add(cyl(.25 * s, .35 * s, 5 * s, MM(0x7a5236), 8), 0, 2.5 * s, 0, g); add(mesh(new THREE.IcosahedronGeometry(1.6 * s, 0), MM([0x4f9e3a, 0x5fae4a, 0x3f8e3a][i % 3])), 0, 5.2 * s, 0, g); }
// ---------- woodpecker ----------
const BLK = MM(0x1c1c24), WHT = MM(0xf6f4ee), REDM = MM(0xd9302a), BEAK = MM(0x4a4a52);
const bird = group(0, 3.0, 1.36);
const body = add(mesh(new THREE.SphereGeometry(.32, 16, 12), BLK), 0, 0, 0, bird); body.scale.set(1, 1.45, .9);
const belly = add(mesh(new THREE.SphereGeometry(.28, 14, 10), WHT), 0, .05, .1, bird); belly.scale.set(.85, 1.3, .7);
[-1, 1].forEach(s => { const wg = add(mesh(new THREE.SphereGeometry(.22, 12, 8), BLK), s * .27, .05, -.02, bird); wg.scale.set(.45, 1.5, .9); [0, 1, 2].forEach(k => add(mesh(new THREE.SphereGeometry(.035, 6, 5), WHT), s * .37, .2 - k * .15, .02, bird)); });
const vent = add(mesh(new THREE.SphereGeometry(.12, 10, 8), REDM), 0, -.38, .08, bird);
const tail = add(mesh(new THREE.ConeGeometry(.16, .7, 6), BLK), 0, -.62, -.38, bird); tail.rotation.x = Math.PI + .7;
[-1, 1].forEach(s => { const f = add(cyl(.03, .03, .5, BEAK, 5), s * .12, -.3, -.4, bird); f.rotation.x = 1.3; });
const headP = group(0, .46, -.02, bird);
const headM = MM(0x1c1c24, { transparent: true }), cheekM = MM(0xf6f4ee, { transparent: true }), crownM = MM(0xd9302a, { transparent: true });
const head = add(mesh(new THREE.SphereGeometry(.24, 16, 12), headM), 0, .08, -.04, headP);
[-1, 1].forEach(s => { const c = add(mesh(new THREE.SphereGeometry(.12, 10, 8), cheekM), s * .17, .04, -.02, headP); c.scale.set(.5, 1, 1.4);
  add(mesh(new THREE.SphereGeometry(.04, 8, 6), M(0x111111)), s * .2, .13, -.12, headP); add(NO_OL(new THREE.Mesh(new THREE.SphereGeometry(.014, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }))), s * .225, .145, -.14, headP); });
const crown = add(mesh(new THREE.SphereGeometry(.16, 12, 8), crownM), 0, .26, .05, headP); crown.scale.set(.9, .5, 1.2);
const beak = add(mesh(new THREE.ConeGeometry(.07, .32, 8), BEAK), 0, .06, -.36, headP); beak.rotation.x = -Math.PI / 2;
const brain = add(NO_OL(mesh(new THREE.SphereGeometry(.09, 14, 10), MM(0xff8fb0, { emissive: 0xff5c8a, emissiveIntensity: 0 }))), 0, .1, 0, headP); brain.scale.set(1.1, .85, 1.25); brain.visible = false;
const sponge = add(NO_OL(mesh(new THREE.SphereGeometry(.075, 10, 8), MM(0xf6d25a, { emissive: 0xf6b000, emissiveIntensity: .3 }))), 0, .08, -.13, headP); sponge.scale.set(1.2, .9, .5); sponge.visible = false;
// chips
const chips = Array.from({ length: 10 }, (_, i) => { const c = add(box(.05, .03, .05, MM(0xe0b07a)), 0, -50, 0); c.userData = { a: rnd() * 6.28, v: .8 + rnd() * .8, up: .5 + rnd() }; return c; });
// ---------- hammer bench (x=40) ----------
const HX = 40;
add(mesh(new THREE.CircleGeometry(12, 30), MM(0xd8c3a0)), HX, .01, 0).rotation.x = -Math.PI / 2;
const bench = add(box(6, 1.2, 2.2, MM(0xc98d5a), .06), HX, .6, 0);
const nails = [-1.4, 1.4].map(dx => { const g = group(HX + dx, 1.2, 0); add(cyl(.05, .05, 1, MM(0xb8bcc8), 8), 0, .5, 0, g); add(cyl(.2, .2, .06, MM(0xb8bcc8), 14), 0, 1.0, 0, g); return g; });
function hammer(dx, soft) { const piv = group(HX + dx + 2.2, 2.25, 0); const arm = group(0, 0, 0, piv);
  const h = add(cyl(.09, .11, 2.2, MM(0xa06a3a), 8), -1.1, 0, 0, arm); h.rotation.z = Math.PI / 2;
  const hd = add(box(.42, .9, .42, MM(0x6e7480), .05), -2.2, 0, 0, arm);
  if (soft) add(box(.62, .5, .62, MM(0xf6d25a), .15), -2.2, -.55, 0, arm);
  return piv; }
const hamA = hammer(-1.4, false), hamB = hammer(1.4, true);
function swing(t, t0, per, amp) { if (t < t0) return amp; const ph = ((t - t0) % per) / per; return ph < .55 ? amp * E.io(ph / .55) : amp * (1 - E.out((ph - .55) / .2)) * (ph < .75 ? 1 : 0); }
const hits = (t, t0, per) => t < t0 ? 0 : Math.floor((t - t0) / per + .25);
const peckRate = 6;
function peck(t) { const ph = (t * peckRate) % 1; return ph < .5 ? .55 * E.io(ph / .5) : .55 * (1 - E.io((ph - .5) / .5)); }
function state(t) {
  const shop = t >= S.hammer.start && t < S.size.start;
  scene.background = shop ? SHOP : FOREST; scene.fog.color = scene.background;
  const out = t >= S.outro.start;
  const pecking = !out || t > C.o3 + .6;
  const pk = pecking ? .55 - peck(t) : .5;
  headP.rotation.x = pk; headP.position.z = -.02 + (.55 - pk) * -.12;
  // transparent head in outro
  const tr = out ? pr(t, C.o1 + .3, C.o1 + 1.0) : 0;
  [headM, cheekM, crownM].forEach(m => { m.opacity = 1 - .72 * tr; m.depthWrite = tr < .5; });
  brain.visible = tr > 0; brain.material.emissiveIntensity = out ? pr(t, C.o3, C.o3 + .6) * (.8 + .2 * Math.sin(t * 8)) : 0;
  sponge.visible = false;
  // chips burst at each impact
  const ph = (t * peckRate) % 1, since = ph < .5 ? ph + .5 : ph - .5;
  chips.forEach((c, i) => { const s = since / peckRate * 6; const d = c.userData; if (!pecking || out && tr > .3) { c.position.y = -50; return; }
    c.position.set(Math.cos(d.a) * s * d.v * .5, 3.52 + s * d.up * .6 - s * s * .5, .8 + Math.abs(Math.sin(d.a)) * s * .4); c.rotation.set(t * 9 + i, t * 7, 0); });
  // hammers
  const per = 1.1;
  hamA.rotation.z = -swing(t, C.spon + .1, per, 1.0);
  const ampB = t > C.hard + .2 ? 1.0 + .6 * pr(t, C.hard + .2, C.hard + .8) : 1.0;
  hamB.rotation.z = -swing(t, C.spon + .1, per, ampB);
  const nA = Math.min(3, hits(t, C.spon + .1, per)), nB = hits(t, C.spon + .1, per);
  nails[0].position.y = 1.2 - nA * .28;
  const bHard = t > C.hard + .2 ? hits(t, C.hard + .2, per) : 0;
  nails[1].position.y = 1.2 - Math.min(4, nB) * .05 - Math.min(2, bHard) * .2;
  return {}; }
const BX = [0, 3.0, .98];
const KEYS = () => [
  [0, [2.8, 3.7, 2.4], [0, 3.3, 1.1], 40], [C.man, [3.1, 3.6, 2.5], [0, 3.25, 1.1], 42], [C.bird, [3.0, 3.4, 2.4], [0, 3.2, 1.0], 44], [C.day, [5.5, 3.0, 4.5], [0, 3.4, .6], 46],
  [S.why.start, [2.4, 3.65, 2.0], [0, 3.4, 1.15], 38], [S.belief.start, [2.2, 3.65, 1.95], [0, 3.4, 1.15], 38],
  [S.hammer.start, [HX, 3.6, 12], [HX, 2.4, 0], 42], [C.spon, [HX + .8, 3.4, 11], [HX + .5, 2.4, 0], 42], [C.hard, [HX + 2.0, 3.2, 9.5], [HX + 1.2, 2.4, 0], 42], [S.size.start, [HX + 2.0, 3.2, 9.4], [HX + 1.2, 2.4, 0], 42],
  [S.outro.start, [3.4, 3.6, 3.0], [0, 3.3, 1.0], 44], [C.o1 + .9, [2.3, 3.62, 1.9], [0, 3.45, 1.25], 36], [C.o3, [1.9, 3.6, 1.8], [0, 3.48, 1.25], 34], [TL.TOTAL, [1.8, 3.6, 1.75], [0, 3.48, 1.25], 34]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; let p = E.io(pr(t, t0, t1));
  if (t1 - t0 < .01) p = 1;
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p)); cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T); sun.position.set(T[0] - 6, T[1] + 14, T[2] + 12); sun.target.position.set(T[0], T[1], T[2]); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
