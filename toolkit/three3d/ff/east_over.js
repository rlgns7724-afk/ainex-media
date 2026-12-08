// ================= 이스트랜드 2D 화면 · 오버레이 =================
const RED = '#e8463a', NAVY = '#14203a', INKC = '#1f2430', TEAL = '#2f7f7c', BEIGE = '#efe6d2';
function bg(col = NAVY, gridc = 'rgba(255,255,255,.06)', t = 0) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = gridc; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = (t * 30) % 60; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
function slam(text, x, y, size, col, t, t0, stroke = '#000') { if (t < t0) return; const p = pr(t, t0, t0 + .22); const k = 1 + 1.4 * (1 - E.out(p)); const sh = p < 1 ? 0 : Math.max(0, 1 - (t - t0 - .22) * 5) * 8 * Math.sin(t * 90);
  ctx.save(); ctx.translate(x + sh, y); ctx.scale(k, k); txt(text, 0, 0, size, col, stroke, size * .12, 'center', cl(p * 2)); ctx.restore(); }
function stamp(text, x, y, a, col = RED, size = 90) { if (a <= 0) return; const k = 1 + 1.5 * (1 - E.out(cl(a))); ctx.save(); ctx.translate(x, y); ctx.rotate(-.08); ctx.scale(k, k); ctx.globalAlpha = cl(a * 2); ctx.font = `${size}px Jua`; const w = ctx.measureText(text).width + 70; ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.fillRect(-w / 2, -size * .8, w, size * 1.6); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * .8, w, size * 1.6); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); }
function paper(col = '#e9dcc0') { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 300; i++) ctx.fillRect((i * 97) % W, (i * 173) % H, 4, 4); }
function card2(x, y, w, h, a, col = '#fbf8f0', rot = 0) { if (a <= 0) return false; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 24); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.stroke(); return true; }
// ---------- flat: storm / iceberg / toll ----------
function cloudIcon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#8a96a8'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-40, 0, 40, Math.PI * .5, Math.PI * 1.5); ctx.arc(0, -30, 50, Math.PI, 0); ctx.arc(50, 0, 36, -Math.PI * .5, Math.PI * .5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(4, 30); ctx.lineTo(-22, 90); ctx.lineTo(0, 86); ctx.lineTo(-12, 136); ctx.lineTo(30, 70); ctx.lineTo(8, 74); ctx.lineTo(22, 30); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function iceIcon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#e8f6ff'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-90, 40); ctx.lineTo(-40, -60); ctx.lineTo(-10, -20); ctx.lineTo(20, -90); ctx.lineTo(90, 40); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4a8ac0'; ctx.fillRect(-110, 40, 220, 40); ctx.strokeRect(-110, 40, 220, 40); ctx.restore(); }
function personIcon(x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 14 * s, 7 * s, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(x - 8 * s, y - 5 * s, 16 * s, 20 * s, 6 * s); ctx.fill(); }
function flatScreen(t) { ctx.fillStyle = BEIGE; ctx.fillRect(0, 0, W, H); const t0 = S.toll.start;
  if (t < C.many) { if (card2(300, 760, 380, 440, pop(t, C.storm - .1, .4))) { cloudIcon(0, -40, 1.2); ctx.restore(); txt('폭풍', 300, 920, 56, INKC, null, 0, 'center', 1); xMark(300, 720, 90, pr(t, C.storm + .35, C.storm + .6)); }
    if (card2(780, 760, 380, 440, pop(t, C.ice - .1, .4))) { iceIcon(0, -30, 1.2); ctx.restore(); txt('빙산', 780, 920, 56, INKC, null, 0, 'center', 1); xMark(780, 720, 90, pr(t, C.ice + .35, C.ice + .6)); }
    pill('바다가 아니라 강', 540, 470, pop(t, t0 + .1), '#fff', 50); return; }
  // people grid: 2,500 → 844
  txt('탑승 약 2,500명', 540, 430, 60, INKC, null, 0, 'center', pop(t, C.many));
  const n = 100, red = 34, cols = 10, gx = 160, gy = 520, step = 76; const p = pr(t, C.many, C.many + .8), q = pr(t, C.trap, C.trap + 1.2);
  for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols; const on = i / n < p; if (!on) continue; const isRed = i >= n - red && (i - (n - red)) / red < q; personIcon(gx + c * step, gy + r * step + 40, 2.1, isRed ? RED : '#6a7385'); }
  if (t > C.trap + .4) { const v = Math.round(844 * E.out(pr(t, C.trap + .4, C.trap + 1.4))); pill(`사망 ${v}명`, 540, 1380, pop(t, C.trap + .4), RED, 76, '#fff'); } }
// ---------- cross-section (heavy) ----------
function shipSection(cx, cy, s, ang, cgY, a) { ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(s, s); ctx.lineJoin = 'round';
  // superstructure (tall)
  ctx.fillStyle = '#f4f2ea'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; [[-130, -60, 260, 70], [-120, -130, 240, 70], [-105, -200, 210, 70], [-60, -260, 120, 60]].forEach(([x, y, w, h]) => { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke(); });
  ctx.fillStyle = '#2a3a52'; [[-110, -40], [-95, -110], [-80, -180]].forEach(([x0, y]) => { for (let x = x0; x < -x0 - 20; x += 44) ctx.fillRect(x, y, 26, 26); });
  // hull (narrow, shallow, flat bottom)
  ctx.fillStyle = '#26303c'; ctx.beginPath(); ctx.moveTo(-140, 10); ctx.lineTo(140, 10); ctx.lineTo(126, 110); ctx.lineTo(-126, 110); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b8452f'; ctx.fillRect(-128, 92, 256, 16);
  // boats on top
  ctx.fillStyle = '#fafafa'; [-80, 80].forEach(x => { ctx.beginPath(); ctx.ellipse(x, -276, 44, 16, 0, 0, Math.PI); ctx.fill(); ctx.stroke(); });
  // CG
  ctx.fillStyle = YEL; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, cgY, 26, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-26, cgY); ctx.lineTo(26, cgY); ctx.moveTo(0, cgY - 26); ctx.lineTo(0, cgY + 26); ctx.stroke();
  ctx.restore(); }
function xsecScreen(t) { bg('#1b3a66', 'rgba(255,255,255,.07)', t); const t0 = S.heavy.start;
  ctx.fillStyle = '#2f6fa8'; ctx.fillRect(0, 1010, W, H - 1010); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 1010 + 8 * Math.sin(x / 40 + t * 3)); ctx.stroke();
  txt('배를 앞에서 자른 모습', 540, 440, 50, '#fff', '#000', 8, 'center', pop(t, t0 + .05));
  const wob = t > C.wobble ? Math.sin((t - C.wobble) * 4.2) * .38 * pr(t, C.wobble, C.wobble + .6) : 0;
  shipSection(540, 960, 1.55, wob, -120, pop(t, t0 + .02, .3));
  if (t > C.cg - .1) callout0('무게중심', 540 + Math.sin(wob) * 186 , 960 - 186 * Math.cos(wob), 860, 600, pop(t, C.cg - .1), YEL);
  if (t > C.heavy - .2) pill('위층이 높고 무겁다', 300, 600, pop(t, C.heavy - .2), '#fff', 44);
  if (t > C.before) stamp('1904년 · 뒤집힐 뻔', 540, 1420, pr(t, C.before + .1, C.before + .4), RED, 74); }
function callout0(label, px, py, lx, ly, a, bgc = '#ffffff') { if (a <= 0) return; const k = E.out(cl(a)); ctx.save(); ctx.globalAlpha = cl(a * 2); ctx.strokeStyle = INKC; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lerp(lx, px, k), lerp(ly, py, k)); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); pill(label, lx, ly, E.back(cl(a)), bgc, 48); }
// ---------- paper: law / titanic ----------
function boatIcon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#fafafa'; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-46, -10); ctx.lineTo(46, -10); ctx.quadraticCurveTo(40, 18, 0, 20); ctx.quadraticCurveTo(-40, 18, -46, -10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e0a33a'; ctx.fillRect(-40, -16, 80, 8); ctx.restore(); }
function titanicIcon(x, y, s, ang) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.fillStyle = '#1f2430'; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-260, -20); ctx.lineTo(250, -20); ctx.lineTo(220, 50); ctx.lineTo(-240, 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4f2ea'; ctx.fillRect(-180, -60, 340, 40); ctx.strokeRect(-180, -60, 340, 40); ctx.fillStyle = '#d9a441'; [-120, -40, 40, 120].forEach(fx => { ctx.fillRect(fx - 18, -150, 36, 90); ctx.strokeRect(fx - 18, -150, 36, 90); ctx.fillStyle = '#1f2430'; ctx.fillRect(fx - 18, -150, 36, 22); ctx.fillStyle = '#d9a441'; }); ctx.fillStyle = '#b8452f'; ctx.fillRect(-250, 30, 470, 16); ctx.restore(); }
function paperScreen(t) { paper(); const law = t < S.titanic.start;
  if (law) { const t0 = S.law.start; txt('1915년 봄', 540, 470, 80, INKC, null, 0, 'center', pop(t, t0 + .05));
    if (card2(540, 900, 640, 640, pop(t, C.law - .3, .4), '#fbf8f0', -.03)) { ctx.fillStyle = INKC; ctx.font = '54px Jua'; ctx.textAlign = 'center'; ctx.fillText('새 법', 0, -200); ctx.fillStyle = 'rgba(31,36,48,.35)'; for (let k = 0; k < 6; k++) ctx.fillRect(-230, -120 + k * 50, k == 5 ? 260 : 460, 16); ctx.restore(); }
    if (t > C.law + .4) stamp('통과', 700, 1120, pr(t, C.law + .4, C.law + .7), RED, 90);
    if (t < C.law - .3) { slam('⚖', 540, 880, 220, INKC, t, t0 + .2, null); } return; }
  // titanic
  ctx.fillStyle = '#a9cfe8'; ctx.fillRect(0, 380, W, 560); ctx.fillStyle = '#2f6fa8'; ctx.fillRect(0, 800, W, 140);
  const sink = E.io(pr(t, C.sink - .2, C.sink + 1.6)); ctx.save(); ctx.beginPath(); ctx.rect(0, 380, W, 420 + 4); ctx.clip(); titanicIcon(560, 760 + sink * 260, .95, -.12 * sink - .02); ctx.restore();
  txt('1912년 타이타닉호', 540, 470, 64, INKC, '#fff', 8, 'center', pop(t, C.titanic));
  ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.strokeRect(0, 380, W, 560);
  if (t > C.boatsq - .2) { txt('구명보트를 더!', 540, 980, 64, RED, '#fff', 8, 'center', pop(t, C.boatsq - .2));
    const n = Math.floor(18 * pr(t, C.boatsq, C.more + 1.0)); for (let i = 0; i < n; i++) boatIcon(110 + (i % 9) * 107, 1050 + Math.floor(i / 9) * 62, .95); } }
function wp(g, x, y, z) { const v = new THREE.Vector3(x, y, z); g.localToWorld(v); return [v.x, v.y, v.z]; }
function sizeArrow(a3, b3, a) { if (a <= 0) return; const [ax, ay] = proj(...a3), [bx, by] = proj(...b3); const p = E.out(cl(a)); const ex = lerp(ax, bx, p), ey = lerp(ay, by, p); ctx.save(); ctx.lineCap = 'round';
  [['#1f2430', 14], [YEL, 7]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke(); }); ctx.restore(); }
// ---------- overlays on 3D ----------
function overlays(t, md) { if (md != 'river') return; const hook = t < C.rewind, out = t >= S.outro.start;
  if (hook) { slam('6m', 300, 760, 150, '#fff', t, C.n6 + .05); slam('844명', 620, 960, 180, YEL, t, C.n844 + .05); }
  if (t >= S.when.start && t < S.board.start && t > C.y1915) callout('이스트랜드호', [10, 8, 0], 760, 560, pop(t, C.y1915 + .3), YEL, INKC, 48);
  if (t >= S.board.start && t < S.board.end) { if (t > C.picnic) pill('회사 소풍 🧺', 300, 560, pop(t, C.picnic), '#fff', 48); if (t > C.n2500 - .1) { const v = Math.round(2500 * E.out(pr(t, C.n2500 - .1, C.n2500 + 1.2))); pill(`탑승 ${v.toLocaleString()}명`, 700, 1060, pop(t, C.n2500 - .1), YEL, 60); } }
  if (t >= S.tilt.start && t < S.roll.start) { if (t > C.tied) callout('부두 밧줄', [-6, 1.9, -7.6], 300, 1040, pop(t, C.tied), '#fff', INKC, 46); if (t > C.lean) pill('기울기 시작 ↘', 760, 560, pop(t, C.lean), RED, 50, '#fff'); }
  if (t >= S.roll.start && t < S.dock.start && t > C.splash) slam('풍덩!', 540, 600, 140, '#fff', t, C.splash);
  if (t >= S.dock.start && t < S.toll.start) { sizeArrow([-14, 1.4, -7.2], [-14, 1.4, -1.5], pr(t, C.dock + .1, C.d6), null); if (t > C.d6) pill('6m', 560, 760, pop(t, C.d6), YEL, 90); if (t > C.dock + .2) callout('부두', [-24, 1.3, -10], 260, 1040, pop(t, C.dock + .2), '#fff', INKC, 46); }
  if (t >= S.boats.start && t < S.cog.start) { const nb = t < C.lb + .1 ? 6 : Math.min(11, 6 + Math.floor((t - C.lb - .1) / .28) + 1); pill(`구명보트 ${nb}척`, 300, 1060, pop(t, S.boats.start + .1), '#fff', 52);
    if (t > C.raft) { const nr = Math.min(16, Math.floor((t - C.raft - .2) / .14) + 1); pill(`+ 뗏목`, 780, 1060, pop(t, C.raft), '#e0a33a', 52); }
    if (t > C.top) callout('맨 위 갑판', [-3, 9.6, 1.6], 760, 520, pop(t, C.top), YEL, INKC, 50); }
  if (t >= S.cog.start && t < S.outro.start) { const [x, y] = proj(...wp(SHIP, CG.position.x, CG.position.y, CG.position.z)); if (t > C.cgw - .2) pill('무게중심', x + 230, y, pop(t, C.cgw - .2), YEL, 50);
    if (t > C.higher) { const up = pr(t, C.higher, C.higher + .5); ctx.save(); ctx.globalAlpha = up; txt('↑', x - 150, y + 20, 140, YEL, '#000', 10); ctx.restore(); }
    if (t > C.weight) callout('위에 얹은 무게', [-3, 9.6, 1.6], 300, 560, pop(t, C.weight), '#fff', INKC, 46); }
  if (out) { if (t > C.flip + 1.2) { ctx.fillStyle = `rgba(14,10,30,${.35 * pr(t, C.flip + 1.2, C.flip + 1.6)})`; ctx.fillRect(0, 0, W, H); }
    if (t > C.endw) stamp('범인: 구명보트', 540, 1450, pr(t, C.endw, C.endw + .3), RED, 84); } }
function grade(t, md) { const g = ctx.createRadialGradient(540, 960, 520, 540, 960, 1250); g.addColorStop(0, 'rgba(40,20,60,0)'); g.addColorStop(1, 'rgba(40,20,60,.36)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (md == 'river' && t >= C.rewind && t < S.board.start) { ctx.fillStyle = 'rgba(150,110,50,.22)'; ctx.fillRect(0, 0, W, H); } }
const TAGS = () => [[C.rewind, S.board.start, '1915년 7월 24일, 미국 시카고 강'], [S.board.start, S.tilt.start, '회사 소풍 가는 날 아침'], [S.tilt.start, S.dock.start, '출발 직전'], [S.dock.start, S.toll.start, '부두 바로 옆'], [S.toll.start, S.twist.start, '바다도 아닌 강에서'], [S.heavy.start, S.law.start, '원래부터 위가 무거운 배'], [S.law.start, S.boats.start, '타이타닉 이후 바뀐 규칙'], [S.boats.start, S.cog.start, '사고 직전의 이스트랜드호'], [S.cog.start, S.outro.start, '무게중심이 올라가면']];
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(5,8,15,.55)'); g.addColorStop(1, 'rgba(5,8,15,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const ta = t < C.rewind ? 1 - pr(t, C.rewind - .3, C.rewind) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 사건', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt('이스트랜드호 전복', 540, 350, 104, YEL, '#000', 12, 'center', ta); }
  const ba = t > C.rewind && t < S.outro.start ? pr(t, C.rewind, C.rewind + .4) * (1 - pr(t, S.outro.start - .3, S.outro.start)) : 0;
  if (ba > 0) { ctx.save(); ctx.globalAlpha = ba; ctx.font = '40px Jua'; const s = '강가에서 배가 뒤집힌 진짜 이유', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 120, w, 62, 31); ctx.fill(); ctx.restore(); txt(s, 540, 165, 40, '#fff', null, 0, 'center', ba); }
  TAGS().forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  const g2 = ctx.createLinearGradient(0, 1100, 0, 1920); g2.addColorStop(0, 'rgba(10,15,30,0)'); g2.addColorStop(1, 'rgba(10,15,30,.45)'); ctx.fillStyle = g2; ctx.fillRect(0, 1100, W, 820);
  txt('출처: 브리태니커, 스미소니언 매거진, 미국 해안경비대(USCG), History.com', 540, 1700, 26, '#fff', '#000', 5); txt('장면은 설명용 그래픽', 540, 1740, 26, '#fff', '#000', 5); }
function flashes(t) { const fl = pr(t, C.rewind - .25, C.rewind) * (1 - pr(t, C.rewind, C.rewind + .35)); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  if (t > C.rewind - .6 && t < C.rewind + .45) txt('◀◀', 540, 900, 160, '#fff', '#000', 12, 'center', pr(t, C.rewind - .6, C.rewind - .3) * (1 - pr(t, C.rewind, C.rewind + .45)));
  [S.board.start, S.tilt.start, S.dock.start, S.toll.start, S.twist.start, S.heavy.start, S.law.start, S.titanic.start, S.boats.start, S.cog.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .6})`; ctx.fillRect(0, 0, W, H); } }); }
const capOn = t => !(t >= S.twist.start && t < S.heavy.start);
function draw(t) { const st = state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = st.md;
  if (md == 'river') render3(); else if (md == 'flat') flatScreen(t); else if (md == 'xsec') xsecScreen(t); else if (md == 'paper') paperScreen(t);
  else if (md == 'typo') { bg('#2457d6', 'rgba(255,255,255,.08)', t); slam('그런데 말이죠', 540, 960, 150, '#fff', t, S.twist.start + .02); }
  grade(t, md); overlays(t, md); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
