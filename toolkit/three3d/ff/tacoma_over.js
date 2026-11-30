// ================= 타코마 다리 2D 화면 · 오버레이 =================
const RED = '#e8463a', NAVY = '#14203a', INKC = '#1f2430', TEAL = '#2f7f7c', ORG = '#ff9a3c', CYAN = '#38e1ff';
function bg(col = NAVY, gridc = 'rgba(255,255,255,.06)', t = 0) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = gridc; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = (t * 30) % 60; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
function slam(text, x, y, size, col, t, t0, stroke = '#000') { if (t < t0) return; const p = pr(t, t0, t0 + .22); const k = 1 + 1.4 * (1 - E.out(p)); const sh = p < 1 ? 0 : Math.max(0, 1 - (t - t0 - .22) * 5) * 8 * Math.sin(t * 90);
  ctx.save(); ctx.translate(x + sh, y); ctx.scale(k, k); txt(text, 0, 0, size, col, stroke, size * .12, 'center', cl(p * 2)); ctx.restore(); }
function stamp(text, x, y, a, col = RED, size = 90) { if (a <= 0) return; const k = 1 + 1.5 * (1 - E.out(cl(a))); ctx.save(); ctx.translate(x, y); ctx.rotate(-.12); ctx.scale(k, k); ctx.globalAlpha = cl(a * 2); ctx.font = `${size}px Jua`; const w = ctx.measureText(text).width + 70; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillRect(-w / 2, -size * .8, w, size * 1.6); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * .8, w, size * 1.6); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); }
function paperCard(x, y, w, h, rot, a, fill = '#fbf6ea') { if (a <= 0) return false; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); ctx.fillStyle = fill; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = 'rgba(31,36,48,.5)'; ctx.lineWidth = 3; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(240,210,120,.75)'; ctx.fillRect(-50, -h / 2 - 18, 100, 34); return true; }
function wave(x0, x1, y, amp, per, ph, col, lw = 10) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); for (let x = x0; x <= x1; x += 4) { const yy = y + amp * Math.sin((x - x0) / per * 6.283 + ph); x == x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); ctx.restore(); }
function miniBridge(x, y, s, tw) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.lineCap = 'round';
  [-150, 150].forEach(tx => { ctx.beginPath(); ctx.moveTo(tx, 60); ctx.lineTo(tx, -80); ctx.stroke(); }); ctx.beginPath(); ctx.moveTo(-220, 0); ctx.quadraticCurveTo(-185, -70, -150, -80); ctx.quadraticCurveTo(0, 40, 150, -80); ctx.quadraticCurveTo(185, -70, 220, 0); ctx.stroke();
  ctx.fillStyle = '#5f7f6a'; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const xx = -220 + i * 11, th = Math.abs(xx) < 150 ? tw * Math.sin((xx + 150) / 300 * 6.283) : 0; ctx.lineTo(xx, 10 - 12 * Math.cos(th) - 0); } for (let i = 40; i >= 0; i--) { const xx = -220 + i * 11, th = Math.abs(xx) < 150 ? tw * Math.sin((xx + 150) / 300 * 6.283) : 0; ctx.lineTo(xx, 10 + 12 * Math.cos(th) * (th > 0 ? -1 : 1) + 14 * Math.sin(Math.abs(th))); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7fb3d0'; ctx.fillRect(-240, 60, 480, 30); ctx.restore(); }
// ---------- myth: textbook collage ----------
function bookScreen(t) { const t0 = S.myth.start; ctx.fillStyle = '#e9dcc0'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 300; i++) ctx.fillRect((i * 97) % W, (i * 173) % H, 4, 4);
  const a = pop(t, t0 + .05, .45); if (a > 0) { const k = E.back(cl(a)); ctx.save(); ctx.translate(540, 760); ctx.scale(k, k); ctx.rotate(-.03);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-470, -330, 960, 680); ctx.fillStyle = '#7a3a2a'; ctx.fillRect(-485, -345, 970, 690); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-465, -325, 455, 650); ctx.fillRect(10, -325, 455, 650);
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -325); ctx.lineTo(0, 325); ctx.stroke();
    txt('물리 교과서', -238, -250, 54, INKC, null); miniBridge(-238, -40, .85, .5 * Math.sin(t * 3)); txt('흔들리는 다리', -238, 120, 38, '#7a6a5a', null);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(31,36,48,.18)'; ctx.fillRect(-420, 170 + i * 36, 360 - (i == 3 ? 140 : 0), 14); }
    txt('제○장 공진', 238, -250, 50, '#7a3a2a', null);
    const sync = pr(t, C.beat, C.beat + 2.2), ph2 = lerp(2.4, 0, E.io(sync));
    wave(50, 430, -120, 40, 120, t * 4, '#3d8fd6', 9); txt('바람의 박자', 238, -40, 36, '#3d8fd6', null);
    wave(50, 430, 50, 40, 120, t * 4 + ph2, RED, 9); txt('다리의 박자', 238, 130, 36, RED, null);
    if (t > C.beat + 2.2) { txt('딱 맞음!', 238, 230, 54, TEAL, null); } ctx.restore(); }
  if (t > C.reso) { slam('공진?', 540, 1460, 150, YEL, t, C.reso + .05); } }
// ---------- probe: investigation report ----------
function probeScreen(t) { const t0 = S.probe.start; ctx.fillStyle = '#e9dcc0'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 300; i++) ctx.fillRect((i * 97) % W, (i * 173) % H, 4, 4);
  if (paperCard(540, 760, 760, 860, .02, pop(t, t0 + .05, .45))) { txt('붕괴 조사 보고서', 0, -330, 64, INKC, null); ctx.fillStyle = INKC; ctx.fillRect(-300, -290, 600, 6);
    [['원인 후보', -200], ['① 공진', -90], ['② ???', 30]].forEach(([s, y], i) => txt(s, -280, y, i ? 60 : 44, i ? INKC : '#7a6a5a', null, 0, 'left'));
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(31,36,48,.15)'; ctx.fillRect(-280, 120 + i * 50, 520 - (i == 3 ? 200 : 0), 18); }
    if (t > C.low) { ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; const p = E.out(pr(t, C.low + .1, C.low + .5)); ctx.beginPath(); ctx.moveTo(-290, -110); ctx.lineTo(-290 + 260 * p, -110); ctx.stroke(); }
    ctx.restore(); }
  stamp('가능성 낮음', 600, 1000, pr(t, C.low + .6, C.low + .9), RED, 84); }
// ---------- swing analogy ----------
function swingScreen(t) { const t0 = S.swing.start; ctx.fillStyle = '#efe6d2'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 300; i++) ctx.fillRect((i * 97) % W, (i * 173) % H, 4, 4);
  ctx.fillStyle = '#8bbf6a'; ctx.fillRect(0, 1060, W, 900);
  const px = 540, py = 420, Lr = 520; const A = lerp(.12, 1.0, E.io(pr(t, t0 + .2, S.outro.start - .2))), ang = A * Math.sin((t - t0) * 2 * Math.PI * .75);
  // frame
  ctx.strokeStyle = INKC; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.fillStyle = '#b5652e';
  [[-1], [1]].forEach(([s]) => { ctx.beginPath(); ctx.moveTo(px + s * 120, py); ctx.lineTo(px + s * 330, 1080); ctx.stroke(); ctx.strokeStyle = '#b5652e'; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = INKC; ctx.lineWidth = 14; });
  ctx.beginPath(); ctx.moveTo(px - 200, py); ctx.lineTo(px + 200, py); ctx.stroke();
  // trail arcs
  ctx.save(); ctx.globalAlpha = .35; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.setLineDash([18, 16]); ctx.beginPath(); ctx.arc(px, py, Lr, Math.PI / 2 - A, Math.PI / 2 + A); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(px, py); ctx.rotate(-ang); ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 6; [-50, 50].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, Lr); ctx.stroke(); });
  ctx.fillStyle = '#b5652e'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-80, Lr - 10, 160, 26, 8); ctx.fill(); ctx.stroke();
  // kid pumping: legs forward/back with swing phase
  const legs = Math.cos((t - t0) * 2 * Math.PI * .75) * .9; const sk = '#f3dcc6';
  ctx.save(); ctx.translate(0, Lr - 10); ctx.lineWidth = 8; ctx.strokeStyle = INKC; ctx.fillStyle = '#2b2a35'; ctx.save(); ctx.rotate(-1.2 + legs); ctx.beginPath(); ctx.roundRect(-14, 0, 28, 110, 12); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#e8463a'; ctx.beginPath(); ctx.roundRect(-46, -140, 92, 140, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = sk; ctx.beginPath(); ctx.arc(0, -195, 56, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INKC; [-18, 18].forEach(d => { ctx.beginPath(); ctx.arc(d, -198, 6, 0, 7); ctx.fill(); }); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -180, 16, .2, Math.PI - .2); ctx.stroke();
  ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.ellipse(0, -235, 56, 26, 0, Math.PI, 0); ctx.fill(); ctx.restore(); ctx.restore();
  // height meter
  const hgt = 1 - Math.cos(A); ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(70, 1480, 940, 64, 20); ctx.fill(); ctx.fillStyle = YEL; ctx.beginPath(); ctx.roundRect(80, 1490, 920 * cl(.06 + hgt * 2.1), 44, 14); ctx.fill(); ctx.restore(); txt('흔들림 크기', 540, 1462, 42, '#fff', '#000', 7);
  if (t > C.higher + .3) slam('점점 더 크게!', 540, 1050, 96, YEL, t, C.higher + .3); }
function sizeArrow(a3, b3, a, label) { if (a <= 0) return; const [ax, ay] = proj(...a3), [bx, by] = proj(...b3); const p = E.out(cl(a)); const ex = lerp(ax, bx, p), ey = lerp(ay, by, p); ctx.save(); ctx.lineCap = 'round';
  [['#1f2430', 12], [YEL, 6]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke(); }); ctx.restore(); if (label && a > .8) pill(label, (ax + bx) / 2 + 100, (ay + by) / 2, pop(a, .8, .2), YEL, 48); }
// ---------- overlays on 3D ----------
function clockIcon(x, y, a, t, t0) { if (a <= 0) return; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#fbf9f4'; ctx.strokeStyle = INKC; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.fill(); ctx.stroke();
  const sw = cl((t - t0) / 1.8); ctx.fillStyle = 'rgba(232,70,58,.35)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 70, -Math.PI / 2, -Math.PI / 2 + sw * 6.283); ctx.closePath(); ctx.fill();
  ctx.lineCap = 'round'; ctx.lineWidth = 8; const an = -Math.PI / 2 + sw * 6.283; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * 60, Math.sin(an) * 60); ctx.stroke(); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-Math.PI / 2 + sw * .52) * 38, Math.sin(-Math.PI / 2 + sw * .52) * 38); ctx.stroke(); ctx.restore(); }
function windArrows(t, a, y0 = 520, n = 5, col = '#ffffff') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < n; i++) { const y = y0 + i * 110, x = ((t * 520 + i * 260) % 1400) - 200; ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 140, y); ctx.quadraticCurveTo(x - 70, y - 24, x, y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 20, y - 16); ctx.lineTo(x, y); ctx.lineTo(x - 22, y + 14); ctx.stroke(); } ctx.restore(); }
function vbar(x, yTop, yBot, a, label, col) { if (a <= 0) return; const p = E.out(cl(a)); const ye = lerp(yBot, yTop, p); ctx.save(); ctx.lineCap = 'round'; [['#000', 18], [col, 9]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, yBot); ctx.lineTo(x, ye); ctx.moveTo(x - 26, yBot); ctx.lineTo(x + 26, yBot); ctx.moveTo(x - 26, ye); ctx.lineTo(x + 26, ye); ctx.stroke(); }); ctx.restore(); if (a > .7) pill(label, x + (x > 540 ? -150 : 150), (ye + yBot) / 2, pop(a, .7, .25), col, 58, INKC); }
function overlays(t, md) {
  const hook = t < C.rewind, when = !hook && t < S.twistup.start, tw = t >= S.twistup.start && t < S.myth.start, out = t >= S.outro.start;
  if (md == 'bridge') {
    if (hook) { windArrows(t, .55 * pr(t, .2, .8), 620, 4); if (t > C.twisty) {} if (t > 2.2) slam('시속 60km', 540, 760, 130, YEL, t, 2.2); }
    if (when) { callout('세계 3위 현수교', [-HALF, 20, 0], 330, 620, pop(t, C.third + .1), YEL, INKC, 46); pill('1940년 7월 개통', 540, 1450, pop(t, C.when + .6), '#fff', 46); }
    if (tw) { windArrows(t, .45, 560, 4);
      if (t > C.twisty && t < C.deg45) callout('꽈배기처럼 비틀림', deckPt(-HALF / 2, DW / 2, t), 700, 640, pop(t, C.twisty + .2), '#fff', INKC, 46);
      if (t > C.deg45 && t < C.hour) slam('45°', 760, 700, 170, YEL, t, C.deg45 + .2);
      if (t > C.hour && t < C.m180) { clockIcon(540, 1450, pop(t, C.hour + .1), t, C.hour + .2); txt('약 1시간', 540, 1600, 54, '#fff', '#000', 8, 'center', pop(t, C.hour + .3)); }
      if (t > C.m180 && t < C.fall) { sizeArrow([-CUT, DY + 1.2, 0], [CUT, DY + 1.2, 0], pr(t, C.m180 + .1, C.m180 + .7), '180m'); }
      if (t > C.fall + .9) slam('풍덩!', 540, 760, 150, '#fff', t, C.fall + .9, '#1f2430'); }
    if (out) { ctx.fillStyle = 'rgba(14,10,24,.32)'; ctx.fillRect(0, 520, W, 640);
      if (t > C.o2) { slam('5.2m', 540, 830, 240, YEL, t, C.o3 + .05); pill('7.6m → 2.4m', 540, 1000, pop(t, C.o2 + .1), '#fff', 52); } } }
  if (md == 'xs') { const thin = t >= C.thin, fl = t >= S.flutter.start;
    if (!fl) { const [, yT] = proj(400, 9, SW / 2 + .2), [, yB7] = proj(400, 9 - 7.6, SW / 2 + .2), [, yB2] = proj(400, 9 - 2.6, SW / 2 + .2);
      const [xr] = proj(400 + SLEN / 2, 9, SW / 2 + .2);
      if (!thin) { vbar(Math.min(980, xr + 60), yT, yB7, pr(t, C.orig + .3, C.orig + .9), '7.6m', YEL); if (t > C.truss) callout('철골 뼈대(트러스)', [400 - 3, 9 - 4, SW / 2 + .2], 300, 520, pop(t, C.truss + .1), '#fff', INKC, 46); }
      else { vbar(Math.min(980, xr + 60), yT, yB2, pr(t, C.thin + .9, C.thin + 1.4), '2.4m', RED); callout('얇은 철판', [400 - 3, 9 - 1.3, SW / 2 + .2], 300, 520, pop(t, C.thin + .8), RED, '#fff', 48); }
      if (t > C.money && t < C.thin + .6) pill('공사비 절약', 540, 1450, pop(t, C.money + .1), YEL, 50);
      if (thin) txt('사람 키 1.8m', ...proj(400 - 3, 9 + 2.4, 1.5), 36, '#fff', '#000', 6, 'center', pop(t, C.thin + 1.6)); }
    else { const A = lerp(.03, .62, E.io(pr(t, C.self - .4, S.swing.start - .3))); windArrows(t, .8, 760, 6, CYAN);
      txt('단면을 옆에서 보면', 540, 520, 46, '#fff', '#000', 7, 'center', pop(t, S.flutter.start + .2));
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(70, 1480, 940, 64, 20); ctx.fill(); ctx.fillStyle = ORG; ctx.beginPath(); ctx.roundRect(80, 1490, 920 * cl(.04 + A * 1.55), 44, 14); ctx.fill(); ctx.restore(); txt('바람에서 빨아들인 힘', 540, 1462, 42, '#fff', '#000', 7, 'center', pop(t, C.suck));
      if (t > C.self) pill('비틀림 → 힘↑ → 비틀림↑', 540, 1080, pop(t, C.suck + .2), YEL, 46); } } }
function grade(t, md) { const g = ctx.createRadialGradient(540, 960, 520, 540, 960, 1250); g.addColorStop(0, 'rgba(40,20,60,0)'); g.addColorStop(1, 'rgba(40,20,60,.38)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (md == 'bridge' && t >= C.rewind && t < S.twistup.start) { ctx.fillStyle = 'rgba(160,120,60,.16)'; ctx.fillRect(0, 0, W, H); }
  if (md == 'bridge' && t >= C.fall && t < S.myth.start) { ctx.fillStyle = `rgba(40,20,60,${.2 * pr(t, C.fall, C.fall + 1)})`; ctx.fillRect(0, 0, W, H); } }
const TAGS = () => [[C.rewind, S.twistup.start, '1940년, 미국 타코마 해협'], [S.twistup.start, S.myth.start, '1940년 11월 7일 아침'], [S.myth.start, S.twist.start, '오래된 설명'], [S.probe.start, S.design.start, '사고 뒤 조사'], [S.design.start, S.flutter.start, '다리 단면 비교'], [S.flutter.start, S.swing.start, '스스로 커지는 비틀림'], [S.swing.start, S.outro.start, '그네와 같은 원리']];
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(5,8,15,.55)'); g.addColorStop(1, 'rgba(5,8,15,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const ta = t < C.rewind ? 1 - pr(t, C.rewind - .3, C.rewind) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 사건', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt('타코마 다리 붕괴', 540, 350, 104, YEL, '#000', 12, 'center', ta); }
  const ba = t > C.rewind && t < S.outro.start ? pr(t, C.rewind, C.rewind + .4) * (1 - pr(t, S.outro.start - .3, S.outro.start)) : 0;
  if (ba > 0) { ctx.save(); ctx.globalAlpha = ba; ctx.font = '40px Jua'; const s = '타코마 다리 붕괴의 진짜 원인', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 120, w, 62, 31); ctx.fill(); ctx.restore(); txt(s, 540, 165, 40, '#fff', null, 0, 'center', ba); }
  TAGS().forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  const g2 = ctx.createLinearGradient(0, 1100, 0, 1920); g2.addColorStop(0, 'rgba(10,15,30,0)'); g2.addColorStop(1, 'rgba(10,15,30,.45)'); ctx.fillStyle = g2; ctx.fillRect(0, 1100, W, 820);
  txt('출처: 워싱턴주 교통부(WSDOT), 미국물리학회(APS), 브리태니커 · 장면은 설명용 그래픽', 540, 1700, 27, '#fff', '#000', 5); }
function flashes(t) { const fl = pr(t, C.rewind - .25, C.rewind) * (1 - pr(t, C.rewind, C.rewind + .35)); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  if (t > C.rewind - .6 && t < C.rewind + .45) txt('◀◀', 540, 900, 160, '#fff', '#000', 12, 'center', pr(t, C.rewind - .6, C.rewind - .3) * (1 - pr(t, C.rewind, C.rewind + .45)));
  [S.twistup.start, S.myth.start, S.twist.start, S.probe.start, S.design.start, S.flutter.start, S.swing.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .7})`; ctx.fillRect(0, 0, W, H); } }); }
const capOn = t => !(t >= S.twist.start && t < S.probe.start);
function draw(t) { const st = state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = st.md;
  if (md == 'bridge' || md == 'xs') render3(); else if (md == 'book') bookScreen(t); else if (md == 'probe') probeScreen(t); else if (md == 'swing') swingScreen(t);
  else if (md == 'typo') { bg('#2457d6', 'rgba(255,255,255,.08)', t); slam('그런데 말이죠', 540, 960, 150, '#fff', t, S.twist.start + .02); }
  grade(t, md); overlays(t, md); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
