// 1865 술타나호 폭발 — 레트로 포스터
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '술타나호의 쇳조각', TOPIC = '1865 술타나호 참사의 진짜 원인', SOURCE = '출처: 미국기계학회(ASME), 미국 해안경비대, American Battlefield Trust, History.com';
const TAGS = { river: '1865년 4월', home: '남북 전쟁 직후', name: '증기선 술타나', cap: '법정 정원', over: '실제 승선', fare: '군대의 계약', deck: '갑판 위', dawn: '4월 27일 새벽', blast: '멤피스 북쪽', water: '미시시피강', toll: '그날의 피해', notonly: '진짜 범인?', leak: '출발 전 빅스버그', days: '기술자의 말', captain: '선장의 선택', outro: '진짜 원인', ask: '' };
const MASCOT = { hook: 'shock', river: 'idle', home: 'idle', name: 'point', cap: 'think', over: 'shock', fare: 'point', deck: 'think', dawn: 'idle', blast: 'shock', water: 'shock', toll: 'think', but: 'shock', notonly: 'think', leak: 'point', days: 'point', captain: 'shock', outro: 'point', ask: 'think' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
const Q = {
  // 외륜 증기선 (옆모습). o.crowd 0~1: 갑판의 사람 머리 밀도, o.tilt 기울기, o.boom 0~1 폭발로 부서짐
  steamer(x, y, sc, t, o = {}) { o = Object.assign({ crowd: 0, tilt: 0, boom: 0, smoke: 1, name: true }, o);
    const b = Math.sin(t * 1.4) * 5, r = Math.sin(t * 1.1) * 1.2 + o.tilt;
    let s = `<g transform="translate(${x} ${y + b}) rotate(${r}) scale(${sc})">`;
    // 연기
    if (o.smoke) for (let i = 0; i < 7; i++) { const life = (t * .3 + i / 7) % 1; [-70, 70].forEach((cx, j) => s += `<circle cx="${cx - life * 220}" cy="${-560 - life * 260}" r="${26 + life * 70}" fill="${RC.ink}" opacity="${.5 * (1 - life) * o.smoke}"/>`); }
    s += `<g filter="url(#rRough)">`;
    // 굴뚝 두 개 (왕관 꼭대기)
    [-70, 70].forEach(cx => { s += `<rect x="${cx - 22}" y="-540" width="44" height="380" fill="${RC.ink}"/>`;
      s += `<path d="M${cx - 40} -540 L${cx - 30} -580 L${cx - 15} -556 L${cx} -590 L${cx + 15} -556 L${cx + 30} -580 L${cx + 40} -540Z" fill="${RC.mustard}"/><rect x="${cx - 22}" y="-420" width="44" height="14" fill="${RC.red}"/>`; });
    // 선체
    s += `<path d="M-440 0 L430 0 Q470 0 480 -30 L470 40 Q440 80 400 80 L-400 80 Q-450 60 -460 20Z" fill="${RC.ink}"/>`;
    s += `<rect x="-440" y="-8" width="900" height="14" fill="${RC.red}"/>`;
    // 1층(주갑판) 2층(보일러 갑판) 3층(허리케인 갑판)
    s += `<rect x="-420" y="-110" width="860" height="110" fill="${RC.cream}"/><rect x="-420" y="-110" width="860" height="16" fill="${RC.navy}"/>`;
    for (let i = 0; i < 22; i++) s += `<rect x="${-410 + i * 39}" y="-94" width="8" height="94" fill="${RC.navy}" opacity=".7"/>`;
    s += `<rect x="-380" y="-210" width="780" height="100" fill="${RC.cream}"/><rect x="-390" y="-222" width="800" height="16" fill="${RC.navy}"/>`;
    for (let i = 0; i < 18; i++) s += `<rect x="${-360 + i * 42}" y="-196" width="20" height="40" fill="${RC.mustard}" opacity=".9"/>`;
    s += `<rect x="-260" y="-290" width="520" height="70" fill="${RC.cream}"/><rect x="-270" y="-300" width="540" height="14" fill="${RC.navy}"/>`;
    // 조타실
    s += `<rect x="-60" y="-380" width="120" height="80" fill="${RC.cream}"/><rect x="-46" y="-364" width="92" height="30" fill="${RC.navy}"/><path d="M-76 -380 L0 -410 L76 -380Z" fill="${RC.red}"/>`;
    // 외륜 상자 + 바퀴
    s += `<g transform="translate(60 -60)"><circle r="150" fill="${RC.brown2}"/>`;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t * 2.2; s += `<path d="M0 0 L${Math.cos(a) * 150} ${Math.sin(a) * 150}" stroke="${RC.brown}" stroke-width="14"/>`; }
    s += `<path d="M-160 0 A160 160 0 0 1 160 0 L160 20 L-160 20Z" fill="${RC.red}"/><path d="M-130 -8 A130 130 0 0 1 130 -8" fill="none" stroke="${RC.mustard}" stroke-width="10"/>`;
    for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; s += `<path d="M0 0 L${Math.cos(a) * 120} ${Math.sin(a) * 120}" stroke="${RC.mustard}" stroke-width="6" opacity=".8"/>`; }
    if (o.name) s += T('SULTANA', 0, -40, 38, RC.cream, { ls: 3 });
    s += `</g>`;
    s += `</g>`;
    // 승객 머리
    if (o.crowd > 0) { const R = rng(11); const rows = [[-410, 410, -124], [-370, 380, -230], [-250, 250, -310]];
      rows.forEach(([a, bb, yy], ri) => { const n = Math.round((bb - a) / 26 * o.crowd);
        for (let i = 0; i < n; i++) { const xx = a + (bb - a) * (i + .5) / n + (R() - .5) * 8, j = Math.sin(t * 4 + i) * 2;
          s += `<circle cx="${xx}" cy="${yy + j - R() * 10}" r="${13 + R() * 3}" fill="${R() < .5 ? RC.navy : RC.ink}" stroke="${RC.cream}" stroke-width="3"/>${R() < .4 ? `<rect x="${xx - 13}" y="${yy + j - 30}" width="26" height="9" fill="${RC.navy}"/>` : ''}`; } }); }
    return s + `</g>`; },
  // 강 (밤/낮) — 물결 띠
  river(y, t, col = RC.navy, col2 = RC.ink) { let s = `<rect x="0" y="${y}" width="1080" height="${1920 - y}" fill="${col}"/>`;
    for (let i = 0; i < 6; i++) { const yy = y + 30 + i * 60, ph = t * (1 + i * .25) + i; let d = `M-20 ${yy}`;
      for (let x = -20; x <= 1100; x += 70) d += ` Q${x + 35} ${yy - 14 * Math.sin(ph + x * .012)} ${x + 70} ${yy}`; s += `<path d="${d}" fill="none" stroke="${i % 2 ? RC.cream : col2}" stroke-width="${i % 2 ? 5 : 10}" opacity="${i % 2 ? .35 : .8}"/>`; }
    return `<g filter="url(#rRough)">${s}</g>`; },
  // 보일러 (가로 원통). leak 0~1 물 샘, patch 0~1 덧댄 판, glow 0~1 달아오름
  boiler(x, y, sc, t, o = {}) { o = Object.assign({ leak: 0, patch: 0, glow: 0, shake: 0 }, o);
    const sh = o.shake * Math.sin(t * 40) * 6;
    let s = `<g transform="translate(${x + sh} ${y}) scale(${sc})" filter="url(#rRough)">`;
    s += `<ellipse cx="0" cy="170" rx="380" ry="30" fill="#000" opacity=".25"/>`;
    s += `<rect x="-360" y="-130" width="720" height="260" rx="130" fill="${RC.navy}"/>`;
    s += `<rect x="-360" y="-130" width="720" height="90" rx="45" fill="#2b4470"/>`;
    s += `<rect x="-360" y="-130" width="720" height="260" rx="130" fill="url(#rHt)" opacity=".25"/>`;
    if (o.glow > 0) s += `<rect x="-360" y="-130" width="720" height="260" rx="130" fill="${RC.red}" opacity="${o.glow * .55}"/>`;
    // 이음매 + 리벳
    [-200, 0, 200].forEach(sx => { s += `<rect x="${sx - 6}" y="-130" width="12" height="260" fill="${RC.ink}"/>`; for (let k = 0; k < 7; k++) s += `<circle cx="${sx - 16}" cy="${-105 + k * 35}" r="6" fill="${RC.mustard}"/><circle cx="${sx + 16}" cy="${-105 + k * 35}" r="6" fill="${RC.mustard}"/>`; });
    s += `<ellipse cx="-360" cy="0" rx="40" ry="130" fill="${RC.ink}"/><circle cx="-360" cy="0" r="40" fill="${RC.brown2}"/>`;
    // 압력계
    s += `<rect x="50" y="-200" width="14" height="80" fill="${RC.ink}"/><circle cx="57" cy="-220" r="48" fill="${RC.cream}" stroke="${RC.ink}" stroke-width="10"/>`;
    const na = -2.3 + 2.2 * (o.glow) + Math.sin(t * 9) * .08 * (.3 + o.glow); s += `<path d="M57 -220 L${57 + Math.cos(na) * 36} ${-220 + Math.sin(na) * 36}" stroke="${RC.red}" stroke-width="7" stroke-linecap="round"/>`;
    // 덧댄 판
    if (o.patch > 0) { const pk = E.back(cl(o.patch)); s += `<g transform="translate(110 20) scale(${pk}) rotate(-6)"><rect x="-70" y="-56" width="140" height="112" fill="${RC.mustard}" stroke="${RC.brown}" stroke-width="6"/><rect x="-70" y="-56" width="140" height="112" fill="url(#rHtB)" opacity=".25"/>${[[-56, -42], [0, -42], [56, -42], [-56, 42], [0, 42], [56, 42]].map(([a, b2]) => `<circle cx="${a}" cy="${b2}" r="8" fill="${RC.brown}"/>`).join('')}</g>`; }
    // 물 샘
    if (o.leak > 0) { s += `<path d="M110 20 l-14 -8 l10 -12 l-8 -14" stroke="${RC.cream}" stroke-width="5" fill="none"/>`;
      for (let i = 0; i < 6; i++) { const life = (t * 1.6 + i / 6) % 1; s += `<path d="M${110 + Math.sin(i) * 10} ${40 + life * 140} q-10 18 0 26 q10 -8 0 -26Z" fill="${RC.cream}" opacity="${o.leak * (1 - life)}"/>`; }
      for (let i = 0; i < 4; i++) { const life = (t * .9 + i / 4) % 1; s += `<circle cx="${110 + life * 60 + i * 10}" cy="${-20 - life * 160}" r="${18 + life * 40}" fill="${RC.cream}" opacity="${.45 * o.leak * (1 - life)}"/>`; } }
    return s + `</g>`; },
  // 폭발 별
  burst(x, y, r, k, t) { if (k <= 0) return ''; const a = E.out(cl(k)); let s = `<g transform="translate(${x} ${y}) scale(${a}) rotate(${t * 20})" filter="url(#rRough)">`;
    [[RC.red, 1], [RC.mustard, .72], [RC.cream, .4]].forEach(([col, f]) => { let d = ''; for (let i = 0; i < 18; i++) { const rr = (i % 2 ? .55 : 1) * r * f * (1 + .08 * Math.sin(t * 13 + i)); const an = i / 18 * 6.283; d += `${i ? 'L' : 'M'}${Math.cos(an) * rr} ${Math.sin(an) * rr} `; } s += `<path d="${d}Z" fill="${col}"/>`; });
    return s + `</g>`; },
  debris(x, y, k, seed = 3) { if (k <= 0) return ''; const R = rng(seed); let s = '<g filter="url(#rRough)">';
    for (let i = 0; i < 16; i++) { const an = -Math.PI * (.1 + .8 * R()), v = 300 + R() * 500, px = x + Math.cos(an) * v * k, py = y + Math.sin(an) * v * k + 600 * k * k, rot = k * 600 * (R() - .5);
      s += `<rect x="${px - 18}" y="${py - 8}" width="${24 + R() * 30}" height="${10 + R() * 10}" fill="${R() < .5 ? RC.brown : RC.ink}" transform="rotate(${rot} ${px} ${py})"/>`; }
    return s + '</g>'; },
  // 동전 (뱃삯)
  coin(x, y, sc, t, label = '$') { const w = Math.abs(Math.cos(t * 2.5)); return `<g transform="translate(${x} ${y}) scale(${sc * (.35 + .65 * w)} ${sc})" filter="url(#rRough)"><circle r="90" fill="${RC.mustard}"/><circle r="90" fill="url(#rHtB)" opacity=".2"/><circle r="70" fill="none" stroke="${RC.brown}" stroke-width="8"/>${T(label, 0, 34, 96, RC.brown)}</g>`; },
  arrow(x1, y1, x2, y2, k, col = RC.red, w = 30) { if (k <= 0) return ''; const a = E.out(cl(k)), ex = lerp(x1, x2, a), ey = lerp(y1, y2, a), ang = Math.atan2(y2 - y1, x2 - x1) * 57.3;
    return `<g filter="url(#rRough)"><path d="M${x1} ${y1} L${ex} ${ey}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><g transform="translate(${ex} ${ey}) rotate(${ang})"><path d="M-10 -${w * 1.6} L${w * 1.8} 0 L-10 ${w * 1.6}Z" fill="${col}"/></g></g>`; },
  cross(x, y, r, k) { if (k <= 0) return ''; const a = E.out(cl(k)); return `<g filter="url(#rInk)" stroke="${RC.red}" stroke-width="34" stroke-linecap="round"><path d="M${x - r} ${y - r} L${x - r + 2 * r * a} ${y - r + 2 * r * a}"/>${k > .5 ? `<path d="M${x + r} ${y - r} L${x + r - 2 * r * E.out(cl(k * 2 - 1))} ${y - r + 2 * r * E.out(cl(k * 2 - 1))}"/>` : ''}</g>`; },
  // 달력 한 장
  cal(x, y, sc, label, rot = 0, col = RC.red) { return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" filter="url(#rRough)"><rect x="-110" y="-120" width="220" height="250" fill="${RC.cream}"/><rect x="-110" y="-120" width="220" height="64" fill="${col}"/>${[-60, 60].map(xx => `<rect x="${xx - 8}" y="-140" width="16" height="40" rx="6" fill="${RC.ink}"/>`).join('')}${T(label, 0, 60, 110, RC.ink)}</g>`; },
  // 회중시계
  watch(x, y, sc, t) { const a = t * 6; return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)"><circle cx="0" cy="-130" r="22" fill="none" stroke="${RC.mustard}" stroke-width="10"/><circle r="110" fill="${RC.mustard}"/><circle r="88" fill="${RC.cream}"/>${[...Array(12)].map((_, i) => `<rect x="-4" y="-80" width="8" height="16" fill="${RC.ink}" transform="rotate(${i * 30})"/>`).join('')}<path d="M0 0 L${Math.cos(a) * 66} ${Math.sin(a) * 66}" stroke="${RC.red}" stroke-width="8" stroke-linecap="round"/><path d="M0 0 L${Math.cos(a / 12) * 44} ${Math.sin(a / 12) * 44}" stroke="${RC.ink}" stroke-width="10" stroke-linecap="round"/><circle r="10" fill="${RC.ink}"/></g>`; },
  // 사람 머리 줄 (앞모습 뒤통수)
  heads(y, n, sc, t, seed = 4, col = RC.navy) { const R = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const x = (i + .5) * 1080 / n + (R() - .5) * 30, bob = Math.sin(t * 2 + i) * 3;
      s += `<g transform="translate(${x} ${y + bob}) scale(${sc * (R() < .3 ? .88 : 1)})"><path d="M-48 100 Q-48 22 0 22 Q48 22 48 100Z" fill="${col}"/><circle cx="0" cy="0" r="30" fill="${col}"/>`;
      if (R() < .6) s += `<path d="M-34 -6 Q-30 -46 0 -46 Q30 -46 34 -6 Z" fill="${RC.navy}"/><rect x="-36" y="-12" width="72" height="9" fill="${RC.ink}"/>`; s += `</g>`; }
    return `<g filter="url(#rRough)">${s}</g>`; },
  moon(x, y, r) { return `<g filter="url(#rRough)"><circle cx="${x}" cy="${y}" r="${r}" fill="${RC.cream}"/><circle cx="${x + r * .35}" cy="${y - r * .15}" r="${r * .9}" fill="${RC.navy}"/></g>`; },
  stars(t, seed = 2) { const R = rng(seed); let s = ''; for (let i = 0; i < 40; i++) { const x = R() * 1080, y = 80 + R() * 800; s += `<circle cx="${x}" cy="${y}" r="${2 + R() * 3}" fill="${RC.cream}" opacity="${.4 + .5 * Math.abs(Math.sin(t * 1.5 + i))}"/>`; } return s; },
};

const SCN = {
  // 0. 훅: 노을 속 증기선 + 1,000명+
  hook: (lt, t) => P.paper() + P.sunburst(540, 820, t, RC.mustard, 24, .7) + P.sun(540, 820, 300)
    + Q.river(1060, t) + Q.steamer(540, 1010, .95, t, { crowd: .9 })
    + P.bigNum('1,000명+', 500, 1480, 130, k01(t, C.q + .2), RC.red),
  // 1. 1865 미시시피강
  river: (lt, t) => P.paper() + P.sunburst(760, 560, t, RC.mustard, 20, .45) + P.bigNum('1865', 540, 520, 230, k01(lt, .1), RC.red)
    + `<g filter="url(#rRough)"><path d="M0 820 Q200 760 420 800 Q700 850 1080 790 L1080 960 L0 960Z" fill="${RC.green}"/></g>`
    + Q.river(940, t) + Q.steamer(620 - lt * 25, 930, .55, t, { crowd: 0 })
    + P.stamp('미시시피강', 330, 1500, k01(t, C.ms + .1, .4), -8, RC.navy, 64),
  // 2. 전쟁이 끝나고 포로 병사들 귀향
  home: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 720, t, RC.red, 24, .3);
    s += `<g filter="url(#rRough)"><rect x="300" y="420" width="14" height="560" fill="${RC.ink}"/><path d="M314 430 L${640 + Math.sin(t * 3) * 14} ${470 + Math.sin(t * 2.2) * 10} L${630 + Math.sin(t * 3 + 1) * 14} ${640} L314 600Z" fill="${RC.cream}"/>${[0, 1, 2, 3].map(i => `<rect x="314" y="${450 + i * 40}" width="${300 + Math.sin(t * 3) * 10}" height="16" fill="${RC.red}" opacity=".8"/>`).join('')}<rect x="314" y="430" width="120" height="90" fill="${RC.navy}"/></g>`;
    s += P.stamp('종전', 760, 520, k01(t, C.h1 + .4, .35), 10, RC.red, 70);
    s += `<g filter="url(#rRough)"><rect x="0" y="1000" width="1080" height="920" fill="${RC.brown2}" opacity=".9"/></g>`;
    const walk = k01(t, C.h2, 2.5);
    for (let i = 0; i < 5; i++) s += P.figure(120 + i * 150 + walk * 80, 1090 + (i % 2) * 20, .62, t + i * .4, 'run', 1, { hat: 'cap', hatCol: RC.navy, col: RC.navy });
    s += P.figure(150, 1660, 1.0, t, 'stand', 1, { hat: 'cap', hatCol: RC.navy });
    s += Q.arrow(560, 1500, 760, 1500, k01(t, C.h3, .5), RC.red, 26) + T('집으로', 560, 1430, 52, RC.navy, { op: k01(t, C.h3 + .2, .3) });
    return s; },
  // 3. 배 이름 술타나 (크게)
  name: (lt, t) => P.paper(RC.navy) + P.sunburst(540, 760, t, '#2b4470', 24, 1)
    + Q.river(1060, t, RC.ink, RC.navy) + Q.steamer(540, 1010, 1.0, t, { crowd: 0 })
    + P.newspaper(540, 330, 640, 'SULTANA', '증기선 술타나호', k01(lt, .2, .45), -3),
  // 4. 정원 376명 (막대)
  cap: (lt, t) => { let s = P.paper() + P.sunburst(540, 600, t, RC.mustard, 20, .4);
    s += Q.steamer(540, 980, .62, t, { crowd: .22, smoke: .5 });
    const k = E.out(pr(lt, .2, 1.0)); s += `<g filter="url(#rRough)"><rect x="140" y="1400" width="800" height="70" fill="${RC.paper2}" stroke="${RC.navy}" stroke-width="6"/><rect x="146" y="1406" width="${110 * k}" height="58" fill="${RC.navy}"/></g>`;
    s += T('정원', 140, 1380, 40, RC.navy, { anchor: 'start' });
    s += P.bigNum('376명', 540, 560, 190, k01(lt, .1), RC.navy);
    return s; },
  // 5. 2,000명 넘게 — 막대가 넘쳐 나감 + 꽉 찬 배
  over: (lt, t) => { let s = P.paper() + P.sunburst(540, 600, t, RC.red, 24, .35);
    s += Q.steamer(540, 980, .62, t, { crowd: 1, tilt: 1.5, smoke: .5 });
    const k = E.out(pr(lt, .3, 1.4)); s += `<g filter="url(#rRough)"><rect x="140" y="1400" width="800" height="70" fill="${RC.paper2}" stroke="${RC.navy}" stroke-width="6"/><rect x="146" y="1406" width="110" height="58" fill="${RC.navy}"/><rect x="256" y="1406" width="${(1080 - 256) * k}" height="58" fill="${RC.red}"/></g>`;
    s += T('정원', 140, 1380, 40, RC.navy, { anchor: 'start' });
    s += P.bigNum('2,000명+', 540, 560, 170, k01(lt, .25), RC.red);
    s += P.stamp('5배 초과', 400, 1580, k01(lt, 1.2, .35), -8, RC.red, 54);
    return s; },
  // 6. 군대가 한 명당 뱃삯 — 동전이 쏟아짐
  fare: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 720, t, RC.mustard, 24, .55);
    s += P.figure(220, 1100, 1.15, t, 'point', 1, { hat: 'top', hatCol: RC.red, col: RC.navy });
    s += `<g filter="url(#rRough)"><rect x="420" y="560" width="440" height="460" fill="${RC.cream}"/><rect x="420" y="560" width="440" height="70" fill="${RC.navy}"/>${[0, 1, 2, 3, 4].map(i => `<rect x="450" y="${670 + i * 60}" width="${300 - i * 30}" height="14" fill="${RC.ink}" opacity=".35"/>`).join('')}</g>` + T('수송 계약', 640, 610, 40, RC.cream);
    const n = Math.floor(cl((t - C.f2) / 1.2) * 6);
    for (let i = 0; i < 5; i++) { const kk = k01(t, C.f2 + i * .18, .35); if (kk > 0) s += Q.coin(170 + i * 135, 1480 - (i % 2) * 70 - 200 * (1 - E.out(kk)), .8, t + i, '$'); }
    s += P.stamp('1인당 = 돈', 640, 880, k01(t, C.f1 + .5, .35), -8, RC.red, 54);
    return s; },
  // 7. 갑판 위 빽빽 (가까이)
  deck: (lt, t) => { let s = P.paper(RC.mustard) + P.sunburst(540, 400, t, RC.paper, 24, .5);
    s += `<g filter="url(#rRough)"><rect x="0" y="520" width="1080" height="40" fill="${RC.navy}"/>${[...Array(14)].map((_, i) => `<rect x="${i * 80 + 20}" y="560" width="16" height="260" fill="${RC.navy}"/>`).join('')}<rect x="0" y="800" width="1080" height="24" fill="${RC.navy}"/></g>`;
    s += Q.heads(640, 12, .75, t, 2, RC.ink) + Q.heads(780, 10, .95, t + 1, 5, RC.navy) + Q.heads(950, 9, 1.15, t + 2, 7, RC.ink) + Q.heads(1380, 8, 1.4, t + 3, 9, RC.navy) + Q.heads(1560, 7, 1.7, t + 4, 3, RC.ink);
    s += P.stamp('발 디딜 틈 없음', 540, 470, k01(lt, .5, .35), -5, RC.red, 58);
    return s; },
  // 8. 새벽, 멤피스 지난 직후 (밤 강)
  dawn: (lt, t) => { let s = P.paper(RC.navy) + Q.stars(t) + Q.moon(820, 360, 90);
    s += `<g filter="url(#rRough)">${P.skyline(1000, 3, RC.ink, [60, 180]).replace(/<\/?g[^>]*>/g, '')}</g>`;
    s += Q.river(980, t, RC.ink, RC.navy) + Q.steamer(700 - lt * 40, 1010, .62, t, { crowd: .9 });
    s += T('멤피스', 200, 900, 44, RC.cream, { op: k01(t, C.d2, .3) }) + Q.arrow(200, 930, 200, 980, k01(t, C.d2, .3), RC.mustard, 14);
    s += P.bigNum('새벽', 540, 560, 150, k01(lt, .1), RC.mustard);
    return s; },
  // 9. 폭발
  blast: (lt, t) => { const k = pr(t, C.bl, C.bl + .6), fl = k > 0 && k < .15;
    let s = P.paper(fl ? RC.cream : RC.navy) + Q.stars(t);
    s += Q.river(980, t, RC.ink, RC.navy);
    s += Q.steamer(540, 1010, .9, t + (k > 0 ? Math.sin(t * 50) * .02 : 0), { crowd: .9, tilt: k * 4 });
    s += Q.burst(560, 780, 420, k * 1.2, t) + Q.debris(560, 780, pr(t, C.bl, C.bl + 1.6));
    s += P.stamp('쾅!', 540, 420, k01(t, C.bl + .1, .3), -10, RC.mustard, 130);
    return s; },
  // 10. 불길 + 차가운 강물
  water: (lt, t) => { let s = P.paper(RC.ink) + P.sunburst(540, 600, t, RC.red, 24, .25);
    s += Q.steamer(540, 900, .75, t, { crowd: .4, tilt: 6, smoke: 1.4, name: false });
    s += P.fire(420, 780, 1.3, t) + P.fire(700, 760, 1.1, t + 1) + P.fire(560, 640, .9, t + 2);
    const k = k01(t, C.w2, 1.5);
    for (let i = 0; i < 4; i++) { const fk = cl(k * 1.6 - i * .25); if (fk > 0) s += P.figure(280 + i * 170, 900 + fk * 280, .55, t, 'fall', i % 2 ? 1 : -1, { hat: 'none', col: RC.navy }); }
    s += Q.river(1070, t, RC.navy, RC.ink);
    s += P.stamp('차가운 강물', 560, 1520, k01(t, C.w2 + .8, .35), -6, RC.cream, 56);
    return s; },
  // 11. 1,000명 넘게, 미국 최악
  toll: (lt, t) => P.paper(RC.ink) + P.sunburst(540, 860, t, RC.navy, 24, .8)
    + P.newspaper(540, 760, 820, '술타나호 폭발', '미국 최악의 배 사고', k01(t, C.t2, .5), -4)
    + P.bigNum('1,000명+', 540, 420 + 0, 150, k01(lt, .1), RC.red)
    + P.stamp('최악', 540, 1520, k01(t, C.t3 + .4, .35), -10, RC.red, 90),
  // 12. 그런데 말이죠
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  // 13. 사람 무게만이 아니었다: 저울 X + 배 속 보일러를 돋보기로
  notonly: (lt, t) => { let s = P.paper() + P.sunburst(540, 700, t, RC.mustard, 24, .5);
    s += Q.steamer(540, 820, .7, t, { crowd: 1, smoke: .6 });
    s += Q.cross(540, 640, 170, k01(t, C.n2 + .4, .5));
    s += P.stamp('무게만?', 300, 400, k01(t, C.n2, .35), -8, RC.navy, 60);
    const m = k01(t, C.n2 + 1.0, .4); if (m > 0) s += `<g transform="translate(${560 + Math.sin(t * 2) * 30} 1520) scale(${E.back(m)})" filter="url(#rRough)"><circle r="150" fill="${RC.cream}" opacity=".35"/><circle r="150" fill="none" stroke="${RC.navy}" stroke-width="24"/><rect x="100" y="100" width="40" height="160" rx="18" transform="rotate(-45 120 180)" fill="${RC.navy}"/>${T('?', 0, 40, 130, RC.red)}</g>`;
    return s; },
  // 14. 보일러에서 물이 샘
  leak: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 760, t, RC.mustard, 24, .5);
    s += `<g filter="url(#rRough)"><rect x="0" y="980" width="1080" height="940" fill="${RC.brown2}"/><rect x="0" y="980" width="1080" height="940" fill="url(#rHtB)" opacity=".3"/></g>`;
    s += Q.boiler(520, 790, 1.05, t, { leak: k01(t, C.l2 + .4, .6) });
    s += P.bigNum('출발 전', 540, 450, 110, k01(lt, .1), RC.navy);
    s += P.stamp('물 샘', 780, 1020, k01(t, C.l2 + 1.0, .35), 8, RC.red, 64);
    return s; },
  // 15. 제대로 고치려면 며칠 — 달력 넘김 + 기술자
  days: (lt, t) => { let s = P.paper() + P.sunburst(540, 700, t, RC.navy, 24, .25);
    s += Q.boiler(560, 500, .6, t, { leak: 1 });
    s += P.figure(210, 1110, 1.05, t, 'point', 1, { hat: 'cap', hatCol: RC.mustard, col: RC.brown });
    const lbl = ['1일', '2일', '3일'];
    for (let i = 0; i < 3; i++) { const kk = k01(t, C.y2 + i * .35, .3); if (kk > 0) s += Q.cal(480 + i * 170, 930 - i * 20, .72 * E.back(kk), lbl[i], (i - 1) * 6, i === 2 ? RC.red : RC.navy); }
    s += P.stamp('며칠 걸림', 640, 1520, k01(t, C.y2 + 1.2, .35), -6, RC.red, 60);
    return s; },
  // 16. 선장은 그냥 출발 — 회중시계 + 달력 X + 출발 화살표
  captain: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 760, t, RC.red, 24, .35);
    s += Q.watch(760, 560, 1.1, t);
    s += Q.cal(300, 600, .7, '3일', -6) + Q.cross(300, 610, 100, k01(lt, .5, .4));
    s += P.figure(260, 1100, 1.2, t, 'point', 1, { hat: 'top', hatCol: RC.red, col: RC.ink });
    s += Q.arrow(460, 1000, 900, 1000, k01(t, C.c1 + .9, .5), RC.red, 34);
    s += P.stamp('그냥 출발!', 450, 1520, k01(t, C.c1 + 1.2, .35), -6, RC.red, 70);
    return s; },
  // 17. 결말: 쇳조각 한 장
  outro: (lt, t) => { let s = P.paper() + P.sunburst(540, 820, t, RC.red, 24, .4);
    const zoom = E.inOut(pr(t, C.o3, C.o3 + 1.0));
    s += `<g transform="translate(${540 - 110 * (1.9 * zoom)} ${760 + 140 * zoom}) scale(${.8 + 1.9 * zoom})">` + Q.boiler(0, 0, 1, t, { patch: k01(t, C.o2 + .3, .4), glow: .3 + .5 * Math.abs(Math.sin(t * 2)) * (1 - zoom), leak: (1 - zoom) * .6 }) + `</g>`;
    s += T('천 명을 삼킨 범인', 540, 420, 64, RC.navy, { op: k01(t, C.o1 + .2, .3) * (1 - zoom) });
    s += P.stamp('쇳조각 한 장', 540, 1510, k01(t, C.o3 + 1.0, .35), -8, RC.red, 84);
    return s; },
  // 18. 질문 카드: 기다린다 VS 출발한다
  ask: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 860, t, RC.mustard, 24, .5);
    const a = k01(t, C.q1 + .5, .4), b = k01(t, C.q2, .4);
    if (a > 0) s += `<g transform="translate(300 820) rotate(-5) scale(${E.back(a)})" filter="url(#rRough)"><rect x="-200" y="-260" width="400" height="460" fill="${RC.navy}"/><rect x="-180" y="-240" width="360" height="420" fill="none" stroke="${RC.cream}" stroke-width="5"/></g><g transform="translate(300 820) rotate(-5) scale(${E.back(a)})">${Q.cal(0, -60, .7, '3일', 0)}${T('기다린다', 0, 150, 58, RC.cream)}</g>`;
    if (b > 0) s += `<g transform="translate(780 820) rotate(5) scale(${E.back(b)})" filter="url(#rRough)"><rect x="-200" y="-260" width="400" height="460" fill="${RC.red}"/><rect x="-180" y="-240" width="360" height="420" fill="none" stroke="${RC.cream}" stroke-width="5"/></g><g transform="translate(780 820) rotate(5) scale(${E.back(b)})">${Q.steamer(0, -40, .3, t, { smoke: .6 })}${T('출발한다', 0, 150, 58, RC.cream)}</g>`;
    if (a > 0) s += T('VS', 540, 840, 90, RC.mustard, { stroke: RC.ink, sw: 12, op: cl(a) });
    s += T('여러분이라면?', 540, 500, 76, RC.navy, { op: cl(lt * 3) });
    return s; },
};
