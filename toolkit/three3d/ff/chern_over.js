// ================= 체르노빌 2D 화면 · 오버레이 =================
const RED = '#e8463a', NAVY = '#14203a', INKC = '#1f2430', TEAL = '#2f7f7c', GRN = '#7ad07a';
function bg(col = NAVY, gridc = 'rgba(255,255,255,.06)', t = 0) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = gridc; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = (t * 30) % 60; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
function slam(text, x, y, size, col, t, t0, stroke = '#000') { if (t < t0) return; const p = pr(t, t0, t0 + .22); const k = 1 + 1.4 * (1 - E.out(p)); const sh = p < 1 ? 0 : Math.max(0, 1 - (t - t0 - .22) * 5) * 8 * Math.sin(t * 90);
  ctx.save(); ctx.translate(x + sh, y); ctx.scale(k, k); txt(text, 0, 0, size, col, stroke, size * .12, 'center', cl(p * 2)); ctx.restore(); }
function stamp(text, x, y, a, col = RED, size = 90) { if (a <= 0) return; const k = 1 + 1.5 * (1 - E.out(cl(a))); ctx.save(); ctx.translate(x, y); ctx.rotate(-.08); ctx.scale(k, k); ctx.globalAlpha = cl(a * 2); ctx.font = `${size}px Jua`; const w = ctx.measureText(text).width + 70; ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.fillRect(-w / 2, -size * .8, w, size * 1.6); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * .8, w, size * 1.6); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); }
function paper(col = '#e9dcc0') { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 300; i++) ctx.fillRect((i * 97) % W, (i * 173) % H, 4, 4); }
function btnIcon(x, y, s, lit) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-60, -60, 120, 120, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lit ? '#ff3a20' : '#c02018'; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(-12, -14, 10, 0, 7); ctx.fill(); ctx.restore(); }
// ---------- surge graph (monitor) ----------
function graphScreen(t) { bg('#0c1a14', 'rgba(122,208,122,.10)', 0); const x0 = 120, x1 = 960, yb = 1000, yt = 470, xa = 330;
  ctx.strokeStyle = 'rgba(122,208,122,.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, yt - 20); ctx.lineTo(x0, yb); ctx.lineTo(x1, yb); ctx.stroke();
  txt('원자로 출력', x0 + 10, yt - 50, 46, GRN, null, 0, 'left'); txt('시간 →', x1, yb + 60, 36, 'rgba(122,208,122,.8)', null, 0, 'right');
  ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(xa, yt - 10); ctx.lineTo(xa, yb); ctx.stroke(); ctx.restore();
  btnIcon(xa, yb + 110, .7, true); txt('01:23:40 버튼', xa + 70, yb + 125, 36, '#fff', '#000', 6, 'left');
  const rev = pr(t, S.surge.start, C.spike + .7); const xe = lerp(x0, x1, rev); const f = x => x < xa ? yb - 80 - 6 * Math.sin(x * .09) : yb - 80 - (yb - 60 - yt) * Math.pow(cl((x - xa) / (720 - xa)), 2.6) * (1 + .05 * Math.sin(x * .3));
  ctx.save(); ctx.shadowColor = GRN; ctx.shadowBlur = 18; ctx.strokeStyle = '#b8ffb0'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.beginPath(); let last = [x0, f(x0)];
  for (let x = x0; x <= Math.min(xe, 760); x += 6) { const y = Math.max(yt - 80, f(x)); ctx.lineTo(x, y); last = [x, y]; } ctx.stroke(); ctx.restore();
  if (last[1] <= yt - 70) { ctx.save(); ctx.translate(last[0], last[1]); ctx.fillStyle = RED; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(40, 0); ctx.lineTo(-40, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  if (t > C.surge) pill('줄어야 정상', 560, 880, pop(t, S.surge.start + .3), '#fff', 40); if (t > C.spike + .3) { xMark(560, 800, 40, pr(t, C.spike + .3, C.spike + .6)); slam('출력 폭주', 700, 600, 100, RED, t, C.spike + .4, '#fff'); } }
// ---------- map ----------
function house(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = INKC; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-18, -22); ctx.lineTo(0, -38); ctx.lineTo(18, -22); ctx.lineTo(18, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
const HS = Array.from({ length: 34 }, (_, i) => { const a = i * 2.39996, r = 90 + (i * 53) % 260; return [540 + Math.cos(a) * r, 760 + Math.sin(a) * r * .95]; });
function mapScreen(t) { ctx.fillStyle = '#e9e0c8'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(120,150,90,.25)'; for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc((i * 211) % W, 380 + (i * 137) % 900, 40 + (i % 4) * 20, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#6fb0d8'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(760, 330); ctx.bezierCurveTo(700, 600, 820, 760, 700, 1000); ctx.bezierCurveTo(640, 1120, 720, 1240, 690, 1400); ctx.stroke();
  const gone = pr(t, C.empty, C.empty + .6); HS.forEach(([x, y], i) => house(x, y, .9, gone > i / HS.length ? '#9a9a9a' : '#f4d8a0'));
  const rr = 380 * E.out(pr(t, C.r30 - .2, C.r30 + .6)); if (rr > 0) { ctx.save(); ctx.fillStyle = 'rgba(232,70,58,.14)'; ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.arc(540, 760, rr, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(540, 760); ctx.lineTo(540 + rr, 760); ctx.stroke(); ctx.restore(); if (rr > 300) pill('반경 30km', 540 + rr / 2, 700, pop(t, C.r30 + .4), '#fff', 44); }
  ctx.save(); ctx.translate(540, 760); ctx.fillStyle = '#6a6a72'; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.fillRect(-40, -50, 80, 50); ctx.strokeRect(-40, -50, 80, 50); ctx.fillStyle = RED; ctx.fillRect(48, -110, 16, 110); ctx.strokeRect(48, -110, 16, 110); ctx.restore();
  txt('체르노빌 원전', 540, 850, 40, INKC, '#fff', 8); dot0(755, 590, '프리피야트', pop(t, S.toll.start + .3));
  if (t > C.n28) { const n = Math.round(28 * E.out(pr(t, C.n28, C.n28 + .9))); pill(`피폭 사망 ${n}명`, 540, 1080, pop(t, C.n28), RED, 60, '#fff'); }
  if (t > C.empty + .3) stamp('텅 빈 마을', 540, 460, pr(t, C.empty + .3, C.empty + .6), RED, 80);
  ctx.fillStyle = 'rgba(30,20,50,.18)'; ctx.fillRect(0, 0, W, H); }
function dot0(x, y, lab, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = cl(a); ctx.fillStyle = '#fff'; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); txt(lab, x + 24, y - 24, 40, INKC, '#fff', 8, 'left', a); }
// ---------- rule (rods pulled) ----------
function ruleScreen(t) { bg('#14203a', 'rgba(255,255,255,.05)', t); const x0 = 190, x1 = 890, yt = 760, yb = 1100, n = 12;
  ctx.fillStyle = '#4a4e56'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.fillRect(x0, yt, x1 - x0, yb - yt); ctx.strokeRect(x0, yt, x1 - x0, yb - yt);
  for (let i = 0; i < n; i++) { const x = x0 + 40 + i * (x1 - x0 - 80) / (n - 1); const out = i % 4 != 1; const p = out ? E.io(pr(t, S.rule.start + .1 + i * .08, S.rule.start + .7 + i * .08)) : 0; const y = yt + 20 - 290 * p;
    ctx.fillStyle = out && p > .5 ? '#2a2d36' : '#1a1c22'; ctx.strokeStyle = out && p > .5 ? RED : '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x - 14, y, 28, yb - yt - 40, 8); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#14203a'; ctx.fillRect(0, yb + 3, W, 120); txt('원자로 노심', 540, yb - 20, 40, '#fff', '#000', 6);
  if (t > C.rule + .6) pill('빠져 있던 제어봉', 540, 400, pop(t, C.rule + .6), RED, 50, '#fff');
  if (t > C.out) stamp('규정 위반', 540, 640, pr(t, C.out, C.out + .3), RED, 84); }
// ---------- pedal analogy ----------
function shoe(x, y, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#3a3040'; ctx.strokeStyle = INKC; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-60, -300, 120, 260, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.roundRect(-75, -60, 160, 80, 34); ctx.fill(); ctx.stroke(); ctx.restore(); }
function pedalScreen(t) { paper(); const pd = E.io(pr(t, C.brake2 + .1, C.brake2 + .6)), acc = pr(t, C.accel, C.accel + .4);
  ctx.fillStyle = '#2a2a32'; ctx.fillRect(120, 760, 840, 220); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.strokeRect(120, 760, 840, 220);
  ctx.save(); ctx.translate(330, 840 + 26 * pd); ctx.fillStyle = '#8a8f96'; ctx.strokeStyle = INKC; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-110, -40, 220, 100, 18); ctx.fill(); ctx.stroke(); ctx.restore();
  txt('브레이크', 330, 1040, 50, INKC, '#fff', 8); txt('= 제어봉', 330, 1098, 40, TEAL, '#fff', 6, 'center', pop(t, S.pedal.start + .2));
  ctx.save(); ctx.translate(760, 830 + 26 * acc); if (acc > 0) { ctx.shadowColor = RED; ctx.shadowBlur = 50 * acc; } ctx.fillStyle = acc > .3 ? RED : '#8a8f96'; ctx.strokeStyle = INKC; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-55, -60, 110, 170, 18); ctx.fill(); ctx.stroke(); ctx.restore();
  txt('액셀', 760, 1040, 50, acc > .3 ? RED : INKC, '#fff', 8);
  shoe(330, 760 - 200 * (1 - pd) + 26 * pd, -.05);
  const v = acc > 0 ? .1 + .85 * E.out(acc) + .02 * Math.sin(t * 30) : .1; ctx.save(); ctx.translate(760, 640); ctx.fillStyle = '#fbf8f0'; ctx.strokeStyle = INKC; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 130, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, 104, Math.PI * 1.75, Math.PI * 2); ctx.stroke(); const an = Math.PI * (1 + v); ctx.strokeStyle = INKC; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * 100, Math.sin(an) * 100); ctx.stroke(); ctx.restore();
  txt('반응', 760, 700, 40, INKC, null); if (t > C.accel + .2) slam('액셀이 밟혔다!', 540, 430, 90, RED, t, C.accel + .2, '#fff'); }
// ---------- overlays on 3D ----------
const WPv = o => { const v = new THREE.Vector3(); o.getWorldPosition(v); return [v.x, v.y, v.z]; };
function overlays(t, md) {
  const hook = t < S.when.start, out = t >= S.outro.start;
  if (md == 'ctrl' && hook) { callout('비상 정지 버튼', [300.3, 1.15, -.9], 540, 760, pop(t, C.button - .1), YEL, INKC, 56); ring(...proj(300.3, 1.12, -.9), t, C.button); }
  if (md == 'hall' && hook) { slam('1000톤', 540, 760, 180, '#fff', t, C.n1000); }
  if (md == 'plant') { if (t > C.chern) callout('체르노빌 원전', [-6, 13, -13], 360, 640, pop(t, C.chern), '#fff', INKC, 48); if (t > C.unit4) callout('4호기', [0, 23, 9], 760, 520, pop(t, C.unit4), YEL, INKC, 56); }
  if (md == 'ctrl' && !hook && !out) { if (t > C.test) pill('정전 대비 시험 중', 540, 520, pop(t, C.test), '#fff', 48);
    if (t > C.az5 - .5) { callout('AZ-5 비상 정지', [300.3, 1.15, -.9], 540, 820, pop(t, C.az5 - .5), YEL, INKC, 54); ring(...proj(300.3, 1.12, -.9), t, C.az5); ring(...proj(300.3, 1.12, -.9), t, C.az5 + .4, RED); } }
  if (md == 'hall' && !hook) { if (t > C.steam - .1) slam('쾅!', 540, 620, 170, YEL, t, C.steam);
    if (t > C.lid + .3) callout('1000톤 덮개', WPv(LID), 300, 860, pop(t, C.lid + .3), '#fff', INKC, 52);
    if (t > C.graphite) callout('불붙은 흑연', WPv(GR[3]), 780, 1040, pop(t, C.graphite), '#ffb070', INKC, 50);
    if (t > C.sky) pill('방사성 물질 ↑', 740, 480, pop(t, C.sky), RED, 52, '#fff'); }
  if (md == 'core') { const d = rodD(t);
    if (t < S.push.start) { if (t > C.rodw) callout('제어봉', [900, 7.6, 1.5], 280, 560, pop(t, C.rodw + .1), '#fff', INKC, 52);
      if (t > C.brake) pill('= 반응 브레이크', 760, 640, pop(t, C.brake), TEAL, 48, '#fff');
      if (t > C.tip) { callout('흑연 토막', [900, 3.5 - d, 1.5], 260, 1040, pop(t, C.tip), YEL, INKC, 56); const [x, y] = proj(900, 3.5, 1.5); ring(x, y, t, C.tip + .1); } }
    else if (t < S.rule.start) { if (t < C.react) callout('물', [900, .4, 1.5], 260, 1040, pop(t, C.water - .1), '#9fd0f0', INKC, 52);
      if (t > C.down && t < C.gone + .8) flow([[900, 5.5, 2], [900, 2, 2]], t, YEL, pr(t, C.down, C.down + .3), 2);
      if (t > C.push && t < C.react) { const [x, y] = proj(900, .5, 1.5); xMark(x + 120, y + 20, 34, pr(t, C.gone, C.gone + .3)); pill('흑연이 먼저', 760, 560, pop(t, C.push), YEL, 48); }
      if (t > C.react) { pill('반응 ↑', 760, 880, pop(t, C.react), RED, 64, '#fff'); slam('오히려!', 300, 560, 110, RED, t, C.react + .2, '#fff'); } }
    else { const [xa, ya] = proj(898.6, 7, 1), [xb, yb] = proj(898.6, 0, 1), ym = (ya + yb) / 2; ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.setLineDash([12, 10]); [ya, ym, yb].forEach(y => { ctx.beginPath(); ctx.moveTo(xa - 110, y); ctx.lineTo(xa + 10, y); ctx.stroke(); }); ctx.restore();
      txt('절반', xa - 170, ym + 14, 44, YEL, '#000', 8, 'center', pop(t, C.half)); if (t > C.stop) stamp('여기서 멈춤', 540, 560, pr(t, C.stop, C.stop + .3), RED, 80); } }
  if (md == 'ctrl' && out) { ctx.fillStyle = 'rgba(14,10,30,.25)'; ctx.fillRect(0, 0, W, H); const [x, y] = proj(300.3, 1.12, -.9); ring(x, y, t, C.btn); ring(x, y, t, C.btn + .35, RED);
    if (t > C.btn) stamp('비상 정지 버튼', 540, 1060, pr(t, C.btn, C.btn + .3), RED, 80); } }
function grade(t, md) { const g = ctx.createRadialGradient(540, 960, 520, 540, 960, 1250); g.addColorStop(0, 'rgba(40,20,60,0)'); g.addColorStop(1, 'rgba(40,20,60,.38)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (t >= C.rewind && t < S.surge.start) { ctx.fillStyle = 'rgba(160,120,60,.16)'; ctx.fillRect(0, 0, W, H); }
  if (md == 'hall') { ctx.fillStyle = 'rgba(60,20,40,.14)'; ctx.fillRect(0, 0, W, H); } }
const TAGS = () => [[C.rewind, S.press.start, '1986년 4월 26일 새벽, 소련'], [S.press.start, S.surge.start, '새벽 1시 23분 40초'], [S.surge.start, S.blast.start, '버튼을 누른 직후'], [S.blast.start, S.toll.start, '체르노빌 4호기'], [S.toll.start, S.twist.start, '사고 뒤'],
  [S.rod.start, S.rule.start, '제어봉의 구조'], [S.rule.start, S.pedal.start, '그날 밤 원자로'], [S.pedal.start, S.jam.start, '쉽게 말하면'], [S.jam.start, S.outro.start, '제어봉의 마지막']];
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(5,8,15,.55)'); g.addColorStop(1, 'rgba(5,8,15,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const ta = t < C.rewind ? 1 - pr(t, C.rewind - .3, C.rewind) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 사건', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt('체르노빌 원전 폭발', 540, 350, 104, YEL, '#000', 12, 'center', ta); }
  const ba = t > C.rewind && t < S.outro.start ? pr(t, C.rewind, C.rewind + .4) * (1 - pr(t, S.outro.start - .3, S.outro.start)) : 0;
  if (ba > 0) { ctx.save(); ctx.globalAlpha = ba; ctx.font = '40px Jua'; const s = '체르노빌을 터뜨린 진짜 방아쇠', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 120, w, 62, 31); ctx.fill(); ctx.restore(); txt(s, 540, 165, 40, '#fff', null, 0, 'center', ba); }
  TAGS().forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  const g2 = ctx.createLinearGradient(0, 1100, 0, 1920); g2.addColorStop(0, 'rgba(10,15,30,0)'); g2.addColorStop(1, 'rgba(10,15,30,.45)'); ctx.fillStyle = g2; ctx.fillRect(0, 1100, W, 820);
  txt('출처: 세계원자력협회(WNA), 미국 원자력규제위원회(NRC), OECD 원자력기구(NEA)', 540, 1700, 26, '#fff', '#000', 5); txt('장면은 설명용 그래픽', 540, 1740, 26, '#fff', '#000', 5); }
function flashes(t) { const fl = pr(t, C.rewind - .25, C.rewind) * (1 - pr(t, C.rewind, C.rewind + .35)); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  if (t > C.rewind - .6 && t < C.rewind + .45) txt('◀◀', 540, 900, 160, '#fff', '#000', 12, 'center', pr(t, C.rewind - .6, C.rewind - .3) * (1 - pr(t, C.rewind, C.rewind + .45)));
  const bf = 1 - pr(t, C.blow - .1, C.blow + .15); if (t >= C.blow - .1 && t < S.when.start && bf > 0) { ctx.fillStyle = `rgba(255,240,220,${bf})`; ctx.fillRect(0, 0, W, H); }
  [S.press.start, S.surge.start, S.blast.start, S.toll.start, S.twist.start, S.rod.start, S.rule.start, S.pedal.start, S.jam.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .7})`; ctx.fillRect(0, 0, W, H); } });
  if (t > C.lid - .05 && t < C.lid + .25) { ctx.fillStyle = `rgba(255,200,120,${.8 * (1 - pr(t, C.lid - .05, C.lid + .25))})`; ctx.fillRect(0, 0, W, H); } }
const capOn = t => !(t >= S.twist.start && t < S.rod.start);
function draw(t) { const st = state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = st.md;
  if (['ctrl', 'plant', 'hall', 'core'].includes(md)) render3(); else if (md == 'graph') graphScreen(t); else if (md == 'map') mapScreen(t); else if (md == 'rule') ruleScreen(t); else if (md == 'pedal') pedalScreen(t);
  else if (md == 'typo') { bg('#2457d6', 'rgba(255,255,255,.08)', t); slam('그런데 말이죠', 540, 960, 150, '#fff', t, S.twist.start + .02); }
  grade(t, md); overlays(t, md); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
