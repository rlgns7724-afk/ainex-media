function wp(g, x, y, z) { const v = new THREE.Vector3(x, y, z); g.localToWorld(v); return [v.x, v.y, v.z]; }
const RED = '#e8463a', NAVY = '#141a2e', INKC = '#1f2430', ORGC = '#ff7a2a', SKY = '#4aa3e8', GOLDC = '#e0ad45';
function slam(text, x, y, size, col, t, t0, stroke = '#000') { if (t < t0) return; const p = pr(t, t0, t0 + .22); const k = 1 + 1.4 * (1 - E.out(p)); const sh = p < 1 ? 0 : Math.max(0, 1 - (t - t0 - .22) * 5) * 8 * Math.sin(t * 90);
  ctx.save(); ctx.translate(x + sh, y); ctx.scale(k, k); txt(text, 0, 0, size, col, stroke, size * .12, 'center', cl(p * 2)); ctx.restore(); }
function bg(col, gridc, t) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = gridc; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = (t * 30) % 60; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
function panel(x, y, w, h, a, bgc = 'rgba(255,255,255,.96)') { if (a <= 0) return false; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 14, w, h, 30); ctx.fill(); ctx.fillStyle = bgc; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INKC; ctx.stroke(); return true; }
function arrow(x0, y0, x1, y1, a, col = YEL, w = 14) { if (a <= 0) return; const p = E.out(cl(a)); const x = lerp(x0, x1, p), y = lerp(y0, y1, p), an = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = w + 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.translate(x, y); ctx.rotate(an); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w * 2.2, 0); ctx.lineTo(-w, -w * 1.8); ctx.lineTo(-w, w * 1.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function drop2(x, y, r, col = SKY) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -r * 1.7); ctx.bezierCurveTo(r * .9, -r * .6, r, 0, r, r * .15); ctx.arc(0, r * .15, r, 0, Math.PI); ctx.bezierCurveTo(-r, 0, -r * .9, -r * .6, 0, -r * 1.7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-r * .38, -r * .05, r * .16, r * .3, .3, 0, 7); ctx.fill(); ctx.restore(); }
function speedLines(x, y, w, h, t, col = 'rgba(255,255,255,.6)', sp = 900) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const xx = x - w / 2 + (i * 97 % w), yy = y - h / 2 + ((t * sp + i * 131) % h); ctx.beginPath(); ctx.moveTo(xx, yy - 70); ctx.lineTo(xx, yy); ctx.stroke(); } ctx.restore(); }
function personIcon(x, y, s, col = '#f0c419') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -90, 30, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-34, -55, 68, 90, 22); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-30, 35, 24, 60, 10); ctx.roundRect(6, 35, 24, 60, 10); ctx.fill(); ctx.stroke(); ctx.restore(); }
function paperBg(t) { ctx.fillStyle = '#efe4cf'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(120,90,50,.06)'; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc((i * 173) % W, (i * 311) % H, 30 + (i % 5) * 12, 0, 7); ctx.fill(); } }
function tape(x, y, w, h, rot, col = '#fff') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#1f2430'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.restore(); }
function grade() { const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(20,20,40,0)'); g.addColorStop(1, 'rgba(40,20,70,.3)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function typoScreen(t) { bg('#2457d6', 'rgba(255,255,255,.08)', t); slam('그런데 말이죠', 540, 960, 150, '#fff', t, S.twist.start + .02); }
function burst(x, y, r, col = YEL, n = 12) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * Math.PI * 2, rr = k % 2 ? r * .55 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function chartAxes(x0, y0, w, h, xl, yl, a, dark = false) { const fg = dark ? '#d8f6ff' : INKC; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = fg; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0 - h); ctx.lineTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.stroke(); ctx.restore();
  txt(xl, x0 + w - 10, y0 + 66, 44, fg, null, 0, 'right', a); txt(yl, x0 + 10, y0 - h - 26, 44, fg, null, 0, 'left', a); }
function curve(pts, u, col, lw, dash = []) { if (u <= 0) return; const n = pts.length - 1, m = u * n; ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = lw + 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash);
  const path = () => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i <= Math.ceil(m); i++) { const q = Math.min(1, m - (i - 1)); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)); } };
  if (!dash.length) { path(); ctx.stroke(); } ctx.strokeStyle = col; ctx.lineWidth = lw; path(); ctx.stroke(); ctx.restore(); }
// ---------- 2D helpers ----------
function earthDisc(x, y, r, a = 1, layers = false, glow = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= cl(a);
  const L = layers ? [[1, '#8a6a4a'], [.93, '#d9603a'], [.546, '#f2a33a'], [.19, '#fff0a0']] : [[1, '#c98d5a']];
  L.forEach(([k, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * k, 0, 7); ctx.fill(); });
  if (glow > 0) { ctx.shadowColor = '#ffd060'; ctx.shadowBlur = 40 * glow; ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(x, y, r * .19, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
  ctx.lineWidth = 8; ctx.strokeStyle = INKC; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function clockFace(x, y, r, min, a, col = '#fff', label = '') { if (a <= 0) return; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = col; ctx.strokeStyle = INKC; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(232,70,58,.35)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 10, -Math.PI / 2, -Math.PI / 2 + min / 60 * Math.PI * 2); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(Math.sin(an) * (r - 14), -Math.cos(an) * (r - 14)); ctx.lineTo(Math.sin(an) * (r - 30), -Math.cos(an) * (r - 30)); ctx.stroke(); }
  const an = min / 60 * Math.PI * 2; ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(an) * (r - 40), -Math.cos(an) * (r - 40)); ctx.stroke();
  ctx.restore(); if (label) txt(label, x, y + r * k + 80, 76, YEL, '#000', 10, 'center', cl(a)); }
// --- belief: 교과서 답 (종이 콜라주) ---
function beliefScreen(t) { paperBg(t);
  if (t < C.gw) { const a = pop(t, S.belief.start + .05); ctx.save(); ctx.translate(540, 760); ctx.rotate(-.05); ctx.scale(a, a);
      ctx.fillStyle = '#3d6fb6'; ctx.strokeStyle = INKC; ctx.lineWidth = 8; ctx.fillRect(-300, -380, 600, 740); ctx.strokeRect(-300, -380, 600, 740);
      ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-250, -320, 500, 170); ctx.strokeRect(-250, -320, 500, 170); ctx.restore();
    txt('물리 교과서', 540 - 18, 535, 76, INKC, null, 0, 'center', cl(a)); earthDisc(540, 880, 170 * cl(a), a);
    if (t > S.belief.start + .4) { ctx.save(); ctx.fillStyle = '#1a1420'; ctx.fillRect(528, 880 - 170, 24, 340); ctx.restore(); }
    tape(330, 400, 170, 46, -.25, '#f6e27a'); tape(770, 410, 170, 46, .22, '#f6e27a');
    slam('42분', 790, 1060, 150, RED, t, C.tb + 1.0); return; }
  const a0 = pr(t, C.gw, C.gw + .4); chartAxes(170, 1080, 790, 520, '깊이', '끌어당기는 힘', a0);
  txt('겉', 190, 1140, 40, INKC, null, 0, 'center', a0); txt('중심', 940, 1140, 40, INKC, null, 0, 'center', a0);
  const P = [[175, 600], [955, 1075]]; curve(P, E.io(pr(t, C.gw + .4, C.lin + .6)), '#3d6fb6', 16);
  for (let i = 0; i < 4; i++) { const u = (i + .5) / 4, x = lerp(175, 955, u), y = lerp(600, 1075, u); const a = pop(t, C.lin + .2 + i * .15); if (a > 0) arrow(x, 520, x, 520 + 70 * (1 - u) + 20, a, '#3d6fb6', 10); }
  if (t > C.lin) pill('고르게 약해진다', 600, 470, pop(t, C.lin + .1), '#fff', 56);
  txt('균일한 지구 가정', 940, 1000, 36, '#7a6a55', null, 0, 'right', a0);
  txt('개념도', 950, 420, 30, '#7a7a7a', null, 0, 'right', a0); }
// --- recalc: 다시 계산 (네온) ---
function recalcScreen(t) { bg('#05070f', 'rgba(56,225,255,.1)', t);
  if (t < C.y15) { slam('진짜 지구 속을', 540, 780, 110, '#fff', t, C.q1 + .05); slam('넣으면?', 540, 930, 140, '#38e1ff', t, C.q1 + .9); return; }
  const cx = 540, cy = 800, r = 330;
  if (t < C.seis) { pill('2015 · 캐나다 맥길대', 540, 520, pop(t, C.y15 + .05), '#38e1ff', 58, '#05070f');
    const a = pop(t, C.y15 + .5); if (a > 0) { ctx.save(); ctx.translate(540, 880); ctx.scale(a, a); ctx.rotate(.03); ctx.fillStyle = '#e8f6ff'; ctx.strokeStyle = '#38e1ff'; ctx.lineWidth = 6; ctx.fillRect(-300, -200, 600, 400); ctx.strokeRect(-300, -200, 600, 400);
      ctx.fillStyle = '#05070f'; ctx.font = '40px Jua'; ctx.textAlign = 'center'; ctx.fillText('미국 물리학 저널', 0, -120); ctx.fillRect(-250, -95, 500, 5);
      ctx.font = '56px Jua'; ctx.fillText('지구 관통 낙하 시간', 0, -10); [50, 95, 140].forEach((y, k) => { ctx.fillStyle = '#9fb6c8'; ctx.fillRect(-250, y, k == 2 ? 300 : 500, 16); }); ctx.restore(); } return; }
  ctx.save(); ctx.strokeStyle = '#38e1ff'; ctx.shadowColor = '#38e1ff'; ctx.shadowBlur = 24; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.lineWidth = 4; ctx.globalAlpha = .6; [.546, .19].forEach(k => { ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, 7); ctx.stroke(); }); ctx.restore();
  // seismic rays from a quake point, bending
  const qx = cx, qy = cy - r; const u = pr(t, C.seis + .2, C.seis + 2.2);
  ctx.save(); ctx.strokeStyle = '#ffdf3a'; ctx.shadowColor = '#ffdf3a'; ctx.shadowBlur = 18; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const ang = -1.05 + i * .35; const ex = cx + Math.sin(ang * 1.9) * r, ey = cy + Math.cos(ang * 1.9) * r; const mx = (qx + ex) / 2, my = (qy + ey) / 2;
    const bx = cx + (mx - cx) * .55, by = cy + (my - cy) * .55; ctx.beginPath(); const N = 30, n = Math.floor(N * u); ctx.moveTo(qx, qy);
    for (let k = 1; k <= n; k++) { const s = k / N; ctx.lineTo((1 - s) ** 2 * qx + 2 * (1 - s) * s * bx + s * s * ex, (1 - s) ** 2 * qy + 2 * (1 - s) * s * by + s * s * ey); } ctx.stroke(); }
  ctx.restore(); burst(qx, qy, 40 * pop(t, C.seis + .1), YEL, 10);
  pill('지진파로 잰 지구 속', 540, 380 + 70, pop(t, C.seis + .1), '#38e1ff', 54, '#05070f');
  if (t > C.redo) { const n = Math.floor((t - C.redo) * 14); const digits = Array.from({ length: 4 }, (_, k) => ((n * (k + 3) + k * 7) % 10)).join(''); txt('계산 중 ' + digits, 540, 1440, 64, '#38e1ff', '#000', 8, 'center', pr(t, C.redo, C.redo + .3)); } }
// --- graph: 힘이 거의 안 줄어든다 (데이터 화면) ---
const GX = d => 170 + d / 6371 * 790, GY = g => 1080 - g / 1.15 * 520;
const OLDG = [[0, 1], [6371, 0]].map(([d, g]) => [GX(d), GY(g)]);
const NEWG = [[0, 1], [500, 1], [1000, .99], [1500, .99], [2000, 1.0], [2500, 1.04], [2890, 1.08], [3500, .92], [4500, .66], [5150, .46], [6000, .14], [6371, 0]].map(([d, g]) => [GX(d), GY(g)]);
function graphScreen(t) { bg('#f4efe6', 'rgba(31,36,48,.06)', t);
  if (t < C.a38) { const a0 = pr(t, S.graph.start, S.graph.start + .4); chartAxes(170, 1080, 790, 560, '깊이', '끌어당기는 힘', a0);
    txt('겉', 190, 1140, 40, INKC, null, 0, 'center', a0); txt('중심', 940, 1140, 40, INKC, null, 0, 'center', a0);
    curve(OLDG, 1, 'rgba(61,111,182,.45)', 8, [18, 16]); txt('교과서 계산', GX(4300), GY(.3), 38, '#3d6fb6', null, 0, 'center', a0);
    const x3 = GX(3000); ctx.save(); ctx.globalAlpha = pr(t, C.d3k, C.d3k + .4); ctx.setLineDash([14, 12]); ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x3, 520); ctx.lineTo(x3, 1080); ctx.stroke(); ctx.restore();
    if (t > C.d3k) pill('3000km', x3, 470, pop(t, C.d3k + .1), YEL, 52);
    curve(NEWG, E.io(pr(t, C.d3k + .2, C.flat + 1.2)) , RED, 16);
    if (t > C.flat) pill('거의 그대로!', GX(1500), GY(1.0) - 90, pop(t, C.flat + .3), RED, 54, '#fff');
    txt('개념도', 950, 420, 30, '#7a7a7a', null, 0, 'right', a0); return; }
  clockFace(300, 800, 190, 42, pop(t, C.a38 - .05), '#e4ecf5', '42분'); xMark(300, 800, 150, pr(t, C.a38 + .5, C.a38 + .8));
  arrow(510, 800, 590, 800, pr(t, C.a38 + .3, C.a38 + .6), YEL, 14);
  clockFace(790, 800, 190, 38 * E.out(pr(t, C.a38 + .2, C.a38 + 1.2)), pop(t, C.a38 + .2), '#fff', '38분');
  if (t > C.f4) slam('4분 단축', 540, 1450, 120, RED, t, C.f4 + .2); }
// --- chord: 비스듬한 터널 (평면 인포그래픽) ---
function chordScreen(t) { ctx.fillStyle = '#f3ead8'; ctx.fillRect(0, 0, W, H);
  const cx = 540, cy = 830, r = 330; earthDisc(cx, cy, r, pr(t, S.chord.start, S.chord.start + .3), false);
  const D2R = Math.PI / 180, PT = a => [cx + r * Math.cos(a * D2R), cy + r * Math.sin(a * D2R)];
  const segs = [[250, 70, 1], [140, 237, .75], [300, 341, .35]].map(([a1, a2, k]) => [...PT(a1), ...PT(a2), k]);
  segs.forEach(([x0, y0, x1, y1], i) => { const a = pr(t, C.q2 + .3 + i * .3, C.q2 + .9 + i * .3); if (a <= 0) return; ctx.save(); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, E.out(a)), lerp(y0, y1, E.out(a))); ctx.stroke(); ctx.restore(); });
  if (t < C.old) { pill('비스듬히 뚫으면?', 540, 1440, pop(t, C.q2 + .2), '#fff', 58); return; }
  const real = t >= C.short; const lab = i => !real ? '42분' : i == 2 ? '42분' : i == 1 ? '40분' : '38분';
  // only show 40분 midpoint as approximate? keep it qualitative: middle shows '…'
  segs.forEach(([x0, y0, x1, y1, k], i) => { const show = real ? (i == 2 ? t > C.short + .3 : i == 0 ? t > C.long + .4 : t > C.long + .9) : t > C.all42 - .2 + i * .15;
    if (!show) return; const t0 = real ? (i == 2 ? C.short + .3 : i == 0 ? C.long + .4 : C.long + .9) : C.all42 - .2 + i * .15; const s = real && i == 1 ? '그 사이' : lab(i);
    pill(s, (x0 + x1) / 2 + (i == 2 ? 0 : 0), (y0 + y1) / 2 - 10, pop(t, t0), real ? (i == 0 ? RED : i == 2 ? '#3d6fb6' : '#fff') : '#fff', 46, real && i != 1 ? '#fff' : INKC); });
  if (!real) { txt('옛날 계산: 길이와 상관없이', 540, 400 + 60, 54, INKC, null, 0, 'center', pr(t, C.old, C.old + .3)); if (t > C.all42) pill('전부 42분', 540, 1440, pop(t, C.all42 + .1), '#3d6fb6', 62, '#fff'); }
  else { txt('진짜 지구', 540, 460, 64, RED, null, 0, 'center', pr(t, C.short, C.short + .3)); if (t > C.long) pill('길수록 38분에 가까이', 540, 1440, pop(t, C.long + .2), RED, 58, '#fff'); } }
// --- 3D overlays ---
function speedGauge(x, y, v, a) { if (a <= 0) return; panel(x, y, 360, 200, a, 'rgba(255,255,255,.96)'); txt('초속', 0, -40, 40, INKC, null); txt(v.toFixed(1) + ' km', 0, 50, 76, RED, null); ctx.restore(); }
const MODE = t => t < S.belief.start ? '3d' : t < S.twist.start ? 'belief' : t < S.recalc.start ? 'typo' : t < S.layers.start ? 'recalc' : t < S.graph.start ? '3d' : t < S.chord.start ? 'graph' : t < S.outro.start ? 'chord' : '3d';
function overlays(t) {
  if (t < S.fall.start) { if (t > C.h2 - .2) { const [x0, y0] = proj(0, RE, .1), [x1, y1] = proj(0, -RE, .1); callout('곧게 뚫은 구멍', [0, 2.2, .1], 800, 560, pop(t, C.h2 + .2), YEL, INKC, 48); }
    if (t > C.h1 && t < C.h2 + .1) { const [x, y] = proj(0, 0, .1); }
    if (t > C.air) pill('공기 없음 (진공)', 540, 1440, pop(t, C.air + .2), '#fff', 56); }
  if (t >= S.fall.start && t < S.belief.start) { const u = fallU(t); const [gx, gy] = proj(...wp(guy, 0, 1, 0));
    if (u > 0 && u < 1) { ring(gx, gy, t, Math.floor(t * 2) / 2, YEL); ctx.save(); ctx.fillStyle = YEL; ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(gx, gy, 16, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    const v = 8 * Math.sin(Math.PI * u) * (u > 0 && u < 1 ? 1 : 0); speedGauge(540, 1480, v, pop(t, C.jump + .1) * (1 - pr(t, C.stop + .05, C.stop + .25)));
    if (t > C.mid && t < C.far) { const [cx, cy] = proj(0, 0, .1); pill('최고 속도', cx + 250, cy, pop(t, C.mid + .3), YEL, 50); }
    if (t > C.stop) { const [sx, sy] = proj(0, -RE - .5, .1); check(690, 1470, 50, pr(t, C.stop + .2, C.stop + .5)); pill('딱 정지', 480, 1480, pop(t, C.stop + .2), '#2f7f7c', 52, '#fff'); } }
  if (t >= S.layers.start && t < S.graph.start) {
    callout('겉 1㎤ = 3g', [0, RE * .965, .1], 780, 520, pop(t, C.light + .2), '#fff', INKC, 50);
    if (t > C.heavy) callout('중심 1㎤ = 13g', [.3, -.2, .1], 300, 1450, pop(t, C.heavy + .2), RED, '#fff', 54);
    if (t > C.heavy + .8) pill('4배 넘게 무거움', 760, 1600 - 120, pop(t, C.heavy + .8), YEL, 46); }
  if (t >= S.outro.start) { if (t > C.o3 && t < C.o4 + .5) callout('철 덩어리 핵', [0, .4, .1], 760, 1450, pop(t, C.o3 + .2), YEL, INKC, 58);
    if (t > C.o4) slam('범인은 지구의 핵', 540, 1450, 108, YEL, t, C.o4 + .5); } }
function band(t, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '40px Jua'; const s = '지구 관통 터널의 진실', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 118, w, 64, 32); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(s, 540, 164); ctx.restore(); }
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(10,15,30,.5)'); g.addColorStop(1, 'rgba(10,15,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const TE = C.h2; const ta = t < TE ? 1 - pr(t, TE - .3, TE) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 과학', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt(t < TE ? '지구 뚫고 떨어지면?' : '42분이 아닌 이유', 540, 350, 92, YEL, '#000', 12, 'center', ta); }
  band(t, t > TE && t < S.outro.start ? pr(t, TE, TE + .3) : 0);
  const T = [[S.fall.start, S.belief.start, '뛰어내리면'], [S.belief.start, S.twist.start, '교과서 답'], [S.recalc.start, S.layers.start, '다시 계산'], [S.layers.start, S.graph.start, '지구 속 무게'], [S.graph.start, S.chord.start, '끌어당기는 힘'], [S.chord.start, S.outro.start, '비스듬한 터널']];
  T.forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  if (t > TE) txt('출처: 미국 물리학 저널 AJP(2015, Klotz), 라이브사이언스, Phys.org, 웨더닷컴', 540, 1700, 24, '#fff', '#000', 5); }
function flashes(t) { [S.fall.start, S.belief.start, S.twist.start, S.recalc.start, S.layers.start, S.graph.start, S.chord.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .7})`; ctx.fillRect(0, 0, W, H); } }); }
const capOn = t => !((t >= S.twist.start && t < S.recalc.start) || t >= C.o4 + .4);
function draw(t) { state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = MODE(t);
  if (md == '3d') render3(); else ({ belief: beliefScreen, typo: typoScreen, recalc: recalcScreen, graph: graphScreen, chord: chordScreen })[md](t);
  grade(); if (md == '3d') overlays(t); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
