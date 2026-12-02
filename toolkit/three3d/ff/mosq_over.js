function wp(g, x, y, z) { const v = new THREE.Vector3(x, y, z); g.localToWorld(v); return [v.x, v.y, v.z]; }
const RED = '#e8463a', NAVY = '#141a2e', INKC = '#1f2430', ORGC = '#ff7a2a', SKY = '#4aa3e8', GOLDC = '#e0ad45';
function slam(text, x, y, size, col, t, t0, stroke = '#000') { if (t < t0) return; const p = pr(t, t0, t0 + .22); const k = 1 + 1.4 * (1 - E.out(p)); const sh = p < 1 ? 0 : Math.max(0, 1 - (t - t0 - .22) * 5) * 8 * Math.sin(t * 90);
  ctx.save(); ctx.translate(x + sh, y); ctx.scale(k, k); txt(text, 0, 0, size, col, stroke, size * .12, 'center', cl(p * 2)); ctx.restore(); }
function bg(col, gridc, t) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = gridc; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = (t * 30) % 60; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
function panel(x, y, w, h, a, bgc = 'rgba(255,255,255,.96)') { if (a <= 0) return false; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 14, w, h, 30); ctx.fill(); ctx.fillStyle = bgc; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INKC; ctx.stroke(); return true; }
function arrow(x0, y0, x1, y1, a, col = YEL, w = 14) { if (a <= 0) return; const p = E.out(cl(a)); const x = lerp(x0, x1, p), y = lerp(y0, y1, p), an = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = w + 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.translate(x, y); ctx.rotate(an); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w * 2.2, 0); ctx.lineTo(-w, -w * 1.8); ctx.lineTo(-w, w * 1.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function coin2(x, y, r, rot = 0, sq = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, sq); ctx.fillStyle = GOLDC; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#a8741c'; ctx.beginPath(); ctx.arc(0, 0, r * .68, 0, 7); ctx.stroke(); ctx.fillStyle = '#a8741c'; ctx.font = `${r * .8}px Jua`; ctx.textAlign = 'center'; ctx.fillText('1', 0, r * .28); ctx.restore(); }
function drop2(x, y, r, col = SKY) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -r * 1.7); ctx.bezierCurveTo(r * .9, -r * .6, r, 0, r, r * .15); ctx.arc(0, r * .15, r, 0, Math.PI); ctx.bezierCurveTo(-r, 0, -r * .9, -r * .6, 0, -r * 1.7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-r * .38, -r * .05, r * .16, r * .3, .3, 0, 7); ctx.fill(); ctx.restore(); }
// gauge (speedometer)
function gauge(cx, cy, R0, v, vmax, a, label) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = cl(a * 2); ctx.translate(cx, cy); const k = E.back(cl(a)); ctx.scale(k, k);
  ctx.fillStyle = '#fbf9f4'; ctx.strokeStyle = '#000'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, R0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  const zones = [[0, .3, '#2f7f7c'], [.3, .65, '#f0c419'], [.65, 1, RED]]; zones.forEach(([a0, a1, c]) => { ctx.strokeStyle = c; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(0, 0, R0 - 34, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); ctx.stroke(); });
  for (let i = 0; i <= 8; i++) { const an = Math.PI + i / 8 * Math.PI; ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(Math.cos(an) * (R0 - 60), Math.sin(an) * (R0 - 60)); ctx.lineTo(Math.cos(an) * (R0 - 82), Math.sin(an) * (R0 - 82)); ctx.stroke(); if (i % 2 == 0) txt(String(i * vmax / 8), Math.cos(an) * (R0 - 125), Math.sin(an) * (R0 - 125) + 14, 38, INKC, null); }
  const an = Math.PI + cl(v / vmax) * Math.PI; ctx.strokeStyle = '#000'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * (R0 - 50), Math.sin(an) * (R0 - 50)); ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.stroke();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); txt(label, 0, 80, 44, INKC, null); ctx.restore(); }
// 2D mosquito (original simple design)
function mosq2(x, y, s, rot = 0, t = 0, a = 1) { if (a <= 0 || s <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = '#000'; ctx.lineWidth = 5; [-1, 1].forEach(sd => [-12, 0, 12].forEach(dx => { ctx.beginPath(); ctx.moveTo(dx, 10); ctx.lineTo(dx + sd * 6 + dx * .8, 40); ctx.lineTo(dx + dx * 1.6 + sd * 4, 78); ctx.stroke(); }));
  const fl = Math.sin(t * 50) * .35; ctx.fillStyle = 'rgba(210,238,255,.75)'; ctx.lineWidth = 4; [-1, 1].forEach(sd => { ctx.save(); ctx.translate(sd * 4, -10); ctx.rotate(sd * (-.6 + fl)); ctx.beginPath(); ctx.ellipse(sd * 0, -42, 18, 46, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); });
  ctx.fillStyle = '#5b5560'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(-50, 6, 46, 18, .15, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#e8e2d6'; ctx.lineWidth = 5; [-70, -52, -34].forEach(sx => { ctx.beginPath(); ctx.moveTo(sx, -8); ctx.lineTo(sx + 2, 20); ctx.stroke(); });
  ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.fillStyle = '#5b5560'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(30, -4, 17, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(36, -8, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(38, -8, 4, 0, 7); ctx.fill();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(44, 2); ctx.lineTo(82, 18); ctx.stroke(); ctx.restore(); }
function speedLines(x, y, w, h, t, col = 'rgba(255,255,255,.6)', sp = 900) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const xx = x - w / 2 + (i * 97 % w), yy = y - h / 2 + ((t * sp + i * 131) % h); ctx.beginPath(); ctx.moveTo(xx, yy - 70); ctx.lineTo(xx, yy); ctx.stroke(); } ctx.restore(); }
function personIcon(x, y, s, col = '#f0c419') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -90, 30, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-34, -55, 68, 90, 22); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-30, 35, 24, 60, 10); ctx.roundRect(6, 35, 24, 60, 10); ctx.fill(); ctx.stroke(); ctx.restore(); }
function busIcon(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#f0c419'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-160, -100, 320, 170, 26); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#bfe6ff'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.roundRect(-140 + i * 72, -80, 58, 60, 8); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#333'; [-95, 95].forEach(wx => { ctx.beginPath(); ctx.arc(wx, 72, 32, 0, 7); ctx.fill(); ctx.stroke(); }); ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(-150, 30, 12, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
// --- speed / mass ---
function speedScreen(t) { bg(NAVY, 'rgba(56,225,255,.07)', t);
  if (t < C.mosq) { txt('빗방울 낙하 속도', 540, 470, 66, '#fff', '#000', 8, 'center', pop(t, C.kmh)); const v = 30 * E.io(pr(t, C.kmh + .3, C.kmh + 1.8)); gauge(540, 900, 380, v, 40, pop(t, C.kmh + .1, .5), 'km/h');
    if (t > C.kmh + 1.2) slam('시속 약 30km', 540, 1080, 110, YEL, t, C.kmh + 1.2); return; }
  if (t < C.bus) { slam('모기 vs 빗방울', 540, 470, 84, '#fff', t, C.mosq); const g = pop(t, C.mosq + .2, .5); mosq2(270, 860, .9 * g, 0, t); const gd = E.back(pr(t, C.mosq + .4, C.mosq + 1)); drop2(750, 880, 170 * gd);
    if (t > C.mosq + .5) pill('무게 50배', 750, 1100, pop(t, C.mosq + .5), YEL, 60); return; }
  slam('사람이라면?', 540, 470, 90, '#fff', t, C.bus); const p = E.io(pr(t, C.bus + .3, C.bus + 1.6)); personIcon(760, 900, 1.6, '#f3dcc6'); speedLines(lerp(200, 520, p), 880, 300, 400, t, 'rgba(255,255,255,.35)');
  busIcon(lerp(-200, 420, p), 900, 1.15); if (p >= 1) { slam('쾅!', 700, 640, 140, RED, t, C.bus + 1.6); } }
// --- belief ---
function beliefScreen(t) { bg('#2a1d3a', 'rgba(255,255,255,.05)', t); slam('다들 믿는 것', 540, 470, 90, '#fff', t, C.bel + .05);
  for (let i = 0; i < 9; i++) { const x = 160 + i * 95, y = 560 + ((t * 520 + i * 173) % 560); drop2(x, y, 26); }
  const zz = Math.sin(t * 6), x = 540 + 230 * zz, y = 830 + 40 * Math.sin(t * 12); mosq2(x, y, .95, -Math.cos(t * 6) * .4, t, pop(t, C.bel + .2));
  if (t > C.dodge) { ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = 'rgba(255,230,0,.7)'; ctx.lineWidth = 6; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const tt = t - k * .03; const xx = 540 + 230 * Math.sin(tt * 6), yy = 830 + 40 * Math.sin(tt * 12); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); slam('요리조리 피한다?', 540, 1100, 104, YEL, t, C.dodge + .1); } }
function typoScreen(t) { bg('#2457d6', 'rgba(255,255,255,.08)', t); slam('그런데 말이죠', 540, 960, 150, '#fff', t, S.twist.start + .02); }
// --- why: paper collage ---
function paperBg(t) { ctx.fillStyle = '#efe4cf'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(120,90,50,.06)'; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc((i * 173) % W, (i * 311) % H, 30 + (i % 5) * 12, 0, 7); ctx.fill(); } }
function tape(x, y, w, h, rot, col = '#fff') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#1f2430'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.restore(); }
function whyScreen(t) { paperBg(t);
  if (t < C.light) { tape(540, 640, 760, 220, -.03, '#fff'); txt('어떻게 살았을까?', 540, 670, 84, INKC, null, 0, 'center', pop(t, C.q + .05)); const q = pop(t, C.q + .4); if (q > 0) txt('?', 540, 1000, 300 * q, ORGC, '#000', 14); return; }
  if (t < C.noresist) { // two lanes
    const lane = (cx, label, heavy, t0) => { tape(cx, 470, 400, 100, heavy ? .03 : -.03, heavy ? '#d9d4ca' : '#fff6c0'); txt(label, cx, 495, 56, INKC, null); const p = pr(t, t0, t0 + 1.4);
      if (heavy) { ctx.fillStyle = '#8f939b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(cx - 120, 920, 240, 140, 14); ctx.fill(); ctx.stroke(); const y = lerp(600, 860, Math.min(1, p * 1.6)); if (p < .62) drop2(cx, y, 60); else { slam('철퍽!', cx, 860, 80, RED, t, t0 + .9); ctx.fillStyle = SKY; ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(cx, 910, 150, 26, 0, 0, 7); ctx.fill(); ctx.stroke(); } pill('빗방울이 멈춤 = 큰 충격', cx, 1130, pop(t, t0 + 1.2), '#fff', 36); }
      else { const y = lerp(600, 1060, ((t - t0) * .45) % 1); drop2(cx, y, 60); mosq2(cx + 10, y + 70, .55, -1.3, t); speedLines(cx, 830, 220, 500, t, 'rgba(60,60,80,.25)'); pill('빗방울이 그대로 감', cx, 1130, pop(t, C.nostop + .3), YEL, 40); } };
    lane(290, '무거운 것', true, C.light + .2); lane(790, '모기', false, C.light + .4); return; }
  if (t < C.ride0) { tape(540, 520, 640, 110, .02, '#fff'); txt('받는 충격', 540, 545, 70, INKC, null); const h = 520 * (1 - .9 * E.io(pr(t, C.noresist + .4, C.noshock + 1))); ctx.fillStyle = RED; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(440, 1100 - h, 200, h, 12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(300, 1100); ctx.lineTo(780, 1100); ctx.stroke();
    if (t > C.noshock) { arrow(800, 640, 800, 1020, pop(t, C.noshock + .1), YEL, 18); pill('거의 0', 860, 1060, pop(t, C.noshock + .5), YEL, 54); } return; }
  // riding
  const y = 860 + 20 * Math.sin(t * 3); speedLines(540, 860, 700, 900, t, 'rgba(60,60,80,.3)', 1400); drop2(540, y - 60, 210); mosq2(560, y + 210, 1.0, -1.45, t); slam('올라탄다!', 540, 470, 120, ORGC, t, C.rideon + .05); }
// --- force 300G ---
function forceScreen(t) { bg(NAVY, 'rgba(56,225,255,.07)', t); txt('그 순간 몸에 걸리는 힘', 540, 470, 64, '#fff', '#000', 8, 'center', pop(t, C.f0));
  const v = 300 * E.io(pr(t, C.g300, C.g300 + 1.2)); gauge(540, 900, 380, v, 320, pop(t, C.f0 + .2, .5), '중력의 몇 배');
  if (t > C.g300) slam(`${Math.round(v)}G`, 540, 1080, 140, YEL, t, C.g300); }
function outroScreen(t) { bg(NAVY, 'rgba(56,225,255,.07)', t); txt('모기를 살린 건', 540, 560, 80, '#fff', '#000', 10, 'center', pop(t, C.o1));
  if (t > C.o2) { slam('튼튼한 몸', 540, 800, 110, '#fff', t, C.o2 + .05); xMark(540, 770, 120, pr(t, C.o2 + .7, C.o2 + 1.1)); }
  if (t > C.o3) { slam('가벼움', 540, 1080, 200, YEL, t, C.o3 + .05); mosq2(840, 950, .7, -.2, t, pop(t, C.o3 + .3)); } }
const MODE = t => t < S.speed.start ? '3d' : t < S.belief.start ? 'speed' : t < S.twist.start ? 'belief' : t < S.hit.start ? 'typo' : t < S.why.start ? '3d' : t < S.ride.start ? 'why' : t < S.force.start ? '3d' : t < S.ground.start ? 'force' : t < S.outro.start ? '3d' : 'outro';
function overlays(t) {
  if (t < S.speed.start) { callout('빗방울', wp(dA, .5, .3, 0), 840, 620, pop(t, .5), SKY, '#fff', 54); callout('모기', wp(mA.g, 0, .3, .3), 240, 1000, pop(t, .9), '#fff', INKC, 54); }
  if (t >= S.hit.start && t < S.why.start) { if (t > C.hitme - .1 && t < C.gt) pill('피하지 않고, 맞는다', 540, 1440, pop(t, C.hitme), ORGC, 54, '#fff');
    if (t > C.gt && t < C.hitd) callout('조지아공대 연구팀', wp(mProf.g, 0, 1.8, 0), 540, 560, pop(t, C.gt + .2), '#fff', INKC, 50);
    if (t > C.cam && t < C.hitd) callout('초고속 카메라', wp(camHS, 0, 2.1, 0), 300, 760, pop(t, C.cam + .2), SKY, '#fff', 52);
    if (t > C.hitd) { ctx.fillStyle = 'rgba(0,0,0,.0)'; const bl = Math.floor(t * 2) % 2; ctx.fillStyle = RED; if (bl) { ctx.beginPath(); ctx.arc(110, 470, 16, 0, 7); ctx.fill(); } txt('REC  슬로모션', 140, 486, 44, '#fff', '#000', 6, 'left'); }
    if (t > C.alive) { check(540, 1440, 70, pr(t, C.alive + .1, C.alive + .5)); pill('맞은 모기 모두 생존', 540, 1560, pop(t, C.alive + .3), YEL, 52); } }
  if (t >= S.ride.start && t < S.force.start) { const [rx, ry] = proj(RX - 3.2, RTOP - RLEN / 2, -.4); if (t > C.x20) pill('몸길이 × 20', 270, 560, pop(t, C.x20 + .2), YEL, 52);
    if (t < C.slip) callout('빗방울 앞에 붙은 모기', wp(mC.g, 0, 0, .3), 700, 600, pop(t, C.len + .3), '#fff', INKC, 46); else pill('옆으로 쓱!', 760, 620, pop(t, C.slip + .4), ORGC, 60, '#fff'); }
  if (t >= S.ground.start && t < S.outro.start) { if (t < C.splat) pill('땅 가까이 낮게 날 때', 540, 560, pop(t, C.gq + .2), '#fff', 52);
    if (t > C.nogap && t < C.splat + .1) pill('빠져나올 틈 없음', 540, 1440, pop(t, C.nogap + .1), RED, 54, '#fff');
    if (t > C.splat + .1) { const [x, y] = proj(GX, .6, 1); xMark(x, y - 260, 110, pr(t, C.splat + .3, C.splat + .7)); pill('바닥에 처박힘', 540, 1440, pop(t, C.splat + .4), RED, 56, '#fff'); } }
}
function grade() { const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(20,20,40,0)'); g.addColorStop(1, 'rgba(40,20,70,.3)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function band(t, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '40px Jua'; const s = '빗방울 맞은 모기의 생존법', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 118, w, 64, 32); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(s, 540, 164); ctx.restore(); }
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(10,15,30,.5)'); g.addColorStop(1, 'rgba(10,15,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const TE = C.kmh; const ta = t < TE ? 1 - pr(t, TE - .3, TE) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 과학', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt('빗방울 맞은 모기는 왜 살까', 540, 350, 84, YEL, '#000', 12, 'center', ta); }
  band(t, t > TE && t < S.outro.start ? pr(t, TE, TE + .3) : 0);
  const T = [[S.speed.start, S.belief.start, '빗방울의 속도'], [S.hit.start, S.why.start, '실제로 실험해 보니'], [S.why.start, S.ride.start, '살아남은 이유'], [S.ride.start, S.force.start, '빗방울 위의 모기'], [S.force.start, S.ground.start, '그 순간의 충격'], [S.ground.start, S.outro.start, '땅 가까이라면?']];
  T.forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  if (t > TE) txt('출처: 조지아공대 Hu 연구팀(PNAS 2012), 사이언티픽 아메리칸, 디스커버, NPR', 540, 1700, 26, '#fff', '#000', 5); }
function flashes(t) { [S.speed.start, S.belief.start, S.twist.start, S.hit.start, S.why.start, S.ride.start, S.force.start, S.ground.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .7})`; ctx.fillRect(0, 0, W, H); } }); }
const capOn = t => !((t >= S.twist.start && t < S.hit.start) || t >= S.outro.start);
function draw(t) { state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = MODE(t);
  if (md == '3d') render3(); else if (md == 'speed') speedScreen(t); else if (md == 'belief') beliefScreen(t); else if (md == 'typo') typoScreen(t); else if (md == 'why') whyScreen(t); else if (md == 'force') forceScreen(t); else outroScreen(t);
  grade(); if (md == '3d') overlays(t); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
