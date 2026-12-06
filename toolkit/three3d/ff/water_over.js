function wp(g, x, y, z) { const v = new THREE.Vector3(x, y, z); g.localToWorld(v); return [v.x, v.y, v.z]; }
const RED = '#e8463a', NAVY = '#141a2e', INKC = '#1f2430', ORGC = '#ff7a2a', SKY = '#4aa3e8', GOLDC = '#e0ad45';
function slam(text, x, y, size, col, t, t0, stroke = '#000') { if (t < t0) return; const p = pr(t, t0, t0 + .22); const k = 1 + 1.4 * (1 - E.out(p)); const sh = p < 1 ? 0 : Math.max(0, 1 - (t - t0 - .22) * 5) * 8 * Math.sin(t * 90);
  ctx.save(); ctx.translate(x + sh, y); ctx.scale(k, k); txt(text, 0, 0, size, col, stroke, size * .12, 'center', cl(p * 2)); ctx.restore(); }
function bg(col, gridc, t) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = gridc; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = (t * 30) % 60; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
function panel(x, y, w, h, a, bgc = 'rgba(255,255,255,.96)') { if (a <= 0) return false; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 14, w, h, 30); ctx.fill(); ctx.fillStyle = bgc; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INKC; ctx.stroke(); return true; }
function arrow(x0, y0, x1, y1, a, col = YEL, w = 14) { if (a <= 0) return; const p = E.out(cl(a)); const x = lerp(x0, x1, p), y = lerp(y0, y1, p), an = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = w + 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.translate(x, y); ctx.rotate(an); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w * 2.2, 0); ctx.lineTo(-w, -w * 1.8); ctx.lineTo(-w, w * 1.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function drop2(x, y, r, col = SKY) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -r * 1.7); ctx.bezierCurveTo(r * .9, -r * .6, r, 0, r, r * .15); ctx.arc(0, r * .15, r, 0, Math.PI); ctx.bezierCurveTo(-r, 0, -r * .9, -r * .6, 0, -r * 1.7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-r * .38, -r * .05, r * .16, r * .3, .3, 0, 7); ctx.fill(); ctx.restore(); }
function gauge(cx, cy, R0, v, vmax, a, label) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = cl(a * 2); ctx.translate(cx, cy); const k = E.back(cl(a)); ctx.scale(k, k);
  ctx.fillStyle = '#fbf9f4'; ctx.strokeStyle = '#000'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, R0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  const zones = [[0, .3, '#2f7f7c'], [.3, .65, '#f0c419'], [.65, 1, RED]]; zones.forEach(([a0, a1, c]) => { ctx.strokeStyle = c; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(0, 0, R0 - 34, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); ctx.stroke(); });
  for (let i = 0; i <= 8; i++) { const an = Math.PI + i / 8 * Math.PI; ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(Math.cos(an) * (R0 - 60), Math.sin(an) * (R0 - 60)); ctx.lineTo(Math.cos(an) * (R0 - 82), Math.sin(an) * (R0 - 82)); ctx.stroke(); if (i % 2 == 0) txt(String(i * vmax / 8), Math.cos(an) * (R0 - 125), Math.sin(an) * (R0 - 125) + 14, 38, INKC, null); }
  const an = Math.PI + cl(v / vmax) * Math.PI; ctx.strokeStyle = '#000'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * (R0 - 50), Math.sin(an) * (R0 - 50)); ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.stroke();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); txt(label, 0, 80, 44, INKC, null); ctx.restore(); }
function speedLines(x, y, w, h, t, col = 'rgba(255,255,255,.6)', sp = 900) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const xx = x - w / 2 + (i * 97 % w), yy = y - h / 2 + ((t * sp + i * 131) % h); ctx.beginPath(); ctx.moveTo(xx, yy - 70); ctx.lineTo(xx, yy); ctx.stroke(); } ctx.restore(); }
function personIcon(x, y, s, col = '#f0c419') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -90, 30, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-34, -55, 68, 90, 22); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-30, 35, 24, 60, 10); ctx.roundRect(6, 35, 24, 60, 10); ctx.fill(); ctx.stroke(); ctx.restore(); }
function typoScreen(t) { bg('#2457d6', 'rgba(255,255,255,.08)', t); slam('그런데 말이죠', 540, 960, 150, '#fff', t, S.twist.start + .02); }
function paperBg(t) { ctx.fillStyle = '#efe4cf'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(120,90,50,.06)'; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc((i * 173) % W, (i * 311) % H, 30 + (i % 5) * 12, 0, 7); ctx.fill(); } }
function tape(x, y, w, h, rot, col = '#fff') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#1f2430'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.restore(); }
function grade() { const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(20,20,40,0)'); g.addColorStop(1, 'rgba(40,20,70,.3)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
const GRN = '#5fae3a';
function stone(x, y, r) { ctx.save(); ctx.fillStyle = '#9a948a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(x, y, r, r * .45, -.1, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
function ripple(x, y, u, w = 120) { if (u <= 0 || u >= 1) return; ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(x, y, 20 + w * u, (20 + w * u) * .3, 0, 0, 7); ctx.stroke(); ctx.restore(); }
function waterBand(y, t) { ctx.fillStyle = '#2f86cc'; ctx.fillRect(0, y, W, H - y); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 6; for (let k = 0; k < 6; k++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) { const yy = y + 30 + k * 70 + 8 * Math.sin(x / 50 + t * 3 + k); x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); } ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
// --- belief: stone skipping + fast runner ---
function beliefScreen(t) { bg('#2a1d3a', 'rgba(255,255,255,.05)', t); slam('다들 믿는 것', 540, 470, 90, '#fff', t, C.bel + .05); waterBand(1000, t);
  if (t < C.fast) { const p = pr(t, C.skip - .3, C.fast); const hops = 4; const u = p * hops, k = Math.floor(u), f = u - k; const x0 = 120 + k * 210, x = x0 + 210 * f, y = 990 - 220 * (1 - k / hops) * Math.sin(Math.PI * f);
    if (t > C.skip - .3) stone(x, y, 44); for (let j = 0; j <= Math.min(k, hops); j++) ripple(120 + j * 210, 1000, pr(t, C.skip - .3 + j * (C.fast - C.skip + .3) / hops, C.skip + .9 + j * (C.fast - C.skip + .3) / hops));
    if (t > C.skip) pill('물수제비', 540, 700, pop(t, C.skip + .1), '#fff', 60); return; }
  const p = pr(t, C.fast, C.fast + 1.6); const x = lerp(150, 760, p); speedLines(x - 200, 860, 300, 260, t, 'rgba(255,255,255,.4)', 1600); personIcon(x, 880, 1.1, '#f3dcc6'); ripple(x - 40, 1000, (t * 3) % 1, 80); ripple(x - 160, 1000, (t * 3 + .5) % 1, 80);
  slam('빨리만 뛰면?', 540, 680, 110, YEL, t, C.fast + .2); if (t > C.fast + 1.2) txt('?', 900, 840, 200 * pop(t, C.fast + 1.2), ORGC, '#000', 12); }
// --- human: speed + power ---
function muscle(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(-46, -20, -10, -36); ctx.quadraticCurveTo(10, -60, 34, -40); ctx.quadraticCurveTo(50, -18, 30, -4); ctx.quadraticCurveTo(10, 6, 0, 0); ctx.lineTo(0, 30); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function humanScreen(t) { bg(NAVY, 'rgba(56,225,255,.07)', t);
  if (t < C.sci) { slam('사람이라면?', 540, 520, 120, '#fff', t, C.hq + .05); personIcon(540, 980, 2.2 * pop(t, C.hq + .3), '#f3dcc6'); waterBand(1120, t); return; }
  if (t < C.x15) { txt('발을 내리치는 속도', 540, 470, 66, '#fff', '#000', 8, 'center', pop(t, C.sci)); const v = 30 * E.io(pr(t, C.ms30, C.ms30 + 1.4)); gauge(540, 900, 380, v, 40, pop(t, C.sci + .1, .5), 'm/s (초속)');
    if (t > C.ms30 + .9) slam('초속 30m', 540, 1060, 110, YEL, t, C.ms30 + .9); if (t > C.kmh) pill('= 시속 100km 이상', 540, 1440, pop(t, C.kmh + .1), RED, 60, '#fff'); return; }
  txt('필요한 근육 힘', 540, 470, 70, '#fff', '#000', 8, 'center', pop(t, C.x15));
  muscle(250, 760, 1.4, '#f3dcc6'); txt('사람 최대', 250, 900, 50, '#fff', '#000', 7); txt('1', 250, 640, 70, '#fff', '#000', 8);
  const n = Math.min(15, Math.floor(15 * pr(t, C.x15 + .3, C.x15 + 2.0) + .001)); for (let k = 0; k < n; k++) muscle(560 + (k % 5) * 95, 640 + Math.floor(k / 5) * 110, .8, RED);
  if (t > C.x15 + .3) txt('필요', 750, 940, 50, '#fff', '#000', 7); if (n >= 15) slam('15배', 750, 1080, 110, YEL, t, C.x15 + 2.0);
  if (t > C.no) { ctx.fillStyle = `rgba(0,0,0,${.45 * pr(t, C.no, C.no + .3)})`; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540, 820); ctx.rotate(-.12); const k = pop(t, C.no + .1); ctx.scale(k, k); ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.beginPath(); ctx.roundRect(-300, -110, 600, 210, 26); ctx.stroke(); txt('지구에선 불가능', 0, 30, 92, RED, '#fff', 8); ctx.restore(); } }
// --- result: gravity chart ---
const LV = [[10, 6], [13, 5], [16, 4], [19, 3], [22, 1]];
function resultScreen(t) { bg('#132a3a', 'rgba(255,255,255,.05)', t);
  if (t < C.ig) { txt('지구 중력의 몇 %에서 버텼나', 540, 420, 60, '#fff', '#000', 8, 'center', pop(t, S.result.start));
    const x0 = 160, dx = 190, yb = 1020; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(80, yb + 10); ctx.lineTo(1000, yb + 10); ctx.stroke();
    LV.forEach(([g, n], i) => { const x = x0 + i * dx; const tg = i == 0 ? C.g10 : i == 2 ? C.g16 : (i == 1 ? (C.all6 + C.g16) / 2 : C.four + .5 + (i - 3) * .4); const a = pr(t, tg, tg + .3); if (a <= 0) return;
      const hl = (i == 0 && t < C.g16) || (i == 2 && t >= C.g16); txt(g + '%', x, yb + 75, hl ? 64 : 50, hl ? YEL : '#fff', '#000', 7, 'center', a);
      for (let k = 0; k < 6; k++) { const on = k < n && t > tg + .3 + k * .08; ctx.save(); ctx.globalAlpha = a; personIconMini(x, yb - 40 - k * 72, on ? (hl ? YEL : '#7fd6a0') : '#56606a'); ctx.restore(); }
      if (t > tg + .9) txt(`${n}/6`, x, yb - 490, 50, hl ? YEL : '#fff', '#000', 7, 'center', pr(t, tg + .9, tg + 1.1)); });
    if (t > C.g16) { const x = x0 + 2 * dx; moonIcon(x + 85, 520, 30 * pop(t, C.g16 + .1)); }
    if (t > C.all6 && t < C.g16) pill('6명 모두 성공!', 540, 1440, pop(t, C.all6 + .1), YEL, 56);
    if (t > C.four) pill('6명 중 4명 성공', 540, 1440, pop(t, C.four + .1), YEL, 56); return; }
  paperBg(t); tape(540, 560, 720, 130, -.03, '#fff'); txt('2013 이그노벨상', 540, 590, 80, INKC, null, 0, 'center', pop(t, C.ig + .05));
  const k = pop(t, C.ig + .3); ctx.save(); ctx.translate(540, 920); ctx.scale(k, k); ctx.fillStyle = GOLDC; ctx.strokeStyle = '#000'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-150, -170); ctx.lineTo(150, -170); ctx.quadraticCurveTo(150, 40, 0, 60); ctx.quadraticCurveTo(-150, 40, -150, -170); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-30, 60, 60, 90, 6); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-120, 150, 240, 60, 10); ctx.fill(); ctx.stroke(); ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(150, -110, 55, -1.4, 1.4); ctx.stroke(); ctx.beginPath(); ctx.arc(-150, -110, 55, Math.PI - 1.4, Math.PI + 1.4); ctx.stroke(); drop2(0, -50, 50); ctx.restore();
  pill('웃기지만 진짜 연구에 주는 상', 540, 1440, pop(t, C.ig + .8), '#fff', 44); }
function personIconMini(x, y, col) { ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y - 26, 16, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(x - 22, y - 8, 44, 46, 14); ctx.fill(); ctx.stroke(); }
function moonIcon(x, y, r) { if (r <= 0) return; ctx.save(); ctx.fillStyle = '#e8e4d8'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#bdb7a6'; [[-.3, -.2, .25], [.35, .1, .18], [-.05, .45, .14]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, c * r, 0, 7); ctx.fill(); }); ctx.restore(); }
const MODE = t => t < S.belief.start ? '3d' : t < S.twist.start ? 'belief' : t < S.secret.start ? 'typo' : t < S.human.start ? '3d' : t < S.lowg.start ? 'human' : t < S.result.start ? '3d' : t < S.outro.start ? 'result' : '3d';
function overlays(t) {
  if (t < S.belief.start) { if (t < S.intro.start) { callout('바실리스크 도마뱀', wp(lizA.g, 0, 2.3, 0), 330, 600, pop(t, .6), GRN, '#fff', 48); if (t > C.why) callout('사람', wp(pA.g, 0, 1.6, 0), 840, 820, pop(t, C.why), '#fff', INKC, 50); }
    else { pill('몸무게 약 90g', 540, 1440, pop(t, C.liz + .3), YEL, 56); if (t > C.two) pill('두 발로 달린다', 540, 560, pop(t, C.two + .1), GRN, 56, '#fff'); } }
  if (t >= S.secret.start && t < S.human.start) { const T = [[C.slap, '① 탁! 내리치기'], [C.pocket, '② 공기 주머니'], [C.close, '③ 닫히기 전에'], [C.pull, '④ 쏙! 빼기']]; const cur = T.filter(([a]) => t >= a).pop();
    if (t < C.slap) { if (t > C.hole) callout('공기 구멍', wp(tank, 0, 4, 0), 790, 620, pop(t, C.hole + .1), '#fff', INKC, 50); pill('속도 ✗', 270, 600, pop(t, S.secret.start + .3), RED, 52, '#fff'); }
    if (cur) pill(cur[1], 540, 1440, pop(t, cur[0] + .05), cur[0] == C.close ? RED : YEL, 60, cur[0] == C.close ? '#fff' : '#1f2430');
    if (t > C.pocket && t < C.pull + .3) callout('공기', wp(tank, .3, 3.2, 1.5), 830, 900, pop(t, C.pocket + .4), '#fff', INKC, 46); }
  if (t >= S.lowg.start && t < S.result.start) { if (t < C.ita) slam('중력이 약하면?', 540, 600, 100, YEL, t, C.gq + .05);
    if (t > C.ita && t < C.fin) callout('이탈리아 연구팀', wp(profC.g, 0, 2.6, 0), 300, 640, pop(t, C.ita + .2), '#fff', INKC, 46);
    if (t > C.wt) { const g = Math.round(lerp(100, 16, E.io(pr(t, C.wt + .2, C.wt + 1.6)))); if (panel(820, 620, 300, 170, pop(t, C.wt))) { txt('체중', 0, -25, 40, INKC, null); txt(g + '%', 0, 50, 70, g < 30 ? '#2f7f7c' : RED, null); ctx.restore(); } }
    if (t > C.fin && t < C.jog) callout('작은 오리발', [CX - .3, 1.3, .5], 280, 900, pop(t, C.fin + .1), YEL, INKC, 50);
    if (t > C.jog) pill('물 위 제자리 뛰기', 540, 1440, pop(t, C.jog + .05), '#fff', 56); }
  if (t >= S.outro.start) { if (t > C.o2) { const a = pop(t, C.o2 + .05); pill('지구 ✗', 300, 760, a, '#fff', 60); }
    if (t > C.o3) slam('달', 760, 820, 260, YEL, t, C.o3 + .05); }
}
function band(t, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '40px Jua'; const s = '사람이 물 위를 달리려면', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 118, w, 64, 32); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(s, 540, 164); ctx.restore(); }
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(10,15,30,.5)'); g.addColorStop(1, 'rgba(10,15,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const TE = S.intro.start; const ta = t < TE ? 1 - pr(t, TE - .3, TE) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 과학', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt('사람은 왜 물 위를 못 달릴까', 540, 350, 82, YEL, '#000', 12, 'center', ta); }
  band(t, t > TE && t < S.outro.start ? pr(t, TE, TE + .3) : 0);
  const T = [[S.intro.start, S.belief.start, '물 위를 달리는 도마뱀'], [S.secret.start, S.human.start, '도마뱀의 진짜 비밀'], [S.human.start, S.lowg.start, '사람이 하려면'], [S.lowg.start, S.result.start, '중력을 줄여 보니'], [S.result.start, S.outro.start, '실험 결과']];
  T.forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  if (t > TE) txt('출처: Minetti 외(PLoS ONE 2012), Glasheen·McMahon(Nature 1996), 사이언티픽 아메리칸, 피직스월드', 540, 1700, 24, '#fff', '#000', 5); }
function flashes(t) { [S.intro.start, S.belief.start, S.twist.start, S.secret.start, S.human.start, S.lowg.start, S.result.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .7})`; ctx.fillRect(0, 0, W, H); } }); }
const capOn = t => !((t >= S.twist.start && t < S.secret.start) || t >= C.o2);
function draw(t) { state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = MODE(t);
  if (md == '3d') render3(); else if (md == 'belief') beliefScreen(t); else if (md == 'typo') typoScreen(t); else if (md == 'human') humanScreen(t); else resultScreen(t);
  grade(); if (md == '3d') overlays(t); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
