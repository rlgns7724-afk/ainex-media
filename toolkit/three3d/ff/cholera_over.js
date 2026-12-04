// ================= 런던 콜레라 2D 화면 · 오버레이 =================
const RED = '#e8463a', NAVY = '#14203a', INKC = '#1f2430', TEAL = '#2f7f7c', GRN = '#7fae4a', BEER = '#f0b43a';
function bg(col = NAVY, gridc = 'rgba(255,255,255,.06)', t = 0) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = gridc; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = (t * 30) % 60; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
function slam(text, x, y, size, col, t, t0, stroke = '#000') { if (t < t0) return; const p = pr(t, t0, t0 + .22); const k = 1 + 1.4 * (1 - E.out(p)); const sh = p < 1 ? 0 : Math.max(0, 1 - (t - t0 - .22) * 5) * 8 * Math.sin(t * 90);
  ctx.save(); ctx.translate(x + sh, y); ctx.scale(k, k); txt(text, 0, 0, size, col, stroke, size * .12, 'center', cl(p * 2)); ctx.restore(); }
function stamp(text, x, y, a, col = RED, size = 90) { if (a <= 0) return; const k = 1 + 1.5 * (1 - E.out(cl(a))); ctx.save(); ctx.translate(x, y); ctx.rotate(-.08); ctx.scale(k, k); ctx.globalAlpha = cl(a * 2); ctx.font = `${size}px Jua`; const w = ctx.measureText(text).width + 70; ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.fillRect(-w / 2, -size * .8, w, size * 1.6); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * .8, w, size * 1.6); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); }
function paperCard(x, y, w, h, rot, a, fill = '#fbf6ea') { if (a <= 0) return false; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); ctx.fillStyle = fill; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = 'rgba(31,36,48,.5)'; ctx.lineWidth = 3; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(240,210,120,.75)'; ctx.fillRect(-50, -h / 2 - 18, 100, 34); return true; }
function paper(col = '#e9dcc0') { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 300; i++) ctx.fillRect((i * 97) % W, (i * 173) % H, 4, 4); }
function doll(spx, p, x, y, s, a = 1) { if (a <= 0) return; const im = texOf(spx, p, 0).image; const k = E.back(cl(a)) * s; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.drawImage(im, -128, -512); ctx.restore(); }
function puff(x, y, r, a, col = 'rgba(127,174,74,') { if (a <= 0) return; ctx.save(); ctx.fillStyle = col + (a * .55) + ')'; ctx.strokeStyle = `rgba(60,90,40,${a * .7})`; ctx.lineWidth = 5; ctx.beginPath(); [[0, 0, 1], [.7, -.25, .75], [-.7, -.2, .8], [.35, -.6, .7], [-.3, -.62, .65]].forEach(([dx, dy, rr]) => { ctx.moveTo(x + dx * r + rr * r, y + dy * r); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, 7); }); ctx.fill(); ctx.restore(); }
// ---------- miasma: paper collage ----------
const DOC1 = { id: 'd1', col: '#2b2a35', hat: 'top', tie: '#f2ece0' }, DOC2 = { id: 'd2', col: '#5a4a6a', hat: 'top', hatc: '#2a2230', tie: '#d9443a' }, SNOW = { id: 'sn', col: '#3a3f55', hat: 'hair', hatc: '#5a3a2a', tie: '#f2ece0' };
function miasmaScreen(t) { const t0 = S.miasma.start; paper();
  // sewer grate + street strip
  ctx.fillStyle = '#9a9385'; ctx.fillRect(0, 1040, W, 120); ctx.fillStyle = '#4a4a4a'; ctx.beginPath(); ctx.roundRect(420, 1065, 240, 60, 10); ctx.fill(); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 8; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(440 + i * 33, 1070); ctx.lineTo(440 + i * 33, 1120); ctx.stroke(); }
  if (paperCard(540, 470, 640, 120, -.02, pop(t, t0 + .05, .4))) { txt('당시 의사들의 생각', 0, 18, 58, INKC, null); ctx.restore(); }
  const nose = t > C.smell + .2;
  doll(DOC1, nose ? 'nose' : 'idle', 330, 1030, 1.05, pop(t, t0 + .25, .4)); doll(DOC2, nose ? 'nose' : 'point', 750, 1030, 1.0, pop(t, t0 + .45, .4));
  if (t > C.smell) { const a = pr(t, C.smell, C.smell + .6); for (let i = 0; i < 7; i++) { const q = ((t - C.smell) * .35 + i / 7) % 1; puff(540 + Math.sin(i * 2.1 + t) * 160 * q, 1080 - q * 560, 50 + q * 60, a * (1 - q) * 1.4); }
    ctx.save(); ctx.strokeStyle = 'rgba(70,110,40,.8)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x0 = 470 + i * 70; ctx.beginPath(); for (let y = 0; y < 220; y += 6) { const yy = 1040 - y - ((t * 120) % 40); ctx.lineTo(x0 + 14 * Math.sin(y / 22 + t * 4), yy); } ctx.globalAlpha = a; ctx.stroke(); } ctx.restore();
    pill('썩은 냄새', 540, 620, pop(t, C.smell + .1), '#cfe0a0', 54); }
  if (t > C.air) stamp('나쁜 공기 = 병', 540, 820, pr(t, C.air + .2, C.air + .5), '#5a7a2a', 84); }
// ---------- map: flat infographic ----------
const MX = [150, 420, 680, 930], MY = [470, 760, 1060], PUMPXY = [540, 760], BREW = [560, 560, 645, 725];
const BARS = (() => { const out = [], cnt = {}; let s = 77; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let n = 0; out.length < 170 && n < 20000; n++) { const hor = r() < .55; let x, y, ang, sd = r() < .5 ? -1 : 1;
    if (hor) { y = MY[Math.floor(r() * 3)]; x = 70 + r() * 940; } else { x = MX[Math.floor(r() * 4)]; y = 400 + r() * 720; }
    const q = Math.round((hor ? x : y) / 26) * 26; if (hor) x = q; else y = q;
    if (MX.some(v => Math.abs(v - x) < 46) && hor) continue; if (MY.some(v => Math.abs(v - y) < 46) && !hor) continue;
    const d = Math.hypot(x - PUMPXY[0], y - PUMPXY[1]); if (r() > Math.exp(-d / 150)) continue;
    const key = [hor, x, y, sd].join(); const k = cnt[key] = (cnt[key] || 0) + 1; if (k > 7) continue;
    const off = 40 + (k - 1) * 13; const bx = hor ? x : x + sd * off, by = hor ? y + sd * off : y;
    if (bx > BREW[0] - 10 && bx < BREW[2] + 10 && by > BREW[1] - 10 && by < BREW[3] + 50) continue; if (by < 395 || by > 1135) continue;
    out.push({ x: bx, y: by, hor, d, o: r() }); }
  out.sort((a, b) => a.o - b.o); return out; })();
function pumpIcon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#2d4a3a'; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-14, -60, 28, 70, 8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -64, 17, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, -50); ctx.lineTo(50, -70); ctx.lineWidth = 9; ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-12, -30); ctx.lineTo(-34, -18); ctx.stroke(); ctx.restore(); }
function mug(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = BEER; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-34, -40, 68, 80, 8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(40, 0, 18, -1.4, 1.4); ctx.stroke(); ctx.fillStyle = '#fff'; puffRow(); ctx.restore();
  function puffRow() { ctx.beginPath(); [-22, 0, 22].forEach(d => { ctx.moveTo(d + 16, -42); ctx.arc(d, -42, 16, 0, 7); }); ctx.fill(); ctx.stroke(); } }
function glass(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = 'rgba(120,190,240,.7)'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-30, -40); ctx.lineTo(30, -40); ctx.lineTo(22, 40); ctx.lineTo(-22, 40); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function mapScreen(t) { const t0 = S.map.start, beer = t >= S.beer.start; ctx.fillStyle = '#efe6d2'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#d9c7a3'; ctx.beginPath(); ctx.roundRect(50, 390, 980, 760, 24); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.roundRect(50, 390, 980, 760, 24); ctx.clip();
  ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 64; ctx.lineCap = 'butt'; MY.forEach(y => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }); MX.forEach(x => { ctx.beginPath(); ctx.moveTo(x, 380); ctx.lineTo(x, 1160); ctx.stroke(); });
  ctx.fillStyle = 'rgba(31,36,48,.08)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { }
  txt('브로드 스트리트', 820, 772, 30, 'rgba(31,36,48,.45)', null);
  // brewery block
  const bh = beer ? .5 + .5 * Math.sin(t * 6) : 0; ctx.fillStyle = beer ? '#f6d27a' : '#c9b48c'; ctx.strokeStyle = beer ? `rgba(255,190,0,${.6 + .4 * bh})` : 'rgba(31,36,48,.3)'; ctx.lineWidth = beer ? 10 : 4; ctx.beginPath(); ctx.roundRect(BREW[0], BREW[1], BREW[2] - BREW[0], BREW[3] - BREW[1], 10); ctx.fill(); ctx.stroke();
  txt('맥주', (BREW[0] + BREW[2]) / 2, 630, 32, INKC, null); txt('공장', (BREW[0] + BREW[2]) / 2, 670, 32, INKC, null);
  // bars
  const N = BARS.length, a0 = C.dots + .2, a1 = C.corner + .4; const shown = Math.floor(N * E.out(pr(t, a0, a1)));
  const far = beer ? .35 : 1 - .55 * pr(t, C.pump, C.pump + .6);
  for (let i = 0; i < shown; i++) { const b = BARS[i]; const near = b.d < 190; ctx.fillStyle = near ? '#111' : `rgba(17,17,17,${far})`; if (b.hor) ctx.fillRect(b.x - 9, b.y - 5, 18, 10); else ctx.fillRect(b.x - 5, b.y - 9, 10, 18); }
  ctx.restore();
  txt('1854년 소호, 콜레라 사망자 지도', 540, 432, 38, INKC, null, 0, 'center', pop(t, t0 + .1));
  if (t > C.mark && t < S.beer.start) pill('■ = 사망자 한 명', 250, 1100, pop(t, C.mark), '#fff', 34);
  // pump
  pumpIcon(PUMPXY[0], PUMPXY[1] + 20, 1.1); if (t > C.pump) { ring(PUMPXY[0], PUMPXY[1] - 10, t, C.pump + .05); ring(PUMPXY[0], PUMPXY[1] - 10, t, C.pump + .55); callout0('우물 펌프', PUMPXY[0], PUMPXY[1] - 20, 300, 560, pop(t, C.pump + .2)); }
  // John Snow card
  const ca = pop(t, C.snow + .05, .4); if (ca > 0) { const mv = E.io(pr(t, C.dots - .1, C.dots + .5)); const cx = lerp(540, 900, mv), cy = lerp(760, 1030, mv), sc = lerp(1, .42, mv);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc * E.back(cl(ca)), sc * E.back(cl(ca))); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-200, -250, 410, 520); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-210, -262, 410, 520); ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.strokeRect(-210, -262, 410, 520);
    ctx.drawImage(texOf(SNOW, 'point', 0).image, -133, -250, 256 * .82, 512 * .82); txt('의사 존 스노', -5, 230, 52, INKC, null); ctx.restore(); }
  if (beer) { const b0 = S.beer.start; callout0('70여 명', 600, 640, 290, 560, pop(t, b0 + .2), BEER);
    if (t > C.insteadof) { const a = pop(t, C.insteadof + .05); paperCard(800, 1000, 380, 220, .03, a); if (a > 0) { glass(-90, 0, .9); xMark(-90, 0, 60, pr(t, C.insteadof + .5, C.insteadof + .8)); mug(90, 0, .95); txt('→', 0, 14, 60, INKC, null); ctx.restore(); } }
    if (t > C.safe) { check(870, 560, 62, pr(t, C.safe, C.safe + .3)); txt('무사!', 870, 670, 64, YEL, '#000', 9, 'center', pr(t, C.safe + .1, C.safe + .4)); } } }
function callout0(label, px, py, lx, ly, a, bg = '#ffffff') { if (a <= 0) return; const k = E.out(cl(a)); ctx.save(); ctx.globalAlpha = cl(a * 2); ctx.strokeStyle = INKC; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lerp(lx, px, k), lerp(ly, py, k)); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); pill(label, lx, ly, E.back(cl(a)), bg, 48); }
// ---------- overlays on 3D ----------
function crackLine(a) { if (a <= 0) return; const pts = [[0, -3.5], [.05, -3.85], [-.06, -4.15], [.06, -4.45], [-.04, -4.75], [.03, -5.0]].map(([x, y]) => proj(300 + x, y, 3.05)); const n = Math.max(2, Math.ceil(pts.length * cl(a)));
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; [['#fff', 16], ['#1a1410', 8]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.slice(0, n).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }); ctx.restore(); }
function overlays(t, md) {
  const hook = t < C.rewind, when = !hook && t < S.spread.start, spread = t >= S.spread.start && t < S.miasma.start, out = t >= S.outro.start;
  if (md == 'street') {
    if (hook) { slam('열흘 · 500명', 540, 660, 120, '#fff', t, C.n500); if (t > C.beer0 + .2) callout('맥주 공장', [BREWX, 7.2, -5.9], 780, 840, pop(t, C.beer0 + .2), BEER, INKC, 50); if (t > C.fine) { check(760, 1040, 58, pr(t, C.fine, C.fine + .3)); txt('멀쩡?!', 900, 1060, 64, YEL, '#000', 9, 'center', pr(t, C.fine + .1, C.fine + .4)); } }
    if (when) { if (t > C.soho + .1) callout('소호 거리', [0, 6, -10], 300, 560, pop(t, C.soho + .1), '#fff', INKC, 48); if (t > C.chol) pill('콜레라 발생', 540, 1080, pop(t, C.chol + .1), RED, 56, '#fff'); }
    if (spread) { if (t > C.blocks + .2) { const [px, py] = proj(0, 0, PZ + 13); pill('단 몇 블록 안', 540, 1060, pop(t, C.blocks + .2), RED, 58, '#fff'); } }
    if (t >= S.handle.start && t < S.why.start) { pill('1854년 9월 8일', 540, 560, pop(t, C.sep8 + .05), YEL, 56);
      if (t > C.handle && t < C.off + .2) callout('손잡이', [.9, 1.55, PZ], 760, 820, pop(t, C.handle + .2), '#fff', INKC, 50);
      if (t > C.off + .3) slam('손잡이 제거!', 540, 1060, 104, YEL, t, C.off + .3); }
    if (t >= S.why.start && t < S.baby.start) { slam('?', 760, 640, 260, YEL, t, C.why + .2); pill('펌프 물이 왜?', 380, 1060, pop(t, C.why + .4), '#fff', 54); }
    if (out) { ctx.fillStyle = 'rgba(14,10,24,.3)'; ctx.fillRect(0, 520, W, 640);
      if (t > C.o2) { pill('나쁜 공기', 540, 640, pop(t, C.o2 + .05), '#cfe0a0', 64); xMark(540, 640, 70, pr(t, C.o2 + .6, C.o2 + .9)); }
      if (t > C.o4 - .2) stamp('기저귀 빤 물', 540, 900, pr(t, C.o4 - .2, C.o4 + .1), RED, 100); } }
  if (md == 'cut') { const pit = t >= S.pit.start;
    if (!pit) { callout('펌프 옆 40번지 집', [295.5, 3.0, -1], 380, 520, pop(t, S.baby.start + .2), '#fff', INKC, 46); if (t > C.baby) callout('아기', [294, 1.1, .3], 260, 900, pop(t, C.baby + .1), '#f6c0c0', INKC, 52); }
    else { if (t > C.mom) callout('엄마', [297.25, 1.2 - 3, .5], 260, 560, pop(t, C.mom + .05), '#fff', INKC, 48);
      if (t > C.diaper) pill('기저귀 빤 물', 300, 720, pop(t, C.diaper + .05), BEER, 50);
      if (t > C.pit) callout('오물 구덩이', [298.65, -4.1, 1], 320, 1040, pop(t, C.pit + .1), '#c9b070', INKC, 50);
      if (t > C.pit + .9) callout('우물', [301.7, -5.0, .9], 860, 1040, pop(t, C.pit + .9), '#9fd0f0', INKC, 52);
      crackLine(pr(t, C.crack, C.crack + .7)); if (t > C.crack + .2) callout('금 간 벽', [300, -4.4, 3], 780, 560, pop(t, C.crack + .3), '#fff', INKC, 50);
      if (t > C.seep) flow(SEEP.map(([x, y, z]) => [300 + x, y, z + 2.6]), t, '#b08a3a', pr(t, C.seep, C.seep + .4), 1.2); } } }
function grade(t, md) { const g = ctx.createRadialGradient(540, 960, 520, 540, 960, 1250); g.addColorStop(0, 'rgba(40,20,60,0)'); g.addColorStop(1, 'rgba(40,20,60,.38)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (md == 'street' && t >= C.rewind && t < S.miasma.start) { ctx.fillStyle = 'rgba(160,120,60,.16)'; ctx.fillRect(0, 0, W, H); }
  if (md == 'street' && t >= C.chol && t < S.miasma.start) { ctx.fillStyle = `rgba(90,120,50,${.16 * pr(t, C.chol, C.chol + 1.5)})`; ctx.fillRect(0, 0, W, H); } }
const TAGS = () => [[C.rewind, S.spread.start, '1854년 8월 말, 런던 소호'], [S.spread.start, S.miasma.start, '콜레라가 퍼진 거리'], [S.map.start, S.beer.start, '의사 존 스노의 조사'], [S.beer.start, S.handle.start, '같은 거리의 맥주 공장'], [S.why.start, S.baby.start, '오염된 펌프'], [S.baby.start, S.outro.start, '펌프 옆 집, 땅속 단면']];
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(5,8,15,.55)'); g.addColorStop(1, 'rgba(5,8,15,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const ta = t < C.rewind ? 1 - pr(t, C.rewind - .3, C.rewind) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 사건', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt('런던 콜레라', 540, 350, 104, YEL, '#000', 12, 'center', ta); }
  const ba = t > C.rewind && t < S.outro.start ? pr(t, C.rewind, C.rewind + .4) * (1 - pr(t, S.outro.start - .3, S.outro.start)) : 0;
  if (ba > 0) { ctx.save(); ctx.globalAlpha = ba; ctx.font = '40px Jua'; const s = '1854년 런던 콜레라의 진짜 범인', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 120, w, 62, 31); ctx.fill(); ctx.restore(); txt(s, 540, 165, 40, '#fff', null, 0, 'center', ba); }
  TAGS().forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  const g2 = ctx.createLinearGradient(0, 1100, 0, 1920); g2.addColorStop(0, 'rgba(10,15,30,0)'); g2.addColorStop(1, 'rgba(10,15,30,.45)'); ctx.fillStyle = g2; ctx.fillRect(0, 1100, W, 820);
  txt('출처: 런던 박물관, 미국 CDC, UCLA 공중보건대학, 과학사연구소 · 장면은 설명용 그래픽', 540, 1700, 26, '#fff', '#000', 5); }
function flashes(t) { const fl = pr(t, C.rewind - .25, C.rewind) * (1 - pr(t, C.rewind, C.rewind + .35)); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  if (t > C.rewind - .6 && t < C.rewind + .45) txt('◀◀', 540, 900, 160, '#fff', '#000', 12, 'center', pr(t, C.rewind - .6, C.rewind - .3) * (1 - pr(t, C.rewind, C.rewind + .45)));
  [S.miasma.start, S.twist.start, S.map.start, S.handle.start, S.baby.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .7})`; ctx.fillRect(0, 0, W, H); } }); }
const capOn = t => !(t >= S.twist.start && t < S.map.start);
function draw(t) { const st = state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = st.md;
  if (md == 'street' || md == 'cut') render3(); else if (md == 'miasma') miasmaScreen(t); else if (md == 'map') mapScreen(t);
  else if (md == 'typo') { bg('#2457d6', 'rgba(255,255,255,.08)', t); slam('그런데 말이죠', 540, 960, 150, '#fff', t, S.twist.start + .02); }
  grade(t, md); overlays(t, md); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
