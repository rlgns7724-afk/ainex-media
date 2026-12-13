// 1896 호딘카 참사 — 레트로 포스터
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '공짜 컵의 저주', TOPIC = '1896 호딘카 참사의 진짜 원인', SOURCE = '출처: 모스크바시청, 러시아 비욘드, 위키백과(호딘카 참사)';
const TAGS = { city: '1896년 5월', crown: '황제 대관식', gift: '황제의 약속', items: '선물 보따리', field: '호딘카 들판', rush: '선물 가판대', toll: '그날 아침', notonly: '진짜 범인?', army: '들판의 정체', ditch: '가판대 앞', fall: '밀려난 사람들', found: '희생자 발견 장소', outro: '진짜 원인', ask: '' };
const MASCOT = { hook: 'shock', city: 'idle', crown: 'idle', gift: 'point', items: 'idle', field: 'shock', rush: 'shock', toll: 'think', but: 'shock', notonly: 'think', army: 'point', ditch: 'point', fall: 'shock', found: 'point', outro: 'point', ask: 'think' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
const Q = {
  // 법랑 컵
  mug(x, y, sc, t, rot = 0) {
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" filter="url(#rRough)">
      <ellipse cx="0" cy="190" rx="170" ry="26" fill="#000" opacity=".25"/>
      <path d="M150 -90 Q270 -90 270 20 Q270 130 150 130" fill="none" stroke="${RC.cream}" stroke-width="44"/>
      <path d="M150 -90 Q270 -90 270 20 Q270 130 150 130" fill="none" stroke="${RC.navy}" stroke-width="10"/>
      <path d="M-160 -170 L160 -170 L145 170 Q0 196 -145 170 Z" fill="${RC.cream}"/>
      <path d="M60 -170 L160 -170 L145 170 Q100 180 60 182 Z" fill="url(#rHtC)" opacity=".0"/><path d="M90 -170 L160 -170 L145 170 Q120 176 90 178Z" fill="${RC.paper2}"/>
      <rect x="-166" y="-186" width="332" height="30" rx="8" fill="${RC.navy}"/>
      <path d="M-150 150 Q0 176 150 150 L146 172 Q0 198 -146 172Z" fill="${RC.navy}"/>
      <path d="M-70 -110 L70 -110 L70 0 Q70 70 0 96 Q-70 70 -70 0 Z" fill="${RC.red}"/>
      <path d="M-40 -60 L0 -90 L40 -60 L26 30 L0 52 L-26 30Z" fill="${RC.mustard}"/>
      ${T('1896', 0, 140, 44, RC.navy)}</g>`; },
  // 보따리 (붉은 보자기)
  bundle(x, y, sc, t) { const b = Math.sin(t * 2) * 6;
    return `<g transform="translate(${x} ${y + b}) scale(${sc})" filter="url(#rRough)"><ellipse cx="0" cy="170" rx="220" ry="28" fill="#000" opacity=".25"/>
      <path d="M-220 150 Q-250 -40 -120 -110 L120 -110 Q250 -40 220 150 Q0 200 -220 150Z" fill="${RC.red}"/>
      <path d="M-220 150 Q-250 -40 -120 -110 L-60 -110 Q-170 0 -130 170 Q-180 166 -220 150Z" fill="#a52d22"/>
      ${[-140, -60, 20, 100, 170].map((xx, i) => `<circle cx="${xx}" cy="${20 + (i % 2) * 60}" r="16" fill="${RC.mustard}"/>`).join('')}
      <path d="M-120 -110 Q-60 -200 -20 -150 Q0 -120 20 -150 Q60 -200 120 -110 Z" fill="${RC.red}"/>
      <path d="M-20 -150 Q-110 -260 -150 -190 Q-100 -150 -20 -150Z M20 -150 Q110 -260 150 -190 Q100 -150 20 -150Z" fill="#a52d22"/>
      <circle cx="0" cy="-148" r="30" fill="${RC.mustard}"/></g>`; },
  sausage(x, y, sc, rot = -15) { return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" filter="url(#rRough)"><rect x="-150" y="-50" width="300" height="100" rx="50" fill="${RC.brown2}"/><rect x="-130" y="-34" width="200" height="18" rx="9" fill="${RC.mustard}" opacity=".5"/>${[-80, -20, 40, 100].map(xx => `<path d="M${xx} -46 q10 46 0 92" stroke="${RC.brown}" stroke-width="6" fill="none"/>`).join('')}<path d="M-150 0 l-30 -14 l0 28Z M150 0 l30 -14 l0 28Z" fill="${RC.brown}"/></g>`; },
  ginger(x, y, sc, rot = 0) { return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" filter="url(#rRough)"><circle r="120" fill="${RC.brown2}"/><circle r="120" fill="url(#rHtB)" opacity=".35"/><circle r="92" fill="none" stroke="${RC.cream}" stroke-width="8" stroke-dasharray="18 12"/>${T('Н', 0, 30, 90, RC.cream)}</g>`; },
  candy(x, y, sc, rot = 0) { return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" filter="url(#rRough)"><path d="M-70 0 L-140 -50 L-140 50Z M70 0 L140 -50 L140 50Z" fill="${RC.mustard}"/><rect x="-80" y="-56" width="160" height="112" rx="50" fill="${RC.navy}"/><path d="M-40 -56 L-70 56 M10 -56 L-20 56 M60 -56 L30 56" stroke="${RC.cream}" stroke-width="12"/></g>`; },
  // 양파 지붕 스카이라인
  domes(base, t, col = RC.navy) { let s = '';
    const D = [[110, 200, 56], [270, 280, 72], [450, 340, 96], [640, 300, 80], [820, 240, 64], [980, 190, 50]];
    for (const [x, h, w] of D) { s += `<rect x="${x - w * .6}" y="${base - h}" width="${w * 1.2}" height="${h}" fill="${col}"/>`;
      s += `<path d="M${x - w} ${base - h} Q${x - w} ${base - h - w * 1.1} ${x} ${base - h - w * 1.9} Q${x + w} ${base - h - w * 1.1} ${x + w} ${base - h} Z" fill="${x % 2 ? RC.red : RC.mustard}"/>`;
      s += `<rect x="${x - 4}" y="${base - h - w * 1.9 - 60}" width="8" height="60" fill="${col}"/><rect x="${x - 20}" y="${base - h - w * 1.9 - 44}" width="40" height="8" fill="${col}"/>`;
      for (let wy = base - h + 40; wy < base - 30; wy += 70) s += `<path d="M${x - 14} ${wy + 40} L${x - 14} ${wy + 10} Q${x} ${wy - 6} ${x + 14} ${wy + 10} L${x + 14} ${wy + 40}Z" fill="${RC.cream}" opacity=".85"/>`; }
    s += `<rect x="0" y="${base - 120}" width="1080" height="120" fill="${col}"/>`;
    for (let x = 0; x < 1080; x += 54) s += `<path d="M${x} ${base - 120} l0 -34 l14 0 l0 14 l26 0 l0 -14 l14 0 l0 34Z" fill="${col}"/>`;
    return `<g filter="url(#rRough)">${s}</g>`; },
  crown(x, y, sc, t) { return `<g transform="translate(${x} ${y}) scale(${sc}) rotate(${Math.sin(t * 1.5) * 2})" filter="url(#rRough)">
    <path d="M-200 120 L-230 -80 L-110 10 L0 -150 L110 10 L230 -80 L200 120Z" fill="${RC.mustard}"/><path d="M0 -150 L110 10 L230 -80 L200 120 L40 120Z" fill="#c98a2a"/>
    <rect x="-215" y="110" width="430" height="70" fill="${RC.red}"/><rect x="-215" y="110" width="430" height="70" fill="url(#rHtR)" opacity=".5"/>
    ${[-140, -50, 50, 140].map(xx => `<circle cx="${xx}" cy="145" r="18" fill="${RC.cream}"/>`).join('')}
    <circle cx="0" cy="-170" r="28" fill="${RC.red}"/><circle cx="-230" cy="-96" r="20" fill="${RC.cream}"/><circle cx="230" cy="-96" r="20" fill="${RC.cream}"/><circle cx="0" cy="20" r="34" fill="${RC.navy}"/></g>`; },
  // 가판대 (줄무늬 차양)
  booth(x, base, sc) { return `<g transform="translate(${x} ${base}) scale(${sc})" filter="url(#rRough)"><rect x="-110" y="-150" width="220" height="150" fill="${RC.brown2}"/><rect x="-110" y="-150" width="220" height="150" fill="url(#rLines)"/>
    <rect x="-125" y="-170" width="250" height="30" fill="${RC.brown}"/><rect x="-100" y="-330" width="14" height="170" fill="${RC.brown}"/><rect x="86" y="-330" width="14" height="170" fill="${RC.brown}"/>
    ${[0, 1, 2, 3, 4].map(i => `<path d="M${-130 + i * 52} -330 l52 0 l0 60 q-26 22 -52 0Z" fill="${i % 2 ? RC.cream : RC.red}"/>`).join('')}
    ${[-60, 0, 60].map(xx => `<rect x="${xx - 20}" y="-200" width="40" height="30" rx="6" fill="${RC.red}"/>`).join('')}</g>`; },
  // 사람 뒤통수 줄
  heads(y, n, sc, t, seed = 4, col = RC.navy, push = 0) { const R = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * 1080 / n + (R() - .5) * 30 + push * Math.sin(t * 7 + i) * 8, bob = Math.sin(t * (2 + push * 6) + i) * (3 + push * 6), sk = R() < .3 ? .85 : 1;
      s += `<g transform="translate(${x} ${y + bob}) scale(${sc * sk})"><path d="M-48 100 Q-48 22 0 22 Q48 22 48 100Z" fill="${col}"/><circle cx="0" cy="0" r="30" fill="${col}"/>`;
      const hc = R(); if (hc < .35) s += `<path d="M-34 -8 Q-30 -44 0 -44 Q30 -44 34 -8 Q0 -16 -34 -8Z" fill="${RC.red}"/>`; else if (hc < .6) s += `<path d="M-36 -2 Q-40 -40 0 -42 Q40 -40 36 -2 Q46 26 30 40 L-30 40 Q-46 26 -36 -2Z" fill="${RC.mustard}"/>`; else if (hc < .8) s += `<rect x="-30" y="-36" width="60" height="18" fill="${RC.brown}"/><rect x="-42" y="-22" width="84" height="8" fill="${RC.brown}"/>`;
      s += `</g>`; } return `<g filter="url(#rRough)">${s}</g>`; },
  arrow(x1, y1, x2, y2, k, col = RC.red, w = 30) { if (k <= 0) return ''; const a = E.out(cl(k)), ex = lerp(x1, x2, a), ey = lerp(y1, y2, a), ang = Math.atan2(y2 - y1, x2 - x1) * 57.3;
    return `<g filter="url(#rRough)"><path d="M${x1} ${y1} L${ex} ${ey}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><g transform="translate(${ex} ${ey}) rotate(${ang})"><path d="M-10 -${w * 1.6} L${w * 1.8} 0 L-10 ${w * 1.6}Z" fill="${col}"/></g></g>`; },
  cross(x, y, r, k) { if (k <= 0) return ''; const a = E.out(cl(k)); return `<g filter="url(#rInk)" stroke="${RC.red}" stroke-width="34" stroke-linecap="round"><path d="M${x - r} ${y - r} L${x - r + 2 * r * a} ${y - r + 2 * r * a}"/>${k > .5 ? `<path d="M${x + r} ${y - r} L${x + r - 2 * r * E.out(cl(k * 2 - 1))} ${y - r + 2 * r * E.out(cl(k * 2 - 1))}"/>` : ''}</g>`; },
  // 땅 단면 + 도랑 (gx 중심, gy 지면, w 폭, d 깊이)
  ground(gy, gx, w, d, reveal = 1) { let s = `<rect x="0" y="${gy}" width="1080" height="${1920 - gy}" fill="${RC.brown2}"/><rect x="0" y="${gy}" width="1080" height="${1920 - gy}" fill="url(#rHtB)" opacity=".35"/>`;
    s += `<rect x="0" y="${gy - 10}" width="1080" height="20" fill="${RC.green}"/>`;
    if (reveal > 0) { const dd = d * reveal; s += `<path d="M${gx - w / 2} ${gy - 10} L${gx - w / 2 + 20} ${gy + dd} L${gx + w / 2 - 20} ${gy + dd} L${gx + w / 2} ${gy - 10}Z" fill="${RC.ink}"/>`;
      s += `<path d="M${gx - w / 2} ${gy - 10} L${gx - w / 2 + 20} ${gy + dd}" stroke="${RC.mustard}" stroke-width="8"/><path d="M${gx + w / 2} ${gy - 10} L${gx + w / 2 - 20} ${gy + dd}" stroke="${RC.mustard}" stroke-width="8"/>`; }
    return `<g filter="url(#rRough)">${s}</g>`; },
  // 위에서 본 머리들
  crowdTop(cx, cy, n, sx, sy, t, push = 0, seed = 8) { const R = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const x = cx + (R() - .5) * sx, y = cy + (R() - .5) * sy - push * 60 * R() + Math.sin(t * 5 + i) * 3 * (1 + push * 3);
      s += `<circle cx="${x}" cy="${y}" r="22" fill="${RC.navy}"/><circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${RC.cream}" stroke-width="4"/>${R() < .45 ? `<circle cx="${x}" cy="${y}" r="12" fill="${R() < .5 ? RC.red : RC.mustard}"/>` : ''}`; }
    return `<g filter="url(#rRough)">${s}</g>`; },
  flags(y, t) { let s = `<path d="M-20 ${y} Q540 ${y + 90} 1100 ${y}" fill="none" stroke="${RC.ink}" stroke-width="5"/>`;
    for (let i = 0; i < 14; i++) { const x = i * 80 + 20, yy = y + 90 * (1 - Math.pow((x - 540) / 560, 2)) * 1 - 0; s += `<path d="M${x} ${yy} l50 0 l-25 ${56 + Math.sin(t * 4 + i) * 6}Z" fill="${[RC.red, RC.cream, RC.navy][i % 3]}"/>`; }
    return `<g filter="url(#rRough)">${s}</g>`; },
  firework(x, y, t, t0, col) { const k = ((t - t0) % 1.6) / 1.6; if (t < t0) return ''; let s = '';
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 40 + k * 140; s += `<path d="M${x + Math.cos(a) * r * .6} ${y + Math.sin(a) * r * .6} L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${1 - k}"/>`; }
    return s; },
};

const SCN = {
  // 0. 훅: 거대한 법랑 컵 + 몰려드는 사람들 + 천 명+
  hook: (lt, t) => P.paper() + P.sunburst(540, 860, t, RC.mustard, 24, .7) + P.sun(540, 860, 330)
    + Q.mug(540, 860, 1.05 + .03 * Math.sin(t * 3), t, Math.sin(t * 2) * 3)
    + Q.heads(1500, 8, 1.3, t + 1, 6, RC.ink, 1) + Q.heads(1640, 7, 1.6, t, 9, RC.navy, 1)
    + P.bigNum('1,000명+', 540, 600, 150, k01(t, C.q + .3), RC.red),
  // 1. 1896 모스크바
  city: (lt, t) => P.paper() + P.sunburst(540, 760, t, RC.mustard, 20, .45) + P.bigNum('1896', 540, 560, 230, k01(lt, .1), RC.red)
    + Q.domes(1150, t) + P.ground(1150)
    + P.figure(220, 1620, 1.05, t, 'stand', 1, { hat: 'cap' }) + P.figure(360, 1630, .8, t, 'stand', 1, { hat: 'none', col: RC.brown })
    + P.stamp('모스크바', 760, 860, k01(t, C.mos, .4), 10, RC.navy, 64),
  // 2. 대관식 축제: 왕관 + 깃발 + 불꽃
  crown: (lt, t) => P.paper(RC.navy) + P.sunburst(540, 760, t, '#2b4470', 24, 1) + Q.flags(430, t)
    + Q.firework(220, 620, t, C.cr1 + .2, RC.mustard) + Q.firework(860, 560, t, C.cr1 + .7, RC.red) + Q.firework(760, 900, t, C.cr1 + 1.2, RC.cream)
    + Q.crown(540, 820, 1.1 * E.back(k01(lt, .05, .5)) || 0.001, t)
    + Q.heads(1500, 8, 1.2, t, 3, RC.ink) + Q.heads(1650, 7, 1.5, t + 1, 5, '#0d1a30')
    + P.stamp('대관식', 540, 1100, k01(t, C.cr2 + .3, .35), -8, RC.mustard, 70),
  // 3. 선물 보따리 약속
  gift: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 820, t, RC.mustard, 24, .55);
    s += Q.bundle(540, 780, 1.2 * E.back(k01(t, C.g2, .45)) || 0.001, t);
    s += Q.crown(540, 470, .45, t);
    s += P.figure(180, 1650, 1.0, t, 'lift', 1, { hat: 'cap' }) + P.figure(330, 1680, .8, t + .5, 'lift', 1, { hat: 'none', col: RC.brown });
    s += P.stamp('모두에게 공짜', 600, 1100, k01(t, C.g2 + .6, .35), -6, RC.red, 64);
    return s; },
  // 4. 내용물 하나씩
  items: (lt, t) => { let s = P.paper() + P.sunburst(540, 760, t, RC.red, 24, .3);
    s += `<g filter="url(#rRough)"><path d="M60 1080 Q540 1160 1020 1080 L1000 1130 Q540 1200 80 1130Z" fill="${RC.red}"/></g>`;
    const a = k01(t, C.i1, .35), b = k01(t, C.i2, .35), c = k01(t, C.i3, .35), d = k01(t, C.i4, .45);
    if (a > 0) s += Q.sausage(250, 560, .9 * E.back(a), -20) + T('소시지', 250, 680, 44, RC.navy);
    if (b > 0) s += Q.ginger(540, 520, .9 * E.back(b), Math.sin(t) * 6) + T('생강 과자', 540, 680, 44, RC.navy);
    if (c > 0) s += Q.candy(830, 560, .9 * E.back(c), 12) + T('사탕', 830, 680, 44, RC.navy);
    if (d > 0) s += Q.mug(540, 930, .62 * E.back(d), t, Math.sin(t * 2) * 3) + P.stamp('기념 컵', 820, 1000, k01(t, C.i4 + .5, .3), 10, RC.red, 50);
    s += P.figure(150, 1660, 1.0, t, 'point', 1, { hat: 'bowler' });
    return s; },
  // 5. 들판에 몰린 수십만
  field: (lt, t) => { let s = P.paper() + P.sunburst(540, 600, t, RC.mustard, 20, .5) + P.sun(540, 600, 150, RC.red);
    s += `<g filter="url(#rRough)"><rect x="0" y="700" width="1080" height="1220" fill="${RC.green}"/><rect x="0" y="700" width="1080" height="1220" fill="url(#rHt)" opacity=".2"/></g>`;
    const fill = E.out(pr(lt, 0, 2.2));
    s += Q.heads(720, 22, .35, t, 1, RC.ink) + Q.heads(800, 18, .5, t + 1, 2, RC.navy);
    s += `<g opacity="${.3 + .7 * fill}">` + Q.heads(920, 14, .7, t, 3, RC.ink) + Q.heads(1060, 11, .9, t + 2, 4, RC.navy) + `</g>`;
    s += `<g opacity="${fill}">` + Q.heads(1380, 9, 1.25, t + 3, 5, RC.ink) + Q.heads(1560, 8, 1.5, t + 4, 7, RC.navy) + `</g>`;
    s += P.bigNum('수십만 명', 540, 520, 130, k01(t, C.f2 + .3), RC.cream);
    return s; },
  // 6. 가판대 쪽으로 밀려듦 (위에서 본 그림)
  rush: (lt, t) => { const push = E.out(pr(t, C.r2, C.r3 + .6));
    let s = P.paper(RC.green) + `<rect x="0" y="0" width="1080" height="1920" fill="url(#rHt)" opacity=".15"/>`;
    // 가판대 줄 (위)
    s += `<g filter="url(#rRough)">${[0, 1, 2, 3, 4].map(i => `<rect x="${60 + i * 200}" y="430" width="160" height="110" fill="${RC.brown2}"/><rect x="${60 + i * 200}" y="410" width="160" height="34" fill="${i % 2 ? RC.red : RC.cream}"/>`).join('')}</g>`;
    s += Q.bundle(220, 380, .22, t) + Q.bundle(620, 380, .22, t + 1);
    s += Q.crowdTop(540, 1150 - push * 330, 90, 1000, 640, t, push, 8);
    s += Q.arrow(200, 1560, 260, 1000 - push * 200, k01(t, C.r2, .5), RC.red, 26) + Q.arrow(540, 1600, 540, 960 - push * 200, k01(t, C.r2 + .2, .5), RC.red, 30) + Q.arrow(880, 1500, 820, 1000 - push * 200, k01(t, C.r2 + .4, .5), RC.red, 26);
    s += P.stamp('선물이다!', 540, 680, k01(t, C.r1 + .5, .35), -6, RC.red, 60);
    return s; },
  // 7. 천 명 넘게 (신문)
  toll: (lt, t) => P.paper(RC.ink) + P.sunburst(540, 860, t, RC.navy, 24, .8)
    + P.newspaper(540, 800, 820, '대관식 축제 참사', '사망자 천 명 넘어', k01(lt, .05, .5), -4)
    + P.bigNum('1,000명+', 540, 1500, 150, k01(lt, .6), RC.red),
  // 8. 그런데 말이죠
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  // 9. 인파만이 아니었다: 사람들 아래 땅을 돋보기로
  notonly: (lt, t) => { let s = P.paper() + P.sunburst(540, 700, t, RC.mustard, 24, .5);
    s += Q.heads(560, 10, .9, t, 4, RC.navy) + Q.heads(700, 9, 1.1, t + 1, 6, RC.ink);
    s += Q.ground(880, 540, 360, 0, 0);
    s += Q.cross(540, 640, 150, k01(t, C.n2 + .3, .5));
    const m = k01(t, C.n2 + .9, .4); if (m > 0) s += `<g transform="translate(${560 + Math.sin(t * 2) * 30} 1520) scale(${E.back(m)})" filter="url(#rRough)"><circle r="150" fill="${RC.cream}" opacity=".35"/><circle r="150" fill="none" stroke="${RC.navy}" stroke-width="24"/><rect x="100" y="100" width="40" height="160" rx="18" transform="rotate(-45 120 180)" fill="${RC.navy}"/>${T('?', 0, 40, 130, RC.red)}</g>`;
    s += P.stamp('인파만?', 300, 420, k01(t, C.n2, .35), -8, RC.navy, 56);
    return s; },
  // 10. 군대 훈련장
  army: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 760, t, RC.mustard, 24, .5);
    s += `<g filter="url(#rRough)"><rect x="0" y="1000" width="1080" height="920" fill="${RC.green}"/><rect x="0" y="996" width="1080" height="10" fill="${RC.navy}"/></g>`;
    // 깃발 + 대포
    s += `<g filter="url(#rRough)"><rect x="120" y="520" width="14" height="480" fill="${RC.ink}"/><path d="M134 530 L${330 + Math.sin(t * 4) * 10} ${580 + Math.sin(t * 3) * 8} L134 640Z" fill="${RC.red}"/>
      <g transform="translate(720 960)"><rect x="-150" y="-60" width="300" height="70" rx="34" fill="${RC.ink}" transform="rotate(-14)"/><circle cx="-60" cy="20" r="60" fill="${RC.brown}"/><circle cx="-60" cy="20" r="20" fill="${RC.mustard}"/><circle cx="80" cy="20" r="60" fill="${RC.brown}"/><circle cx="80" cy="20" r="20" fill="${RC.mustard}"/></g></g>`;
    for (let i = 0; i < 5; i++) s += P.figure(220 + i * 120, 1080, .55, t + i * .2, 'run', 1, { hat: 'cap', hatCol: RC.red, col: RC.navy });
    s += P.stamp('군 훈련장', 540, 1520, k01(t, C.a2 + .3, .35), -6, RC.red, 80);
    s += P.bigNum('원래는', 540, 470, 90, k01(lt, .1), RC.navy);
    return s; },
  // 11. 가판대 앞 숨은 도랑 (단면)
  ditch: (lt, t) => { const rv = E.inOut(pr(t, C.d2, C.d2 + 1.0));
    let s = P.paper() + P.sunburst(540, 500, t, RC.mustard, 20, .45);
    s += Q.ground(900, 600, 380, 520, rv);
    s += Q.booth(160, 890, .9);
    if (rv > 0) s += `<g filter="url(#rRough)"><rect x="830" y="${960 + 0}" width="160" height="${200 * rv}" fill="${RC.ink}"/></g>`;
    s += Q.arrow(160, 560, 400, 760, k01(t, C.d1 + .6, .4), RC.red, 22);
    s += P.stamp('바로 앞', 220, 460, k01(t, C.d1 + .6, .35), -6, RC.red, 56);
    if (rv > .3) s += T('깊은 도랑', 600, 1440 - 0, 62, RC.mustard, { stroke: RC.ink, sw: 10, op: cl((rv - .3) * 3) }) + T('구덩이', 910, 1110, 40, RC.cream, { op: cl((rv - .3) * 3) });
    s += P.stamp('숨어 있음', 640, 620, k01(t, C.d3, .35), 6, RC.navy, 60);
    return s; },
  // 12. 뒤에서 밀려 도랑으로 (단면)
  fall: (lt, t) => { const k = E.inOut(pr(t, C.fa1 + .3, C.fa2 + 1.2));
    let s = P.paper() + P.sunburst(540, 500, t, RC.red, 20, .3);
    s += Q.ground(900, 620, 380, 520, 1);
    // 뒤에서 미는 사람들 (왼쪽 → 오른쪽)
    for (let i = 0; i < 4; i++) s += P.figure(80 + i * 95 + k * 60, 890, .8, t + i * .3, 'run', 1, { hat: i % 2 ? 'cap' : 'none' });
    // 떨어지는 사람들 (겹겹이)
    for (let i = 0; i < 4; i++) { const fk = cl(k * 1.6 - i * .2); if (fk > 0) s += P.figure(560 + i * 50, 900 + fk * (420 - i * 90), .7, t, 'fall', 1, { hat: 'none', col: [RC.navy, RC.ink, RC.brown, RC.navy][i] }); }
    s += Q.arrow(60, 700, 500, 700, k01(t, C.fa1 + .1, .5), RC.red, 28);
    s += P.stamp('겹겹이', 820, 560, k01(t, C.fa2 + .8, .35), 8, RC.red, 66);
    return s; },
  // 13. 희생자 대부분 발견 장소 = 도랑
  found: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 600, t, RC.mustard, 20, .4);
    // 들판 지도 (위에서)
    s += `<g filter="url(#rRough)"><rect x="90" y="420" width="900" height="680" fill="${RC.green}"/><rect x="90" y="420" width="900" height="680" fill="none" stroke="${RC.navy}" stroke-width="10"/></g>`;
    s += `<g filter="url(#rRough)">${[0, 1, 2, 3, 4].map(i => `<rect x="${140 + i * 170}" y="470" width="120" height="70" fill="${i % 2 ? RC.red : RC.cream}"/>`).join('')}<path d="M110 640 Q540 600 970 650 L970 720 Q540 680 110 710Z" fill="${RC.ink}"/></g>`;
    s += T('가판대', 540, 590, 34, RC.cream) + T('도랑', 260, 790, 44, RC.cream);
    const pin = k01(t, C.fo2 + .3, .4); for (let i = 0; i < 5; i++) if (pin > i * .15) { const x = 220 + i * 160, y = 750 - (i % 2) * 10; s += `<g transform="translate(${x} ${y - 60 * E.back(cl(pin - i * .15))})" filter="url(#rRough)"><path d="M0 0 Q-30 -40 -30 -60 A30 30 0 1 1 30 -60 Q30 -40 0 0Z" fill="${RC.red}"/><circle cx="0" cy="-60" r="10" fill="${RC.cream}"/></g>`; }
    s += P.bigNum('대부분', 540, 1520, 130, k01(t, C.fo1 + .2), RC.red);
    return s; },
  // 14. 결말: 컵 X, 도랑 = 진짜 원인
  outro: (lt, t) => { let s = P.paper() + P.sunburst(540, 900, t, RC.red, 24, .4);
    const sw = E.inOut(pr(t, C.o3, C.o3 + .8));
    s += `<g opacity="${1 - sw * .7}">` + Q.mug(540 - sw * 300, 700 - sw * 120, .7 - sw * .3, t) + `</g>` + Q.cross(540 - sw * 300, 700 - sw * 120, 160 - sw * 70, k01(t, C.o2 + .3, .4));
    if (sw > 0) s += `<g opacity="${sw}">` + Q.ground(1000, 620, 420, 380, 1) + `</g>`;
    s += P.stamp('진짜 원인', 600, 1500, k01(t, C.o3 + 1.2, .35), -8, RC.red, 90);
    return s; },
  // 15. 질문 카드
  ask: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 860, t, RC.mustard, 24, .5);
    const a = k01(t, C.q1 + .3, .4), b = k01(t, C.q2, .4);
    if (a > 0) s += `<g transform="translate(300 820) rotate(-5) scale(${E.back(a)})" filter="url(#rRough)"><rect x="-200" y="-260" width="400" height="460" fill="${RC.navy}"/><rect x="-180" y="-240" width="360" height="420" fill="none" stroke="${RC.cream}" stroke-width="5"/></g><g transform="translate(300 820) rotate(-5) scale(${E.back(a)})">${Q.mug(0, -60, .45, t)}${T('줄 선다', 0, 140, 60, RC.cream)}</g>`;
    if (b > 0) s += `<g transform="translate(780 820) rotate(5) scale(${E.back(b)})" filter="url(#rRough)"><rect x="-200" y="-260" width="400" height="460" fill="${RC.red}"/><rect x="-180" y="-240" width="360" height="420" fill="none" stroke="${RC.cream}" stroke-width="5"/>
      <path d="M-110 30 L-110 -80 L0 -170 L110 -80 L110 30Z" fill="${RC.cream}"/><rect x="-30" y="-40" width="60" height="70" fill="${RC.navy}"/></g><g transform="translate(780 820) rotate(5) scale(${E.back(b)})">${T('집에 있는다', 0, 140, 56, RC.cream)}</g>`;
    if (a > 0) s += T('VS', 540, 840, 90, RC.mustard, { stroke: RC.ink, sw: 12, op: cl(a) });
    s += T('여러분이라면?', 540, 500, 76, RC.navy, { op: cl(lt * 3) });
    return s; },
};
