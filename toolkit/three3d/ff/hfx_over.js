// ================= 핼리팩스 2D 화면 · 오버레이 =================
function wp(g, x, y, z) { const v = new THREE.Vector3(x, y, z); g.localToWorld(v); return [v.x, v.y, v.z]; }
const RED = '#e8463a', NAVY = '#14203a', INKC = '#1f2430', TEAL = '#2f7f7c', BEIGE = '#efe6d2', ORG = '#f08a24';
function bg(col = NAVY, gridc = 'rgba(255,255,255,.06)', t = 0) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = gridc; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = (t * 30) % 60; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
function slam(text, x, y, size, col, t, t0, stroke = '#000') { if (t < t0) return; const p = pr(t, t0, t0 + .22); const k = 1 + 1.4 * (1 - E.out(p)); const sh = p < 1 ? 0 : Math.max(0, 1 - (t - t0 - .22) * 5) * 8 * Math.sin(t * 90);
  ctx.save(); ctx.translate(x + sh, y); ctx.scale(k, k); txt(text, 0, 0, size, col, stroke, size * .12, 'center', cl(p * 2)); ctx.restore(); }
function stamp(text, x, y, a, col = RED, size = 90) { if (a <= 0) return; const k = 1 + 1.5 * (1 - E.out(cl(a))); ctx.save(); ctx.translate(x, y); ctx.rotate(-.08); ctx.scale(k, k); ctx.globalAlpha = cl(a * 2); ctx.font = `${size}px Jua`; const w = ctx.measureText(text).width + 70; ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.fillRect(-w / 2, -size * .8, w, size * 1.6); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-w / 2, -size * .8, w, size * 1.6); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore(); }
function paper(col = '#e9dcc0') { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(160,120,60,.08)'; for (let i = 0; i < 300; i++) ctx.fillRect((i * 97) % W, (i * 173) % H, 4, 4); }
function card2(x, y, w, h, a, col = '#fbf8f0', rot = 0) { if (a <= 0) return false; const k = E.back(cl(a)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 24); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.stroke(); return true; }
function eyeIcon(x, y, s, a = 1, hurt = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= cl(a); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 8; ctx.strokeStyle = INKC; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(0, -95, 110, 0); ctx.quadraticCurveTo(0, 95, -110, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a7ab0'; ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INKC; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(12, -12, 8, 0, 7); ctx.fill();
  if (hurt > 0) { ctx.globalAlpha *= hurt; ctx.fillStyle = 'rgba(232,70,58,.45)'; ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(0, -95, 110, 0); ctx.quadraticCurveTo(0, 95, -110, 0); ctx.fill(); } ctx.restore(); }
function shard(x, y, s, rot, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= cl(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = 'rgba(200,232,255,.85)'; ctx.strokeStyle = INKC; ctx.lineWidth = 4 / s; ctx.beginPath(); ctx.moveTo(-20, -30); ctx.lineTo(26, -10); ctx.lineTo(6, 34); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 / s; ctx.beginPath(); ctx.moveTo(-10, -18); ctx.lineTo(10, -8); ctx.stroke(); ctx.restore(); }
// ---------- cargo ----------
function drumIcon(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-26, -34, 52, 68, 8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(26, -12); ctx.moveTo(-26, 12); ctx.lineTo(26, 12); ctx.stroke(); ctx.restore(); }
function cargoScreen(t) { ctx.fillStyle = BEIGE; ctx.fillRect(0, 0, W, H); const t0 = S.cargo.start;
  txt('몽블랑호의 짐', 540, 460, 66, INKC, null, 0, 'center', pop(t, t0 + .05));
  // ship hold silhouette
  ctx.save(); ctx.strokeStyle = INKC; ctx.lineWidth = 8; ctx.fillStyle = '#34383e'; ctx.beginPath(); ctx.moveTo(90, 620); ctx.lineTo(990, 620); ctx.lineTo(930, 1060); ctx.lineTo(150, 1060); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b8452f'; ctx.fillRect(140, 1020, 800, 26); ctx.restore();
  const n = Math.floor(40 * pr(t, t0 + .2, C.ton + .9)); const cols = ['#c9a14a', '#b8452f', '#7a7a6a', '#d9a441'];
  for (let i = 0; i < n; i++) { const r = Math.floor(i / 10), c = i % 10; drumIcon(190 + c * 78 - (r % 2) * 14, 990 - r * 86, 1.1, cols[(i * 7) % 4]); }
  const tags = [['TNT', 230], ['피크르산', 430], ['면화약', 650], ['벤졸', 850]]; tags.forEach(([s, x], i) => pill(s, x, 580, pop(t, t0 + .3 + i * .25), '#fff', 40));
  if (t > C.ton - .1) { const v = Math.round(2500 * E.out(pr(t, C.ton - .1, C.ton + 1))); pill(`${v.toLocaleString()}톤+`, 540, 1440, pop(t, C.ton - .1), YEL, 92); } }
// ---------- biggest (paper) ----------
function biggestScreen(t) { paper(); const t0 = S.biggest.start;
  txt('사람이 만든 폭발 순위', 540, 470, 64, INKC, null, 0, 'center', pop(t, t0 + .05));
  if (card2(540, 700, 760, 170, pop(t, C.atom), '#d8d2c4')) { ctx.restore(); txt('1945  원자폭탄', 540, 722, 70, '#6a6a6a', null, 0, 'center', 1); txt('(그 이후)', 840, 760, 32, '#6a6a6a', null, 0, 'center', pop(t, C.atom + .3)); }
  if (card2(540, 960, 860, 230, pop(t, C.big - .1), '#fff4c8')) { ctx.restore(); txt('1917  핼리팩스', 540, 990, 92, INKC, null, 0, 'center', 1); }
  if (t > C.big + .4) stamp('원자폭탄 전 1위', 540, 1440, pr(t, C.big + .4, C.big + .7), RED, 72);
  const ap = pr(t, C.atom + .2, C.big); if (ap > 0) { ctx.save(); ctx.globalAlpha = ap; ctx.strokeStyle = INKC; ctx.lineWidth = 8; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(110, 830); ctx.lineTo(970, 830); ctx.stroke(); ctx.restore(); } }
// ---------- toll ----------
function personIcon(x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 14 * s, 7 * s, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(x - 8 * s, y - 5 * s, 16 * s, 20 * s, 6 * s); ctx.fill(); }
function tollScreen(t) { ctx.fillStyle = BEIGE; ctx.fillRect(0, 0, W, H);
  txt('사람 1명 = 약 100명', 540, 440, 46, INKC, null, 0, 'center', pop(t, S.toll.start + .05));
  const n = 110, cols = 11, gx = 160, gy = 520, step = 76; const pd = pr(t, C.dead - .1, C.dead + .9), ph = pr(t, C.hurt - .1, C.hurt + 1.1);
  for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols; const dead = i < 20, on = dead ? i / 20 < pd : (i - 20) / 90 < ph; if (!on) continue; personIcon(gx + c * step, gy + r * step + 40, 2.1, dead ? RED : ORG); }
  if (t > C.dead) pill(`사망 약 ${Math.round(2000 * E.out(pd)).toLocaleString()}명`, 300, 1360, pop(t, C.dead), RED, 56, '#fff');
  if (t > C.hurt) pill(`부상 ${Math.round(9000 * E.out(ph)).toLocaleString()}명`, 780, 1360, pop(t, C.hurt), ORG, 56, '#fff'); }
// ---------- gap clock ----------
function clockScreen(t) { bg('#101a33', 'rgba(120,180,255,.07)', t); const t0 = S.gap.start; const cx = 540, cy = 860, r = 300;
  ctx.save(); ctx.globalAlpha = pop(t, t0 + .02); ctx.strokeStyle = '#3a4a6a'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  for (let k = 0; k < 12; k++) { const an = k / 12 * Math.PI * 2; ctx.strokeStyle = '#8aa0c8'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx + Math.sin(an) * (r - 40), cy - Math.cos(an) * (r - 40)); ctx.lineTo(cx + Math.sin(an) * (r - 70), cy - Math.cos(an) * (r - 70)); ctx.stroke(); }
  const sw = E.io(pr(t, t0 + .3, C.g20 + .6)); const a0 = -Math.PI / 2, a1 = a0 + sw * Math.PI * 2 / 3;
  ctx.shadowColor = '#ffb020'; ctx.shadowBlur = 30; ctx.strokeStyle = '#ffb020'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a1) * (r - 90), cy + Math.sin(a1) * (r - 90)); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 20, 0, 7); ctx.fill(); ctx.restore();
  pill('충돌', cx, cy - r - 70, pop(t, t0 + .2), '#fff', 46);
  if (sw > .98) pill('폭발', cx + Math.cos(a0 + Math.PI * 2 / 3) * (r + 110), cy + Math.sin(a0 + Math.PI * 2 / 3) * (r + 60), pop(t, C.g20 + .6), RED, 46, '#fff');
  if (t > C.g20 - .1) { const v = Math.round(20 * E.out(pr(t, C.g20 - .1, C.g20 + .6))); txt(`${v}분`, cx, cy + 40, 150, YEL, '#000', 14, 'center', pop(t, C.g20 - .1)); }
  if (t > C.g20 + .9) txt('도망칠 시간은 충분했다', 540, 1440, 54, '#fff', '#000', 8, 'center', pop(t, C.g20 + .9)); }
// ---------- glass ----------
function glassScreen(t) { const t0 = S.glass.start; const sh = t > C.shatter ? pr(t, C.shatter, C.shatter + 1.4) : 0;
  // view from inside: window to harbour
  ctx.fillStyle = '#3a2a30'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.beginPath(); ctx.rect(170, 520, 740, 620); ctx.clip(); const g = ctx.createLinearGradient(0, 520, 0, 1140); g.addColorStop(0, '#c8d6e2'); g.addColorStop(1, '#e8eef2'); ctx.fillStyle = g; ctx.fillRect(170, 520, 740, 620);
  ctx.fillStyle = '#3d6f98'; ctx.fillRect(170, 940, 740, 200);
  const wv = t > C.wave - .2 ? pr(t, C.wave - .2, C.wave + .5) : 0; if (wv > 0) { ctx.fillStyle = `rgba(255,240,180,${1 - wv})`; ctx.beginPath(); ctx.arc(540, 930, 60 + wv * 700, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(255,255,255,${1 - wv})`; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(540, 930, 40 + wv * 900, 0, 7); ctx.stroke(); }
  else { ctx.fillStyle = '#34383e'; ctx.fillRect(470, 900, 150, 40); ctx.fillStyle = ORG; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(560 + k * 14, 900); ctx.lineTo(574 + k * 14, 860 - 18 * Math.abs(Math.sin(t * 9 + k))); ctx.lineTo(588 + k * 14, 900); ctx.fill(); } ctx.fillStyle = 'rgba(60,54,64,.8)'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(570 - k * 30, 840 - k * 50, 24 + k * 8, 0, 7); ctx.fill(); } }
  ctx.restore();
  // glass panes (intact until shatter)
  if (sh <= 0) { ctx.fillStyle = 'rgba(190,225,255,.25)'; ctx.fillRect(170, 520, 740, 620); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(240, 600); ctx.lineTo(360, 520 + 0); ctx.moveTo(700, 1100); ctx.lineTo(880, 900); ctx.stroke(); }
  // frame
  ctx.fillStyle = '#faf6ea'; ctx.strokeStyle = INKC; ctx.lineWidth = 6; [[150, 500, 780, 30], [150, 1130, 780, 40], [150, 500, 30, 670], [900, 500, 30, 670], [525, 500, 30, 640], [150, 815, 780, 26]].forEach(([x, y, w, h]) => { ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); });
  if (t < C.shatter) { const cr = pr(t, C.wave, C.shatter); if (cr > 0) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; for (let k = 0; k < 10; k++) { const an = k * .63; ctx.beginPath(); ctx.moveTo(540, 830); ctx.lineTo(540 + Math.cos(an) * 400 * cr, 830 + Math.sin(an) * 320 * cr); ctx.stroke(); } ctx.restore(); } }
  // shards flying toward viewer
  if (sh > 0) for (let i = 0; i < 26; i++) { const an = i * 2.39, d0 = 60 + (i * 37) % 260; const k = E.out(sh); const x = 540 + Math.cos(an) * (d0 + k * (500 + (i % 5) * 120)), y = 830 + Math.sin(an) * (d0 * .8 + k * (420 + (i % 4) * 100)); shard(x, y, .8 + k * (2.4 + (i % 3)), an + k * (i % 2 ? 3 : -3), 1 - pr(sh, .85, 1)); }
  // eye target
  if (t > C.shard - .1) { const a = pop(t, C.shard - .1); ctx.fillStyle = `rgba(20,10,30,${.55 * cl(a)})`; ctx.fillRect(0, 0, W, H); eyeIcon(540, 820, 2.1, a, pr(t, C.fly, C.fly + .5));
    for (let i = 0; i < 6; i++) { const q = pr(t, C.eyes + i * .1, C.fly + .3 + i * .08); if (q <= 0) continue; const an = i * 1.05 + .3, R0 = 520, Rr = lerp(R0, 140, E.io(q)); shard(540 + Math.cos(an) * Rr, 820 + Math.sin(an) * Rr * .8, 1.6, an + q * 4, 1); }
    if (t > C.fly + .3) pill('눈을 다친 사람: 수백 명', 540, 1440, pop(t, C.fly + .3), RED, 56, '#fff'); }
  if (t > C.wave - .1 && t < C.shard - .1) slam('쾅!', 540, 1440, 150, '#fff', t, C.wave - .05); }
// ---------- overlays on 3D ----------
function overlays(t, md, st) { if (md != 'harbor') return; const hook = t < C.rewind, out = t >= S.outro.start;
  if (hook) { slam('2,000명', 540, 760, 170, YEL, t, C.n2000 + .05); if (t > C.eye) { eyeIcon(540, 1020, .9, pop(t, C.eye), pr(t, C.eye + .3, C.eye + .8)); txt('?', 720, 960, 130, '#fff', '#000', 12, 'center', pop(t, C.eye + .2)); } }
  if (t >= S.when.start && t < S.collide.start && t > C.halifax) callout('핼리팩스 항구', [-10, 6, -30], 300, 1040, pop(t, C.halifax), '#fff', INKC, 46);
  if (t >= S.collide.start && t < S.collide.end) { if (MB.visible) callout('몽블랑호 (폭약선)', wp(MB, 0, 4, 0), 330, 560, pop(t, C.mb - .3), YEL, INKC, 46); callout('이모호', wp(IMO, 0, 5, 0), 800, 1020, pop(t, C.mb + .3), '#fff', INKC, 46); if (t > C.hit) slam('쾅!', 640, 760, 150, '#fff', t, C.hit); }
  if (t >= S.drift.start && t < S.blast.start) { callout('불붙은 폭약선', wp(MB, 8, 6, 0), 330, 560, pop(t, C.fire + .1), ORG, '#fff', 46); if (t > C.crew && LB.visible) { const [x, y] = proj(LB.position.x, 1.5, LB.position.z); pill('선원들 탈출', x, y - 90, pop(t, C.crew), '#fff', 44); } }
  if (t >= S.blast.start && t < S.blast.end) { if (t < C.boom) { const v = Math.round(20 * E.out(pr(t, C.m20 - .2, C.boom - .3))); pill(`충돌 후 ${v}분`, 540, 1060, pop(t, S.blast.start + .1), '#fff', 56); } else slam('쾅!!', 540, 760, 190, YEL, t, C.boom); }
  if (t >= S.nobody.start && t < S.watch.start) { CROWD.slice(0, 4).forEach((o, i) => { if (t < S.nobody.start + .3 + i * .15) return; const [x, y] = proj(o.g.position.x, 1.22 + 3.6, o.g.position.z); pill('?', x, y, pop(t, S.nobody.start + .3 + i * .15), '#fff', 52); });
    if (t > C.what - .1 && MB.visible) callout('화물: ???', wp(MB, 3, 3, 0), 760, 560, pop(t, C.what - .1), YEL, INKC, 50);
    if (t > C.unk) pill('위험한 줄 몰랐다', 540, 1060, pop(t, C.unk), RED, 52, '#fff'); }
  if (t >= S.watch.start && t < S.window.start) { if (t > C.work) { const [x, y] = proj(WORKER.g.position.x, 1.22 + 4.0, WORKER.g.position.z); pill('출근길', x, y, pop(t, C.work), '#fff', 44); }
    if (t > C.kids) { const [x, y] = proj(KIDS[1].g.position.x, 1.22 + 2.8, KIDS[1].g.position.z); pill('등굣길', x, y, pop(t, C.kids), YEL, 44); }
    if (t > C.look) pill('구경', 540, 1060, pop(t, C.look), ORG, 60, '#fff'); }
  if (t >= S.window.start && t < S.glass.start && t > C.win - .1) pill('창가', 540, 560, pop(t, C.win - .1), YEL, 64);
  if (out) { ctx.fillStyle = `rgba(14,10,30,${.35 * pr(t, S.outro.start, S.outro.start + .6)})`; ctx.fillRect(0, 0, W, H);
    if (card2(540, 820, 820, 150, pop(t, C.o1 + .2), '#fbf8f0')) { ctx.restore(); txt('폭약  →  약 2,000명 사망', 540, 840, 58, INKC, null, 0, 'center', 1); }
    if (card2(540, 1010, 820, 150, pop(t, C.o2 + .2), '#fff4c8')) { ctx.restore(); txt('구경  →  수백 명 눈 부상', 540, 1030, 58, RED, null, 0, 'center', 1); }
    if (t > C.endw) stamp('범인: 구경', 540, 1450, pr(t, C.endw, C.endw + .3), RED, 84); } }
function grade(t, md) { const g = ctx.createRadialGradient(540, 960, 520, 540, 960, 1250); g.addColorStop(0, 'rgba(40,20,60,0)'); g.addColorStop(1, 'rgba(40,20,60,.36)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (md == 'harbor' && t >= C.rewind && t < S.collide.start) { ctx.fillStyle = 'rgba(160,120,60,.16)'; ctx.fillRect(0, 0, W, H); } }
const TAGS = () => [[C.rewind, S.collide.start, '1917년 12월 6일, 캐나다 핼리팩스'], [S.collide.start, S.cargo.start, '좁은 해협에서 충돌'], [S.cargo.start, S.drift.start, '배에 실린 것'], [S.drift.start, S.blast.start, '충돌 직후'], [S.blast.start, S.biggest.start, '오전 9시 4분'], [S.biggest.start, S.toll.start, '1917년 기준'], [S.toll.start, S.twist.start, '피해'], [S.gap.start, S.nobody.start, '충돌부터 폭발까지'], [S.nobody.start, S.glass.start, '폭발 전 20분 동안'], [S.glass.start, S.outro.start, '폭발하던 순간']];
function chrome(t) { const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(5,8,15,.55)'); g.addColorStop(1, 'rgba(5,8,15,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  const ta = t < C.rewind ? 1 - pr(t, C.rewind - .3, C.rewind) : pr(t, S.outro.start, S.outro.start + .4);
  if (ta > 0) { txt('알고 보면 다른 사건', 540, 236, 62, '#fff', '#000', 10, 'center', ta); txt('핼리팩스 대폭발', 540, 350, 104, YEL, '#000', 12, 'center', ta); }
  const ba = t > C.rewind && t < S.outro.start ? pr(t, C.rewind, C.rewind + .4) * (1 - pr(t, S.outro.start - .3, S.outro.start)) : 0;
  if (ba > 0) { ctx.save(); ctx.globalAlpha = ba; ctx.font = '40px Jua'; const s = '핼리팩스 대폭발, 눈을 다친 진짜 이유', w = ctx.measureText(s).width + 60; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, 120, w, 62, 31); ctx.fill(); ctx.restore(); txt(s, 540, 165, 40, '#fff', null, 0, 'center', ba); }
  TAGS().forEach(([a, b, s]) => { if (t >= a && t < b) pill(s, 540, 300, pop(t, a + .1), '#ffffff', 46); });
  const g2 = ctx.createLinearGradient(0, 1100, 0, 1920); g2.addColorStop(0, 'rgba(10,15,30,0)'); g2.addColorStop(1, 'rgba(10,15,30,.45)'); ctx.fillStyle = g2; ctx.fillRect(0, 1100, W, 820);
  txt('출처: 브리태니커, 캐나다 공원청, 캐나다 백과사전, 미 해군연구소(USNI), History.com', 540, 1700, 25, '#fff', '#000', 5); txt('장면은 설명용 그래픽', 540, 1740, 26, '#fff', '#000', 5); }
function flashes(t) { const fl = pr(t, C.rewind - .25, C.rewind) * (1 - pr(t, C.rewind, C.rewind + .35)); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  if (t > C.rewind - .6 && t < C.rewind + .45) txt('◀◀', 540, 900, 160, '#fff', '#000', 12, 'center', pr(t, C.rewind - .6, C.rewind - .3) * (1 - pr(t, C.rewind, C.rewind + .45)));
  const bf = (t > C.boom - .05 ? 1 - pr(t, C.boom, C.boom + .5) : 0) * (t < S.biggest.start ? 1 : 0) + (t < C.rewind && t > .2 ? 1 - pr(t, .25, .8) : 0); if (bf > 0) { ctx.fillStyle = `rgba(255,250,220,${cl(bf)})`; ctx.fillRect(0, 0, W, H); }
  [S.collide.start, S.cargo.start, S.drift.start, S.biggest.start, S.toll.start, S.twist.start, S.gap.start, S.nobody.start, S.watch.start, S.window.start, S.glass.start, S.outro.start].forEach(c => { const f = 1 - pr(t, c, c + .18); if (t >= c && f > 0) { ctx.fillStyle = `rgba(255,255,255,${f * .6})`; ctx.fillRect(0, 0, W, H); } });
  if (t > S.nobody.start - .5 && t < S.nobody.start + .4) txt('◀◀', 540, 900, 140, '#fff', '#000', 12, 'center', pr(t, S.nobody.start - .5, S.nobody.start - .2) * (1 - pr(t, S.nobody.start, S.nobody.start + .4))); }
const capOn = t => !(t >= S.twist.start && t < S.gap.start);
function draw(t) { const st = state(t); camAt(t); ctx.clearRect(0, 0, W, H); const md = st.md;
  if (md == 'harbor') render3(); else if (md == 'flat') (t < S.drift.start ? cargoScreen : tollScreen)(t); else if (md == 'paper') biggestScreen(t); else if (md == 'clock') clockScreen(t); else if (md == 'glass') glassScreen(t);
  else if (md == 'typo') { bg('#2457d6', 'rgba(255,255,255,.08)', t); slam('그런데 말이죠', 540, 960, 150, '#fff', t, S.twist.start + .02); }
  grade(t, md); overlays(t, md, st.st); chrome(t); flashes(t); if (capOn(t)) caption(t); }
window.seek = async t => draw(t);
TL = await (await fetch(TLFILE)).json();
S = {}; TL.scenes.forEach(s => S[s.name] = s); C = TL.cues; KW = TL.keywords; CHUNKS = TL.lines.flatMap(l => l.chunks);
draw(+(new URLSearchParams(location.search).get('t') || 0)); window.TOTAL = TL.TOTAL; window.ready = true;
</script></body></html>
