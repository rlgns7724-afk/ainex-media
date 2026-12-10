// ================= 지구 관통 터널, 왜 38분일까 (과학 what-if) =================
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
const TLFILE = 'tunnel_timeline.json';
const grad = (() => { const d = new Uint8Array([120, 190, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const NO_OL = m => { m.userData.outlineParameters = { visible: false }; return m; };
const hemi = new THREE.HemisphereLight(0xfff4e6, 0x6a7a9a, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 80 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);
const effect = new OutlineEffect(R, { defaultThickness: .0045, defaultColor: [.08, .06, .1] });
const SPACE = new THREE.Color(0x141a3a), SKYC = new THREE.Color(0x9fd3f2);
// ---------- earth cutaway ----------
const RE = 6;
const earth = group(0, 0, 0);
const landTex = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#3d8fd6'; x.fillRect(0, 0, w, h); x.fillStyle = '#6fbf5a'; let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 26; i++) { const cx = r() * w, cy = 80 + r() * (h - 160), rr = 30 + r() * 70; x.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * 7, q = rr * (.7 + .5 * r()); x.lineTo(cx + Math.cos(a) * q * 1.4, cy + Math.sin(a) * q); } x.fill(); }
  x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, w, 26); x.fillRect(0, h - 26, w, 26); });
const shell = add(mesh(new THREE.SphereGeometry(RE, 64, 40, Math.PI, Math.PI), new THREE.MeshToonMaterial({ map: landTex, gradientMap: grad, side: THREE.DoubleSide })), 0, 0, 0, earth);
const LAY = [[1, 0x8a6a4a], [.93, 0xd9603a], [.546, 0xf2a33a], [.19, 0xfff0a0]];
const discs = LAY.map(([r, c], i) => { const m = NO_OL(MM(c, i == 3 ? { emissive: 0xffd060, emissiveIntensity: .3 } : {})); const d = add(mesh(new THREE.CircleGeometry(RE * r, 72), m), 0, 0, .004 + i * .004, earth); d.castShadow = false; return d; });
const tunnelM = NO_OL(new THREE.MeshBasicMaterial({ color: 0x1a1420 }));
const tunnel = add(mesh(new THREE.PlaneGeometry(.32, RE * 2 + .2), tunnelM), 0, 0, .03, earth); tunnel.castShadow = false;
// surface pads + village (north / south)
function pad(y, flip) { const g = group(0, y, 0, earth); g.rotation.z = flip ? Math.PI : 0;
  add(box(3.2, .22, 2.2, MM(0x7fc25a)), -.3, .1, -.6, g); add(box(.5, .24, 2.25, NO_OL(MM(0x1a1420))), 0, .11, -.6, g);
  if (!flip) { [[-1.2, -1.2, 0xf4d6a0], [-.9, .1, 0xe8b0a0]].forEach(([x, z, c]) => { add(box(.5, .45, .5, MM(c)), x, .45, z, g); const rf = add(mesh(new THREE.ConeGeometry(.42, .3, 4), MM(0xc0503a)), x, .82, z, g); rf.rotation.y = Math.PI / 4; });
    const tr = group(1.0, .2, -1.2, g); add(cyl(.05, .06, .4, MM(0x7a5a3a), 6), 0, .2, 0, tr); add(mesh(new THREE.IcosahedronGeometry(.28, 0), MM(0x4f9e3a)), 0, .55, 0, tr); }
  else add(box(.6, .5, .08, MM(0xf0c419)), .9, .45, -.2, g);
  return g; }
const north = pad(RE, false), south = pad(-RE, true);
const guy = person(0x3d8fd6); guy.scale.setScalar(.42); earth.add(guy);
// stars
const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => { const k = i % 3; return k == 2 ? -30 - rnd() * 20 : (rnd() - .5) * 120; }), 3)), new THREE.PointsMaterial({ color: 0xffffff, size: .18 }));
scene.add(stars);
// fall helpers
const fallU = t => E.io(pr(t, C.jump + .2, C.stop + .25));
const guyY = u => RE * Math.cos(Math.PI * u);
const CORE = discs[3];
function state(t) {
  const out = t >= S.outro.start;
  scene.background = SPACE;
  CORE.material.emissiveIntensity = out ? .3 + .9 * pr(t, C.o3, C.o3 + 1) * (.8 + .2 * Math.sin(t * 6)) : .3;
  if (t < S.fall.start) { guy.position.set(0, RE + .22 + Math.max(0, Math.sin(Math.PI * pr(t, C.air + .6, C.air + 1.1))) * .3, .25); guy.rotation.set(0, -.4, 0); }
  else if (t < S.belief.start) { const u = fallU(t); guy.position.set(0, u >= 1 ? -RE - .22 : guyY(u), .25); guy.rotation.set(0, -.4 + t * 2 * (u > 0 && u < 1 ? 1 : 0), u * Math.PI); }
  else { guy.position.set(0, -RE - .22, .25); guy.rotation.set(0, -.4, Math.PI); }
  if (t >= S.layers.start && t < S.graph.start) { guy.visible = false; } else guy.visible = true;
  if (out) guy.visible = false;
  return {}; }
const KEYS = () => [
  [0, [2.2, RE + 1.4, 4.2], [0, RE + .3, 0], 46], [C.h1 - .2, [2.0, RE + 1.0, 5.5], [0, RE - .2, 0], 46], [C.h2, [1, 2, 27], [0, .3, 0], 46], [C.air, [.8, 2.2, 26], [0, .5, 0], 46],
  [S.fall.start, [.6, 1.5, 28], [0, 0, 0], 46], [C.stop, [.6, 1.0, 28], [0, -.4, 0], 46], [S.belief.start, [.6, 1.0, 28], [0, -.4, 0], 46],
  [S.layers.start, [5, 1.5, 24], [0, 0, 0], 44], [S.graph.start, [3, 1, 22], [0, 0, 0], 44],
  [S.outro.start, [6, 3, 27], [0, .5, 0], 46], [C.o2, [3, 1.5, 15], [0, 0, 0], 44], [C.o3, [1.2, .6, 6.5], [0, 0, 0], 44], [TL.TOTAL, [.8, .4, 5.0], [0, 0, 0], 46]].sort((a, b) => a[0] - b[0]);
function camAt(t) { const K = KEYS(); let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, P0, T0, f0] = K[i], [t1, P1, T1, f1] = K[i + 1]; let p = E.io(pr(t, t0, t1));
  const P = P0.map((v, k) => lerp(v, P1[k], p)), T = T0.map((v, k) => lerp(v, T1[k], p)); cam.fov = lerp(f0, f1, p); cam.updateProjectionMatrix(); cam.position.set(...P); cam.lookAt(...T); sun.position.set(T[0] - 6, T[1] + 14, T[2] + 12); sun.target.position.set(T[0], T[1], T[2]); }
function render3() { R.setClearColor(scene.background, 1); effect.render(scene, cam); ctx.drawImage(glc, 0, 0); }
