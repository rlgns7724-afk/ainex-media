// 1917~1920년대 라듐 시계 여공 — 붓끝을 입술로 다듬는 법 (레트로 포스터)
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '라듐 시계 여공들', TOPIC = '라듐 여공들 병의 진짜 원인', SOURCE = '출처: 미국 NIST, History.com, 영국 과학박물관, ORAU, NPR';
const TAGS = { year: '1917년', girls: '야광 시계 공장', radium: '빛의 정체', safe: '회사의 말', teeth: '몇 년 뒤', bones: '몸에 생긴 일', nottouch: '진짜 원인은?', lip: '립, 딥, 페인트', repeat: '하루 종일', bone: '몸속에서', boss: '정작 회사는', outro: '여공들을 무너뜨린 것', ask: '' };
const MASCOT = { hook: 'shock', year: 'idle', girls: 'idle', radium: 'think', safe: 'think', teeth: 'shock', bones: 'shock', but: 'shock', nottouch: 'think', lip: 'point', repeat: 'point', bone: 'point', boss: 'point', outro: 'point', ask: 'think' };
const C = TL.cues;
const GL = '#b9f25c', GL2 = '#e9ffb0', GD = '#4d7f2a';
const k01 = (t, a, d = .4) => cl((t - a) / d);
const g = (x, y, sc, s, rot = 0, f = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" ${f ? 'filter="url(#rRough)"' : ''}>${s}</g>`;
const OL = `stroke="${RC.ink}" stroke-width="8" stroke-linejoin="round"`;
const GLOWDEF = `<defs><filter id="gGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
const bgSun = (t, cx, cy, a = RC.paper, b = RC.mustard, op = .55) => P.paper(a) + P.sunburst(cx, cy, t, b, 24, op) + GLOWDEF;
const ROMAN = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
const Q = {
  // 시계 판: painted = 칠한 숫자 수(0~12), glow = 0~1 빛남, dark = 0~1 어둠
  clock(x, y, r, t, o = {}) { const { painted = 12, glow = 0, dark = 0, hands = 1 } = o; let s = '';
    s += `<circle r="${r + 34}" fill="${RC.navy}" ${OL}/><circle r="${r + 14}" fill="${RC.mustard}"/>`;
    s += `<circle r="${r}" fill="${dark > 0 ? `rgb(${Math.round(lerp(246, 30, dark))},${Math.round(lerp(234, 40, dark))},${Math.round(lerp(208, 60, dark))})` : RC.cream}" ${OL}/>`;
    s += `<circle r="${r}" fill="url(#rHtB)" opacity="${.08 + dark * .1}"/>`;
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832; const l = i % 5 ? 10 : 22; s += `<path d="M${Math.sin(a) * (r - 8)} ${-Math.cos(a) * (r - 8)} L${Math.sin(a) * (r - 8 - l)} ${-Math.cos(a) * (r - 8 - l)}" stroke="${dark > .5 ? RC.paper2 : RC.ink}" stroke-width="${i % 5 ? 3 : 6}" opacity=".7"/>`; }
    let nums = '';
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, rr = r * .74; const on = i < painted;
      const col = on ? (glow > 0 ? GL : RC.ink) : 'none';
      if (!on) { nums += T(ROMAN[i], Math.sin(a) * rr, -Math.cos(a) * rr + r * .08, r * .2, 'none', { stroke: dark > .5 ? RC.paper2 : RC.brown2, sw: 2, op: .5 }); continue; }
      nums += T(ROMAN[i], Math.sin(a) * rr, -Math.cos(a) * rr + r * .08, r * .2, col); }
    s += glow > 0 ? `<g filter="url(#gGlow)" opacity="${.4 + .6 * glow}">${nums}</g>` : nums;
    if (hands) { const hA = t * 6, mA = t * 72; s += `<path d="M0 0 L${Math.sin(hA * .01745) * r * .45} ${-Math.cos(hA * .01745) * r * .45}" stroke="${glow > 0 ? GL : RC.navy}" stroke-width="${r * .06}" stroke-linecap="round"/><path d="M0 0 L${Math.sin(mA * .01745) * r * .66} ${-Math.cos(mA * .01745) * r * .66}" stroke="${glow > 0 ? GL : RC.red}" stroke-width="${r * .035}" stroke-linecap="round"/><circle r="${r * .06}" fill="${RC.red}"/>`; }
    return `<g transform="translate(${x} ${y})">${s}</g>`; },
  // 붓 (원점 = 붓끝). sharp 0~1: 퍼진 털 → 뾰족, paint: 끝의 초록 빛
  brush(x, y, sc, rot, o = {}) { const { sharp = 1, paint = 1 } = o; const w = lerp(34, 8, sharp); let s = '';
    s += `<rect x="-11" y="-520" width="22" height="380" rx="10" fill="${RC.brown2}" ${OL}/><rect x="-15" y="-170" width="30" height="70" fill="${RC.mustard}" ${OL}/>`;
    s += `<path d="M-15 -100 Q${-w - 10} -50 ${-w * .3} -6 L0 0 L${w * .3} -6 Q${w + 10} -50 15 -100Z" fill="${RC.brown}" ${OL}/>`;
    if (paint > 0) s += `<g filter="url(#gGlow)" opacity="${paint}"><path d="M${-w * .5 - 4} -34 Q0 -44 ${w * .5 + 4} -34 L0 2Z" fill="${GL}"/></g>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">${s}</g>`; },
  jar(x, y, sc, t, glow = 1) { let s = `<rect x="-150" y="-260" width="300" height="270" rx="30" fill="${RC.cream}" ${OL}/>`;
    s += `<g filter="url(#gGlow)" opacity="${.5 + .5 * glow * (0.85 + .15 * Math.sin(t * 5))}"><rect x="-128" y="-160" width="256" height="150" rx="20" fill="${GL}"/></g>`;
    s += `<rect x="-128" y="-170" width="256" height="20" fill="${GL2}" opacity=".7"/>`;
    s += `<rect x="-170" y="-300" width="340" height="56" rx="12" fill="${RC.red}" ${OL}/>`;
    s += `<rect x="-96" y="-110" width="192" height="64" fill="${RC.cream}" ${OL}/>` + T('RADIUM', 0, -66, 40, RC.navy);
    return g(x, y, sc, s); },
  // 앉아서 칠하는 여공 실루엣 (오른쪽을 봄). lick 0~1: 붓을 입으로 가져감
  painter(x, y, sc, t, o = {}) { const { col = RC.navy, lick = 0, glow = 0 } = o; const ph = Math.sin(t * 6 + x) * 4;
    const hx = lerp(150, 52, lick), hy = lerp(-150, -268, lick) + ph * (1 - lick);
    let s = `<path d="M-60 0 C-70 -100 -60 -190 -20 -220 L40 -220 C70 -180 70 -90 60 0Z" fill="${col}"/>`;
    s += `<circle cx="10" cy="-270" r="48" fill="${col}"/><circle cx="-38" cy="-296" r="26" fill="${col}"/>`;
    s += `<path d="M30 -200 Q${(30 + hx) / 2 + 30} ${(-200 + hy) / 2 + 40} ${hx} ${hy}" fill="none" stroke="${col}" stroke-width="26" stroke-linecap="round"/>`;
    s += `<g transform="translate(${hx} ${hy}) rotate(${lerp(30, -60, lick)})"><rect x="-4" y="-8" width="8" height="70" fill="${RC.brown2}"/><circle cy="-10" r="6" fill="${GL}" filter="url(#gGlow)" opacity="${.5 + glow * .5}"/></g>`;
    s += `<path d="M30 -260 l14 0" stroke="${RC.cream}" stroke-width="5" opacity=".7"/>`;
    return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)">${s}</g>`; },
  bench(y, col = RC.brown2) { return `<g filter="url(#rRough)"><rect x="-20" y="${y}" width="1120" height="40" fill="${col}" ${OL}/><rect x="40" y="${y + 40}" width="30" height="260" fill="${RC.brown}"/><rect x="1010" y="${y + 40}" width="30" height="260" fill="${RC.brown}"/></g>`; },
  lamp(x, y, t) { return `<g filter="url(#rRough)"><path d="M${x} 0 V${y - 60}" stroke="${RC.ink}" stroke-width="6"/><path d="M${x - 70} ${y} L${x - 30} ${y - 60} L${x + 30} ${y - 60} L${x + 70} ${y}Z" fill="${RC.red}" ${OL}/></g><path d="M${x - 70} ${y} L${x - 160} ${y + 420} L${x + 160} ${y + 420} L${x + 70} ${y}Z" fill="${RC.mustard}" opacity="${.18 + .04 * Math.sin(t * 3)}"/>`; },
  tooth(x, y, sc, rot = 0, col = RC.cream) { return g(x, y, sc, `<path d="M-50 -60 Q-60 -110 -20 -104 Q0 -96 20 -104 Q60 -110 50 -60 Q48 -10 34 40 Q24 70 14 30 Q0 0 -14 30 Q-24 70 -34 40 Q-48 -10 -50 -60Z" fill="${col}" ${OL}/>`, rot); },
  jaw(x, y, sc, crack = 0) { let s = `<path d="M-230 -160 Q-250 40 -120 110 Q0 160 120 110 Q250 40 230 -160 L190 -170 Q200 0 110 50 Q0 90 -110 50 Q-200 0 -190 -170Z" fill="${RC.cream}" ${OL}/>`;
    for (let i = 0; i < 8; i++) { const a = -2.6 + i * .3; if (i === 2 || i === 5) continue; s += `<rect x="${Math.cos(a + 1.57) * 0 + (i - 3.5) * 40 - 14}" y="${30 - Math.abs(i - 3.5) * 22}" width="28" height="38" rx="6" fill="${RC.cream}" ${OL} transform="translate(0 -70)"/>`; }
    if (crack > 0) s += `<path d="M-120 110 L-100 70 L-130 40 L-96 10" fill="none" stroke="${RC.red}" stroke-width="10" stroke-dasharray="${200 * crack} 300"/><path d="M-160 40 Q-120 90 -60 80" fill="${RC.brown2}" opacity="${.5 * crack}"/>`;
    return g(x, y, sc, s); },
  legbone(x, y, sc, brk = 0, rot = 0) { const end = (d) => `<circle cx="-26" cy="${d}" r="40" fill="${RC.cream}" ${OL}/><circle cx="26" cy="${d}" r="40" fill="${RC.cream}" ${OL}/>`;
    const half = (top) => top ? `${end(-300)}<rect x="-30" y="-300" width="60" height="300" fill="${RC.cream}" ${OL}/>` : `${end(300)}<rect x="-30" y="0" width="60" height="300" fill="${RC.cream}" ${OL}/>`;
    const b = E.out(cl(brk));
    return g(x, y, sc, `<g transform="translate(${-b * 20} ${-b * 16}) rotate(${-b * 14})">${half(1)}</g><g transform="translate(${b * 20} ${b * 16}) rotate(${b * 10})">${half(0)}</g>` + (brk > 0 ? `<path d="M-60 -10 L-20 10 L10 -14 L60 8" stroke="${RC.red}" stroke-width="10" fill="none" opacity="${cl(brk * 3)}"/>` : ''), rot); },
  lips(x, y, sc, k = 0) { const o = lerp(30, 8, k); return g(x, y, sc, `<path d="M-200 0 Q-120 ${-80 - o} -40 -60 Q0 -40 40 -60 Q120 ${-80 - o} 200 0 Q100 ${-o} 0 ${-o / 2} Q-100 ${-o} -200 0Z" fill="${RC.red}" ${OL}/><path d="M-200 0 Q-100 ${o + 10} 0 ${o + 6} Q100 ${o + 10} 200 0 Q100 ${110 + o} 0 ${120 + o} Q-100 ${110 + o} -200 0Z" fill="${RC.red}" ${OL}/><path d="M-120 ${60 + o} Q0 ${80 + o} 120 ${60 + o}" stroke="${RC.cream}" stroke-width="8" fill="none" opacity=".5"/>`); },
  card(x, y, w, h, k, inner, rot = 0, col = RC.cream) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><rect x="${-w / 2 + 12}" y="${-h / 2 + 12}" width="${w}" height="${h}" fill="#000" opacity=".25"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${col}" ${OL}/></g>${inner}</g>`; },
  arrow(x0, y0, x1, y1, w, col = RC.red, op = 1) { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return '';
    return `<g transform="translate(${x0} ${y0}) rotate(${a * 180 / Math.PI})" opacity="${op}"><path d="M0 ${-w / 2} H${L - w * 1.3} V${-w * 1.2} L${L} 0 L${L - w * 1.3} ${w * 1.2} V${w / 2} H0Z" fill="${col}" stroke="${RC.ink}" stroke-width="6" stroke-linejoin="round"/></g>`; },
  cross(x, y, r, k, w = 40) { if (k <= 0) return ''; const a = E.out(cl(k * 2)), b = E.out(cl(k * 2 - 1)); return `<g stroke="${RC.red}" stroke-width="${w}" stroke-linecap="round" filter="url(#rInk)"><path d="M${x - r} ${y - r} L${x - r + 2 * r * a} ${y - r + 2 * r * a}"/>${k > .5 ? `<path d="M${x + r} ${y - r} L${x + r - 2 * r * b} ${y - r + 2 * r * b}"/>` : ''}</g>`; },
  bubble(x, y, w, h, k, text, size = 56, col = RC.cream) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})" filter="url(#rRough)"><path d="M${-w / 2} ${-h / 2} H${w / 2} V${h / 2} H${-w / 2 + 120} L${-w / 2 + 60} ${h / 2 + 70} L${-w / 2 + 80} ${h / 2} H${-w / 2}Z" fill="${col}" ${OL}/>${T(text, 0, size * .35, size, RC.navy)}</g>`; },
  atom(x, y, r, lab, glow) { const c = glow ? GL : RC.cream; return `<g transform="translate(${x} ${y})" ${glow ? 'filter="url(#gGlow)"' : ''}><circle r="${r}" fill="${c}" stroke="${RC.ink}" stroke-width="6"/>${T(lab, 0, r * .35, r * .9, RC.ink)}</g>`; },
  sparks(x, y, t, n = 10, R = 200) { let s = ''; for (let i = 0; i < n; i++) { const p = (t * .5 + i / n) % 1, a = i * 2.4; s += `<circle cx="${x + Math.cos(a) * R * p}" cy="${y + Math.sin(a) * R * p - p * 60}" r="${8 * (1 - p) + 3}" fill="${GL}" opacity="${1 - p}"/>`; } return `<g filter="url(#gGlow)">${s}</g>`; },
};
const NAVYBG = (t, cx = 540, cy = 760) => P.paper(RC.ink) + P.sunburst(cx, cy, t, RC.navy, 24, .9) + GLOWDEF;
const SCN = {
  // 0. 훅: 빛나는 시계 + 금 간 턱뼈
  hook: (lt, t) => { let s = NAVYBG(t, 540, 780);
    s += Q.clock(540, 790, 290 * (1 + lt * .015), t, { glow: 1, dark: 1 }) + Q.sparks(540, 790, t, 14, 360);
    s += P.bigNum('12개', 230, 1500, 140, k01(lt, .2, .4), GL);
    return s + Q.jaw(590, 1520, .5 * E.back(k01(t, C.hook2, .35)), k01(t, C.hook2 + .3, .6)); },
  // 1. 1917 미국 시계 공장
  year: (lt, t) => { let s = bgSun(t, 760, 700, RC.paper, RC.mustard, .5) + P.sun(780, 700, 150);
    s += P.skyline(1130, 11, RC.navy, [80, 260]) + P.factory(380, 1130, 1.3, t) + P.ground(1130, RC.paper2);
    s += P.bigNum('1917', 330, 640, 200, k01(lt, .05), RC.red);
    s += Q.clock(820, 940, 110, t, { glow: 0 });
    return s + P.stamp('미국 시계 공장', 400, 1520, k01(t, C.year2 + .05, .35), -5, RC.navy, 80); },
  // 2. 수천 명의 여공, 빛나는 페인트
  girls: (lt, t) => { const dk = k01(t, C.girls2, .8); let s = P.paper(dk > 0 ? RC.paper : RC.paper) + GLOWDEF;
    s += `<rect width="1080" height="1920" fill="${RC.ink}" opacity="${dk * .85}"/>`;
    s += Q.lamp(260, 420, t) + Q.lamp(820, 420, t);
    for (let r = 0; r < 2; r++) { const yy = 760 + r * 330, sc = .75 + r * .25;
      for (let i = 0; i < 3; i++) s += Q.painter(150 + i * 330 - r * 40, yy, sc, t + i, { col: r ? RC.navy : RC.brown2, glow: dk });
      s += Q.bench(yy - 20 * sc, r ? RC.brown2 : RC.brown); }
    s += P.stamp('수천 명', 230, 1420, k01(t, C.girls1 + .2, .35), -6, RC.red, 90);
    const p = Math.floor(lerp(0, 12, pr(t, C.girls3 - .3, C.girls3 + 1.2)));
    s += Q.clock(580, 1530, 150, t, { glow: dk, dark: dk, painted: t < C.girls3 - .3 ? 12 : p, hands: 0 });
    return s; },
  // 3. 빛의 정체는 라듐
  radium: (lt, t) => { let s = NAVYBG(t, 540, 760);
    s += Q.jar(540, 1050, 1.5, t, 1) + Q.sparks(540, 760, t, 16, 330);
    s += P.bigNum('라듐', 540, 560, 190, k01(t, C.radium2, .35), GL);
    return s + P.bigNum('Ra', 280, 1520, 130, k01(t, C.radium2 + .25, .35), RC.mustard); },
  // 4. 회사: 해가 없다
  safe: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .45);
    s += Q.jar(760, 1080, .9, t) + P.figure(330, 1120, 2.0, t, 'point', 1, { hat: 'top', col: RC.navy, hatCol: RC.red });
    s += Q.bubble(560, 560, 640, 170, k01(lt, .25, .35), '몸에 해 없어요!', 70);
    s += P.ground(1120, RC.paper2);
    return s + P.stamp('안전?', 340, 1520, k01(lt, 1.2, .35), -8, RC.red, 100); },
  // 5. 몇 년 뒤 이가 빠짐
  teeth: (lt, t) => { let s = bgSun(t, 540, 700, RC.paper, RC.red, .25);
    const pages = Math.floor(pr(lt, 0, .9) * 4);
    for (let i = 3; i >= pages; i--) s += Q.card(540 + i * 8, 620 + i * 8, 420, 300, 1, T(['1년', '2년', '3년', '4년'][i] + ' 뒤', 0, 30, 90, RC.navy), 0);
    for (let i = 0; i < 6; i++) { const fall = i === 1 || i === 4 ? E.inOut(k01(t, C.teeth2 + .2 + i * .1, .7)) : 0;
      s += Q.tooth(240 + i * 120, 960 + fall * 520, .75, fall * 80 * (i % 2 ? 1 : -1)); }
    return s + `<rect x="160" y="880" width="760" height="20" fill="${RC.red}" filter="url(#rRough)"/>`; },
  // 6. 턱뼈, 다리뼈
  bones: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .4);
    const j = k01(t, C.bones1, .3);
    s += Q.jaw(540, 720, 1.25 * E.back(j) || .01, k01(t, C.bones1 + .3, .9));
    s += Q.legbone(330, 1520, .42 * E.back(k01(t, C.bones2, .3)) || .01, k01(t, C.bones2 + .7, .3), 90);
    return s + P.stamp('골절', 620, 1520, k01(t, C.bones2 + .9, .3), -8, RC.red, 90); },
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  // 7. 만지기만 한 게 아니다
  nottouch: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .45);
    s += Q.jar(400, 1080, 1.0, t) + Q.brush(700, 980, 1.1, 20, { sharp: 0 });
    s += Q.card(540, 560, 520, 180, k01(lt, .15, .35), T('만지기만?', 0, 26, 80, RC.navy), -3);
    s += Q.cross(540, 560, 120, k01(t, C.nottouch2 + .3, .5), 34);
    return s + P.stamp('그게 아니었다', 380, 1520, k01(t, C.nottouch2 + .6, .35), -6, RC.red, 72); },
  // 8. 붓끝을 입술로
  lip: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.red, .3);
    const inK = E.inOut(k01(t, C.lip2, .6)), outK = E.inOut(k01(t, C.lip3 + .6, .6));
    const sharp = k01(t, C.lip3 + .1, .5), by = lerp(lerp(1000, 800, inK), 1000, outK);
    s += Q.lips(540, 780, 1.3, inK * (1 - outK));
    s += Q.brush(540, by, 1.0, 180, { sharp, paint: 1 - .6 * inK * (1 - outK) });
    s += T('붓끝', 250, 520, 80, RC.navy, { stroke: RC.cream, sw: 10, op: k01(lt, .1) });
    return s + P.stamp(sharp > .5 ? '뾰족!' : '퍼진 붓', 320, 1520, sharp > .5 ? k01(t, C.lip3 + .4, .3) : k01(lt, .2, .3), -8, RC.red, 90); },
  // 9. 칠하고 입에, 반복
  repeat: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .45);
    const n = Math.min(12, 1 + Math.floor(lt / .3));
    s += Q.clock(300, 760, 190, t, { painted: n, hands: 0 });
    s += Q.lips(800, 700, .62, (Math.sin(lt * 10) + 1) / 2);
    const ph = (lt * 1.6) % 1, bx = lerp(380, 760, Math.sin(ph * Math.PI)), byy = lerp(830, 760, Math.sin(ph * Math.PI));
    s += Q.brush(bx, byy, .6, 200, { sharp: 1, paint: 1 });
    s += Q.arrow(470, 980, 700, 980, 36, RC.red) + Q.arrow(700, 1060, 470, 1060, 36, RC.navy);
    return s + P.bigNum(`×${n}`, 330, 1520, 140, k01(lt, .1, .3), RC.red); },
  // 10. 라듐은 칼슘인 척 뼛속에
  bone: (lt, t) => { let s = NAVYBG(t, 540, 760);
    const glow = k01(t, C.bone2, .8);
    s += g(540, 780, 1, `<path d="M-380 -60 Q-430 -160 -330 -170 Q-260 -170 -250 -110 L250 -110 Q260 -170 330 -170 Q430 -160 380 -60 Q430 40 330 50 Q260 50 250 -10 L-250 -10 Q-260 50 -330 50 Q-430 40 -380 -60Z" fill="${RC.cream}" ${OL}/>`);
    if (glow > 0) s += `<g filter="url(#gGlow)" opacity="${glow}"><path d="M-250 -60 L250 -60" transform="translate(540 780)" stroke="${GL}" stroke-width="60" stroke-linecap="round" opacity=".7"/></g>`;
    for (let i = 0; i < 5; i++) { const ra = i % 2 === 0; const k = ra ? E.out(k01(t, C.bone1 + .3 + i * .2, .6)) : 1;
      s += ra ? Q.atom(lerp(340 + i * 100, 540 - 200 + i * 100, k), lerp(450, 760, k), 46, 'Ra', 1) : Q.atom(340 + i * 100, 760, 46, 'Ca', 0); }
    s += T('칼슘인 척하는 라듐', 540, 1010, 72, GL, { stroke: RC.ink, sw: 10 });
    return s + P.stamp('뼈에 쌓임', 360, 1520, k01(t, C.bone2 + .3, .35), -6, RC.mustard, 80); },
  // 11. 회사 과학자들은 조심
  boss: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .45);
    s += P.figure(300, 1120, 2.0, t, 'point', 1, { hat: 'none', col: RC.cream, outline: RC.ink });
    s += `<g filter="url(#rRough)"><rect x="262" y="636" width="96" height="30" rx="12" fill="${RC.navy}"/><circle cx="292" cy="651" r="11" fill="${RC.mustard}"/><circle cx="330" cy="651" r="11" fill="${RC.mustard}"/><circle cx="580" cy="660" r="30" fill="${RC.red}" ${OL}/></g>`;
    s += `<g filter="url(#gGlow)"><rect x="600" y="610" width="22" height="70" rx="10" fill="${GL}"/></g>`;
    s += Q.card(300, 470, 360, 110, k01(lt, .15, .35), T('회사 과학자', 0, 20, 54, RC.navy), -3);
    s += Q.painter(800, 1120, 1.15, t, { lick: (Math.sin(t * 4) + 1) / 2, glow: 1 }) + Q.card(800, 700, 260, 100, k01(t, C.boss2, .35), T('여공', 0, 20, 54, RC.red), 3);
    s += P.ground(1120, RC.paper2);
    return s + P.stamp('조심, 또 조심', 380, 1520, k01(t, C.boss2 + .2, .35), -6, RC.red, 76); },
  // 12. 마무리
  outro: (lt, t) => { let s = bgSun(t, 540, 800, RC.mustard, RC.paper, .55);
    const sw = k01(t, C.outro3, .5);
    s += `<g opacity="${1 - sw}">` + Q.jar(540, 1060, 1.3, t) + Q.cross(540, 860, 220, k01(t, C.outro2 + .3, .5), 44) + `</g>`;
    s += `<g opacity="${sw}">` + Q.lips(540, 700, 1.2, 1) + Q.brush(540, 1050, 1.2, 180, { sharp: 1 }) + `</g>`;
    return s + P.stamp('붓 다듬는 법', 380, 1520, k01(t, C.outro4 + .3, .35), -6, RC.red, 84); },
  // 13. 질문
  ask: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.red, .25);
    const a = Q.lips(0, -110, .4, 1) + Q.brush(0, -80, .25, 180, { sharp: 1 }) + T('입에 댄다', 0, 190, 56, RC.ink);
    const b = Q.brush(-20, 60, .35, 100, { sharp: 0, paint: .3 }) + `<rect x="-140" y="70" width="280" height="20" fill="${RC.brown2}"/>` + T('내려놓는다', 0, 190, 56, RC.ink);
    s += Q.card(290, 800, 420, 480, k01(t, C.ask2, .35), a, -4) + Q.card(790, 800, 420, 480, k01(t, C.ask3, .35), b, 4, RC.paper2);
    return s; },
};
