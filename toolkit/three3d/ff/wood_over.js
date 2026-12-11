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
function clockFace(x, y, r, min, a, col = '#fff', label = '') { if (a <= 0) return; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = col; ctx.strokeStyle = INKC; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(232,70,58,.35)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 10, -Math.PI / 2, -Math.PI / 2 + min / 60 * Math.PI * 2); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(Math.sin(an) * (r - 14), -Math.cos(an) * (r - 14)); ctx.lineTo(Math.sin(an) * (r - 30), -Math.cos(an) * (r - 30)); ctx.stroke(); }
  const an = min / 60 * Math.PI * 2; ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(an) * (r - 40), -Math.cos(an) * (r - 40)); ctx.stroke();
  ctx.restore(); if (label) txt(label, x, y + r * k + 80, 76, YEL, '#000', 10, 'center', cl(a)); }
// ---------- woodpecker 2D helpers ----------
function birdHead2D(x, y, s, a = 1, showBrain = true, showSponge = false) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= cl(a); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = INKC;
  ctx.fillStyle = '#9aa0aa'; ctx.beginPath(); ctx.moveTo(-170, -20); ctx.lineTo(-420, 10); ctx.lineTo(-170, 45); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.ellipse(0, 0, 190, 160, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9302a'; ctx.beginPath(); ctx.ellipse(40, -140, 120, 40, .15, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1c1c24'; ctx.beginPath(); ctx.arc(-80, -40, 16, 0, 7); ctx.fill();
  if (showSponge) { ctx.fillStyle = '#f6d25a'; ctx.beginPath(); ctx.ellipse(-110, 20, 46, 70, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(160,110,0,.55)'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(-110 + ((i * 37) % 70) - 35, 20 + ((i * 53) % 110) - 55, 6, 0, 7); ctx.fill(); } }
  if (showBrain) { ctx.fillStyle = '#ff9ab8'; ctx.beginPath(); ctx.ellipse(40, 10, 90, 70, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#d0607f'; ctx.lineWidth = 5; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-20, k * 25); ctx.bezierCurveTo(10, k * 25 - 20, 50, k * 25 + 20, 100, k * 25); ctx.stroke(); } }
  ctx.restore(); }
function helmetIcon(x, y, s, a, col = '#3d8fd6') { if (a <= 0) return; const k = E.back(cl(a)) * s; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineWidth = 8; ctx.strokeStyle = INKC; ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(0, 20, 110, Math.PI, 0); ctx.lineTo(130, 40); ctx.lineTo(-110, 40); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(-20, -86, 40, 110); ctx.strokeRect(-20, -86, 40, 110); ctx.restore(); }
function hammerIcon(x, y, s, a, rot = -.5, soft = false) { if (a <= 0) return; const k = E.back(cl(a)) * s; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.lineWidth = 8; ctx.strokeStyle = INKC;
  ctx.fillStyle = '#a06a3a'; ctx.beginPath(); ctx.roundRect(-18, -20, 36, 260, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6e7480'; ctx.beginPath(); ctx.roundRect(-110, -80, 220, 80, 14); ctx.fill(); ctx.stroke();
  if (soft) { ctx.fillStyle = '#f6d25a'; ctx.beginPath(); ctx.roundRect(-150, -100, 70, 120, 20); ctx.fill(); ctx.stroke(); } ctx.restore(); }
function bar(x, y, w, h, col, a, label, val) { if (a <= 0) return; const hh = h * E.out(cl(a)); ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = INKC; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(x - w / 2, y - hh, w, hh, [14, 14, 0, 0]); ctx.fill(); ctx.stroke(); ctx.restore();
  if (label) txt(label, x, y + 60, 44, INKC, null, 0, 'center', cl(a * 2)); if (val && a > .6) txt(val, x, y - hh - 24, 48, INKC, null, 0, 'center', pr(a, .6, 1)); }
// --- belief: 천연 헬멧 (종이 콜라주) ---
function beliefScreen(t) { paperBg(t);
  const a = pop(t, S.belief.start + .05); tape(300, 360 + 60, 180, 46, -.2, '#f6e27a');
  if (t < C.res) {
    ctx.save(); ctx.translate(540, 760); ctx.rotate(-.03); ctx.scale(a, a); ctx.fillStyle = '#fbf9f4'; ctx.strokeStyle = INKC; ctx.lineWidth = 8; ctx.fillRect(-420, -330, 840, 640); ctx.strokeRect(-420, -330, 840, 640); ctx.restore();
    txt('다들 믿던 그림', 540, 500, 56, '#7a6a55', null, 0, 'center', cl(a));
    birdHead2D(600, 800, 1.15, a, true, t > C.sp);
    if (t > C.sp) { pill('스펀지 같은 뼈', 330, 1000, pop(t, C.sp + .3), '#f6d25a', 54); }
    if (t > C.helm) { helmetIcon(820, 520 + 40, .7, pop(t, C.helm + .1), '#3d8fd6'); pill('천연 헬멧?', 540, 1440, pop(t, C.helm + .5), '#3d8fd6', 64, '#fff'); }
    return; }
  // news clipping: helmet research
  const b = pop(t, C.res + .05); ctx.save(); ctx.translate(540, 780); ctx.rotate(.04); ctx.scale(b, b); ctx.fillStyle = '#f7f2e4'; ctx.strokeStyle = INKC; ctx.lineWidth = 8; ctx.fillRect(-400, -330, 800, 660); ctx.strokeRect(-400, -330, 800, 660);
  ctx.fillStyle = INKC; ctx.font = '64px Jua'; ctx.textAlign = 'center'; ctx.fillText('딱따구리를 본뜬', 0, -220); ctx.fillText('충격 흡수 헬멧', 0, -140); ctx.fillRect(-340, -105, 680, 6);
  [-60, -10, 40].forEach((yy, k) => { ctx.fillStyle = '#c9bfa8'; ctx.fillRect(-340, yy, k == 2 ? 380 : 680, 18); }); ctx.restore();
  helmetIcon(540, 1000, .95 * cl(b), b, '#e8463a'); birdHead2D(760, 960, .35, b, false, false);
  tape(780, 470, 170, 46, .25, '#f6e27a'); txt('연구', 300, 1060, 60, RED, '#000', 0, 'center', 0); }
// --- study: 초고속 카메라 (네온 실험실) ---
function birdSil(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = '#05070f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(0, 30, 50, 90, -.15, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(-10, -70, 42, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-40, -75); ctx.lineTo(-120, -65); ctx.lineTo(-40, -55); ctx.fill();
  ctx.beginPath(); ctx.moveTo(20, 100); ctx.lineTo(50, 190); ctx.lineTo(-10, 110); ctx.fill(); ctx.fillStyle = '#ff4a4a'; ctx.beginPath(); ctx.arc(5, -104, 20, Math.PI, 0); ctx.fill(); ctx.restore(); }
function studyScreen(t) { bg('#05070f', 'rgba(56,225,255,.1)', t);
  pill('2022 · 벨기에 안트베르펜대', 540, 470, pop(t, C.y22 + .05), '#38e1ff', 58, '#05070f');
  if (t < C.ant) { slam('2022', 540, 900, 220, '#38e1ff', t, C.y22 + .05); return; }
  if (t < C.sp3) { const a = pop(t, C.ant + .05); if (a > 0) { ctx.save(); ctx.translate(540, 880); ctx.scale(a, a); ctx.strokeStyle = '#38e1ff'; ctx.shadowColor = '#38e1ff'; ctx.shadowBlur = 20; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.roundRect(-300, -200, 600, 400, 30); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 110, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.stroke(); ctx.fillStyle = '#38e1ff'; ctx.fillRect(170, -250, 110, 50); ctx.restore();
      txt('초고속 촬영 준비', 540, 1160 - 60, 56, '#38e1ff', '#000', 6, 'center', cl(a)); } return; }
  if (t < C.cam) { const cols = ['#d8f6ff', '#d8f6ff', '#d8f6ff']; [[250, '유럽'], [540, '유럽'], [830, '북미']].forEach(([x, lab], i) => { const a = pop(t, C.sp3 + .2 + i * .3); if (a <= 0) return;
      ctx.save(); ctx.translate(x, 860); ctx.scale(a, a); ctx.fillStyle = 'rgba(56,225,255,.12)'; ctx.strokeStyle = '#38e1ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-125, -230, 250, 460, 24); ctx.fill(); ctx.stroke(); ctx.restore();
      birdSil(x, 840, .95 * cl(a), cols[i]); txt(lab, x, 1050, 46, '#38e1ff', '#000', 6, 'center', cl(a)); });
    pill('딱따구리 3종', 540, 1440, pop(t, C.sp3 + 1.1), YEL, 60); return; }
  // film strip
  const sx = -((t - C.cam) * 260) % 300; ctx.save(); ctx.fillStyle = '#1a1d26'; ctx.fillRect(0, 620, W, 470);
  ctx.fillStyle = '#05070f'; for (let x = sx - 300; x < W + 300; x += 60) { ctx.fillRect(x, 640, 34, 26); ctx.fillRect(x, 1045, 34, 26); }
  for (let k = -1; k < 5; k++) { const fx = sx + k * 300 + 40; ctx.fillStyle = '#cfe9d8'; ctx.fillRect(fx, 690, 260, 330); const ph = ((k + 10) % 4) / 4;
    ctx.fillStyle = '#8a5a36'; ctx.fillRect(fx, 690, 60, 330); birdSil(fx + 170 - ph * 30, 870, .75, '#1c1c24'); }
  ctx.restore();
  const n = Math.min(100, Math.floor(pr(t, C.cam + .3, C.cam + 2.0) * 100)); txt(n >= 100 ? '100번+' : n + '번', 540, 1440, 110, YEL, '#000', 10, 'center', pr(t, C.cam + .2, C.cam + .4));
  if (Math.floor(t * 2) % 2 == 0) { ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.arc(150, 560, 22, 0, 7); ctx.fill(); } txt('REC 초고속', 190, 576, 46, '#fff', '#000', 6, 'left'); }
// --- result: 흡수 없음 (데이터 화면) ---
function resultScreen(t) { bg('#f4efe6', 'rgba(31,36,48,.06)', t);
  if (t < C.ham) { const a0 = pr(t, S.result.start, S.result.start + .3);
    txt('부리가 받은 충격 vs 머리가 받은 충격', 540, 470, 50, INKC, null, 0, 'center', a0);
    txt('예상', 330, 560, 60, '#3d6fb6', null, 0, 'center', a0); txt('실제', 750, 560, 60, RED, null, 0, 'center', a0);
    ctx.save(); ctx.globalAlpha = a0; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(130, 1080); ctx.lineTo(950, 1080); ctx.moveTo(540, 600); ctx.lineTo(540, 1080); ctx.stroke(); ctx.restore();
    bar(250, 1080, 120, 400, '#9aa0aa', pop(t, S.result.start + .2, .6), '부리', ''); bar(410, 1080, 120, 130, '#3d6fb6', pop(t, S.result.start + .5, .6), '머리', '');
    bar(670, 1080, 120, 400, '#9aa0aa', pop(t, C.noabs, .6), '부리', ''); bar(830, 1080, 120, 385, RED, pop(t, C.noabs + .3, .8), '머리', '');
    if (t > C.noabs + .9) pill('거의 그대로', 750, 640, pop(t, C.noabs + .9), RED, 52, '#fff');
    if (t > S.result.start + .3) { const a = pop(t, S.result.start + 1.3, .3); if (a > 0) { ctx.save(); ctx.translate(540, 1500); ctx.rotate(-.08); ctx.scale(a, a); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.strokeRect(-230, -70, 460, 120); txt('정반대', 0, 20, 92, RED, null); ctx.restore(); } }
    txt('개념도', 950, 1640, 30, '#7a7a7a', null, 0, 'right', a0); return; }
  hammerIcon(540, 760, 1.4, pop(t, C.ham + .05), -.6); birdHead2D(540, 1020 + 40, .0, 0);
  slam('단단한 망치', 540, 1460, 120, INKC, t, C.ham + .4, '#fff'); burst(330, 640, 60 * pop(t, C.ham + .3), YEL, 10); }
// --- size: 크기 (스케일 비교) ---
function sizeScreen(t) { bg('#1d2a4a', 'rgba(255,255,255,.06)', t);
  if (t < C.sz) { slam('그럼 진짜 비밀은?', 540, 900, 110, '#fff', t, C.q2 + .05); return; }
  if (t < C.big) { slam('크기', 540, 520, 150, YEL, t, C.sz + .05);
    const a = pop(t, C.small - .3); if (a > 0) { ctx.save(); ctx.fillStyle = '#ff9ab8'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.ellipse(370, 930, 230 * a, 180 * a, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(840, 1010, 34 * a, 26 * a, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      txt('사람 뇌', 370, 1190 - 20, 56, '#fff', '#000', 8, 'center', cl(a)); txt('딱따구리 뇌', 840, 1100, 50, '#fff', '#000', 8, 'center', cl(a)); }
    if (t > C.small) pill('작을수록 강하다', 540, 1440, pop(t, C.small + .3), YEL, 60); txt('개념도', 950, 420 + 230, 30, '#9fb0cc', null, 0, 'right', 1); return; }
  // tolerance bars
  const a0 = pr(t, C.big, C.big + .3); txt('뇌가 견디는 충격', 540, 470, 60, '#fff', '#000', 8, 'center', a0);
  ctx.save(); ctx.globalAlpha = a0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(130, 1090); ctx.lineTo(950, 1090); ctx.stroke(); ctx.restore();
  bar(330, 1090, 200, 180, '#ff9ab8', pop(t, C.big + .2, .6), '', ''); txt('사람', 330, 1150, 50, '#fff', '#000', 8, 'center', a0); if (t > C.big + .6) pill('135배', 330, 860, pop(t, C.big + .6), '#fff', 50);
  bar(750, 1090, 200, 520, '#ff9ab8', pop(t, C.big + .8, .8), '', ''); txt('딱따구리', 750, 1150, 50, '#fff', '#000', 8, 'center', a0); if (t > C.big + 1.5) pill('훨씬 큼', 750, 530, pop(t, C.big + 1.5), YEL, 50);
  if (t > C.conc) { const y = 1090 - 260; ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = YEL; ctx.lineWidth = 7; ctx.globalAlpha = pr(t, C.conc, C.conc + .4); ctx.beginPath(); ctx.moveTo(120, y); ctx.lineTo(960, y); ctx.stroke(); ctx.restore();
    txt('실제 쪼는 충격', 200, y - 24, 40, YEL, '#000', 6, 'left', pr(t, C.conc, C.conc + .4)); }
  if (t > C.x2) { arrow(950, 1090 - 270, 950, 1090 - 520, pr(t, C.x2 + .3, C.x2 + .9), RED, 14); slam('속도 2배면 위험', 540, 1440, 96, RED, t, C.x2 + .5, '#000'); }
  txt('개념도', 950, 420 - 20 + 300 + 1000, 0, '#9fb0cc', null, 0, 'right', 0); }
// --- 3D overlays ---
const MODE = t => t < S.belief.start ? '3d' : t < S.twist.start ? 'belief' : t < S.study.start ? 'typo' : t < S.result.start ? 'study' : t < S.hammer.start ? 'result' : t < S.size.start ? '3d' : t < S.outro.start ? 'size' : '3d';
function impactRing(t) { const ph = (t * peckRate) % 1; if (ph > .5 && ph < .75) { const [x, y] = proj(0, 3.52, .76); ctx.save(); ctx.globalAlpha = 1 - (ph - .5) * 4; ctx.strokeStyle = YEL; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, 30 + (ph - .5) * 400, 0, 7); ctx.stroke(); ctx.restore(); } }
function overlays(t) {
  if (t < S.why.start) { impactRing(t);
    if (t > C.h0 && t < C.bird) { const a = pop(t, C.h0 + .1); panel(540, 1470, 520, 200, a, 'rgba(255,255,255,.96)'); if (a > 0) { txt('충격', 0, -30, 40, INKC, null); txt('중력 × 135', 0, 60, 76, RED, null); ctx.restore(); } }
    if (t > C.man && t < C.bird) pill('사람 뇌진탕 기준', 540, 1640, pop(t, C.man + .2), RED, 46, '#fff');
    if (t > C.bird + .3) callout('딱따구리', [0, 3.0, 1.3], 820, 520, pop(t, C.bird + .3), YEL, INKC, 50);
    if (t > C.day) pill('하루 종일 쪼기', 540, 1440, pop(t, C.day + .2), '#fff', 56); }
  if (t >= S.why.start && t < S.belief.start) { impactRing(t); [[300, 620, 0], [800, 560, .3], [620, 460, .6]].forEach(([x, y, d]) => txt('?', x, y, 140, YEL, '#000', 12, 'center', pop(t, C.why + .3 + d)));
    if (t > C.why + .8) pill('뇌는 멀쩡', 540, 1440, pop(t, C.why + .8), '#2f7f7c', 60, '#fff'); }
  if (t >= S.hammer.start && t < S.size.start) {
    if (t < C.spon) slam('흡수하면 더 좋지 않나?', 540, 560, 76, '#fff', t, C.q + .1);
    else { callout('단단한 망치', wp(hamA, -2.2, .4, 0), 260, 520, pop(t, C.spon + .2), '#fff', INKC, 46); callout('스펀지 망치', wp(hamB, -2.2, .4, 0), 820, 620, pop(t, C.spon + .6), '#f6d25a', INKC, 46); }
    if (t > C.spon + 1.2 && t < C.hard) pill('힘이 샌다', 540, 1440, pop(t, C.spon + 1.2), '#fff', 58);
    if (t > C.hard) { pill('더 세게 내리쳐야', 540, 1440, pop(t, C.hard + .2), RED, 60, '#fff'); } }
  if (t >= S.outro.start) {
    if (t > C.o2 && t < C.o3 + .2) { xMark(800, 620, 90, pr(t, C.o2 + .1, C.o2 + .4)); helmetIcon(800, 620, .55, 1, '#3d8fd6'); xMark(800, 620, 90, pr(t, C.o2 + .1, C.o2 + .4)); }
    if (t > C.o3) callout('작은 뇌', wp(brain, 0, 0, 0), 300, 640, pop(t, C.o3 + .1), '#ff9ab8', INKC, 60);
    if (t > C.o3 + .9) slam('답은 작은 뇌', 540, 1450, 120, YEL, t, C.o3 + .9); } }
function band(t, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '40px Jua'; const s = '딱따구리 뇌진탕의 진실', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 118, w, 64, 32); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(s, 540, 164); ctx.restore(); }
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(10,15,30,.5)'); g.addColorStop(1, 'rgba(10,15,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const TE = C.bird; const ta = t < TE ? 1 - pr(t, TE - .3, TE) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 과학', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt(t < TE ? '딱따구리는 왜 멀쩡할까?' : '헬멧은 없었다', 540, 350, 92, YEL, '#000', 12, 'center', ta); }
  band(t, t > TE && t < S.outro.start ? pr(t, TE, TE + .3) : 0);
  const T = [[S.why.start, S.belief.start, '왜 멀쩡할까'], [S.belief.start, S.twist.start, '다들 믿던 것'], [S.study.start, S.result.start, '초고속 촬영'], [S.result.start, S.hammer.start, '실험 결과'], [S.hammer.start, S.size.start, '망치로 생각하기'], [S.size.start, S.outro.start, '진짜 비밀']];
  T.forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  if (t > TE) txt('출처: 커런트 바이올로지(2022, 안트베르펜대), 사이언티픽 아메리칸, 스미스소니언, 사이언스데일리, 피직스 투데이', 540, 1700, 22, '#fff', '#000', 5); }
function flashes(t) { [S.why.start, S.belief.start, S.twist.start, S.study.start, S.result.start, S.hammer.start, S.size.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .7})`; ctx.fillRect(0, 0, W, H); } }); }
const capOn = t => !((t >= S.twist.start && t < S.study.start) || t >= C.o3 + .8);
function draw(t) { state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = MODE(t);
  if (md == '3d') render3(); else ({ belief: beliefScreen, typo: typoScreen, study: studyScreen, result: resultScreen, size: sizeScreen })[md](t);
  grade(); if (md == '3d') overlays(t); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
