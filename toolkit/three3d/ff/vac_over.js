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
function face(x, y, r, eyeOut = 0, mouth = 'o', col = '#f3dcc6') { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  [-1, 1].forEach(s => { const ex = s * r * .38, ey = -r * .15 - eyeOut * r * .9; if (eyeOut > 0) { ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.beginPath(); for (let k = 0; k <= 8; k++) { const yy = -r * .15 - eyeOut * r * .9 * k / 8; ctx.lineTo(ex + (k % 2 ? 12 : -12), yy); } ctx.stroke(); } ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, r * (eyeOut > 0 ? .26 : .14), 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(ex, ey, r * .08, 0, 7); ctx.fill(); });
  ctx.lineWidth = 7; ctx.strokeStyle = '#000'; ctx.beginPath(); if (mouth == 'o') ctx.ellipse(0, r * .45, r * .14, r * .18, 0, 0, 7); else if (mouth == 'tight') { ctx.moveTo(-r * .3, r * .45); ctx.lineTo(r * .3, r * .45); } else ctx.arc(0, r * .35, r * .3, .2, Math.PI - .2); ctx.stroke(); if (mouth == 'tight') { ctx.fillStyle = '#e8a0a0'; [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(s * r * .55, r * .4, r * .16, r * .1, 0, 0, 7); ctx.fill(); }); } ctx.restore(); }
function burst(x, y, r, col = YEL, n = 12) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * Math.PI * 2, rr = k % 2 ? r * .55 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function iceBlock(x, y, w, h, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(170,225,255,.75)'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 20); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.roundRect(x - w / 2 + 20, y - h / 2 + 20, 30, h * .5, 12); ctx.fill(); ctx.restore(); }
// --- belief: 영화 속 우주 ---
function beliefScreen(t) { ctx.fillStyle = '#1a1426'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#9e2b2b'; for (let s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(540 + s * 540, 380); ctx.quadraticCurveTo(540 + s * 470, 800, 540 + s * 520, 1200); ctx.lineTo(540 + s * 540, 1200); ctx.fill(); }
  ctx.fillStyle = '#0b1026'; ctx.strokeStyle = '#e8e2d6'; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(110, 590, 860, 540, 18); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(117, 597, 846, 526, 14); ctx.clip(); ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { ctx.globalAlpha = .5 + .5 * Math.sin(t * 3 + i); ctx.fillRect((i * 97) % 846 + 117, (i * 53) % 526 + 597, 4, 4); } ctx.globalAlpha = 1;
  if (t < C.pop) { const e = .5 + .5 * Math.sin((t - C.eye) * 14); face(540, 900, 170, pr(t, C.eye + .3, C.eye + .9) * (.7 + .3 * e), 'o'); }
  else if (t < C.ice) { const g = E.io(pr(t, C.pop, C.pop + 1.4)); if (t < C.pop + 1.5) { ctx.save(); ctx.translate(540, 900); ctx.scale(1 + .7 * g, 1 + .55 * g); personIcon(0, 40, 2.0, '#f3dcc6'); ctx.restore(); } else { burst(540, 880, 260 * pop(t, C.pop + 1.5), YEL); txt('펑!', 540, 910, 150, RED, '#000', 12, 'center', pop(t, C.pop + 1.5)); } }
  else if (t < C.all) { personIcon(540, 930, 2.0, '#a9d8f5'); iceBlock(540, 880, 420, 470, pr(t, C.ice + .6, C.ice + 1.4)); txt('꽁꽁', 540, 690, 90, '#fff', '#000', 10, 'center', pop(t, C.ice + 1.4)); }
  else { [[290, 'eye'], [540, 'pop'], [790, 'ice']].forEach(([x, k], i) => { const a = pop(t, C.all + i * .2); if (a <= 0) return; ctx.save(); ctx.translate(x, 860); ctx.scale(a, a); if (k == 'eye') face(0, 0, 95, .6, 'o'); else if (k == 'pop') { burst(0, 0, 120, YEL); txt('펑', 0, 30, 80, RED, '#000', 8); } else { personIcon(0, 40, .9, '#a9d8f5'); iceBlock(0, 0, 180, 220, 1); } ctx.restore(); txt('?', x + 90, 780, 90, ORGC, '#000', 10, 'center', a); }); }
  ctx.restore(); txt('영화 속 우주', 540, 500, 84, '#fff', '#000', 10, 'center', pop(t, S.belief.start + .1));
  if (t > C.all) slam('다들 믿는 것', 540, 1440, 96, YEL, t, C.all + .5); }
// --- skin: 투명 분해 ---
function skinScreen(t) { bg('#0f2236', 'rgba(110,200,255,.12)', t);
  const sw = E.io(pr(t, C.swell, C.swell + 1.2)); const sx = 1 + .22 * sw, sy = 1 + .1 * sw; const cx = 540, cy = 800;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sx, sy);
  ctx.fillStyle = 'rgba(255,200,170,.25)'; ctx.strokeStyle = YEL; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, -230, 85, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-120, -140, 240, 300, 70); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-110, 150, 90, 160, 30); ctx.roundRect(20, 150, 90, 160, 30); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.roundRect(-90, -110, 180, 240, 50); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  const pa = pr(t, C.swell - .3, C.swell + .3); for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2 + .2; const r0 = 50, r1 = 150 + 18 * Math.sin(t * 6 + k); arrow(cx + Math.cos(an) * r0 * sx, cy - 20 + Math.sin(an) * r0 * sy, cx + Math.cos(an) * r1 * sx, cy - 20 + Math.sin(an) * r1 * sy, pa, ORGC, 10); }
  if (t > C.skin + .4) { const a = pop(t, C.skin + .4); ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(cx - 140 * sx, cy - 60); ctx.lineTo(250, 640); ctx.stroke(); ctx.restore(); pill('피부 = 압력복', 250, 610, a, YEL, 54); }
  if (t > C.swell) pill('퉁퉁', 860, 760, pop(t, C.swell + .3), ORGC, 60, '#fff');
  if (t > C.hold) { check(860, 960, 70, pr(t, C.hold + .2, C.hold + .6)); pill('부어도 안 터진다', 540, 1440, pop(t, C.hold + .1), '#fff', 58); } }
// --- cold: 보온병 ---
function hotBody(x, y, r) { ctx.save(); ctx.fillStyle = '#ff8a5a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); txt('37°C', x, y + 16, 44, '#fff', '#000', 6); ctx.restore(); }
function coldScreen(t) { bg('#14213d', 'rgba(255,255,255,.05)', t);
  if (t < C.cold) { slam('얼어붙을까?', 540, 640, 120, '#fff', t, C.cq + .05); personIcon(540, 1020, 1.6, '#a9d8f5'); iceBlock(540, 980, 300, 330, .4 * pop(t, C.cq + .4)); txt('?', 760, 930, 200 * pop(t, C.cq + .6), ORGC, '#000', 12); return; }
  if (t < C.thermos) { [[300, '지구', true], [780, '우주', false]].forEach(([x, lab, air], i) => { const a = pop(t, C.cold + i * .3); if (!panel(x, 860, 420, 520, a, air ? '#dbeefa' : '#0b1026')) return;
      txt(lab, 0, -200, 60, air ? INKC : '#fff', null); hotBody(0, 30, 70);
      if (air && t > C.noair) txt('열 뺏김', 0, 200, 48, RED, '#fff', 6, 'center', pr(t, C.noair + .4, C.noair + .7)); if (air) for (let k = 0; k < 14; k++) { const an = k * 2.4 + t * .8, rr = 120 + (k * 37 % 90); const px = Math.cos(an) * rr, py = 30 + Math.sin(an) * rr * .9; ctx.fillStyle = SKY; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, py, 14, 0, 7); ctx.fill(); ctx.stroke(); }
      else txt('공기 없음', 0, 200, 48, YEL, '#000', 6, 'center', pr(t, C.noair, C.noair + .3));
      ctx.restore(); });
    if (t > C.noair) { arrow(160, 860, 70, 860, pr(t, C.noair + .2, C.noair + .6), RED, 12); arrow(440, 860, 530, 860, pr(t, C.noair + .2, C.noair + .6), RED, 12);  }
    return; }
  const a = pop(t, C.thermos); ctx.save(); ctx.translate(540, 860); ctx.scale(a, a);
  ctx.fillStyle = '#c9ced6'; ctx.strokeStyle = '#000'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-210, -330, 420, 640, 60); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0b1026'; ctx.beginPath(); ctx.roundRect(-170, -290, 340, 560, 44); ctx.fill(); ctx.fillStyle = '#e8e2d6'; ctx.beginPath(); ctx.roundRect(-130, -250, 260, 480, 34); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff8a5a'; ctx.beginPath(); ctx.roundRect(-110, -150, 220, 360, 26); ctx.fill(); ctx.fillStyle = '#555'; ctx.beginPath(); ctx.roundRect(-110, -380, 220, 70, 16); ctx.fill(); ctx.stroke();
  for (let k = 0; k < 3; k++) { const u = (t * .8 + k / 3) % 1; const y = 160 - u * 300; ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-60 + k * 60, y); ctx.lineTo(-115, y - 40); ctx.lineTo(-60 + k * 60, y - 80); ctx.stroke(); }
  ctx.restore(); if (a > .5) { pill('진공', 870, 700, pop(t, C.thermos + .4), YEL, 56); arrow(800, 740, 730, 780, pr(t, C.thermos + .5, C.thermos + .8), YEL, 10); }
  if (t > C.slow) pill('몸은 천천히 식는다', 540, 1440, pop(t, C.slow + .1), '#fff', 58); }
// --- boil: 기압과 끓는점 ---
function boilScreen(t) { bg('#132a3a', 'rgba(255,255,255,.05)', t);
  if (t < C.press) { slam('진짜 무서운 건?', 540, 760, 116, YEL, t, C.bq + .05); txt('?', 540, 1020, 260 * pop(t, C.bq + .5), '#fff', '#000', 14); return; }
  const u = E.io(pr(t, C.press + .2, C.b37 + 1.0)); const bp = Math.round(lerp(100, 37, u));
  if (panel(300, 760, 440, 470, pop(t, C.press))) { txt('기압', 0, -170, 54, INKC, null); const h = 300 * (1 - u * .94); ctx.fillStyle = '#dfe6ea'; ctx.beginPath(); ctx.roundRect(-60, -120, 120, 300, 14); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = SKY; ctx.fillRect(-56, 176 - h, 112, h); txt(u > .9 ? '거의 0' : '1기압', 0, 220, 44, INKC, null); ctx.restore(); }
  if (panel(780, 760, 440, 470, pop(t, C.press + .3))) { txt('물이 끓는 온도', 0, -170, 46, INKC, null); txt(bp + '°C', 0, 30, 130, bp < 50 ? RED : INKC, null); ctx.restore(); }
  arrow(530, 760, 550, 760, 1, YEL, 10);
  if (t > C.b37) { const a = pop(t, C.b37 + .2); ctx.save(); ctx.translate(540, 1050); ctx.scale(a * .85, a * .85); ctx.fillStyle = 'rgba(160,215,255,.8)'; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-70, -80); ctx.lineTo(70, -80); ctx.lineTo(55, 40); ctx.lineTo(-55, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 6; k++) { const q = (t * 1.5 + k / 6) % 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-35 + k * 14, 30 - q * 110, 6 + 4 * q, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore();
    pill('체온에서 보글보글', 540, 1440, pop(t, C.b37 + .6), RED, 58, '#fff'); } }
// --- culprit: 네온 ---
function brain(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); [[-60, -20, 70], [10, -50, 75], [70, -5, 65], [40, 50, 60], [-40, 45, 60]].forEach(([a, b, r]) => { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, 7); }); ctx.fill(); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -110); ctx.quadraticCurveTo(-20, 0, 10, 100); ctx.stroke(); ctx.restore(); }
function culpritScreen(t) { bg('#05070f', 'rgba(56,225,255,.12)', t);
  [['폭발', 300, C.cul + .3], ['추위', 780, C.cul + 1.1]].forEach(([s, x, t0]) => { pill(s, x, 620, pop(t, t0 - .2), '#2a2d33', 80, '#fff'); xMark(x + 115, 560, 55, pr(t, t0 + .2, t0 + .6)); });
  if (t > C.o2) { const dr = E.io(pr(t, C.o2 + .3, C.o2 + 1.6)); brain(540, 930, 1.5 * pop(t, C.o2), `rgb(${lerp(255, 160, dr)},${lerp(150, 140, dr)},${lerp(190, 200, dr)})`);
    if (panel(880, 1000, 170, 330, pop(t, C.o2 + .2), '#0b1026')) { txt('O₂', 0, -120, 46, '#fff', null); ctx.strokeStyle = '#38e1ff'; ctx.lineWidth = 5; ctx.strokeRect(-40, -90, 80, 220); const h = 216 * (1 - dr); ctx.fillStyle = dr > .6 ? RED : '#38e1ff'; ctx.fillRect(-38, 128 - h, 76, h); ctx.restore(); }
    slam('산소 끊긴 뇌', 540, 1440, 100, YEL, t, C.o2 + .4); } }
// --- lungs ---
function lung(x, s, sd, col) { ctx.save(); ctx.translate(x, 900); ctx.scale(sd * s, s); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 9 / s; ctx.beginPath(); ctx.moveTo(-20, -200); ctx.bezierCurveTo(-150, -170, -170, 120, -120, 200); ctx.quadraticCurveTo(-40, 230, 0, 170); ctx.lineTo(0, -160); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function lungsScreen(t) { bg('#2a1d3a', 'rgba(255,255,255,.05)', t);
  if (t < C.inflate) { face(540, 860, 220, 0, 'tight'); slam('숨 꾹 참기?', 540, 560, 110, '#fff', t, C.lq + .1); txt('꾹', 800, 1000, 110 * pop(t, C.lq + .8), YEL, '#000', 10); return; }
  const g = E.io(pr(t, C.inflate, C.inflate + 1.4)); const s = 1 + .35 * g; const sh = t > C.tear ? Math.max(0, 1 - (t - C.tear) * 2) * 10 * Math.sin(t * 80) : 0;
  ctx.save(); ctx.translate(sh, 0); ctx.strokeStyle = '#000'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(540, 600); ctx.lineTo(540, 760); ctx.stroke(); lung(520, s, 1, '#f08aa0'); lung(560, s, -1, '#f08aa0');
  for (let k = 0; k < 6; k++) { const an = -1.2 + k * .48; arrow(540 + Math.cos(an) * 160 * s * (k < 3 ? -1 : 1), 900 + Math.sin(an) * 140, 540 + Math.cos(an) * 260 * s * (k < 3 ? -1 : 1), 900 + Math.sin(an) * 200, pr(t, C.inflate + .3, C.inflate + .8) * (t > C.tear ? 0 : 1), ORGC, 9); }
  if (t > C.tear) { const a = pr(t, C.tear, C.tear + .3); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.globalAlpha = a; [[380, 820], [700, 860], [420, 1000]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y + 40); ctx.lineTo(x - 10, y + 70); ctx.lineTo(x + 25, y + 110); ctx.stroke(); }); ctx.globalAlpha = 1; }
  ctx.restore(); txt('폐 속 공기', 540, 520, 70, '#fff', '#000', 8, 'center', pop(t, C.inflate));
  if (t > C.tear) pill('숨 참기 = 폐 손상', 540, 1440, pop(t, C.tear + .2), RED, 58, '#fff'); }
const MODE = t => t < S.belief.start ? '3d' : t < S.twist.start ? 'belief' : t < S.skin.start ? 'typo' : t < S.cold.start ? 'skin' : t < S.boil.start ? 'cold' : t < S.lab.start ? 'boil' : t < S.culprit.start ? '3d' : t < S.lungs.start ? 'culprit' : t < S.outro.start ? 'lungs' : '3d';
function stopwatch(x, y, r, u, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillRect(-16, -r - 30, 32, 26); ctx.strokeRect(-16, -r - 30, 32, 26);
  ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 14, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2); ctx.fill(); txt('15초', 0, 16, 50, '#fff', '#000', 8); ctx.restore(); }
function overlays(t) {
  if (t < S.belief.start) { callout('헬멧', wp(helmet, 0, .4, 0), 820, 620, pop(t, .9), '#fff', INKC, 50); stopwatch(230, 1440, 100, pr(t, 1.2, 2.9), pop(t, 1.2)); }
  if (t >= S.lab.start && t < S.culprit.start) {
    if (t < C.leak) { callout('진공실', wp(ch, 0, 5.4, -1), 300, 620, pop(t, S.lab.start + .4), '#fff', INKC, 50); }
    if (t > C.leak && t < C.spit) { callout('호스 빠짐!', [CX - 1.0, .8, -1.2], 300, 680, pop(t, C.leak + .3), RED, '#fff', 50); flow([[CX + .2, 2.0, -1.0], [CX + 1.4, 2.6, .4], [CX + 2.6, 3.0, 1.2]], t, '#fff', pr(t, C.leak + .3, C.leak + .6), 2); }
    if (t > C.spit && t < C.faint) callout('침이 보글보글', [CX + .2, .45 + 1.25 * 1.5, -1.0], 330, 640, pop(t, C.spit + .5), SKY, '#fff', 50);
    if (t > C.faint && t < C.refill) pill('정신 잃음', 540, 1440, pop(t, C.faint + .4), RED, 60, '#fff');
    if (t > C.refill) { flow([[CX + 3.2, 2.6, -1.6], [CX + 2, 2.2, -1], [CX + .8, 1.4, -.8]], t, SKY, pr(t, C.refill, C.refill + .4) * (1 - pr(t, C.alive + .5, C.alive + .9)), 2); if (t < C.alive) pill('공기 다시 채움', 540, 1440, pop(t, C.refill + .2), SKY, 58, '#fff'); }
    if (t > C.alive) { pill('생존', 540, 1440, pop(t, C.alive + .3), '#2f7f7c', 66, '#fff'); check(820, 700, 70, pr(t, C.alive + .5, C.alive + .9)); } }
  if (t >= S.outro.start) { if (t > C.o2b) { pill('숨 참기', 780, 820, pop(t, C.o2b + .1), '#fff', 58); xMark(890, 770, 50, pr(t, C.o2b + .4, C.o2b + .7)); }
    if (t > C.o3) slam('후~ 내쉬기', 540, 1280, 130, YEL, t, C.o3 + .05); }
}
function band(t, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '40px Jua'; const s = '우주에서 헬멧을 벗으면', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 118, w, 64, 32); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(s, 540, 164); ctx.restore(); }
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(10,15,30,.5)'); g.addColorStop(1, 'rgba(10,15,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const TE = S.belief.start + .5; const ta = t < TE ? 1 - pr(t, TE - .3, TE) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 과학', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt('우주에서 헬멧을 벗으면', 540, 350, 86, YEL, '#000', 12, 'center', ta); }
  band(t, t > TE && t < S.outro.start ? pr(t, TE, TE + .3) : 0);
  const T = [[S.skin.start, S.cold.start, '터질까?'], [S.cold.start, S.boil.start, '얼어붙을까?'], [S.boil.start, S.lab.start, '진짜 위험'], [S.lab.start, S.culprit.start, '실제 사고'], [S.culprit.start, S.lungs.start, '범인'], [S.lungs.start, S.outro.start, '숨을 참으면?']];
  T.forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  if (t > TE) txt('출처: 사이언티픽 아메리칸(Buckey), 라이브사이언스(NASA Lehnhardt), 휴스턴대 Engines of Our Ingenuity(NASA Barratt)', 540, 1700, 22, '#fff', '#000', 5); }
function flashes(t) { [S.belief.start, S.twist.start, S.skin.start, S.cold.start, S.boil.start, S.lab.start, S.culprit.start, S.lungs.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .7})`; ctx.fillRect(0, 0, W, H); } }); }
const capOn = t => !((t >= S.twist.start && t < S.skin.start) || t >= C.o3);
function draw(t) { state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = MODE(t);
  if (md == '3d') render3(); else ({ belief: beliefScreen, typo: typoScreen, skin: skinScreen, cold: coldScreen, boil: boilScreen, culprit: culpritScreen, lungs: lungsScreen })[md](t);
  grade(); if (md == '3d') overlays(t); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
