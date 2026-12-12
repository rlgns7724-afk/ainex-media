// 1903 이로쿼이 극장 화재 — 레트로 포스터
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '불타지 않는 극장의 비밀', TOPIC = '1903 이로쿼이 극장 화재의 진짜 원인', SOURCE = '출처: WTTW, 스미스소니언, UL 연구소, History.com';
const TAGS = { city: '1903년 12월 30일', ad: '극장 광고', crowd: '연말 낮 공연', spark: '무대 조명', curtain: '방화 커튼', balcony: '위층 객석', gate: '위층 계단', reason: '잠근 이유', doors: '출구 문', panic: '그 뒤 바뀐 것', outro: '' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
// ---------- 이 영상 전용 부품 ----------
const Q = {
  // 극장 정면 (x 중심, base 바닥, sc)
  facade(x, base, sc, t, burn = 0) {
    let s = `<g transform="translate(${x} ${base}) scale(${sc})" filter="url(#rRough)">`;
    s += `<rect x="-300" y="-760" width="600" height="760" fill="${RC.navy}"/><rect x="180" y="-760" width="120" height="760" fill="url(#rHt)" opacity=".6"/>`;
    s += `<path d="M-330 -760 L0 -900 L330 -760 Z" fill="${RC.red}"/><rect x="-330" y="-770" width="660" height="22" fill="${RC.cream}"/>`;
    // 창문 3층
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const wx = -230 + c * 130, wy = -700 + r * 120;
      const lit = burn > 0 ? (Math.sin(t * 6 + r * 2 + c) > -0.3 ? RC.mustard : RC.red) : RC.cream;
      s += `<path d="M${wx} ${wy + 80} L${wx} ${wy + 20} Q${wx + 35} ${wy - 14} ${wx + 70} ${wy + 20} L${wx + 70} ${wy + 80}Z" fill="${lit}" opacity=".9"/>`; }
    // 간판
    s += `<rect x="-320" y="-330" width="640" height="110" fill="${RC.red}"/><rect x="-306" y="-318" width="612" height="86" fill="none" stroke="${RC.cream}" stroke-width="4"/>`;
    for (let i = 0; i < 16; i++) s += `<circle cx="${-300 + i * 40}" cy="-336" r="7" fill="${(Math.floor(t * 6) + i) % 3 ? RC.mustard : RC.cream}"/>`;
    s += T('이로쿼이 극장', 0, -252, 62, RC.cream, { ls: 6 });
    // 입구 아치 + 기둥
    s += `<path d="M-160 0 L-160 -140 Q0 -230 160 -140 L160 0Z" fill="${RC.ink}"/>`;
    for (const cx of [-260, -200, 200, 260]) s += `<rect x="${cx - 14}" y="-220" width="28" height="220" fill="${RC.cream}"/>`;
    s += `</g>`; return s; },
  // 연기 기둥
  smoke(x, y, sc, t, n = 7, col = RC.ink) { let s = '';
    for (let i = 0; i < n; i++) { const life = (t * 0.3 + i / n) % 1; s += `<circle cx="${x + Math.sin(i * 2 + t) * 40 + life * 80}" cy="${y - life * 600 * sc}" r="${(40 + life * 120) * sc}" fill="${col}" opacity="${0.55 * (1 - life)}"/>`; }
    return `<g filter="url(#rRough)">${s}</g>`; },
  // 불티
  embers(x, y, w, t, n = 26, seed = 3) { const R = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const life = (t * (0.35 + R() * 0.3) + R()) % 1, ex = x + (R() - 0.5) * w + Math.sin(t * 3 + i) * 20, ey = y - life * 700;
      s += `<rect x="${ex}" y="${ey}" width="${8 + R() * 8}" height="${8 + R() * 8}" transform="rotate(${t * 120 + i * 30} ${ex} ${ey})" fill="${R() < .5 ? RC.mustard : RC.red}" opacity="${1 - life}"/>`; }
    return s; },
  // 무대 틀(프로시니엄) + 붉은 막
  stage(t, open = 1) { let s = `<g filter="url(#rRough)">`;
    s += `<rect x="0" y="380" width="1080" height="1000" fill="${RC.ink}"/>`;
    s += `<rect x="120" y="1000" width="840" height="60" fill="${RC.brown2}"/><rect x="120" y="1000" width="840" height="60" fill="url(#rHtB)" opacity=".5"/>`;
    // 막 (주름)
    const cw = 330 * open + 90;
    for (const side of [-1, 1]) { const x0 = side < 0 ? 120 : 960; let d = '';
      for (let i = 0; i < 6; i++) { const xx = x0 - side * (i * cw / 6), xw = cw / 6; s += `<path d="M${xx} 470 L${xx - side * xw} 470 L${xx - side * xw * (1 + 0.15 * Math.sin(t * 1.5 + i))} 1000 L${xx} 1000Z" fill="${i % 2 ? RC.red : '#a52d22'}"/>`; } }
    s += `<rect x="120" y="440" width="840" height="70" fill="${RC.red}"/>${[...Array(14)].map((_, i) => `<path d="M${120 + i * 60} 510 Q${150 + i * 60} 550 ${180 + i * 60} 510" fill="${RC.red}"/>`).join('')}`;
    // 액자 틀
    s += `<path d="M0 380 L1080 380 L1080 1380 L960 1380 L960 520 Q540 330 120 520 L120 1380 L0 1380Z" fill="${RC.navy}"/>`;
    s += `<path d="M120 520 Q540 330 960 520" fill="none" stroke="${RC.mustard}" stroke-width="12"/>`;
    for (let i = 0; i < 9; i++) s += `<circle cx="${180 + i * 90}" cy="1052" r="9" fill="${RC.mustard}"/>`;
    return s + `</g>`; },
  // 관객 뒤통수 줄
  audience(y, n, sc, t, seed = 4, col = RC.navy) { const R = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * 1080 / n + (R() - .5) * 20, kid = R() < 0.4, h = kid ? 0.75 : 1, bob = Math.sin(t * 2 + i) * 3;
      s += `<g transform="translate(${x} ${y + bob + (kid ? 18 : 0)}) scale(${sc * h})"><path d="M-46 90 Q-46 20 0 20 Q46 20 46 90Z" fill="${col}"/><circle cx="0" cy="0" r="30" fill="${col}"/>`;
      if (!kid && R() < 0.6) s += `<path d="M-44 -6 Q0 -60 44 -6 Z" fill="${R() < .5 ? RC.red : RC.mustard}"/><rect x="-54" y="-10" width="108" height="10" rx="5" fill="${R() < .5 ? RC.red : RC.mustard}"/>`;
      if (kid) s += `<path d="M-26 -14 Q-40 10 -34 30 M26 -14 Q40 10 34 30" stroke="${col}" stroke-width="14" fill="none"/>`;
      s += `</g>`; } return `<g filter="url(#rRough)">${s}</g>`; },
  // 무대 조명 (아크등) — x,y, 각도
  lamp(x, y, sc, ang, t, beam = 1) { return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)">
    ${beam ? `<path d="M0 0 L${Math.cos(ang - .25) * 900} ${Math.sin(ang - .25) * 900} L${Math.cos(ang + .25) * 900} ${Math.sin(ang + .25) * 900}Z" fill="${RC.cream}" opacity="${0.22 + 0.05 * Math.sin(t * 20)}"/>` : ''}
    <g transform="rotate(${ang * 57.3})"><rect x="-70" y="-50" width="130" height="100" rx="12" fill="${RC.navy}"/><rect x="50" y="-60" width="30" height="120" fill="${RC.ink}"/><circle cx="78" cy="0" r="40" fill="${RC.mustard}"/><circle cx="78" cy="0" r="22" fill="${RC.cream}"/></g>
    <rect x="-12" y="40" width="24" height="200" fill="${RC.navy}"/></g>`; },
  // 접이식 쇠문 (x,y 왼위, w,h, 닫힘 정도 k 0..1)
  gate(x, y, w, h, k, t) { const ww = w * (0.25 + 0.75 * k), n = 9; let s = `<g filter="url(#rRough)">`;
    for (let i = 0; i <= n; i++) s += `<rect x="${x + i * ww / n - 7}" y="${y}" width="14" height="${h}" fill="${RC.navy}"/>`;
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const x0 = x + i * ww / n, x1 = x + (i + 1) * ww / n, y0 = y + j * h / 4, y1 = y + (j + 1) * h / 4;
      s += `<path d="M${x0} ${y0} L${x1} ${y1} M${x1} ${y0} L${x0} ${y1}" stroke="${RC.navy}" stroke-width="9"/>`; }
    s += `<rect x="${x - 10}" y="${y - 20}" width="${ww + 20}" height="24" fill="${RC.ink}"/><rect x="${x - 10}" y="${y + h - 4}" width="${ww + 20}" height="24" fill="${RC.ink}"/>`;
    return s + `</g>`; },
  // 자물쇠
  padlock(x, y, sc, k, t) { if (k <= 0) return ''; const kk = E.back(cl(k)), sw = Math.sin(t * 4) * 4 * (1 - cl(k - 1));
    return `<g transform="translate(${x} ${y}) rotate(${sw}) scale(${sc * kk})" filter="url(#rRough)"><path d="M-50 0 L-50 -60 Q-50 -110 0 -110 Q50 -110 50 -60 L50 0" fill="none" stroke="${RC.ink}" stroke-width="22"/>
      <rect x="-80" y="-10" width="160" height="140" rx="16" fill="${RC.mustard}"/><rect x="-80" y="-10" width="160" height="140" rx="16" fill="url(#rHtB)" opacity=".35"/><circle cx="0" cy="45" r="18" fill="${RC.ink}"/><rect x="-7" y="50" width="14" height="44" fill="${RC.ink}"/></g>`; },
  // 표
  ticket(x, y, w, rot, col, title, sub, k) { if (k <= 0) return ''; const kk = E.back(cl(k));
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${kk})" filter="url(#rRough)"><rect x="${-w / 2 + 10}" y="-100" width="${w}" height="210" fill="#000" opacity=".25"/>
      <path d="M${-w / 2} -110 L${w / 2} -110 L${w / 2} -30 A26 26 0 0 0 ${w / 2} 20 L${w / 2} 100 L${-w / 2} 100 L${-w / 2} 20 A26 26 0 0 0 ${-w / 2} -30Z" fill="${col}"/>
      <rect x="${-w / 2 + 20}" y="-90" width="${w - 40}" height="170" fill="none" stroke="${RC.cream}" stroke-width="4" stroke-dasharray="14 8"/>
      ${T(title, 0, -18, 60, RC.cream)}${T(sub, 0, 54, 40, RC.mustard)}</g>`; },
  // 큰 X
  cross(x, y, r, k) { if (k <= 0) return ''; const a = E.out(cl(k)); return `<g filter="url(#rInk)" stroke="${RC.red}" stroke-width="34" stroke-linecap="round"><path d="M${x - r} ${y - r} L${x - r + 2 * r * a} ${y - r + 2 * r * a}"/>${k > .5 ? `<path d="M${x + r} ${y - r} L${x + r - 2 * r * E.out(cl(k * 2 - 1))} ${y - r + 2 * r * E.out(cl(k * 2 - 1))}"/>` : ''}</g>`; },
  // 굵은 화살표 (x1,y1 → x2,y2)
  arrow(x1, y1, x2, y2, k, col = RC.red, w = 30) { if (k <= 0) return ''; const a = E.out(cl(k)), ex = lerp(x1, x2, a), ey = lerp(y1, y2, a), ang = Math.atan2(y2 - y1, x2 - x1) * 57.3;
    return `<g filter="url(#rRough)"><path d="M${x1} ${y1} L${ex} ${ey}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><g transform="translate(${ex} ${ey}) rotate(${ang})"><path d="M-10 -${w * 1.6} L${w * 1.8} 0 L-10 ${w * 1.6}Z" fill="${col}"/></g></g>`; },
  // 문 (옆에서 본 벽 + 문짝, 경첩 hx,hy, 길이 L, 각도 deg)
  doorLeaf(hx, hy, L, deg, col = RC.brown2) { return `<g transform="translate(${hx} ${hy}) rotate(${deg})" filter="url(#rRough)"><rect x="0" y="-16" width="${L}" height="32" fill="${col}"/><rect x="0" y="-16" width="${L}" height="32" fill="url(#rLines)"/><circle cx="0" cy="0" r="18" fill="${RC.ink}"/></g>`; },
  // 사람 머리 (위에서 본 점) 무리
  crowdTop(cx, cy, n, spread, t, push = 0, seed = 8) { const R = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * spread, x = cx + Math.cos(a) * d * 1.3 + push * (1 - d / spread) * 40 + Math.sin(t * 6 + i) * 4, y = cy + Math.sin(a) * d * 0.8;
      s += `<circle cx="${x}" cy="${y}" r="26" fill="${RC.navy}"/><circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${RC.cream}" stroke-width="5"/>${R() < .5 ? `<circle cx="${x}" cy="${y}" r="14" fill="${R() < .5 ? RC.red : RC.mustard}"/>` : ''}`; }
    return `<g filter="url(#rRough)">${s}</g>`; },
  // 눈송이
  snow(t, n = 40, seed = 11) { const R = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const x = R() * 1080 + Math.sin(t + i) * 20, y = (R() * 1920 + t * (60 + R() * 60)) % 1920; s += `<circle cx="${x}" cy="${y}" r="${4 + R() * 6}" fill="${RC.cream}" opacity=".85"/>`; } return s; },
};

const SCN = {
  // 0. 훅: 불타는 극장 + 602
  hook: (lt, t) => P.paper() + P.sunburst(540, 900, t, RC.mustard, 24, .7) + P.sun(540, 900, 330)
    + Q.facade(540, 1260, 0.82, t, 1)
    + P.fire(330, 800, .75, t) + P.fire(750, 780, .7, t + 1) + Q.embers(540, 820, 700, t)
    + P.ground(1260, RC.paper2) + P.figure(110, 1650, 0.95, t, 'run', -1, { hat: 'bowler' }) + P.figure(975, 1650, 0.9, t + .3, 'run', 1, { hat: 'cap' })
    + P.bigNum('602명', 540, 1530, 210, k01(t, C.q602 + .3), RC.cream),
  // 1. 1903 시카고, 눈 오는 겨울
  city: (lt, t) => P.paper() + P.sunburst(540, 760, t, RC.mustard, 20, .45) + P.bigNum('1903', 540, 600, 260, k01(lt, .1), RC.red)
    + P.skyline(1150, 9, RC.navy, [140, 420]) + Q.facade(540, 1150, .55, t) + P.ground(1150)
    + P.figure(250, 1600, 1.1, t, 'stand', 1, { hat: 'top' }) + P.figure(360, 1610, .8, t, 'stand', 1, { hat: 'none' }) + P.figure(830, 1600, 1.1, t, 'point', -1, { hat: 'bowler' })
    + P.stamp('시카고', 800, 1000, k01(t, C.chi, .4), 10, RC.navy, 64) + Q.snow(t),
  // 2. 광고: 절대 불타지 않는 극장
  ad: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 820, t, RC.mustard, 28, .55);
    const k = k01(lt, .05, .5);
    s += `<g transform="translate(540 820) rotate(${-3 + Math.sin(t) * 1}) scale(${E.back(k)})" filter="url(#rRough)"><rect x="-372" y="-462" width="760" height="940" fill="#000" opacity=".25"/><rect x="-380" y="-470" width="760" height="940" fill="${RC.cream}"/>
      <rect x="-350" y="-440" width="700" height="880" fill="none" stroke="${RC.navy}" stroke-width="8"/><rect x="-330" y="-420" width="660" height="840" fill="none" stroke="${RC.red}" stroke-width="3"/></g>`;
    if (k > 0) { s += `<g transform="translate(540 820) rotate(${-3 + Math.sin(t) * 1}) scale(${E.back(k)})">` + T('신장개업', 0, -350, 54, RC.red, { ls: 14 }) + `<g transform="translate(0 -60) scale(.42)">` + Q.facade(0, 300, 1, t) + `</g>` + T('이로쿼이 극장', 0, 70, 74, RC.navy) + `</g>`; }
    const k3 = k01(t, C.ad3, .35);
    if (k3 > 0) s += `<g transform="translate(540 1080) rotate(-6) scale(${E.back(k3)})" filter="url(#rRough)"><rect x="-470" y="-80" width="940" height="128" fill="${RC.red}"/></g>` + `<g transform="translate(540 1080) rotate(-6) scale(${E.back(k3)})">${T('절대 불타지 않는 극장', 0, 8, 74, RC.cream, { stroke: RC.ink, sw: 8 })}</g>`;
    s += P.figure(180, 1660, 1.0, t, 'point', 1, { hat: 'top' }) + P.figure(900, 1660, 1.0, t, 'stand', -1, { hat: 'bowler' });
    return s; },
  // 3. 꽉 찬 객석 (엄마와 아이들)
  crowd: (lt, t) => Q.stage(t, 1 - E.inOut(pr(lt, .2, 2.5)) * .6) + `<rect x="0" y="0" width="1080" height="380" fill="${RC.paper}"/>`
    + Q.lamp(170, 640, .7, .6, t) + Q.lamp(910, 640, .7, 2.54, t)
    + `<rect x="0" y="1060" width="1080" height="860" fill="${RC.brown}"/>` + Q.audience(1110, 9, 1.0, t, 4, RC.ink) + Q.audience(1360, 8, 1.35, t + 1, 6, RC.navy) + Q.audience(1650, 7, 1.7, t + 2, 9, RC.ink)
    + P.bigNum('만석', 860, 300, 110, k01(t, C.c2 + .3), RC.red),
  // 4. 조명에서 튄 불꽃 → 커튼
  spark: (lt, t) => { const ig = pr(t, C.sp2, C.sp2 + 1.2);
    let s = P.paper(RC.ink) + `<rect x="0" y="0" width="1080" height="1920" fill="url(#rHt)" opacity=".25"/>`;
    // 큰 막
    for (let i = 0; i < 8; i++) { const xx = 480 + i * 75; s += `<path d="M${xx} 300 L${xx + 75} 300 L${xx + 75 + 20 * Math.sin(t * 1.4 + i)} 1700 L${xx + 20 * Math.sin(t * 1.4 + i)} 1700Z" fill="${i % 2 ? RC.red : '#a52d22'}" filter="url(#rRough)"/>`; }
    s += Q.lamp(250, 760, 1.4, .25, t);
    // 불꽃 튐
    const R = rng(5); for (let i = 0; i < 22; i++) { const life = (t * 1.2 + R()) % 1, a = -0.4 + R() * 0.8, x = 370 + Math.cos(a) * life * 300, y = 790 + Math.sin(a) * life * 300 + 200 * life * life;
      s += `<circle cx="${x}" cy="${y}" r="${5 + R() * 7}" fill="${R() < .5 ? RC.mustard : RC.cream}" opacity="${1 - life}"/>`; }
    if (ig > 0) s += `<g opacity="${cl(ig * 3)}">` + P.fire(560, 1000 + 0 * ig, .6 + ig * 1.1, t) + P.fire(690, 760, .4 + ig * .9, t + .7) + Q.embers(620, 900, 300, t, 20) + `</g>`;
    s += P.stamp('불꽃!', 330, 560, k01(t, C.sp1 + .7, .35), -10, RC.mustard, 70);
    return s; },
  // 5. 방화 커튼이 조명에 걸려 멈춤
  curtain: (lt, t) => { const fall = E.inOut(pr(t, C.cu1 + .2, C.cu2 + .4)), y = lerp(-420, 0, fall), jit = t > C.cu2 + .4 ? Math.sin(t * 30) * 4 * Math.max(0, 1 - (t - C.cu2 - .4)) : 0;
    let s = Q.stage(t, 1) + `<rect x="0" y="0" width="1080" height="380" fill="${RC.paper}"/>` + P.fire(380, 1000, 1.2, t) + P.fire(700, 1000, 1.0, t + .5) + Q.smoke(540, 700, .6, t, 6);
    // 방화 커튼 (회색 판)
    s += `<g transform="translate(0 ${y + jit})" filter="url(#rRough)"><rect x="150" y="470" width="780" height="420" fill="${RC.paper2}"/><rect x="150" y="470" width="780" height="420" fill="url(#rHtB)" opacity=".25"/><rect x="150" y="860" width="780" height="30" fill="${RC.navy}"/>`
      + T('방화 커튼', 540, 640, 64, RC.navy) + `</g>`;
    // 걸린 조명 막대
    s += `<g filter="url(#rRough)"><rect x="560" y="880" width="260" height="34" fill="${RC.ink}"/><circle cx="600" cy="930" r="26" fill="${RC.mustard}"/><circle cx="680" cy="930" r="26" fill="${RC.mustard}"/><circle cx="760" cy="930" r="26" fill="${RC.mustard}"/></g>`;
    s += P.stamp('멈춤', 300, 1460, k01(t, C.cu2 + .6, .35), -10, RC.red, 90);
    s += Q.arrow(760, 1450, 690, 960, k01(t, C.cu2 + .9, .4), RC.mustard, 24);
    return s; },
  // 6. 불길이 위층 객석으로
  balcony: (lt, t) => { const up = E.out(pr(lt, .1, 2.2));
    let s = P.paper(RC.ink) + P.sunburst(540, 1500, t, RC.red, 24, .45);
    // 발코니 3단
    for (let r = 0; r < 3; r++) { const y = 520 + r * 300; s += `<path d="M0 ${y} Q540 ${y + 90} 1080 ${y} L1080 ${y + 60} Q540 ${y + 150} 0 ${y + 60}Z" fill="${RC.navy}" filter="url(#rRough)"/><path d="M0 ${y} Q540 ${y + 90} 1080 ${y}" fill="none" stroke="${RC.mustard}" stroke-width="8"/>`;
      s += Q.audience(y - 70, 9, .8, t + r, 3 + r, RC.cream); }
    s += `<g opacity="${.6 + .4 * up}">` + P.fire(200, 1900 - up * 900, 2.2, t) + P.fire(540, 1900 - up * 1050, 2.6, t + .4) + P.fire(880, 1900 - up * 900, 2.2, t + .8) + `</g>` + Q.embers(540, 1600 - up * 600, 1000, t, 34, 7);
    s += Q.smoke(540, 600, 1.2, t, 8, '#000');
    return s; },
  // 7. 그런데 말이죠
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  // 8. 잠긴 쇠 접이문
  gate: (lt, t) => { const close = E.inOut(pr(t, C.g3, C.g3 + 1.0));
    let s = P.paper() + P.sunburst(540, 820, t, RC.mustard, 24, .5);
    // 계단
    s += `<g filter="url(#rRough)">${[...Array(7)].map((_, i) => `<rect x="${120 + i * 40}" y="${1080 - i * 90}" width="${840 - i * 80}" height="90" fill="${i % 2 ? RC.brown2 : RC.brown}"/>`).join('')}</g>`;
    s += P.figure(330, 780, .9, t, 'fall', 1, { hat: 'none' }) + P.figure(520, 700, .85, t + .4, 'lift', 1, { hat: 'bowler' }) + P.figure(720, 760, .9, t + .8, 'point', -1, { hat: 'cap' });
    s += Q.gate(120, 560, 840, 560, Math.max(close, t < C.g3 ? 0 : 0), t);
    s += Q.padlock(540, 860, 1.1, k01(t, C.g4, .4), t);
    s += P.bigNum('잠김', 540, 1530, 170, k01(t, C.g4 + .3), RC.red);
    if (t < C.g3) s += P.stamp('불길이 아니었다', 540, 1500, k01(t, C.g2, .35), -6, RC.navy, 64);
    return s; },
  // 9. 이유: 싼 표 손님이 비싼 아래층으로 못 오게
  reason: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 860, t, RC.mustard, 24, .4);
    // 2층 건물 단면
    s += `<g filter="url(#rRough)"><rect x="80" y="420" width="920" height="300" fill="${RC.navy}"/><rect x="80" y="760" width="920" height="320" fill="${RC.red}"/><rect x="80" y="720" width="920" height="40" fill="${RC.ink}"/></g>`;
    s += T('위층 · 싼 자리', 300, 480, 40, RC.cream) + T('아래층 · 비싼 자리', 330, 820, 40, RC.cream);
    s += Q.audience(560, 8, .75, t, 12, RC.cream) + Q.audience(900, 8, .75, t + 1, 13, RC.ink);
    s += Q.ticket(260, 1520, 380, -8, RC.navy, '싼 표', '위층', k01(t, C.r2, .35)) + Q.ticket(800, 1520, 380, 7, RC.red, '비싼 표', '아래층', k01(t, C.r3, .35));
    s += Q.arrow(780, 520, 780, 930, k01(t, C.r4, .4), RC.mustard, 26) + Q.gate(700, 690, 170, 110, 1, t) + Q.cross(780, 740, 90, k01(t, C.r4 + .4, .5));
    return s; },
  // 10. 안쪽으로 열리는 문 + 밀려드는 사람들 (위에서 본 도면)
  doors: (lt, t) => { const push = E.out(pr(t, C.d3, C.d3 + 1));
    let s = P.paper() + `<rect x="0" y="0" width="1080" height="1920" fill="url(#rHtC)" opacity=".0"/>`;
    // 벽 (가로) y=600, 문 구멍 x 380~700
    s += `<g filter="url(#rRough)"><rect x="0" y="560" width="380" height="80" fill="${RC.navy}"/><rect x="700" y="560" width="380" height="80" fill="${RC.navy}"/></g>`;
    s += T('밖', 540, 470, 64, RC.navy) + T('극장 안', 540, 1610, 54, RC.navy);
    // 문짝: 안쪽(아래)으로 열리려다 사람에 눌려 닫힘
    const open = E.inOut(pr(t, C.d2, C.d2 + .9)) * (1 - push) * 70;
    s += Q.doorLeaf(380, 600, 160, open) + Q.doorLeaf(700, 600, 160, 180 - open);
    s += `<path d="M540 640 A160 160 0 0 1 380 760" fill="none" stroke="${RC.red}" stroke-width="6" stroke-dasharray="16 10" opacity="${cl(pr(t, C.d2, C.d2 + .3))}"/>`;
    s += Q.arrow(540, 620, 540, 860, k01(t, C.d2 + .2, .4) * (1 - push), RC.red, 22);
    s += Q.crowdTop(540, 1000 - push * 230, 34, 330, t, push);
    s += Q.arrow(160, 1350, 380, 900, push, RC.mustard, 24) + Q.arrow(920, 1350, 700, 900, push, RC.mustard, 24);
    s += P.stamp('꿈쩍 안 함', 540, 1470, k01(t, C.d4, .35), -6, RC.red, 66);
    return s; },
  // 11. 패닉 바 비상문: 밀면 바깥으로 열림
  panic: (lt, t) => { const op = E.inOut(pr(t, C.p2 + .3, C.p2 + 1.3));
    let s = P.paper(RC.paper2) + P.sunburst(700, 900, t, RC.mustard, 24, .6) + P.sun(700, 900, 260, RC.cream);
    s += `<g filter="url(#rRough)"><rect x="200" y="420" width="640" height="1000" fill="${RC.navy}"/><rect x="250" y="470" width="540" height="930" fill="${RC.ink}"/></g>`;
    s += `<rect x="250" y="470" width="540" height="930" fill="${RC.cream}" opacity="${op * .9}"/>`;
    // 문짝 (원근으로 바깥으로 열림)
    const w = 540 * (1 - op * .75);
    s += `<g filter="url(#rRough)"><path d="M250 470 L${250 + w} ${470 - op * 60} L${250 + w} ${1400 + op * 60} L250 1400Z" fill="${RC.red}"/><rect x="${250 + w * .08}" y="900" width="${w * .84}" height="44" rx="20" fill="${RC.mustard}"/><rect x="${250 + w * .08}" y="900" width="${w * .84}" height="44" rx="20" fill="none" stroke="${RC.ink}" stroke-width="6"/></g>`;
    s += P.figure(860 - op * 260, 1660, 1.3, t, op > .2 ? 'run' : 'stand', -1, { hat: 'cap' });
    s += `<g transform="translate(540 412)">${T('비상구', 0, 0, 70, RC.red, { stroke: RC.cream, sw: 10 })}</g>`;
    s += P.stamp('밀면 열림', 520, 700, k01(t, C.p3, .35), -6, RC.red, 66);
    return s; },
  // 12. 결말: 철문 + 진짜 원인
  outro: (lt, t) => { let s = P.paper() + P.sunburst(540, 860, t, RC.red, 24, .45) + P.sun(540, 860, 300, RC.mustard);
    s += P.fire(540, 1130, 1.3, t) + Q.embers(540, 1100, 700, t, 20);
    s += Q.gate(200, 520, 680, 640, 1, t) + Q.padlock(540, 900, 1.25, k01(t, C.o1 + .2, .4), t);
    if (t < C.o3 + 1.1) s += P.bigNum('602', 540, 1500, 190, k01(t, C.o1 + .1), RC.navy);
    s += P.stamp('진짜 원인', 540, 1480, k01(t, C.o3 + 1.1, .35), -8, RC.red, 90);
    return s; },
};
