// 1900 갤버스턴 허리케인 — 막힌 쿠바 경고와 '여긴 안 온다'는 믿음 (레트로 포스터)
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '1900 갤버스턴 허리케인', TOPIC = '미국 최악 자연재해의 진짜 원인', SOURCE = '출처: NOAA, 스미스소니언, History.com, 오하이오주립대 Origins, EARTH';
const TAGS = { city: '1900년 9월 8일', low: '섬의 높이', surge: '그날 저녁', flood: '도시가 잠기다', toll: '미국 최악의 자연재해', cuba: '쿠바 아바나 관측소', wire: '미국 기상국', forecast: '기상국 예보', chief: '섬의 기상 책임자', wall: '방파제', outro: '6,000명을 삼킨 것', ask: '' };
const MASCOT = { hook: 'shock', city: 'idle', low: 'think', surge: 'shock', flood: 'shock', toll: 'think', but: 'shock', cuba: 'point', wire: 'shock', forecast: 'think', chief: 'point', wall: 'think', outro: 'point', ask: 'think' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
const g = (x, y, sc, s, rot = 0, f = 1) => sc <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" ${f ? 'filter="url(#rRough)"' : ''}>${s}</g>`;
const OL = `stroke="${RC.ink}" stroke-width="8" stroke-linejoin="round"`;
const bgSun = (t, cx, cy, a = RC.paper, b = RC.mustard, op = .55) => P.paper(a) + P.sunburst(cx, cy, t, b, 24, op);
const lab = (s, x, y, size = 44, col = RC.cream, bg = RC.navy, k = 1) => { if (k <= 0) return ''; const w = textW(s, size) + 50;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><rect x="${-w / 2}" y="${-size * .9}" width="${w}" height="${size * 1.45}" fill="${bg}"/></g>${T(s, 0, size * .2, size, col)}</g>`; };

const S = {
  // 작은 목조 집 (지붕 색 다양)
  house(x, y, sc, roof = RC.red, rot = 0) { return g(x, y, sc, `<rect x="-50" y="-70" width="100" height="70" fill="${RC.cream}" ${OL}/><path d="M-64 -66 L0 -122 L64 -66Z" fill="${roof}" ${OL}/><rect x="-30" y="-52" width="22" height="22" fill="${RC.navy}"/><rect x="10" y="-52" width="22" height="22" fill="${RC.navy}"/><rect x="-10" y="-30" width="22" height="30" fill="${RC.brown2}"/>`, rot); },
  // 섬 단면: 물높이 seaY, 섬 상단 islandY
  island(seaY, top, t, o = {}) { let s = `<path d="M-20 ${seaY + 40} C140 ${seaY - 10} 260 ${top} 420 ${top} L700 ${top} C860 ${top} 960 ${seaY - 10} 1100 ${seaY + 40} L1100 1150 L-20 1150Z" fill="${RC.mustard}" ${OL}/>`;
    s += `<path d="M-20 ${seaY + 40} C140 ${seaY - 10} 260 ${top} 420 ${top} L700 ${top} C860 ${top} 960 ${seaY - 10} 1100 ${seaY + 40} L1100 ${seaY + 70} L-20 ${seaY + 70}Z" fill="url(#rHtB)" opacity=".25"/>`;
    return `<g filter="url(#rRough)">${s}</g>`; },
  sea(y, t, col = RC.navy, h = 1150) { let d = `M-20 ${y}`; for (let x = -20; x <= 1100; x += 60) d += ` Q${x + 30} ${y - 16 * Math.sin(t * 2 + x * .02)} ${x + 60} ${y}`;
    return `<g filter="url(#rRough)"><path d="${d} L1100 ${h} L-20 ${h}Z" fill="${col}"/><path d="${d} L1100 ${h} L-20 ${h}Z" fill="url(#rHtC)" opacity=".18"/></g>`; },
  // 눈금 막대
  ruler(x, base, hpx, label, k, col = RC.red) { if (k <= 0) return ''; const h = hpx * E.out(cl(k)); let s = `<rect x="${x - 14}" y="${base - h}" width="28" height="${h}" fill="${RC.cream}" ${OL}/>`;
    for (let yy = 0; yy < h; yy += 30) s += `<rect x="${x - 14}" y="${base - yy - 4}" width="${yy % 90 ? 14 : 28}" height="5" fill="${RC.ink}"/>`;
    s += `<path d="M${x - 40} ${base - h} L${x + 40} ${base - h}" stroke="${col}" stroke-width="10"/>`;
    return `<g filter="url(#rRough)">${s}</g>` + (label ? lab(label, x, base - h - 50, 54, RC.cream, col, k * 1.5) : ''); },
  // 허리케인 소용돌이
  storm(x, y, r, t, col = RC.cream, op = .9) { let s = `<g transform="translate(${x} ${y}) rotate(${-t * 60})" opacity="${op}">`;
    for (let i = 0; i < 3; i++) s += `<path d="M0 0 C${r * .3} ${-r * .6} ${r} ${-r * .5} ${r * 1.05} ${-r * .05}" fill="none" stroke="${col}" stroke-width="${r * .22}" stroke-linecap="round" transform="rotate(${i * 120})"/>`;
    return s + `<circle r="${r * .18}" fill="${RC.red}"/></g>`; },
  // 멕시코만 지도 (y 460~1120)
  gulf(t, o = {}) { let s = `<rect x="40" y="460" width="1000" height="660" fill="${RC.navy}"/><rect x="40" y="460" width="1000" height="660" fill="url(#rHtC)" opacity=".15"/>`;
    // 미국 땅(위) + 플로리다 반도 + 텍사스 해안
    s += `<path d="M40 460 L1040 460 L1040 600 C990 640 960 700 930 790 C910 860 880 880 860 840 C840 760 820 690 760 650 C690 620 600 640 520 640 C420 640 330 650 270 700 C220 740 170 820 130 920 L40 960Z" fill="#d8bf8a" ${OL}/>`;
    // 멕시코 땅(왼쪽 아래)
    s += `<path d="M40 1120 L40 1010 C110 1000 150 1040 190 1120Z" fill="#d8bf8a" ${OL}/>`;
    // 쿠바
    s += `<path d="M700 980 C780 950 880 960 960 990 C1000 1010 1020 1030 1040 1030 L1040 1060 C980 1050 900 1020 820 1020 C760 1020 720 1010 700 980Z" fill="${RC.mustard}" ${OL}/>`;
    s = `<g filter="url(#rRough)">${s}</g>`;
    s += T('미국', 560, 545, 46, RC.navy) + T('멕시코만', 520, 860, 44, RC.cream, { op: .8 }) + T('쿠바', 860, 1100, 38, RC.cream);
    // 갤버스턴 점
    s += `<circle cx="250" cy="712" r="16" fill="${RC.red}" stroke="${RC.cream}" stroke-width="6"/>` + T('갤버스턴', 250, 680, 38, RC.ink);
    return s; },
  // 전보 종이
  telegram(x, y, sc, l1, l2, rot = -4, k = 1) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc * E.back(cl(k))})" filter="url(#rRough)"><rect x="-250" y="-140" width="510" height="290" fill="#000" opacity=".25"/><rect x="-260" y="-150" width="510" height="290" fill="${RC.cream}" ${OL}/>
    <rect x="-260" y="-150" width="510" height="62" fill="${RC.mustard}"/>${T('전 보', -5, -104, 40, RC.ink, { ls: 10 })}${T(l1, -5, -10, 44, RC.ink)}${T(l2, -5, 70, 48, RC.red)}</g>`; },
  // 관측소 (돔 건물)
  observatory(x, y, sc, t) { return g(x, y, sc, `<rect x="-160" y="-150" width="320" height="150" fill="${RC.cream}" ${OL}/><path d="M-110 -150 A110 110 0 0 1 110 -150Z" fill="${RC.navy}" ${OL}/><rect x="-14" y="-262" width="28" height="80" fill="${RC.mustard}" ${OL} transform="rotate(${20 + Math.sin(t) * 6} 0 -180)"/>
    ${[-110, -50, 50, 110].map(xx => `<rect x="${xx - 18}" y="-110" width="36" height="60" fill="${RC.navy}"/>`).join('')}<rect x="-24" y="-80" width="48" height="80" fill="${RC.brown2}"/>
    <path d="M150 -150 L150 -300" stroke="${RC.ink}" stroke-width="8"/><path d="M150 -300 L${150 + 50} -288 L150 -276Z" fill="${RC.red}"/>`); },
  // 전신주 + 줄
  pole(x, y, sc) { return g(x, y, sc, `<rect x="-14" y="-520" width="28" height="520" fill="${RC.brown2}" ${OL}/><rect x="-90" y="-500" width="180" height="22" fill="${RC.brown2}" ${OL}/>${[-70, -24, 24, 70].map(xx => `<circle cx="${xx}" cy="-506" r="10" fill="${RC.mustard}"/>`).join('')}`); },
  scissors(x, y, sc, open) { return g(x, y, sc, `<g transform="rotate(${-open * 18})"><path d="M0 0 L190 -16 L190 6Z" fill="${RC.cream}" ${OL}/><circle cx="-50" cy="-30" r="30" fill="none" stroke="${RC.red}" stroke-width="16"/></g><g transform="rotate(${open * 18})"><path d="M0 0 L190 16 L190 -6Z" fill="${RC.cream}" ${OL}/><circle cx="-50" cy="30" r="30" fill="none" stroke="${RC.red}" stroke-width="16"/></g><circle r="10" fill="${RC.ink}"/>`); },
  bubble(x, y, w, h, text, size, k) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="40" fill="${RC.cream}" ${OL}/><path d="M${-w / 2 + 70} ${h / 2 - 6} L${-w / 2 + 40} ${h / 2 + 80} L${-w / 2 + 140} ${h / 2 - 6}Z" fill="${RC.cream}" ${OL}/><rect x="${-w / 2 + 60}" y="${h / 2 - 14}" width="90" height="12" fill="${RC.cream}"/></g>${T(text, 0, size * .35, size, RC.ink)}</g>`; },
  coin(x, y, r, t) { return g(x, y, 1, `<circle r="${r}" fill="${RC.mustard}" ${OL}/><circle r="${r * .7}" fill="none" stroke="${RC.brown2}" stroke-width="5"/>${T('$', 0, r * .35, r, RC.brown2)}`, Math.sin(t * 3) * 10); },
};

const SCN = {
  hook: (lt, t) => { let s = P.paper(RC.navy) + P.sunburst(540, 820, t, RC.ink, 24, .6) + S.storm(540, 780, 330, t, RC.paper2, .5);
    s += S.sea(1060, t, RC.ink, 1920);
    for (let i = 0; i < 5; i++) s += S.house(170 + i * 180, 1080 + Math.sin(t * 3 + i) * 10, .8, [RC.red, RC.mustard, RC.navy][i % 3], Math.sin(t * 2 + i) * 8);
    s += P.bigNum('6,000명', 540, 720, 200, lt / .4, RC.red);
    s += S.telegram(540, 970, .62, '쿠바 관측소', '폭풍 경고', -6, k01(lt, C.hook2 - .1 - TL.scenes[0].start, .3));
    s += P.stamp('차단', 700, 960, k01(lt, 2.2, .3), -14, RC.red, 60);
    return s; },
  city: (lt, t) => { let s = bgSun(t, 540, 760) + P.sun(540, 680, 150, RC.red);
    s += S.sea(980, t, RC.navy, 1920) + S.island(990, 900, t);
    const R = rng(3); for (let i = 0; i < 9; i++) s += S.house(260 + i * 68 + R() * 10, 905, .55 + R() * .15, [RC.red, RC.navy, RC.brown2][i % 3]);
    s += P.figure(200, 1120, .7, t, 'stand', 1, { hat: 'bowler' }) + P.figure(880, 1120, .7, t, 'point', -1, { hat: 'cap' });
    s += P.newspaper(540, 560, 720, '갤버스턴', '텍사스의 섬 도시', k01(lt, C.city2 - C.city1, .4), -3);
    return s; },
  low: (lt, t) => { let s = bgSun(t, 540, 600, RC.paper, RC.mustard, .4);
    s += S.sea(980, t, RC.navy, 1920) + S.island(985, 860, t);
    for (let i = 0; i < 6; i++) s += S.house(330 + i * 85, 865, .6, [RC.red, RC.navy][i % 2]);
    s += `<path d="M40 985 L1040 985" stroke="${RC.cream}" stroke-width="5" stroke-dasharray="20 14"/>` + T('해수면', 140, 1040, 38, RC.cream);
    s += S.ruler(800, 985, 125, '', k01(lt, C.low2 - C.low1 - .2, .6));
    s += P.bigNum('2.6m', 540, 620, 220, k01(lt, C.low2 - C.low1, .35), RC.red);
    s += lab('가장 높은 곳', 540, 420, 48, RC.cream, RC.navy, k01(lt, .2));
    return s; },
  surge: (lt, t) => { const rise = E.inOut(k01(lt, C.surge3 - C.surge1 - .3, 1.6)); let s = P.paper(RC.navy) + P.sunburst(540, 400, t, RC.ink, 24, .5) + S.storm(780, 480, 220, t, RC.paper2, .55);
    s += S.island(985, 860, t);
    for (let i = 0; i < 6; i++) s += S.house(330 + i * 85, 865, .6, [RC.red, RC.navy][i % 2]);
    s += S.sea(985 - rise * 215, t * 2, RC.ink, 1920);
    s += S.ruler(160, 985, 215, '4.5m', k01(lt, C.surge3 - C.surge1, .6), RC.red);
    s += S.ruler(920, 985, 125, '2.6m', k01(lt, .2, .5), RC.mustard);
    s += P.bigNum('4.5m', 540, 560, 190, k01(lt, C.surge3 - C.surge1 + .2, .35), RC.red);
    return s; },
  flood: (lt, t) => { let s = P.paper(RC.navy) + P.sunburst(540, 600, t, RC.ink, 24, .5);
    s += S.storm(540, 520, 260, t, RC.paper2, .4);
    for (let i = 0; i < 6; i++) { const x = (120 + i * 190 + lt * (40 + i * 10)) % 1180 - 50; s += S.house(x, 860 + Math.sin(t * 2.5 + i) * 22, .9, [RC.red, RC.mustard, RC.brown2][i % 3], Math.sin(t * 2 + i) * 18 + i * 6); }
    s += S.sea(870, t * 2.2, RC.ink, 1920);
    s += P.stamp('도시 전체 침수', 540, 1040, k01(lt, C.flood2 - C.flood1 + .4, .35), -8, RC.red, 64);
    return s; },
  toll: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.red, .35);
    s += P.waves(1400, t, RC.navy, 3);
    s += P.newspaper(540, 820, 820, '갤버스턴 참사', '미국 최악의 자연재해', k01(lt, .2, .4), 3);
    s += P.bigNum('6,000명+', 540, 520, 170, k01(lt, .1, .35), RC.red);
    s += P.stamp('가장 많은 목숨', 600, 1060, k01(lt, C.toll2 - C.toll1, .3), -10, RC.navy, 58);
    return s; },
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  cuba: (lt, t) => { const a = C.cuba3 - C.cuba1; let s = P.paper() + S.gulf(t) + P.waves(1400, t, RC.navy, 3);
    s += S.storm(900, 920, 70, t, RC.cream, .9);
    // 쿠바 → 갤버스턴 경로 (빨간 점선)
    const k = E.out(k01(lt, a + .2, 1.6)); s += `<path d="M900 920 C760 860 520 820 260 720" fill="none" stroke="${RC.red}" stroke-width="14" stroke-dasharray="30 18" stroke-dashoffset="${-t * 40}" pathLength="1000" style="stroke-dasharray:${k * 1000} 1000"/>`;
    s += S.observatory(860, 1060, .0001 + .55 * k01(lt, C.cuba2 - C.cuba1, .4));
    s += S.telegram(450, 480, .62, '폭풍 진로', '멕시코만으로!', 4, k01(lt, a + .4, .4));
    return s; },
  wire: (lt, t) => { const cut = k01(lt, C.wire2 - C.wire1 + .3, .4); let s = bgSun(t, 540, 700, RC.paper, RC.mustard, .45);
    s += P.ground(1080) + P.waves(1420, t, RC.brown2, 3) + S.pole(170, 1100, 1) + S.pole(910, 1100, 1);
    // 줄: 가운데에서 끊김
    const sag = 40; s += `<path d="M150 594 Q${360} ${594 + sag} ${540 - cut * 30} ${600 + cut * 120}" fill="none" stroke="${RC.ink}" stroke-width="8"/><path d="M930 594 Q${720} ${594 + sag} ${540 + cut * 30} ${600 + cut * 120}" fill="none" stroke="${RC.ink}" stroke-width="8"/>`;
    s += S.telegram(300, 820, .45, '쿠바 경고', '전송 금지', -8, k01(lt, .2, .4));
    s += S.telegram(780, 820, .45, '미국 기상국', '우리 예보만', 6, k01(lt, C.wire2 - C.wire1, .4));
    s += S.scissors(480, 560, 1.1, Math.abs(Math.sin(t * 6)) * (1 - cut * .5));
    s += P.stamp('차단', 300, 940, k01(lt, C.wire2 - C.wire1 + .6, .3), -12, RC.red, 54);
    return s; },
  forecast: (lt, t) => { let s = P.paper() + S.gulf(t) + P.waves(1400, t, RC.navy, 3);
    const k1 = E.out(k01(lt, C.forecast2 - C.forecast1, 1.4)), k2 = E.out(k01(lt, C.forecast3 - C.forecast1, 1.0));
    // 기상국 예보: 플로리다 쪽으로 가서 북쪽으로 꺾임 (겨자색)
    s += `<path d="M960 960 C900 880 900 760 930 640 C950 560 990 520 1020 470" fill="none" stroke="${RC.mustard}" stroke-width="16" stroke-linecap="round" pathLength="1000" style="stroke-dasharray:${(k1 * .6 + k2 * .4) * 1000} 1000"/>`;
    s += `<path d="M1020 470 l-40 10 l26 30Z" fill="${RC.mustard}" opacity="${k2}"/>`;
    s += lab('기상국 예보', 780, 760, 40, RC.ink, RC.mustard, k01(lt, .3));
    s += S.storm(960, 960, 60, t, RC.cream, .9);
    s += lab('실제 진로', 380, 950, 38, RC.cream, RC.red, k01(lt, C.forecast3 - C.forecast1 + .9));
    s += `<path d="M960 960 C760 900 520 830 260 720" fill="none" stroke="${RC.red}" stroke-width="10" stroke-dasharray="20 16" opacity="${k01(lt, C.forecast3 - C.forecast1 + .8, .4) * .9}"/>`;
    return s; },
  chief: (lt, t) => { const a = C.chief3 - C.chief1; let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .45);
    s += P.ground(1110) + P.waves(1420, t, RC.brown2, 3) + P.figure(300, 1120, 1.5, t, lt > a ? 'point' : 'stand', 1, { hat: 'bowler' });
    s += P.newspaper(700, 860, 560, '갤버스턴 신문', '텍사스 해안은 안전', k01(lt, .3, .4), 5);
    s += S.bubble(560, 480, 820, 220, '허리케인? 여긴 안 와요', 62, k01(lt, a, .35));
    return s; },
  wall: (lt, t) => { let s = bgSun(t, 540, 560, RC.paper, RC.mustard, .4);
    s += S.sea(1000, t, RC.navy, 1920) + S.island(1005, 900, t);
    for (let i = 0; i < 6; i++) s += S.house(330 + i * 85, 905, .55, [RC.red, RC.navy][i % 2]);
    // 세우지 않은 방파제 (점선 윤곽)
    s += `<rect x="120" y="840" width="840" height="140" fill="none" stroke="${RC.red}" stroke-width="8" stroke-dasharray="26 18" opacity="${k01(lt, .2, .4)}"/>`;
    s += lab('방파제', 540, 760, 50, RC.cream, RC.red, k01(lt, C.wall2 - C.wall1, .4));
    for (let i = 0; i < 3; i++) s += S.coin(260 + i * 90, 520 + Math.sin(t * 3 + i) * 10, 46 * k01(lt, .1 + i * .15, .3) + .01, t + i);
    s += P.stamp('세우지 않음', 720, 540, k01(lt, C.wall2 - C.wall1 + 1.0, .3), -10, RC.red, 60);
    return s; },
  outro: (lt, t) => { const a = C.outro2 - C.outro1; let s = P.paper(RC.navy) + P.sunburst(540, 760, t, RC.ink, 24, .5);
    s += S.sea(1020, t * 1.5, RC.ink, 1920);
    s += S.telegram(540, 640, .8, '여기는 갤버스턴', '허리케인 안 온다', -3, k01(lt, .1, .4));
    s += P.stamp('믿음', 760, 900, k01(lt, a + 1.0, .3), -12, RC.red, 90);
    s += lab('바다보다 무서운 것', 540, 440, 48, RC.ink, RC.mustard, k01(lt, .5));
    return s; },
  ask: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .5);
    s += P.waves(1400, t, RC.navy, 3);
    s += S.telegram(540, 560, .7, '쿠바 관측소', '폭풍은 멕시코만으로', 0, k01(lt, .05, .4));
    s += lab('믿는다', 300, 940, 70, RC.cream, RC.navy, k01(lt, .5)) + lab('무시한다', 780, 940, 70, RC.cream, RC.red, k01(lt, .9));
    s += T('여러분이라면?', 540, 1110, 56, RC.navy);
    return s; },
};
