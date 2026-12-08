// ================= 고양이는 높이 떨어질수록 안전할까 (과학 what-if) =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'cat_timeline.json';
const grad = (() => { const d = new Uint8Array([120, 190, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
const hemi = new THREE.HemisphereLight(0xfff4e6, 0x6a7a9a, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.radius = 4; scene.add(sun, sun.target);
const effect = new OutlineEffect(R, { defaultThickness: .0045, defaultColor: [.08, .06, .1] });
const SKYC = new THREE.Color(0x9fd3f2), DUSK = new THREE.Color(0xf3c9a0);
// ---------- toon cat ----------
function makeCat(col = 0xf29a3a, ghost = false) {
  const mat = ghost ? NO_OL(MM(0x9aa3ad, { transparent: true, opacity: .45, depthWrite: false })) : MM(col);
  const belly = ghost ? mat : MM(0xfbe8cf), pink = ghost ? mat : MM(0xf4a0a8), blk = ghost ? mat : MM(0x1d1a22);
  const g = new THREE.Group(), b = add(new THREE.Group(), 0, .42, 0, g);
  add(mesh(new THREE.CapsuleGeometry(.24, .55, 6, 12), mat), 0, 0, 0, b).rotation.z = Math.PI / 2;
  add(mesh(new THREE.SphereGeometry(.2, 12, 10), belly), 0, -.06, 0, b).scale.set(1.6, .7, 1.05);
  const head = add(new THREE.Group(), .52, .22, 0, b); add(mesh(new THREE.SphereGeometry(.27, 16, 12), mat), 0, 0, 0, head).scale.set(1, .92, 1.05);
  [-1, 1].forEach(s => { const e = add(mesh(new THREE.ConeGeometry(.1, .2, 4), mat), -.02, .24, s * .14, head); e.rotation.x = s * -.3; add(mesh(new THREE.ConeGeometry(.05, .1, 4), pink), .02, .22, s * .14, head).rotation.x = s * -.3;
    if (!ghost) { add(mesh(new THREE.SphereGeometry(.045, 8, 6), blk), .24, .05, s * .1, head); add(mesh(new THREE.SphereGeometry(.015, 6, 4), NO_OL(MM(0xffffff))), .275, .07, s * .09, head); } });
  if (!ghost) { add(mesh(new THREE.SphereGeometry(.035, 8, 6), pink), .27, -.04, 0, head); [-1, 1].forEach(s => [-.02, .03].forEach(dy => { const w = add(box(.005, .005, .28, NO_OL(MM(0x333333))), .25, -.05 + dy, s * .16, head); w.rotation.x = s * dy * 3; })); }
  const legs = [[.28, 1], [.28, -1], [-.28, 1], [-.28, -1]].map(([x, s]) => { const p = add(new THREE.Group(), x, -.12, s * .13, b); add(cyl(.07, .065, .32, mat, 8), 0, -.16, 0, p); add(mesh(new THREE.SphereGeometry(.08, 8, 6), belly), 0, -.32, 0, p).scale.set(1.2, .6, 1); p.userData.s = s; return p; });
  const tail = add(new THREE.Group(), -.5, .05, 0, b); const tm = tubeOf([[0, 0, 0], [-.25, .1, 0], [-.4, .35, 0], [-.38, .6, 0]], .055, mat).m; tail.add(tm);
  if (!ghost) [-.1, .1, .3].forEach(x => add(box(.06, .05, .5, MM(0xd9772a)), x, .2, 0, b).scale.y = 1);
  scene.add(g); return { g, b, head, legs, tail };
}
function catPose(c, spread, t, walk = 0) { c.legs.forEach((p, i) => { const fr = i < 2 ? 1 : -1; p.rotation.x = -p.userData.s * 1.25 * spread; p.rotation.z = fr * .5 * spread + walk * .5 * Math.sin(t * 12 + i * Math.PI); }); c.tail.rotation.z = .3 * Math.sin(t * 3) - .9 * spread; c.tail.rotation.y = spread * .0; }
// ---------- city & main building ----------
const city = group(0, 0, 0);
add(box(80, .4, 60, MM(0x8fbf6a)), 0, -.2, -10, city);
add(box(8, .05, 60, NO_OL(MM(0x5d6270))), 7, .02, -10, city);
const winTex = (base, win) => canvasTex(256, 128, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.fillStyle = '#2a3348'; x.fillRect(14 + i * 62, 30, 40, 64); x.fillStyle = win; x.fillRect(18 + i * 62, 34, 32, 56); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(18 + i * 62, 34, 10, 56); } x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, h - 8, w, 8); });
const FL = .5, NF = 32, BH = FL * NF;
const facade = winTex('#e8d9c0', '#a8d4ef'); facade.repeat.set(1, NF);
const tower = add(mesh(new THREE.BoxGeometry(4, BH, 4), new THREE.MeshToonMaterial({ map: facade, gradientMap: grad })), 0, BH / 2, 0, city);
add(box(4.4, .3, 4.4, MM(0xb8a688)), 0, BH + .15, 0, city);
for (let k = 1; k <= NF; k += 1) if (k % 5 == 0) add(box(4.08, .06, 4.08, NO_OL(MM(0xc9b89a))), 0, k * FL, 0, city);
[[-7, 9, -6, '#d6e4ec', '#ffd98a'], [-12, 6, 2, '#f0c9b0', '#a8d4ef'], [12, 11, -8, '#cfd8c4', '#a8d4ef'], [-9, 13, -16, '#c9d2e0', '#ffe9a8'], [14, 7, 3, '#e6d2e8', '#a8d4ef'], [5, 8, -14, '#f2e2b8', '#a8d4ef']].forEach(([x, h, z, c1, c2]) => { const t = winTex(c1, c2); t.repeat.set(1, h / FL); add(mesh(new THREE.BoxGeometry(3.4, h, 3.4), new THREE.MeshToonMaterial({ map: t, gradientMap: grad })), x, h / 2, z, city); });
for (let i = 0; i < 8; i++) { const tr = group((i % 2 ? 1 : -1) * (6.5 + (i >> 1) * 1.8), 0, -1 + (i >> 1) * 2.4, city); add(cyl(.12, .15, 1, MM(0x7a5a3a), 6), 0, .5, 0, tr); add(mesh(new THREE.IcosahedronGeometry(.7, 0), MM(0x5fae3a)), 0, 1.4, 0, tr); }
const hero = makeCat(0xf29a3a);
const GH = Array.from({ length: 7 }, () => makeCat(0, true));
// ---------- fall sky (theory) ----------
const FX = 0, FZ = 3.2;
const SL = Array.from({ length: 14 }, (_, i) => { const m = add(box(.03, 1.6, .03, NO_OL(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 })))); m.castShadow = false; return m; });
// ---------- clinic ----------
const CX = 40; const clin = group(CX, 0, 0);
add(box(40, .4, 30, MM(0xb9c7a0)), 0, -.2, -4, clin); add(box(4, .05, 14, NO_OL(MM(0xd8cfbf))), 0, .02, 4, clin);
add(box(9, 4.4, 5, MM(0xf4f1ea)), 0, 2.2, -3, clin); add(box(9.6, .5, 5.6, MM(0x2f8f8a)), 0, 4.6, -3, clin);
const sign = canvasTex(512, 128, (x, w, h) => { x.fillStyle = '#2f8f8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '76px Jua'; x.textAlign = 'center'; x.fillText('동물병원', w / 2 + 40, 92); x.fillStyle = '#fff'; x.fillRect(48, 34, 60, 20); x.fillRect(68, 14, 20, 60); });
add(mesh(new THREE.PlaneGeometry(5, 1.25), NO_OL(new THREE.MeshBasicMaterial({ map: sign, toneMapped: false }))), 0, 3.5, -.48, clin);
add(box(1.8, 2.4, .1, MM(0x8fc6e8)), 0, 1.2, -.48, clin);
[-3, 3].forEach(x => add(box(1.6, 1.2, .1, MM(0x8fc6e8)), x, 2.2, -.48, clin));
const CARR = [0, 1, 2].map(i => { const g = group(0, 0, 0, clin); add(box(.9, .7, .7, MM([0x3d8fd6, 0xe8463a, 0xf0c419][i]), .08), 0, .35, 0, g); add(box(.04, .5, .5, NO_OL(MM(0x333333))), .46, .35, 0, g); add(box(.5, .1, .1, MM(0x333333)), 0, .78, 0, g); return g; });
const vet = person(0xf4f4f2); vet.position.set(CX + 1.6, 0, .6); vet.scale.setScalar(.95);
const CG = Array.from({ length: 5 }, () => makeCat(0, true));
// ---------- state ----------
const inClin = t => t >= S.clinic.start && t < S.recount.start;
function state(t) {
  const cl_ = inClin(t), th = t >= S.theory.start && t < S.twist.start;
  scene.background = th ? SKYC : t >= S.outro.start ? DUSK : SKYC; hemi.intensity = 1.5;
  city.visible = !cl_; clin.visible = cl_; vet.visible = cl_; CG.forEach(c => c.g.visible = cl_);
  SL.forEach(m => m.visible = th);
  hero.g.visible = !cl_;
  // hook fall
  if (t < S.study.start) { const u = pr(t, .15, 2.1), e = u * u; hero.g.position.set(.2, lerp(BH + .6, 0, e), 2.6); hero.g.rotation.set(0, -.6, lerp(Math.PI, 0, E.io(pr(t, .5, 1.7))));
    catPose(hero, t < 2.1 ? .3 : 0, t); facade.offset.y = 0;
    GH.forEach((c, i) => { const a = pr(t, C.nocount + i * .12, C.nocount + .5 + i * .12); c.g.visible = a > 0; const an = -1.3 + i * .45; c.g.position.set(.2 + Math.cos(an) * 3.2 + (i % 2) * .4, 0, 2.6 + Math.sin(an) * 1.2 + 1.6); c.g.rotation.y = -Math.PI / 2 + an * .3; c.g.scale.setScalar(.9 * E.back(a)); catPose(c, 0, t); }); }
  else GH.forEach(c => c.g.visible = false);
  // theory: falling beside the tower
  if (th) { const sp = Math.min(1, pr(t, S.theory.start, C.cap) * 1.4); const v = 1.2 + 9 * sp; const y = 8; hero.g.position.set(FX, y + .15 * Math.sin(t * 2), FZ);
    facade.offset.y = ((t - S.theory.start) * v * .9 + (t - S.theory.start) ** 2 * .2) % 1 * 1;
    const r = E.io(pr(t, C.rot, C.rot + 1.6)); hero.g.rotation.set(.25 * Math.sin(r * Math.PI), -.5, lerp(Math.PI, 0, r)); hero.b.rotation.y = .6 * Math.sin(r * Math.PI);
    const sprd = E.io(pr(t, C.relax + .3, C.spread + .8)); catPose(hero, sprd - (1 - r) * .2 + (t < C.relax ? .25 : 0) * (r), t);
    hero.b.scale.set(1 + .08 * sprd, 1 - .12 * sprd, 1 + .1 * sprd);
    SL.forEach((m, i) => { const ph = ((t * (2 + 6 * sp) + i * .37) % 1); m.position.set(FX - 2.2 + (i * .61 % 4.4), y - 3 + ph * 7, FZ - .5 + (i % 3) * .5); m.material.opacity = .25 + .5 * sp; }); }
  else hero.b.scale.set(1, 1, 1);
  // outro
  if (t >= S.outro.start) { hero.g.position.set(.6, 0, 3.0); hero.g.rotation.set(0, -.3, 0); catPose(hero, 0, t); facade.offset.y = 0;
    GH.forEach((c, i) => { const a = pr(t, C.o3 + i * .1, C.o3 + .5 + i * .1); c.g.visible = a > 0; const an = -1.4 + i * .48; c.g.position.set(.6 + Math.cos(an) * 2.8, 0, 3.0 + Math.sin(an) * .9 + 1.4); c.g.rotation.y = -Math.PI / 2 + an * .3; c.g.scale.setScalar(.85 * E.back(a)); catPose(c, 0, t); }); }
  // clinic
  if (cl_) { CARR.forEach((g, i) => { const t0 = C.all + .3 + i * .7; const u = E.io(pr(t, t0, t0 + 2.2)); g.position.set(lerp(-.6 + i * .6, -.3 + i * .3, u), 0, lerp(9 + i * 1.6, .4, u)); g.visible = u < .99; g.rotation.y = -Math.PI / 2; });
    CG.forEach((c, i) => { const a = pr(t, C.dead + .2 + i * .12, C.dead + .7 + i * .12) * (1 - .6 * pr(t, C.nostat, C.nostat + .6)); c.g.visible = a > 0; c.g.position.set(CX - 5.6 + (i % 3) * 1.1, 0, 3 + Math.floor(i / 3) * 1.4 + (i % 2) * .3); c.g.rotation.y = .4 + i * .3; c.g.scale.setScalar(.95); c.g.traverse(o => { if (o.material) o.material.opacity = .45 * a; }); catPose(c, 0, t); }); }
  return {}; }
const KEYS = () => [
  [0, [5.2, BH + 1.2, 10], [.2, BH - .6, 2.6], 44], [2.1, [4.6, 1.8, 9.5], [.2, .6, 2.6], 42], [C.nocount + .2, [6.5, 4.2, 15], [.6, 1.4, 2.4], 46], [S.study.start, [6.8, 4.6, 16], [.6, 1.6, 2.4], 46],
  [S.theory.start, [3.6, 9.4, 9.2], [FX, 8.1, FZ], 44], [C.rot - .1, [3.2, 9.0, 8.0], [FX, 8.1, FZ], 40], [C.spd, [2.4, 9.6, 7.4], [FX, 8.0, FZ], 40], [C.relax, [1.2, 11.0, 7.6], [FX, 8.0, FZ], 42], [S.twist.start, [.6, 11.8, 7.0], [FX, 8.0, FZ], 44],
  [S.clinic.start, [CX + 5, 5.0, 15], [CX, 2.2, -1], 46], [C.vet, [CX + 3.5, 3.6, 11], [CX, 1.4, 1], 44], [C.dead - .3, [CX - 1.5, 4.6, 15.5], [CX - 2.6, 1.4, 1.2], 50], [C.nostat, [CX - 1, 5.6, 17.5], [CX - 2.2, 1.8, 0], 52], [S.recount.start, [CX - 1, 5.8, 18], [CX - 2.2, 1.8, 0], 52],
  [S.outro.start, [3.2, 1.4, 8.6], [.6, .8, 3.0], 42], [C.o3 - .3, [5.6, 3.0, 13.5], [.6, 1.8, 2.6], 46], [66.4, [6.4, 3.6, 15], [.6, 2.2, 2.6], 48]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; let p = pr(t, t0, t1); p = i == 0 ? p * p : E.io(p);
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p)); cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T); sun.position.set(T[0] - 6, T[1] + 14, T[2] + 9); sun.target.position.set(T[0], T[1] - 2, T[2]); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
