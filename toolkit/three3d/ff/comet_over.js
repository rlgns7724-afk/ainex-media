// ================= 코멧 2D 화면 · 오버레이 =================
const RED = '#e8463a', NAVY = '#14203a', INKC = '#1f2430', TEAL = '#2f7f7c', SEA = '#a9d3ea', LAND = '#efe2c4';
function bg(col = NAVY, gridc = 'rgba(255,255,255,.06)', t = 0) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = gridc; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = (t * 30) % 60; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
function slam(text, x, y, size, col, t, t0, stroke = '#000') { if (t < t0) return; const p = pr(t, t0, t0 + .22); const k = 1 + 1.4 * (1 - E.out(p)); const sh = p < 1 ? 0 : Math.max(0, 1 - (t - t0 - .22) * 5) * 8 * Math.sin(t * 90);
  ctx.save(); ctx.translate(x + sh, y); ctx.scale(k, k); txt(text, 0, 0, size, col, stroke, size * .12, 'center', cl(p * 2)); ctx.restore(); }
function stamp(text, x, y, a, col = RED, size = 90) { if (a <= 0) return; const k = 1 + 1.5 * (1 - E.out(cl(a))); ctx.save(); ctx.translate(x, y); ctx.rotate(-.08); ctx.scale(k, k); ctx.globalAlpha = cl(a * 2); ctx.font = `${size}px Jua`; const w = ctx.measureText(text).width + 70; ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.fillRect(-w / 2, -size * .8, w, size * 1.6); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * .8, w, size * 1.6); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); }
function paper(col = '#e9dcc0') { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 300; i++) ctx.fillRect((i * 97) % W, (i * 173) % H, 4, 4); }
function planeIcon(x, y, ang, s, col = '#fff') { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath();
  ctx.moveTo(46, 0); ctx.quadraticCurveTo(40, -8, 24, -8); ctx.lineTo(6, -8); ctx.lineTo(-14, -46); ctx.lineTo(-24, -46); ctx.lineTo(-12, -8); ctx.lineTo(-32, -8); ctx.lineTo(-42, -22); ctx.lineTo(-48, -22); ctx.lineTo(-42, 0);
  ctx.lineTo(-48, 22); ctx.lineTo(-42, 22); ctx.lineTo(-32, 8); ctx.lineTo(-12, 8); ctx.lineTo(-24, 46); ctx.lineTo(-14, 46); ctx.lineTo(6, 8); ctx.lineTo(24, 8); ctx.quadraticCurveTo(40, 8, 46, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function burst(x, y, t, t0, r = 70) { const p = pr(t, t0, t0 + .5); if (t < t0) return; ctx.save(); ctx.translate(x, y); const k = E.back(p); ctx.scale(k, k); ctx.fillStyle = '#ffb020'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, rr = i % 2 ? r * .5 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = RED; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .2, rr = i % 2 ? r * .25 : r * .5; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
// ---------- map ----------
const LP = (lon, lat) => [90 + (lon - 6) * 70, 400 + (47.5 - lat) * 64];
const ITALY = [[7.0, 43.8], [7.6, 44.1], [8.8, 44.4], [9.8, 44.1], [10.3, 43.9], [10.5, 43.3], [11.1, 42.4], [12.0, 41.9], [12.9, 41.3], [13.8, 41.2], [14.3, 40.8], [15.0, 40.2], [15.7, 39.9], [15.8, 39.0], [15.65, 38.0], [16.1, 38.0], [16.6, 38.4], [17.1, 39.0], [17.0, 39.5], [16.5, 39.8], [16.9, 40.4], [17.9, 40.3], [18.5, 40.1], [18.3, 40.6], [17.2, 40.9], [16.0, 41.4], [15.9, 41.9], [14.5, 42.3], [13.6, 43.5], [12.4, 44.2], [12.3, 45.0], [13.7, 45.7], [13.2, 46.4], [12.0, 47.0], [10.5, 46.8], [9.0, 46.4], [7.0, 45.9], [6.8, 45.0]];
const SICILY = [[12.4, 37.9], [13.3, 38.2], [15.6, 38.3], [15.1, 37.3], [15.0, 36.7], [12.4, 37.6]], CORS = [[8.6, 42.9], [9.4, 43.0], [9.5, 42.1], [9.2, 41.4], [8.6, 41.8]], SARD = [[8.2, 41.0], [9.6, 41.1], [9.7, 39.3], [9.0, 39.0], [8.4, 39.0], [8.5, 40.3]];
const ROME = LP(12.5, 41.9), ELBA = LP(10.25, 42.78), CR1 = LP(10.3, 42.62), NAP = LP(14.25, 40.85), CR2 = LP(14.1, 40.45);
function poly(P, fill) { ctx.beginPath(); P.forEach(([lo, la], i) => { const [x, y] = LP(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.stroke(); }
function route(A, B, p, col) { if (p <= 0) return; ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(lerp(A[0], B[0], p), lerp(A[1], B[1], p)); ctx.stroke(); ctx.restore(); }
function dot(P, lab, a, dx = 0, dy = -40) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = cl(a); ctx.fillStyle = '#fff'; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(P[0], P[1], 12, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); txt(lab, P[0] + dx, P[1] + dy, 40, INKC, '#fff', 8, 'center', a); }
function mapScreen(t) { const nap = t >= S.naples.start; ctx.fillStyle = SEA; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = 420 + i * 60; ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + 8 * Math.sin(x / 50 + t * 2 + i)); ctx.stroke(); }
  [ITALY, SICILY, CORS, SARD].forEach(P => poly(P, LAND)); poly([[10.1, 42.83], [10.45, 42.82], [10.4, 42.72], [10.1, 42.74]], '#d9c49a');
  txt('이탈리아', ...LP(13.2, 42.9), 44, 'rgba(31,36,48,.55)', null); txt('지중해', ...LP(9.0, 37.6), 42, 'rgba(31,36,48,.4)', null);
  dot(ROME, '로마', pop(t, S.elba.start + .2), 60, 14);
  // crash 1 (Elba)
  const r1 = nap ? 1 : E.io(pr(t, C.elba - .4, C.breakup)); route(ROME, CR1, r1, nap ? 'rgba(31,36,48,.35)' : INKC);
  dot(ELBA, '엘바섬', pop(t, C.elba), -10, -46);
  if (!nap && r1 > 0 && t < C.breakup) planeIcon(lerp(ROME[0], CR1[0], r1), lerp(ROME[1], CR1[1], r1), Math.atan2(CR1[1] - ROME[1], CR1[0] - ROME[0]), .9);
  if (t > C.breakup) { if (!nap) burst(CR1[0], CR1[1], t, C.breakup); xMark(CR1[0], CR1[1] + 10, 46, nap ? 1 : pr(t, C.breakup + .4, C.breakup + .7)); }
  if (nap) { const r2 = E.io(pr(t, C.naples - .5, C.again)); route(ROME, CR2, r2, INKC); dot(NAP, '나폴리', pop(t, C.naples), 90, -10);
    if (r2 > 0 && t < C.again) planeIcon(lerp(ROME[0], CR2[0], r2), lerp(ROME[1], CR2[1], r2), Math.atan2(CR2[1] - ROME[1], CR2[0] - ROME[0]), .9);
    if (t > C.again) { burst(CR2[0], CR2[1], t, C.again); xMark(CR2[0], CR2[1] + 10, 46, pr(t, C.again + .4, C.again + .7)); } }
  // death counter
  let n = 0; if (t > C.n35) n = Math.round(35 * E.out(pr(t, C.n35, C.n35 + .8))); if (t > C.n21) n = 35 + Math.round(21 * E.out(pr(t, C.n21, C.n21 + .8)));
  if (t > C.n35) pill(`사망 ${n}명`, 540, 1080, pop(t, C.n35), RED, 64, '#fff');
  if (nap && t > C.n21) pill(`35 + 21`, 860, 1000, pop(t, C.n21 + .1), '#fff', 44);
  if (t > C.ground) { ctx.fillStyle = `rgba(20,25,40,${.35 * pr(t, C.ground, C.ground + .4)})`; ctx.fillRect(0, 380, W, 760); stamp('코멧 전부 운항 중지', 540, 700, pr(t, C.ground + .1, C.ground + .4), RED, 80); } }
// ---------- fix: paper collage ----------
function wrench(x, y, s, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = '#9aa4b0'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-14, -10, 28, 130, 10); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -22, 34, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e9dcc0'; ctx.fillRect(-12, -62, 24, 40); ctx.restore(); }
function sidePlane(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#f4f4f0'; ctx.strokeStyle = INKC; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-300, -45, 560, 90, 45); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-250, -40); ctx.lineTo(-310, -150); ctx.lineTo(-250, -150); ctx.lineTo(-190, -40); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2f5fa8'; ctx.fillRect(-290, -6, 540, 14);
  ctx.fillStyle = '#1f2a3a'; for (let i = 0; i < 11; i++) { ctx.beginPath(); ctx.roundRect(-220 + i * 40, -28, 20, 20, 4); ctx.fill(); } ctx.fillStyle = '#f4f4f0'; ctx.beginPath(); ctx.moveTo(-40, 20); ctx.lineTo(60, 20); ctx.lineTo(-10, 110); ctx.lineTo(-80, 110); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function fixScreen(t) { const t0 = S.fix.start; paper();
  const lift = t > C.refly ? E.io(pr(t, C.refly + .2, C.refly + 1.6)) : 0;
  sidePlane(540 + 80 * lift, 780 - 260 * lift, .95 * pop(t, t0 + .02, .4)); ctx.save(); ctx.translate(540, 780); ctx.restore();
  if (t < C.refly + .2) { wrench(330, 920, .9, -.6 + .4 * Math.sin(t * 14)); wrench(760, 930, .9, .6 - .4 * Math.sin(t * 14 + 1)); slam('?', 540, 560, 200, YEL, t, t0 + .2); pill('원인은?', 540, 420, pop(t, t0 + .1), '#fff', 50); }
  if (t > C.refly) stamp('운항 재개', 540, 1040, pr(t, C.refly + .05, C.refly + .35), TEAL, 86); }
// ---------- paper slit + stress ----------
function paperScreen(t) { const t0 = S.paper.start;
  if (t < C.force) { paper('#d7cbb0'); const sep = t > C.rip ? 60 * E.io(pr(t, C.rip + .9, C.rip + 1.5)) : 0; const tear = t > C.rip ? E.out(pr(t, C.rip, C.rip + 1.0)) : 0;
    const cx = 540, cy = 780, pw = 640, ph = 760, sl = 120; ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 2); ctx.translate(-cx, -cy);
    // top & bottom halves
    const zig = (x) => 6 * Math.sin(x * .25) + 4 * Math.sin(x * .61);
    [[-1], [1]].forEach(([s]) => { ctx.save(); ctx.translate(0, s * sep); ctx.beginPath(); const y0 = cy + s * ph / 2; ctx.moveTo(cx - pw / 2, y0);
      const L = cx - sl / 2 - (pw / 2 - sl / 2) * tear, Rr = cx + sl / 2 + (pw / 2 - sl / 2) * tear; ctx.lineTo(cx - pw / 2, cy); if (tear < 1) ctx.lineTo(L, cy); for (let x = L; x <= Rr; x += 8) ctx.lineTo(x, cy + (x < cx - sl / 2 || x > cx + sl / 2 ? zig(x) : 0)); ctx.lineTo(cx + pw / 2, cy); ctx.lineTo(cx + pw / 2, y0); ctx.closePath();
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.save(); ctx.translate(10, 12); ctx.fill(); ctx.restore(); ctx.fillStyle = '#fbf8f0'; ctx.fill(); ctx.strokeStyle = 'rgba(31,36,48,.55)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); });
    // slit
    const sp = pr(t, C.slit, C.slit + .5); if (sp > 0) { ctx.strokeStyle = INKC; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - sl / 2, cy); ctx.lineTo(cx - sl / 2 + sl * sp, cy); ctx.stroke();
      if (sp < 1) { ctx.save(); ctx.translate(cx - sl / 2 + sl * sp, cy - 6); ctx.rotate(-.5); ctx.fillStyle = '#c8d0d8'; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, -80); ctx.lineTo(50, -74); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e0a030'; ctx.fillRect(28, -160, 26, 84); ctx.strokeRect(28, -160, 26, 84); ctx.restore(); }
      }
    if (t > C.rip - .3) { const a = pr(t, C.rip - .3, C.rip); [[-1, cy - 420], [1, cy + 420]].forEach(([s, y]) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(540, y + s * (sep + 10 * Math.sin(t * 12))); ctx.fillStyle = YEL; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(50, s * 30); ctx.lineTo(80, s * 30); ctx.lineTo(0, s * 90); ctx.lineTo(-80, s * 30); ctx.lineTo(-50, s * 30); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }); }
    ctx.restore(); if (t > C.slit + .5 && t < C.rip) callout0('칼집', cx, cy, 300, 560, pop(t, C.slit + .5));
    if (t > C.rip + .3) slam('쭉!', 840, 520, 120, YEL, t, C.rip + .3); return; }
  // stress diagram
  bg('#14203a', 'rgba(255,255,255,.05)', t); const cx = 540, cy = 740, hw = 110, hh = 110;
  txt('창 주변 힘의 흐름', 540, 440, 52, '#fff', '#000', 8, 'center', pop(t, C.force + .05));
  ctx.save(); ctx.fillStyle = '#c9d2dc'; ctx.fillRect(150, 500, 780, 520); ctx.restore();
  const flowP = (t - C.force) * 260;
  for (let i = 0; i < 25; i++) { const x0 = 170 + i * 30.8, dx = x0 - cx; ctx.strokeStyle = 'rgba(47,95,168,.9)'; ctx.lineWidth = 4; ctx.beginPath();
    for (let y = 500; y <= 1020; y += 8) { const dy = (y - cy) / (hh + 60); const bump = Math.exp(-dy * dy * 2.2); let x = x0; if (Math.abs(dx) < hw + 70) { const target = Math.sign(dx || 1) * (hw + 8 + (Math.abs(dx)) * .25); x = cx + lerp(dx, target, bump); } y == 500 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    for (let k = 0; k < 3; k++) { const yy = 500 + ((flowP + k * 173 + i * 37) % 520); const dy = (yy - cy) / (hh + 60), bump = Math.exp(-dy * dy * 2.2); let x = x0; if (Math.abs(dx) < hw + 70) { const target = Math.sign(dx || 1) * (hw + 8 + Math.abs(dx) * .25); x = cx + lerp(dx, target, bump); } ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, yy, 5, 0, 7); ctx.fill(); } }
  ctx.fillStyle = '#14203a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.rect(cx - hw, cy - hh, hw * 2, hh * 2); ctx.fill(); ctx.stroke(); txt('네모난 창', cx, cy + 14, 40, '#fff', null);
  const hot = pr(t, C.force + .3, C.force + .8); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { const x = cx + sx * hw, y = cy + sy * hh; const r = 46 + 10 * Math.sin(t * 8); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,60,40,${.95 * hot})`); g.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
  if (t > C.force + .5) pill('힘이 몰리는 곳', 540, 1090, pop(t, C.force + .5), RED, 44, '#fff');
  if (t > C.crackg) { const p = E.out(pr(t, C.crackg, C.crackg + 1.1)); const pts = [[0, 0], [30, -14], [52, 6], [84, -10], [112, 10], [146, -6], [178, 12], [214, -4]]; ctx.save(); ctx.translate(cx + hw, cy - hh); ctx.rotate(-.08); ctx.lineCap = ctx.lineJoin = 'round'; const n = Math.max(2, Math.ceil(pts.length * p));
    [['#fff', 14], [RED, 7]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.slice(0, n).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }); ctx.restore(); pill('금', cx + hw + 190, cy - hh - 80, pop(t, C.crackg + .5), YEL, 52); }
  ctx.save(); ctx.globalAlpha = .9; [[-1, 470], [1, 1050]].forEach(([s, y]) => { ctx.fillStyle = YEL; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(150, y); ctx.lineTo(930, y); ctx.lineTo(930, y + s * 14); ctx.lineTo(150, y + s * 14); ctx.closePath(); }); ctx.restore(); }
function callout0(label, px, py, lx, ly, a, bg = '#ffffff') { if (a <= 0) return; const k = E.out(cl(a)); ctx.save(); ctx.globalAlpha = cl(a * 2); ctx.strokeStyle = INKC; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lerp(lx, px, k), lerp(ly, py, k)); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); pill(label, lx, ly, E.back(cl(a)), bg, 48); }
// ---------- window cards (outro) ----------
function winCard(x, y, round, a, mark) { if (a <= 0) return; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.roundRect(-170, -190, 350, 390, 26); ctx.fill(); ctx.fillStyle = '#f4f4f0'; ctx.beginPath(); ctx.roundRect(-180, -200, 350, 390, 26); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#5a8fc8'; ctx.strokeStyle = INKC; ctx.lineWidth = 8; ctx.beginPath(); if (round) ctx.roundRect(-85, -130, 160, 220, 75); else ctx.roundRect(-85, -110, 160, 180, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-60, -90, 30, 60);
  if (!round) [[-85, -110], [75, -110], [-85, 70], [75, 70]].forEach(([cx, cy]) => { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 44); g.addColorStop(0, 'rgba(255,60,40,.95)'); g.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 44, 0, 7); ctx.fill(); });
  ctx.restore(); txt(round ? '지금' : '1950년대 코멧', x - 5, y + 165 * k, 42, INKC, null, 0, 'center', cl(a)); if (mark == 'x') xMark(x + 120, y - 160, 50, 1); if (mark == 'v') check(x + 120, y - 160, 48, 1); }
// ---------- overlays on 3D ----------
const CRK = [.31, .45, .58, .72, .85, .97].map((z, i) => [RX + .35 + (i % 2 ? .07 : -.04) + i * .03, Math.sqrt(2.25 - z * z) + .03, z]);
function crackLine(a) { if (a <= 0) return; const pts = CRK.map(p => proj(...p)); const n = Math.max(2, Math.ceil(pts.length * cl(a)));
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; [['#fff', 16], ['#1a1410', 8]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.slice(0, n).forEach(([x, y], i) => i ? ctx.lineTo(x, y + (i % 2 ? 6 : -6)) : ctx.moveTo(x, y)); ctx.stroke(); }); ctx.restore(); }
function gauge(x, y, v, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.fillStyle = '#fbf8f0'; ctx.strokeStyle = INKC; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; for (let i = 0; i <= 8; i++) { const an = Math.PI * (.75 + i * .1875); ctx.beginPath(); ctx.moveTo(Math.cos(an) * 72, Math.sin(an) * 72); ctx.lineTo(Math.cos(an) * 88, Math.sin(an) * 88); ctx.stroke(); }
  ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 80, Math.PI * 1.9, Math.PI * 2.25); ctx.stroke();
  const an = Math.PI * (.8 + 1.4 * v); ctx.strokeStyle = INKC; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * 70, Math.sin(an) * 70); ctx.stroke(); ctx.fillStyle = INKC; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill(); ctx.restore(); txt('압력', x, y + 150, 40, '#fff', '#000', 7, 'center', a); }
function overlays(t, md) {
  const hook = t < C.rewind, out = t >= S.outro.start;
  if (md == 'sky' && hook) { slam('56명', 540, 640, 170, '#fff', t, C.n56 + .1); if (t > C.why + .1) slam('왜?', 540, 1020, 140, YEL, t, C.why + .1); }
  if (md == 'sky' && !hook && !out) {
    if (t > C.comet) callout('코멧 · 첫 제트 여객기', [8, 1.8, 0], 560, 520, pop(t, C.comet + .05), YEL, INKC, 46);
    if (t > C.prop + .3) callout('프로펠러기', [-2, -10, -6], 300, 1060, pop(t, C.prop + .3), '#fff', INKC, 46);
    if (t > C.high) pill('더 높이 ↑', 860, 700, pop(t, C.high), '#fff', 48); if (t > C.fast) pill('더 빠르게 →', 830, 820, pop(t, C.fast), '#fff', 48);
    if (t > C.dream) slam('꿈의 비행기', 540, 960, 96, YEL, t, C.dream); }
  if (md == 'tank') { const crk = t >= S.crack.start;
    if (!crk) { if (t > C.team + .4) callout('코멧 동체', [302, 1.6, 0], 760, 560, pop(t, C.team + .4), '#fff', INKC, 46);
      if (t > C.tank) callout('거대한 물탱크', [300 - 12, 2.4, 3.5], 300, 700, pop(t, C.tank + .1), '#9fd0f0', INKC, 48);
      const cyc = t > C.fill ? .5 - .5 * Math.cos((t - C.fill) * 5) : 0; if (t > C.fill) { gauge(860, 900, cyc, pr(t, C.fill, C.fill + .3)); pill(cyc > .5 ? '넣었다 ↑' : '뺐다 ↓', 860, 760, 1, cyc > .5 ? YEL : '#fff', 44); }
      if (t > C.press) { pill('하늘 오르내림 = 1번', 330, 1060, pop(t, C.press + .1), '#fff', 44); } }
    if (t > C.fill) { const n = t < C.n3000 ? Math.floor(2950 * Math.pow(pr(t, C.fill, C.n3000), 1.6)) : 3000; if (!crk || t < C.tear) pill(`${n.toLocaleString()}번`, crk ? 540 : 330, crk ? 1060 : 960, 1, crk ? YEL : '#fff', crk ? 70 : 52); }
    if (crk) { crackLine(pr(t, C.tear, C.tear + .8)); if (t > C.tear && t < C.roof) slam('찢어졌다!', 540, 1060, 110, RED, t, C.tear, '#fff');
      if (t > C.roof) callout('지붕 위 네모난 창', [RX, 1.56, 0], 330, 520, pop(t, C.roof + .1), '#fff', INKC, 46);
      if (t > C.corner) { const [x, y] = proj(RX + .35, 1.54, .31); ring(x, y, t, C.corner); ring(x, y, t, C.corner + .5, RED); callout('모서리', [RX + .35, 1.54, .31], 820, 1040, pop(t, C.corner + .15), RED, '#fff', 54); } } }
  if (md == 'sky' && out) { ctx.fillStyle = 'rgba(14,10,30,.35)'; ctx.fillRect(0, 0, W, H);
    winCard(780, 780, true, pop(t, C.round - .1, .4), t > C.round + .4 ? 'v' : null); winCard(300, 780, false, pop(t, C.sqc - .1, .4), t > C.sqc + .5 ? 'x' : null);
    if (t > C.last + .4) stamp('네모난 모서리', 540, 1040, pr(t, C.last + .4, C.last + .7), RED, 80); } }
function grade(t, md) { const g = ctx.createRadialGradient(540, 960, 520, 540, 960, 1250); g.addColorStop(0, 'rgba(40,20,60,0)'); g.addColorStop(1, 'rgba(40,20,60,.38)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (md == 'sky' && t >= C.rewind && t < S.elba.start) { ctx.fillStyle = 'rgba(160,120,60,.14)'; ctx.fillRect(0, 0, W, H); } }
const TAGS = () => [[C.rewind, S.elba.start, '1952년, 영국'], [S.elba.start, S.fix.start, '1954년 1월 10일, 엘바섬 앞바다'], [S.fix.start, S.naples.start, '원인을 모른 채'], [S.naples.start, S.twist.start, '1954년 4월 8일, 나폴리 근처'], [S.tank.start, S.crack.start, '조사단의 물탱크 실험'], [S.crack.start, S.paper.start, '찢어진 동체의 시작점'], [S.paper.start, S.outro.start, '모서리에 몰리는 힘']];
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(5,8,15,.55)'); g.addColorStop(1, 'rgba(5,8,15,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const ta = t < C.rewind ? 1 - pr(t, C.rewind - .3, C.rewind) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 사건', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt('코멧 여객기 추락', 540, 350, 104, YEL, '#000', 12, 'center', ta); }
  const ba = t > C.rewind && t < S.outro.start ? pr(t, C.rewind, C.rewind + .4) * (1 - pr(t, S.outro.start - .3, S.outro.start)) : 0;
  if (ba > 0) { ctx.save(); ctx.globalAlpha = ba; ctx.font = '40px Jua'; const s = '첫 제트 여객기가 찢어진 진짜 이유', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 120, w, 62, 31); ctx.fill(); ctx.restore(); txt(s, 540, 165, 40, '#fff', null, 0, 'center', ba); }
  TAGS().forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  const g2 = ctx.createLinearGradient(0, 1100, 0, 1920); g2.addColorStop(0, 'rgba(10,15,30,0)'); g2.addColorStop(1, 'rgba(10,15,30,.45)'); ctx.fillStyle = g2; ctx.fillRect(0, 1100, W, 820);
  txt('출처: 미국 연방항공청(FAA), 영국 과학박물관, Aviation Safety Network, Engineers Ireland', 540, 1700, 26, '#fff', '#000', 5); txt('장면은 설명용 그래픽', 540, 1740, 26, '#fff', '#000', 5); }
function flashes(t) { const fl = pr(t, C.rewind - .25, C.rewind) * (1 - pr(t, C.rewind, C.rewind + .35)); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  if (t > C.rewind - .6 && t < C.rewind + .45) txt('◀◀', 540, 900, 160, '#fff', '#000', 12, 'center', pr(t, C.rewind - .6, C.rewind - .3) * (1 - pr(t, C.rewind, C.rewind + .45)));
  [S.elba.start, S.fix.start, S.naples.start, S.twist.start, S.tank.start, S.paper.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .7})`; ctx.fillRect(0, 0, W, H); } }); }
const capOn = t => !(t >= S.twist.start && t < S.tank.start);
function draw(t) { const st = state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = st.md;
  if (md == 'sky' || md == 'tank') render3(); else if (md == 'map') { if (t >= S.fix.start && t < S.naples.start) fixScreen(t); else mapScreen(t); } else if (md == 'paper') paperScreen(t);
  else if (md == 'typo') { bg('#2457d6', 'rgba(255,255,255,.08)', t); slam('그런데 말이죠', 540, 960, 150, '#fff', t, S.twist.start + .02); }
  grade(t, md); overlays(t, md); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
