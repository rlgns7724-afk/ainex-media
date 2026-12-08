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
function catIcon(x, y, s, col = '#f29a3a', a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= cl(a); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = '#1f2430'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(40, 20); ctx.quadraticCurveTo(90, 10, 80, -40); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 25, 52, 36, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, -38); ctx.lineTo(-46, -78); ctx.lineTo(-22, -54); ctx.lineTo(22, -54); ctx.lineTo(46, -78); ctx.lineTo(50, -38); ctx.arc(0, -30, 50, -.15, Math.PI + .15); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1f2430'; [-18, 18].forEach(d => { ctx.beginPath(); ctx.arc(d, -32, 6, 0, 7); ctx.fill(); }); ctx.fillStyle = '#f4a0a8'; ctx.beginPath(); ctx.arc(0, -18, 5, 0, 7); ctx.fill(); ctx.restore(); }
function chartAxes(x0, y0, w, h, xl, yl, a, dark = false) { const fg = dark ? '#d8f6ff' : INKC; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = fg; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0 - h); ctx.lineTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.stroke(); ctx.restore();
  txt(xl, x0 + w - 10, y0 + 66, 44, fg, null, 0, 'right', a); txt(yl, x0 + 10, y0 - h - 26, 44, fg, null, 0, 'left', a); }
function curve(pts, u, col, lw, dash = []) { if (u <= 0) return; const n = pts.length - 1, m = u * n; ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = lw + 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash);
  const path = () => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i <= Math.ceil(m); i++) { const q = Math.min(1, m - (i - 1)); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)); } };
  if (!dash.length) { path(); ctx.stroke(); } ctx.strokeStyle = col; ctx.lineWidth = lw; path(); ctx.stroke(); ctx.restore(); }
// --- study: 1987 뉴욕 (종이 콜라주) ---
function studyScreen(t) { paperBg(t);
  const a0 = pop(t, S.study.start + .05); ctx.save(); ctx.translate(540, 560); ctx.rotate(-.04); ctx.scale(a0, a0); ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.fillRect(-380, -170, 760, 340); ctx.strokeRect(-380, -170, 760, 340);
  txt('수의학 학술지 · 1987', -350, -110, 40, '#7a6a55', null, 0, 'left'); ctx.fillStyle = INKC; ctx.fillRect(-350, -90, 700, 6); txt('고층 추락 고양이 연구', 0, -10, 70, INKC, null); [30, 70, 110].forEach((y, k) => { ctx.fillStyle = '#c9bca4'; ctx.fillRect(-350, y, k == 2 ? 420 : 700, 16); }); ctx.restore();
  tape(250, 400, 160, 44, -.2, '#f6e27a'); tape(830, 410, 160, 44, .25, '#f6e27a');
  if (t < C.n132) { [380, 700].forEach((x, i) => { const a = pop(t, C.y87 + .5 + i * .25); if (a <= 0) return; ctx.save(); ctx.translate(x, 1010); ctx.scale(a, a); personIcon(0, 0, 1.5, '#ffffff'); ctx.fillStyle = '#3d8fd6'; ctx.beginPath(); ctx.arc(0, -135, 14, 0, 7); ctx.fill(); ctx.restore(); }); pill('뉴욕 수의사 2명', 540, 1440, pop(t, C.y87 + 1), '#fff', 56);
    if (t > C.bld) { const a = pop(t, C.bld); ctx.save(); ctx.translate(540, 1000); ctx.scale(a, a); ctx.fillStyle = '#c9d2e0'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.fillRect(-40, -260, 80, 330); ctx.strokeRect(-40, -260, 80, 330); for (let k = 0; k < 10; k++) { ctx.fillStyle = '#8fc6e8'; ctx.fillRect(-26, -245 + k * 31, 20, 18); ctx.fillRect(6, -245 + k * 31, 20, 18); } ctx.restore(); arrow(540, 690, 540, 760, pr(t, C.bld + .2, C.bld + .6), ORGC, 10); } return; }
  if (t < C.ten) { const n = Math.floor(132 * E.out(pr(t, C.n132, C.n132 + 1.6))); for (let i = 0; i < n; i++) catIcon(120 + (i % 15) * 60, 740 + Math.floor(i / 15) * 44, .25, ['#f29a3a', '#9a9a9a', '#3a3a3a', '#e8d2b0'][i % 4]);
    txt(n + '마리', 540, 1460, 110, YEL, '#000', 12); return; }
  txt('치료받은 고양이 10마리', 540, 820, 58, INKC, null, 0, 'center', pop(t, C.ten));
  for (let i = 0; i < 10; i++) { const x = 160 + (i % 5) * 190, y = 960 + Math.floor(i / 5) * 150; const a = pop(t, C.ten + .1 + i * .06); const dead = i == 9; catIcon(x, y, .9, dead && t > C.nine ? '#b8b8b8' : '#f29a3a', a); if (t > C.nine && !dead) check(x + 50, y - 60, 30, pr(t, C.nine + .1 + i * .06, C.nine + .4 + i * .06)); }
  if (t > C.nine) pill('10마리 중 9마리 생존', 540, 1460, pop(t, C.nine + .6), '#2f7f7c', 60, '#fff'); }
// --- strange: 이상한 그래프 (데이터 화면) ---
const PX = f => 150 + (f - 2) / 30 * 800, PY = v => 1060 - v * 460;
const OLD = [[2, .25], [3, .45], [4, .6], [5, .72], [6, .82], [7, .9], [9, .78], [12, .62], [16, .5], [20, .42], [26, .36], [32, .32]].map(([f, v]) => [PX(f), PY(v)]);
function strangeScreen(t) { bg('#f4efe6', 'rgba(31,36,48,.06)', t); slam('이상한 결과', 540, 470, 100, RED, t, C.odd + .05);
  chartAxes(150, 1060, 820, 490, '떨어진 층', '다친 정도', pr(t, C.odd + .2, C.odd + .6));
  [2, 7, 15].forEach(f => txt(f + '층', PX(f), 1112, 36, INKC, null, 0, 'center', pr(t, C.odd + .3, C.odd + .7)));
  const u = t < C.hi ? .5 * E.io(pr(t, C.up7, C.up7 + 2)) : .5 + .5 * E.io(pr(t, C.hi, C.less + 1.2)); curve(OLD, u * 1.0, RED, 14);
  if (t > C.up7 + 1.2) { const [x, y] = OLD[5]; ctx.fillStyle = YEL; ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 20 * pop(t, C.up7 + 1.2), 0, 7); ctx.fill(); ctx.stroke(); pill('7층', x + 100, y, pop(t, C.up7 + 1.3), YEL, 50); }
  if (t > C.less) { arrow(PX(14), PY(.86), PX(24), PY(.52), pr(t, C.less + .4, C.less + .9), '#2f7f7c', 14); pill('더 높은데 덜 다침?', 600, 1440, pop(t, C.less + .6), '#fff', 56); }
  txt('개념도', 950, 600, 30, '#7a7a7a', null, 0, 'right', pr(t, C.odd + .3, C.odd + .7)); }
// --- recount: 2004 다시 세기 (네온 데이터) ---
const NEW = [[2, .22], [4, .34], [6, .45], [8, .55], [12, .66], [16, .74], [22, .82], [32, .9]].map(([f, v]) => [PX(f), PY(v)]);
function recountScreen(t) { bg('#05070f', 'rgba(56,225,255,.12)', t);
  if (t < C.y04) { slam('다른 도시에서', 540, 760, 110, '#fff', t, C.q2 + .05); slam('다시 세면?', 540, 900, 130, '#38e1ff', t, C.q2 + .6); return; }
  if (t < C.higher) { pill('2004년 · 다른 연구팀', 540, 520, pop(t, C.y04 + .05), '#38e1ff', 56, '#05070f');
    const n = Math.floor(119 * E.out(pr(t, C.n119, C.n119 + 1.4))); for (let i = 0; i < n; i++) { const x = 160 + (i % 11) * 76, y = 700 + Math.floor(i / 11) * 50; ctx.fillStyle = '#38e1ff'; ctx.shadowColor = '#38e1ff'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); } ctx.shadowBlur = 0;
    if (t > C.n119) txt(n + '마리', 540, 1460, 110, YEL, '#000', 12); return; }
  chartAxes(150, 1060, 820, 490, '떨어진 층', '다친 정도', pr(t, C.higher, C.higher + .4), true);
  [2, 7, 15].forEach(f => txt(f + '층', PX(f), 1112, 36, '#d8f6ff', null, 0, 'center', pr(t, C.higher, C.higher + .4)));
  curve(OLD, 1, 'rgba(200,200,200,.35)', 8, [18, 16]); txt('1987 해석', PX(22), PY(.42) + 60, 36, '#9aa', null, 0, 'center', pr(t, C.higher, C.higher + .4));
  ctx.save(); ctx.shadowColor = '#ff4a6a'; ctx.shadowBlur = 24; curve(NEW, E.io(pr(t, C.higher + .2, C.worse + 1)), '#ff4a6a', 14); ctx.restore();
  if (t > C.worse) pill('높을수록 더 크게 다침', 540, 1440, pop(t, C.worse + .4), '#ff4a6a', 58, '#fff');
  txt('개념도', 950, 600, 30, '#7a8a9a', null, 0, 'right', pr(t, C.higher, C.higher + .4)); }
function speedo(x, y, r, v, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, r - 24, Math.PI * 1.75, Math.PI * 2); ctx.stroke(); const an = Math.PI + v / 120 * Math.PI; ctx.strokeStyle = INKC; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * (r - 30), Math.sin(an) * (r - 30)); ctx.stroke();
  txt(Math.round(v) + '', 0, -r * .3, 64, INKC, null); txt('km/h', 0, 46, 34, INKC, null); ctx.restore(); }
const MODE = t => t < S.study.start ? '3d' : t < S.strange.start ? 'study' : t < S.theory.start ? 'strange' : t < S.twist.start ? '3d' : t < S.clinic.start ? 'typo' : t < S.recount.start ? '3d' : t < S.outro.start ? 'recount' : '3d';
function overlays(t) {
  if (t < S.study.start) { if (t < C.nocount) { callout('32층', [-.2, BH - .2, 2.0], 760, 560, pop(t, .25), YEL, INKC, 56); if (t > 2.2) { check(820, 900, 60, pr(t, 2.2, 2.6)); pill('생존', 820, 1020, pop(t, 2.3), '#2f7f7c', 54, '#fff'); } }
    else GH.forEach((c, i) => { if (!c.g.visible || i % 2) return; const [x, y] = proj(...wp(c.g, 0, 1.2, 0)); txt('?', x, y, 90 * pop(t, C.nocount + .4 + i * .12), '#fff', '#000', 10); });
    if (t > C.ghosts) pill('세지 않은 고양이', 540, 1440, pop(t, C.ghosts + .1), '#2a2d33', 56, '#fff'); }
  if (t >= S.theory.start && t < S.twist.start) { if (t < C.rot) slam('다들 믿은 설명', 540, 620, 96, YEL, t, C.th + .1);
    if (t > C.rot && t < C.spd) { const r = pr(t, C.rot, C.rot + 1.6); ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(540, 900, 260, -2.4, -2.4 + 4.2 * r); ctx.stroke(); ctx.restore(); if (t > C.feet) pill('발부터 착지', 540, 1440, pop(t, C.feet + .2), '#fff', 58); }
    if (t > C.spd && t < C.relax) { const v = 100 * E.out(pr(t, C.spd + .2, C.cap + .3)); speedo(540, 1500, 150, v, pop(t, C.spd)); if (t > C.cap) pill('더 안 빨라짐', 820, 1660 - 280, pop(t, C.cap + .3), YEL, 48); }
    if (t > C.relax) { pill('긴장 풀기', 260, 560, pop(t, C.relax + .1), '#fff', 52); if (t > C.spread) { arrow(380, 900, 150, 900, pr(t, C.spread + .3, C.spread + .7), YEL, 12); arrow(700, 900, 930, 900, pr(t, C.spread + .3, C.spread + .7), YEL, 12); pill('몸을 넓게 = 낙하산?', 540, 1440, pop(t, C.spread + .4), YEL, 56); } } }
  if (inClin(t)) { if (t < C.dead) { pill('병원에 온 고양이만', 540, 1440, pop(t, C.vet + .3), '#2f8f8a', 58, '#fff'); if (t > C.all) { const n = Math.min(132, Math.floor(132 * E.out(pr(t, C.all + .5, C.vet + 1.6)))); panel(860, 560, 300, 170, pop(t, C.all + .3)); if (t > C.all + .3) { txt('기록', 0, -30, 40, INKC, null); txt(n + '마리', 0, 46, 64, RED, null); ctx.restore(); } } }
    else { const [gx, gy] = proj(CX - 4.5, 1.4, 3.6); pill('병원에 못 온 고양이', Math.max(gx, 270), gy - 180, pop(t, C.dead + .5), '#2a2d33', 50, '#fff');
      if (t > C.nocome) { const [dx, dy] = proj(CX - .3, 1, .2); arrow(gx + 80, gy, dx - 60, dy, pr(t, C.nocome + .2, C.nocome + .8), '#9aa3ad', 10); xMark((gx + dx) / 2 + 10, (gy + dy) / 2, 50, pr(t, C.nocome + .8, C.nocome + 1.1)); }
      if (t > C.nostat) pill('통계 밖', 540, 1440, pop(t, C.nostat + .2), RED, 64, '#fff'); } }
  if (t >= S.outro.start) { if (t > C.o3) { const [x, y] = proj(...wp(hero.g, 0, 1.3, 0)); pill('센 고양이', x, y - 40, pop(t, C.o3 + .3), '#2f7f7c', 48, '#fff'); }
    if (t > C.o4) slam('통계의 착각', 540, 1440, 120, YEL, t, C.o4 + .4); }
}
function band(t, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '40px Jua'; const s = '높이 떨어진 고양이의 진실', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 118, w, 64, 32); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(s, 540, 164); ctx.restore(); }
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(10,15,30,.5)'); g.addColorStop(1, 'rgba(10,15,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const TE = C.nocount; const ta = t < TE ? 1 - pr(t, TE - .3, TE) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 과학', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt('높이 떨어질수록 산다?', 540, 350, 92, YEL, '#000', 12, 'center', ta); }
  band(t, t > TE && t < S.outro.start ? pr(t, TE, TE + .3) : 0);
  const T = [[S.study.start, S.strange.start, '1987 뉴욕'], [S.strange.start, S.theory.start, '이상한 결과'], [S.theory.start, S.twist.start, '다들 믿은 설명'], [S.clinic.start, S.recount.start, '빠진 고양이'], [S.recount.start, S.outro.start, '다시 세 보니']];
  T.forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  if (t > TE) txt('출처: 미국수의사회지 JAVMA(1987), 사이언티픽 아메리칸, J Feline Med Surg(2004)', 540, 1700, 24, '#fff', '#000', 5); }
function flashes(t) { [S.study.start, S.strange.start, S.theory.start, S.twist.start, S.clinic.start, S.recount.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .7})`; ctx.fillRect(0, 0, W, H); } }); }
const capOn = t => !((t >= S.twist.start && t < S.clinic.start) || t >= C.o4 + .3);
function draw(t) { state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = MODE(t);
  if (md == '3d') render3(); else ({ study: studyScreen, strange: strangeScreen, typo: typoScreen, recount: recountScreen })[md](t);
  grade(); if (md == '3d') overlays(t); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
