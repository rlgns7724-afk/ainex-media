// 1977 테네리페 활주로 참사 — 동시에 눌린 무전 버튼 (레트로 포스터)
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '테네리페 1977', TOPIC = '1977 테네리페 활주로 참사의 진짜 원인', SOURCE = '출처: 미국 연방항공청(FAA), PBS NOVA, SKYbrary, History.com, CBS 뉴스';
const TAGS = { year: '1977년 3월 27일', bomb: '원래 목적지', fog: '작은 공항', tower: '관제탑', taxi: '활주로 위', go: '그 순간', crash: '', wait: '관제탑의 무전', same: '같은 주파수', noise: '무전기 속', lost: '', rule: '사고 뒤', outro: '진짜 범인', ask: '' };
const MASCOT = { hook: 'shock', year: 'idle', bomb: 'shock', fog: 'think', tower: 'think', taxi: 'idle', go: 'shock', crash: 'shock', but: 'shock', wait: 'point', same: 'point', noise: 'shock', lost: 'think', rule: 'point', outro: 'point', ask: 'think' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
const g = (x, y, sc, s, rot = 0, f = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" ${f ? 'filter="url(#rRough)"' : ''}>${s}</g>`;
const OL = `stroke="${RC.ink}" stroke-width="8" stroke-linejoin="round"`;
const Q = {
  // 점보기 옆모습 (원점 = 바퀴 바닥 가운데, 오른쪽을 봄). o.stripe 띠 색
  jumbo(x, y, sc, t, o = {}) { const { stripe = RC.red, body = RC.cream, dir = 1, tilt = 0, gear = 1 } = o; let s = '';
    s += `<path d="M-330 -120 L-280 -120 L-330 -300 L-372 -300Z" fill="${body}" ${OL}/><path d="M-352 -280 L-326 -280 L-312 -220 L-338 -220Z" fill="${stripe}"/>`;
    s += `<path d="M-120 -96 L-250 -20 L-200 -20 L20 -96Z" fill="${RC.navy}" ${OL}/>`;
    s += `<path d="M-340 -128 Q-350 -100 -300 -70 L250 -70 Q320 -74 334 -104 Q330 -132 280 -140 Q240 -190 150 -190 Q110 -190 90 -150 L-300 -150 Q-330 -148 -340 -128Z" fill="${body}" ${OL}/>`;
    s += `<path d="M-330 -112 L320 -112 L318 -98 L-326 -98Z" fill="${stripe}"/>`;
    for (let i = 0; i < 18; i++) s += `<rect x="${-270 + i * 30}" y="-134" width="12" height="14" rx="4" fill="${RC.navy}"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${130 + i * 26}" y="-176" width="11" height="13" rx="4" fill="${RC.navy}"/>`;
    s += `<path d="M276 -128 L304 -124 L300 -112 L272 -116Z" fill="${RC.ink}"/>`;
    s += `<path d="M30 -100 L-90 -40 L-40 -40 L80 -100Z" fill="${RC.paper2}" ${OL}/>`;
    s += `<ellipse cx="-30" cy="-48" rx="44" ry="20" fill="${RC.navy}" ${OL}/><ellipse cx="-110" cy="-22" rx="36" ry="16" fill="${RC.navy}" stroke="${RC.ink}" stroke-width="6"/>`;
    if (gear) s += `<path d="M230 -70 V-14 M-40 -70 V-14 M-90 -70 V-14" stroke="${RC.ink}" stroke-width="8"/><circle cx="230" cy="-12" r="12" fill="${RC.ink}"/><circle cx="-40" cy="-12" r="12" fill="${RC.ink}"/><circle cx="-90" cy="-12" r="12" fill="${RC.ink}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${sc * dir} ${sc}) rotate(${-tilt})" filter="url(#rRough)">${s}</g>`; },
  // 위에서 본 점보기 (원점 = 가운데, 위쪽을 봄)
  top(x, y, sc, rot, col = RC.cream, stripe = RC.red) { const s = `<path d="M0 -190 Q22 -180 24 -120 L26 120 Q20 170 0 180 Q-20 170 -26 120 L-24 -120 Q-22 -180 0 -190Z" fill="${col}" ${OL}/>
    <path d="M24 -30 L190 60 L190 84 L26 40Z M-24 -30 L-190 60 L-190 84 L-26 40Z" fill="${col}" ${OL}/><path d="M22 130 L86 170 L86 184 L22 166Z M-22 130 L-86 170 L-86 184 L-22 166Z" fill="${col}" ${OL}/>
    <rect x="-8" y="-170" width="16" height="320" fill="${stripe}"/><ellipse cx="80" cy="34" rx="12" ry="26" fill="${RC.navy}"/><ellipse cx="140" cy="62" rx="11" ry="24" fill="${RC.navy}"/><ellipse cx="-80" cy="34" rx="12" ry="26" fill="${RC.navy}"/><ellipse cx="-140" cy="62" rx="11" ry="24" fill="${RC.navy}"/>`;
    return g(x, y, sc, s, rot); },
  // 관제탑 (원점 = 바닥 가운데)
  tower(x, y, sc, t, o = {}) { const { lamp = 0 } = o; let s = `<path d="M-90 0 L-60 -60 L60 -60 L90 0Z" fill="${RC.navy}" ${OL}/><rect x="-44" y="-430" width="88" height="372" fill="${RC.cream}" ${OL}/>`;
    for (let yy = -400; yy < -80; yy += 60) s += `<rect x="-14" y="${yy}" width="28" height="30" fill="${RC.navy}"/>`;
    s += `<path d="M-110 -430 L110 -430 L140 -540 L-140 -540Z" fill="${RC.navy}" ${OL}/><path d="M-118 -448 L118 -448 L136 -522 L-136 -522Z" fill="${RC.mustard}"/>`;
    for (let i = -3; i <= 3; i++) s += `<path d="M${i * 38} -448 L${i * 44} -522" stroke="${RC.navy}" stroke-width="8"/>`;
    s += `<rect x="-120" y="-570" width="240" height="30" fill="${RC.red}" ${OL}/><path d="M0 -570 V-660" stroke="${RC.ink}" stroke-width="8"/><circle cx="0" cy="-668" r="12" fill="${lamp && (t * 2 % 1) < .5 ? RC.red : RC.ink}"/>`;
    return g(x, y, sc, s); },
  // 안개 띠 (y 근처, 세기 k)
  fog(y0, y1, t, k, n = 9, seed = 4) { if (k <= 0) return ''; const R = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const yy = y0 + R() * (y1 - y0), w = 380 + R() * 420, sp = 18 + R() * 30; const xx = ((R() * 1500 + t * sp) % 1700) - 400;
      s += `<ellipse cx="${xx}" cy="${yy}" rx="${w / 2}" ry="${60 + R() * 70}" fill="${RC.cream}" opacity="${.55 * k}"/>`; }
    return `<g filter="url(#rRough)">${s}<rect x="0" y="${y0 - 80}" width="1080" height="${y1 - y0 + 160}" fill="${RC.cream}" opacity="${.25 * k}"/></g>`; },
  arrow(x0, y0, x1, y1, w, col = RC.red, op = 1) { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return '';
    return `<g transform="translate(${x0} ${y0}) rotate(${a * 180 / Math.PI})" opacity="${op}"><path d="M0 ${-w / 2} H${L - w * 1.3} V${-w * 1.2} L${L} 0 L${L - w * 1.3} ${w * 1.2} V${w / 2} H0Z" fill="${col}" stroke="${RC.ink}" stroke-width="6" stroke-linejoin="round"/></g>`; },
  card(x, y, w, h, k, inner, rot = 0, col = RC.cream) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><rect x="${-w / 2 + 12}" y="${-h / 2 + 12}" width="${w}" height="${h}" fill="#000" opacity=".25"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${col}" ${OL}/></g>${inner}</g>`; },
  // 말풍선 (꼬리 방향 tx,ty는 풍선 기준 상대좌표)
  bubble(x, y, w, h, k, text, size, tx, ty, col = RC.cream, tc = RC.ink, rot = 0) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><path d="M${-w * .12} ${h / 2 - 4} L${tx} ${ty} L${w * .12} ${h / 2 - 4}Z" fill="${col}" ${OL}/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="40" fill="${col}" ${OL}/><rect x="${-w * .12 + 6}" y="${h / 2 - 14}" width="${w * .24 - 12}" height="14" fill="${col}"/></g>${T(text, 0, size * .36, size, tc)}</g>`; },
  // 전파 호 (x,y에서 방향 ang)
  waves(x, y, ang, t, col = RC.red, n = 4, sp = 1.2, op = 1) { let s = ''; for (let i = 0; i < n; i++) { const p = (t * sp + i / n) % 1, r = 40 + p * 220;
    s += `<path d="M${Math.cos(ang - .6) * r} ${Math.sin(ang - .6) * r} A${r} ${r} 0 0 1 ${Math.cos(ang + .6) * r} ${Math.sin(ang + .6) * r}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" opacity="${op * (1 - p)}"/>`; }
    return `<g transform="translate(${x} ${y})">${s}</g>`; },
  // 손 무전기 마이크 (원점 = 가운데), press 0~1
  mic(x, y, sc, press = 0, col = RC.navy, rot = 0) { const s = `<path d="M0 -180 Q-20 -240 40 -280 Q100 -310 120 -360" fill="none" stroke="${RC.ink}" stroke-width="10"/>
    <rect x="-80" y="-170" width="160" height="300" rx="60" fill="${col}" ${OL}/>${[-100, -70, -40, -10].map(yy => `<rect x="-46" y="${yy}" width="92" height="12" rx="6" fill="${RC.ink}"/>`).join('')}
    <rect x="-112" y="${-20}" width="${40 - press * 22}" height="90" rx="12" fill="${RC.red}" ${OL}/>`; return g(x, y, sc, s, rot); },
  // 지글지글 소음 파형 (x0~x1, 가운데 y, 진폭 a)
  noise(x0, x1, y, a, t, col = RC.red, sw = 10, seed = 1) { let d = `M${x0} ${y}`; for (let x = x0; x <= x1; x += 14) { const v = Math.sin(x * .9 + t * 50 + seed) * Math.sin(x * .13 + t * 9) * a + (rng(Math.floor(x + t * 60))() - .5) * a; d += ` L${x} ${y + v}`; }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round"/>`; },
  sine(x0, x1, y, a, f, t, col, sw = 10, op = 1) { let d = `M${x0} ${y}`; for (let x = x0; x <= x1; x += 8) d += ` L${x} ${y + Math.sin(x * f + t * 8) * a}`; return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"/>`; },
  stopwatch(x, y, r, sec, o = {}) { const { label = null, col = RC.red } = o; const a = (sec % 60) / 60 * 360;
    let s = `<rect x="-26" y="${-r - 56}" width="52" height="40" fill="${RC.navy}" ${OL}/><rect x="-46" y="${-r - 70}" width="92" height="22" rx="8" fill="${col}" ${OL}/>`;
    s += `<circle r="${r}" fill="${RC.cream}" ${OL}/><circle r="${r * .86}" fill="none" stroke="${RC.navy}" stroke-width="5"/>`;
    for (let i = 0; i < 12; i++) { const q = i / 12 * 6.2832; s += `<path d="M${Math.sin(q) * r * .72} ${-Math.cos(q) * r * .72} L${Math.sin(q) * r * .82} ${-Math.cos(q) * r * .82}" stroke="${RC.ink}" stroke-width="${i % 3 ? 5 : 10}"/>`; }
    if (sec > 0) { const lg = a > 180 ? 1 : 0; s += `<path d="M0 0 L0 ${-r * .7} A${r * .7} ${r * .7} 0 ${lg} 1 ${Math.sin(a * Math.PI / 180) * r * .7} ${-Math.cos(a * Math.PI / 180) * r * .7}Z" fill="${col}" opacity=".35"/>`; }
    s += `<g transform="rotate(${a})"><path d="M0 12 V${-r * .74}" stroke="${RC.red}" stroke-width="9" stroke-linecap="round"/></g><circle r="14" fill="${RC.ink}"/>`;
    s += T(label || `${Math.floor(sec)}초`, 0, r * .5, r * .3, RC.ink); return g(x, y, 1, s); },
  cross(x, y, r, k, w = 40) { if (k <= 0) return ''; const a = E.out(cl(k * 2)), b = E.out(cl(k * 2 - 1)); return `<g stroke="${RC.red}" stroke-width="${w}" stroke-linecap="round" filter="url(#rInk)"><path d="M${x - r} ${y - r} L${x - r + 2 * r * a} ${y - r + 2 * r * a}"/>${k > .5 ? `<path d="M${x + r} ${y - r} L${x + r - 2 * r * b} ${y - r + 2 * r * b}"/>` : ''}</g>`; },
  smoke(x, y, t, n = 6, col = RC.ink, sp = 1) { let s = ''; for (let i = 0; i < n; i++) { const p = (t * .3 * sp + i / n) % 1; s += `<circle cx="${x + Math.sin(i * 2.1 + t) * 40 + p * 60 * (i % 2 ? 1 : -1)}" cy="${y - p * 360}" r="${30 + p * 70}" fill="${col}" opacity="${.5 * (1 - p)}"/>`; } return `<g filter="url(#rRough)">${s}</g>`; },
  burst(x, y, r, k, t, col = RC.mustard, col2 = RC.red) { if (k <= 0) return ''; const sc = E.back(cl(k)); let d = '', d2 = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832 + t * .3, rr = i % 2 ? r * .55 : r * (1 + .1 * Math.sin(t * 9 + i)); d += `${i ? 'L' : 'M'}${Math.cos(a) * rr} ${Math.sin(a) * rr} `; d2 += `${i ? 'L' : 'M'}${Math.cos(a) * rr * .6} ${Math.sin(a) * rr * .6} `; }
    return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)"><path d="${d}Z" fill="${col2}" ${OL}/><path d="${d2}Z" fill="${col}"/></g>`; },
  island(x, y, sc, path, col = RC.green) { return g(x, y, sc, `<path d="${path}" fill="${col}" ${OL}/><path d="${path}" fill="url(#rHtB)" opacity=".15"/>`); },
  runwayTop(x, y0, y1, w = 200) { let s = `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${RC.ink}"/>`; for (let yy = y0 + 30; yy < y1; yy += 90) s += `<rect x="${x - 7}" y="${yy}" width="14" height="50" fill="${RC.cream}"/>`; return `<g filter="url(#rRough)">${s}</g>`; },
};
const bgSun = (t, cx, cy, a = RC.paper, b = RC.mustard, op = .55) => P.paper(a) + P.sunburst(cx, cy, t, b, 24, op);
const label = (s, x, y, size = 50, col = RC.navy) => T(s, x, y, size, col, { stroke: RC.cream, sw: 10 });
const runwaySide = (y) => `<g filter="url(#rRough)"><rect x="0" y="${y}" width="1080" height="70" fill="${RC.ink}"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${i * 170 + 20}" y="${y + 30}" width="90" height="10" fill="${RC.cream}"/>`).join('')}</g>`;
const SCN = {
  // 0. 훅: 마주 선 점보기 두 대 + 583
  hook: (lt, t) => { let s = bgSun(t, 540, 860, RC.mustard, RC.paper, .6) + P.sun(540, 860, 240);
    s += P.bigNum('583', 540, 760, 230, pr(t, C.hook1 + .1, C.hook1 + .5), RC.cream) + T('명', 540, 860, 70, RC.navy, { op: pr(t, C.hook1 + .4, C.hook1 + .7) });
    s += P.ground(1100, RC.paper2) + runwaySide(1060);
    const d = 40 * Math.sin(lt * 1.2);
    s += Q.jumbo(250 + d * .2, 1070, .62, t, { stripe: RC.navy }) + Q.jumbo(830 - d * .2, 1070, .62, t, { stripe: RC.red, dir: -1 });
    s += Q.fog(980, 1080, t, .6);
    return s + P.stamp('땅 위', 540, 1500, k01(t, C.hook2 + .3, .3), -8, RC.red, 110); },
  // 1. 1977 카나리아 제도 지도
  year: (lt, t) => { let s = P.paper(RC.navy) + P.waves(1380, t, RC.navy, 3);
    for (let i = 0; i < 7; i++) s += `<path d="M${(i * 173 + t * 20) % 1180 - 100} ${420 + i * 130} q30 -14 60 0 t60 0" fill="none" stroke="${RC.cream}" stroke-width="6" opacity=".35"/>`;
    s += Q.island(330, 820, 1.1, `M-170 40 Q-200 -40 -120 -90 Q-40 -150 60 -120 Q160 -100 190 -30 Q200 40 120 70 Q20 100 -80 90 Q-150 80 -170 40Z`, RC.green);
    s += Q.island(790, 920, .8, `M-120 0 Q-130 -90 -40 -120 Q60 -140 120 -60 Q150 20 90 90 Q0 130 -70 90 Q-120 60 -120 0Z`, RC.mustard);
    s += g(330, 790, 1, `<path d="M-50 20 L0 -70 L50 20Z" fill="${RC.paper2}" ${OL}/><path d="M-18 -40 L0 -70 L18 -40Z" fill="${RC.cream}"/>`);
    s += label('테네리페', 330, 1000, 56) + label('그란카나리아', 790, 1090, 44);
    s += P.bigNum('1977', 540, 560, 210, pr(t, C.year1, C.year1 + .5), RC.mustard);
    return s + P.stamp('스페인', 330, 1520, k01(t, C.year2 + .2, .3), -8, RC.red, 80); },
  // 2. 옆 섬 공항 폭탄 → 비행기들이 작은 공항으로
  bomb: (lt, t) => { let s = P.paper(RC.navy) + P.waves(1380, t, RC.navy, 3);
    s += Q.island(250, 840, .95, `M-170 40 Q-200 -40 -120 -90 Q-40 -150 60 -120 Q160 -100 190 -30 Q200 40 120 70 Q20 100 -80 90 Q-150 80 -170 40Z`, RC.green);
    s += Q.island(820, 700, .8, `M-120 0 Q-130 -90 -40 -120 Q60 -140 120 -60 Q150 20 90 90 Q0 130 -70 90 Q-120 60 -120 0Z`, RC.mustard);
    s += Q.burst(820, 690, 120, k01(t, C.bomb1 + .5, .35), t) + Q.smoke(820, 640, t, 5, RC.ink, 1.2);
    s += label('폐쇄', 820, 880, 48, RC.red);
    const k = pr(t, C.bomb2, C.bomb2 + 2.2);
    s += Q.arrow(760, 520, 360, 720, 30, RC.cream, k01(t, C.bomb2 - .2, .4));
    for (let i = 0; i < 4; i++) { const p = cl(k * 1.4 - i * .15), px = lerp(820, 300, E.inOut(p)), py = lerp(460, 760, E.inOut(p)) - Math.sin(p * 3.14) * 120;
      if (p > 0 && p < 1) s += Q.top(px, py - i * 30, .28, -110, RC.cream, i % 2 ? RC.red : RC.navy); }
    s += Q.card(250, 1500, 380, 150, k01(t, C.bomb2 + 1.2), T('작은 공항', 0, 22, 62, RC.navy), -4);
    return s; },
  // 3. 활주로에 점보기 두 대, 안개
  fog: (lt, t) => { let s = P.paper(RC.paper2) + P.sun(780, 520, 130, RC.mustard) + P.skyline(1000, 9, RC.brown2, [60, 160]);
    s += P.ground(1060, RC.paper) + runwaySide(1020);
    s += Q.jumbo(260, 1030, .55, t, { stripe: RC.navy }) + Q.jumbo(780, 1030, .55, t + 1, { stripe: RC.red });
    s += T('2대', 540, 700, 150, RC.red, { stroke: RC.ink, sw: 10, op: k01(t, C.fog1 + .9, .3) });
    s += Q.fog(500, 1130, t, E.out(pr(t, C.fog2, C.fog2 + 1.4)), 14);
    return s; },
  // 4. 관제탑에선 안 보임
  tower: (lt, t) => { let s = P.paper(RC.paper2) + P.ground(1080, RC.paper) + runwaySide(1040);
    s += Q.tower(270, 1090, 1.05, t, { lamp: 1 });
    s += Q.jumbo(800, 1050, .45, t, { stripe: RC.red, dir: -1 });
    s += Q.fog(380, 1140, t, .95, 16, 7) + Q.fog(900, 1120, t * 1.3, .8, 6, 11);
    for (let i = 0; i < 3; i++) s += T('?', 620 + i * 120, 760 + Math.sin(t * 3 + i) * 16, 120, RC.red, { stroke: RC.ink, sw: 10, op: k01(t, C.tower2 + i * .2, .3) });
    return s; },
  // 5. 위에서 본 활주로: 한 대는 지나가는 중, 한 대는 끝에서 대기
  taxi: (lt, t) => { let s = P.paper(RC.green) + `<rect width="1080" height="1920" fill="url(#rHtB)" opacity=".12"/>` + Q.runwayTop(540, 380, 1720, 260);
    const ya = lerp(560, 880, pr(t, C.taxi1, C.taxi2 + 2));
    s += Q.top(540, ya, .55, 180, RC.cream, RC.navy);
    s += Q.top(540, 1560, .55, 0, RC.cream, RC.red);
    s += Q.fog(380, 1700, t, .35, 10, 2);
    s += label('이동 중', 260, ya, 50) + label('이륙 대기', 290, 1560, 50, RC.red);
    s += Q.arrow(540, ya + 130, 540, ya + 240, 24, RC.mustard, k01(t, C.taxi1 + .3));
    return s; },
  // 6. 대기하던 비행기가 허가 없이 달림
  go: (lt, t) => { let s = P.paper(RC.green) + `<rect width="1080" height="1920" fill="url(#rHtB)" opacity=".12"/>` + Q.runwayTop(540, 380, 1720, 260);
    s += Q.top(540, 900, .55, 180, RC.cream, RC.navy);
    const k = E.inOut(pr(t, C.go2 - .2, C.go2 + 2.2)), yb = lerp(1560, 1340, k);
    for (let i = 0; i < 5; i++) s += `<path d="M${480 + i * 30} ${yb + 120} v${60 + 80 * k}" stroke="${RC.cream}" stroke-width="8" opacity="${k}"/>`;
    s += Q.top(540, yb, .55, 0, RC.cream, RC.red);
    s += Q.fog(380, 1700, t, .45, 10, 2);
    return s + P.stamp('허가 없음', 300, 600, k01(t, C.go2 + .3, .3), -10, RC.red, 80); },
  // 7. 안개 속 충돌
  crash: (lt, t) => { const sh = lt > .9 && lt < 1.6 ? Math.sin(t * 60) * 10 : 0; let s = P.paper(RC.ink);
    s += `<g transform="translate(${sh} 0)">` + P.ground(1090, RC.brown2) + runwaySide(1050);
    const k = E.inOut(pr(lt, 0, 1.0));
    s += Q.jumbo(lerp(120, 380, k), 1060, .55, t, { stripe: RC.red, tilt: 8 * k, gear: 1 }) + Q.jumbo(760, 1060, .55, t, { stripe: RC.navy, dir: -1 });
    s += Q.burst(600, 900, 300, k01(lt, 1.0, .3), t) + P.fire(600, 1060, 1.3 * cl((lt - 1) * 2), t) + Q.smoke(600, 820, t, 7, RC.brown, 1.2);
    s += Q.fog(700, 1120, t, .5, 10, 5) + `</g>`;
    return s; },
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  // 8. 관제탑: "기다려라"
  wait: (lt, t) => { let s = bgSun(t, 300, 600, RC.paper, RC.mustard, .45) + P.ground(1120, RC.paper2);
    s += Q.tower(280, 1130, 1.0, t, { lamp: 1 }) + Q.waves(400, 590, -.3, t, RC.red, 4, 1.1, k01(t, C.wait1 + .3));
    s += Q.bubble(730, 640, 440, 190, k01(t, C.wait2 - .1, .35), '기다려라', 84, -160, 150);
    s += label('관제탑', 280, 1060, 46);
    return s; },
  // 9. 같은 순간, 다른 비행기도 무전
  same: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .35) + P.ground(1110, RC.paper2);
    s += Q.tower(160, 1120, .72, t, { lamp: 1 }) + Q.jumbo(780, 1080, .42, t, { stripe: RC.navy, dir: -1 });
    s += Q.bubble(260, 560, 330, 140, 1, '기다려라', 62, -40, 140, RC.cream, RC.ink, -3);
    s += Q.bubble(770, 650, 400, 150, k01(t, C.same2 + .2, .35), '아직 활주로!', 58, 40, 170, RC.mustard, RC.ink, 3);
    s += Q.waves(300, 720, .3, t, RC.red, 3, 1.3, .9) + Q.waves(700, 900, 3.0, t, RC.navy, 3, 1.3, k01(t, C.same2 + .2));
    s += P.stamp('동시에', 540, 1520, k01(t, C.same2 + 1.6, .3), -8, RC.red, 100);
    return s; },
  // 10. 두 목소리가 겹쳐 4초 소음
  noise: (lt, t) => { let s = P.paper(RC.navy) + `<rect width="1080" height="1920" fill="url(#rHtC)" opacity=".08"/>`;
    // 무전기 스피커 상자
    s += g(540, 760, 1, `<rect x="-400" y="-300" width="800" height="520" rx="40" fill="${RC.paper2}" ${OL}/><rect x="-350" y="-250" width="700" height="300" rx="20" fill="${RC.ink}"/>
      <circle cx="-260" cy="130" r="50" fill="${RC.navy}" ${OL}/><circle cx="260" cy="130" r="50" fill="${RC.navy}" ${OL}/><rect x="-150" y="110" width="300" height="40" rx="10" fill="${RC.mustard}" ${OL}/>`);
    const mix = pr(t, C.noise1 + .2, C.noise1 + 1.0);
    s += Q.sine(210, 870, 640, 50 * (1 - mix), .045, t, RC.cream, 9) + Q.sine(210, 870, 680, 40 * (1 - mix), .07, t + 1, RC.mustard, 9);
    if (mix > 0) s += Q.noise(210, 870, 660, 120 * mix, t, RC.red, 10);
    s += Q.stopwatch(300, 1520, 110, Math.min(4, pr(t, C.noise2, C.noise2 + 2) * 4), { col: RC.red });
    s += T('삐—', 600, 1560, 110, RC.red, { stroke: RC.cream, sw: 12, op: k01(t, C.noise2 + 1, .3) });
    return s; },
  // 11. 그 한마디가 소음에 묻힘
  lost: (lt, t) => { let s = P.paper(RC.navy);
    const k = pr(t, C.lost2, C.lost2 + 1.2);
    s += Q.bubble(540, 720, 520, 220, 1, '기다려라', 96, -120, 180, RC.cream, RC.ink, -2);
    let n = ''; for (let i = 0; i < 9; i++) n += Q.noise(220, 860, 560 + i * 40, 60, t + i, i % 2 ? RC.red : RC.mustard, 14, i);
    s += `<g opacity="${.8 * k}">${n}</g>`;
    return s + P.stamp('안 들림', 540, 1500, k01(t, C.lost2 + .8, .3), -8, RC.red, 110); },
  // 12. 사고 뒤: '이륙'은 허가할 때만
  rule: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .4);
    s += Q.mic(220, 820, .9, 0, RC.navy, -12);
    s += Q.card(660, 640, 520, 240, k01(t, C.rule1 + .2), T('표준 무전 문구', 0, -40, 50, RC.navy) + `<rect x="-200" y="-10" width="400" height="6" fill="${RC.ink}"/>` + T('정해진 말만', 0, 70, 66, RC.red), 3);
    s += Q.card(660, 960, 420, 170, k01(t, C.rule3), T('이륙', 0, 30, 100, RC.ink), -3);
    s += Q.cross(660, 950, 90, k01(t, C.rule2 + .3, .5) * (t < C.rule3 + .6 ? 1 : 0), 22);
    return s + P.stamp('허가할 때만', 520, 1520, k01(t, C.rule3 + .9, .3), -6, RC.red, 84); },
  // 13. 범인은 동시에 눌린 무전 버튼
  outro: (lt, t) => { let s = bgSun(t, 540, 820, RC.mustard, RC.paper, .6);
    const pr2 = k01(t, C.outro2 + .2, .25);
    s += Q.mic(300, 860, 1.05, pr2, RC.navy, -10) + Q.mic(780, 860, 1.05, pr2, RC.red, 10);
    s += Q.arrow(120, 840, 190, 840, 30, RC.red, pr2) + Q.arrow(960, 840, 890, 840, 30, RC.red, pr2);
    s += Q.burst(540, 520, 90, k01(t, C.outro2 + .3, .3), t, RC.cream, RC.red);
    return s + P.stamp('동시에 눌린 버튼', 470, 1520, k01(t, C.outro3 + .5, .3), -6, RC.red, 70); },
  // 14. 질문 카드
  ask: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.red, .25);
    const hg = `<path d="M-70 -110 H70 L10 0 L70 110 H-70 L-10 0Z" fill="${RC.mustard}" ${OL}/><rect x="-90" y="-130" width="180" height="22" fill="${RC.navy}"/><rect x="-90" y="108" width="180" height="22" fill="${RC.navy}"/>`;
    s += Q.card(290, 740, 400, 480, k01(t, C.ask2, .35), `<g transform="translate(0 -40)">${hg}</g>` + T('기다린다', 0, 180, 58, RC.navy), -4);
    s += Q.card(790, 740, 400, 480, k01(t, C.ask3, .35), Q.jumbo(10, 0, .42, t, { stripe: RC.red, tilt: 14, gear: 0 }) + T('출발한다', 0, 180, 58, RC.red), 4);
    return s; },
};
