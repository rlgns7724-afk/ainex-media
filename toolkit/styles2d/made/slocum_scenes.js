// 1904 제너럴 슬로컴호 — 썩고 쇠막대 든 구명조끼 (레트로 포스터)
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '1904 슬로컴호 참사', TOPIC = '유람선 참사의 진짜 원인', SOURCE = '출처: 1904 미국 조사위원회 보고서, American Heritage, History.com, NBC 뉴욕';
const TAGS = { river: '1904년 6월 15일', picnic: '교회 소풍', fire: '배 앞쪽 창고', hose: '소방 호스', spread: '몇 분 만에', toll: '뉴욕 최악의 참사', vest: '구명조끼', rot: '속을 열어 보니', inspect: '1904년 5월 5일 검사', iron: '구명조끼 공장', outro: '천 명을 앗아간 것', ask: '' };
const MASCOT = { hook: 'shock', river: 'idle', picnic: 'idle', fire: 'shock', hose: 'shock', spread: 'shock', toll: 'think', but: 'shock', vest: 'point', rot: 'point', inspect: 'shock', iron: 'point', outro: 'point', ask: 'think' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
const g = (x, y, sc, s, rot = 0, f = 1) => sc <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" ${f ? 'filter="url(#rRough)"' : ''}>${s}</g>`;
const OL = `stroke="${RC.ink}" stroke-width="8" stroke-linejoin="round"`;
const bgSun = (t, cx, cy, a = RC.paper, b = RC.mustard, op = .55) => P.paper(a) + P.sunburst(cx, cy, t, b, 24, op);
const lab = (s, x, y, size = 44, col = RC.cream, bg = RC.navy, k = 1) => { if (k <= 0) return ''; const w = textW(s, size) + 50;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><rect x="${-w / 2}" y="${-size * .9}" width="${w}" height="${size * 1.45}" fill="${bg}"/></g>${T(s, 0, size * .2, size, col)}</g>`; };

const S = {
  // 옆바퀴 증기 유람선. fire: 0~1 (앞쪽=오른쪽에서 뒤로 번짐)
  boat(x, y, sc, t, fire = 0, o = {}) { const b = Math.sin(t * 1.4) * 5; let s = '';
    s += `<path d="M-360 0 L360 0 L320 70 L-330 70Z" fill="${RC.navy}" ${OL}/><rect x="-340" y="-8" width="690" height="14" fill="${RC.red}"/>`;
    // 세 층 갑판
    s += `<rect x="-320" y="-110" width="640" height="102" fill="${RC.cream}" ${OL}/>`;
    s += `<rect x="-270" y="-200" width="520" height="90" fill="${RC.cream}" ${OL}/>`;
    s += `<rect x="-200" y="-268" width="360" height="68" fill="${RC.paper2}" ${OL}/>`;
    for (let i = 0; i < 14; i++) s += `<rect x="${-300 + i * 44}" y="-90" width="22" height="34" fill="${RC.navy}"/>`;
    for (let i = 0; i < 11; i++) s += `<rect x="${-250 + i * 46}" y="-182" width="24" height="30" fill="${RC.navy}"/>`;
    for (let i = 0; i < 26; i++) s += `<rect x="${-318 + i * 25}" y="-128" width="5" height="18" fill="${RC.navy}"/>`;
    // 옆바퀴 덮개
    s += `<path d="M-90 0 A90 90 0 0 1 90 0Z" fill="${RC.red}" ${OL}/>` + [...Array(7)].map((_, i) => { const a = Math.PI + i / 6 * Math.PI; return `<path d="M0 0 L${Math.cos(a) * 80} ${Math.sin(a) * 80}" stroke="${RC.cream}" stroke-width="6"/>`; }).join('');
    // 굴뚝 2개 + 깃발
    s += `<rect x="-60" y="-380" width="44" height="112" fill="${RC.red}" ${OL}/><rect x="20" y="-380" width="44" height="112" fill="${RC.red}" ${OL}/><rect x="-60" y="-380" width="44" height="16" fill="${RC.ink}"/><rect x="20" y="-380" width="44" height="16" fill="${RC.ink}"/>`;
    s += `<path d="M-250 -268 L-250 -360" stroke="${RC.ink}" stroke-width="6"/><path d="M-250 -360 l${60 + Math.sin(t * 6) * 8} 14 l-${60 + Math.sin(t * 6) * 8} 14Z" fill="${RC.mustard}"/>`;
    s += `<path d="M230 -200 L230 -300" stroke="${RC.ink}" stroke-width="6"/><path d="M230 -300 l${54 + Math.sin(t * 6 + 1) * 8} 12 l-${54 + Math.sin(t * 6 + 1) * 8} 12Z" fill="${RC.red}"/>`;
    if (o.bunting) { let d = ''; for (let i = 0; i < 12; i++) { const xx = -250 + i * 44; d += `<path d="M${xx} ${-360 + i * 5} l22 0 l-11 22Z" fill="${[RC.red, RC.mustard, RC.navy][i % 3]}"/>`; } s += d; }
    if (o.people) for (let i = 0; i < 12; i++) { const xx = -290 + i * 52; s += `<circle cx="${xx}" cy="${-140 + Math.sin(t * 3 + i) * 2}" r="11" fill="${RC.navy}"/><rect x="${xx - 9}" y="${-130}" width="18" height="20" fill="${RC.navy}"/>`; }
    // 연기 그림자 덩어리
    let smoke = '';
    for (let i = 0; i < 5; i++) { const life = (t * .35 + i / 5) % 1; smoke += `<circle cx="${-20 + life * 160}" cy="${-400 - life * 260}" r="${26 + life * 50}" fill="${RC.navy}" opacity="${.45 * (1 - life)}"/>`; }
    // 불길 (앞=오른쪽 320부터 뒤로)
    let fl = '';
    if (fire > 0) { const n = Math.ceil(fire * 8); for (let i = 0; i < n; i++) { const xx = 300 - i * 80, k = cl(fire * 8 - i); fl += P.fire(xx, -40, .55 * k + .05, t + i * .7);
      for (let j = 0; j < 3; j++) { const life = (t * .5 + j / 3 + i * .13) % 1; smoke += `<circle cx="${xx - life * 120}" cy="${-160 - life * 420}" r="${(34 + life * 80) * k}" fill="${RC.ink}" opacity="${.5 * (1 - life) * k}"/>`; } } }
    return `<g transform="translate(${x} ${y + b}) scale(${sc * (o.dir || 1)} ${sc})">${smoke}<g filter="url(#rRough)">${s}</g>${fl}</g>`; },
  // 1904년식 코르크 구명조끼 (앞모습). tear:0~1 가운데가 찢어져 벌어짐, rot:0~1 얼룩
  vest(x, y, sc, t, o = {}) { const { tear = 0, rot = 0 } = o; const half = (side) => { const sx = side;
      let s = `<path d="M${sx * 8} -250 L${sx * 70} -250 C${sx * 96} -190 ${sx * 150} -170 ${sx * 210} -170 L${sx * 220} 230 L${sx * 8} 250 Z" fill="${RC.mustard}" ${OL}/>`;
      for (let r = 0; r < 5; r++) { const yy = -150 + r * 76; s += `<rect x="${sx > 0 ? 24 : -206}" y="${yy}" width="182" height="64" rx="10" fill="${RC.cream}" opacity=".55"/><path d="M${sx * 16} ${yy + 70} L${sx * 214} ${yy + 70}" stroke="${RC.brown2}" stroke-width="4" stroke-dasharray="10 8"/>`; }
      s += `<path d="M${sx * 20} -246 L${sx * 64} -246 C${sx * 80} -200 ${sx * 120} -180 ${sx * 160} -172" fill="none" stroke="${RC.brown2}" stroke-width="5" stroke-dasharray="10 8"/>`;
      if (rot > 0) { s += `<g opacity="${rot}"><ellipse cx="${sx * 110}" cy="-40" rx="70" ry="54" fill="url(#rHtB)"/><ellipse cx="${sx * 150}" cy="120" rx="50" ry="70" fill="${RC.brown2}" opacity=".6"/><ellipse cx="${sx * 70}" cy="170" rx="36" ry="28" fill="${RC.brown}"/><ellipse cx="${sx * 160}" cy="-110" rx="24" ry="18" fill="${RC.brown}"/></g>`; }
      return s; };
    const sep = E.out(tear) * 90, tilt = E.out(tear) * 10;
    let s = `<g transform="translate(${-sep} ${tear * 20}) rotate(${-tilt})">${half(-1)}</g><g transform="translate(${sep} ${tear * 20}) rotate(${tilt})">${half(1)}</g>`;
    if (tear <= 0) s += `<rect x="-60" y="-30" width="120" height="22" fill="${RC.ink}"/><rect x="-20" y="-38" width="40" height="38" fill="none" stroke="${RC.cream}" stroke-width="6"/><rect x="-60" y="110" width="120" height="22" fill="${RC.ink}"/><rect x="-20" y="102" width="40" height="38" fill="none" stroke="${RC.cream}" stroke-width="6"/>`;
    else s += `<path d="M${-sep - 60} -30 l40 0 M${sep + 20} -30 l40 0" stroke="${RC.ink}" stroke-width="22"/>`;
    return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)">${s}</g>`; },
  // 코르크 가루가 쏟아짐
  dust(x, y0, y1, w, t, k, n = 40) { if (k <= 0) return ''; let s = ''; const R = rng(11);
    for (let i = 0; i < n; i++) { const ph = R(), xx = x + (R() - .5) * w * (1 + ph), life = (t * .9 + ph) % 1; const yy = lerp(y0, y1, life); s += `<rect x="${xx}" y="${yy}" width="${6 + R() * 10}" height="${6 + R() * 8}" fill="${R() < .5 ? RC.brown2 : RC.mustard}" opacity="${k}" transform="rotate(${R() * 90} ${xx} ${yy})"/>`; }
    s += `<path d="M${x - w * 1.4} ${y1 + 20} Q${x} ${y1 - 70 * k} ${x + w * 1.4} ${y1 + 20}Z" fill="${RC.brown2}" opacity="${k}"/><path d="M${x - w} ${y1 + 10} Q${x} ${y1 - 40 * k} ${x + w} ${y1 + 10}" fill="none" stroke="${RC.mustard}" stroke-width="6" stroke-dasharray="8 10" opacity="${k}"/>`;
    return `<g filter="url(#rRough)">${s}</g>`; },
  // 코르크 덩어리 (cut: 0~1 단면이 열리며 속 쇠막대가 보임)
  cork(x, y, sc, t, cut = 0) { const R = rng(5); let dots = ''; for (let i = 0; i < 60; i++) dots += `<circle cx="${-150 + R() * 300}" cy="${-70 + R() * 140}" r="${2 + R() * 5}" fill="${R() < .5 ? RC.brown2 : RC.mustard}" opacity=".8"/>`;
    const op = E.out(cut) * 80; let s = '';
    s += `<g transform="translate(0 ${-op})"><path d="M-160 -80 L160 -80 L160 0 L-160 0Z" fill="#b5793d" ${OL}/>${dots.replace(/cy="(-?[\d.]+)"/g, (m, v) => +v < 0 ? m : 'cy="-999"')}</g>`;
    s += `<path d="M-160 0 L160 0 L160 80 L-160 80Z" fill="#b5793d" ${OL}/>${dots.replace(/cy="(-?[\d.]+)"/g, (m, v) => +v >= 0 ? m : 'cy="-999"')}`;
    if (cut > 0) s += `<g opacity="${cl(cut * 2)}"><rect x="-130" y="${-22 - op / 2}" width="260" height="44" rx="8" fill="${RC.ink}" ${OL}/><rect x="-110" y="${-8 - op / 2}" width="220" height="8" fill="#9aa6b8"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)">${s}</g>`; },
  // 검사 증명서
  cert(x, y, k, t, chk, stampK) { if (k <= 0) return ''; const items = ['구명조끼', '구명보트', '소방 호스'];
    let s = `<rect x="-310" y="-360" width="630" height="740" fill="#000" opacity=".2"/><rect x="-320" y="-370" width="640" height="740" fill="${RC.cream}" ${OL}/><rect x="-290" y="-340" width="580" height="680" fill="none" stroke="${RC.navy}" stroke-width="4"/>`;
    s += T('선박 검사 증명서', 0, -260, 54, RC.navy) + `<rect x="-240" y="-232" width="480" height="5" fill="${RC.navy}"/>` + T('1904. 5. 5.', 0, -175, 38, RC.brown2);
    items.forEach((it, i) => { const yy = -80 + i * 100, kk = cl((chk - i * .5) / .4); s += `<rect x="-230" y="${yy - 36}" width="52" height="52" fill="none" stroke="${RC.navy}" stroke-width="6"/>` + T(it, 30, yy + 4, 44, RC.ink);
      if (kk > 0) s += `<path d="M-224 ${yy - 10} l18 22 l36 -46" fill="none" stroke="${RC.red}" stroke-width="12" stroke-linecap="round" stroke-dasharray="90" stroke-dashoffset="${90 * (1 - kk)}"/>`; });
    return `<g transform="translate(${x} ${y}) rotate(-3) scale(${E.back(cl(k))})" filter="url(#rRough)">${s}</g>` + P.stamp('합격', x + 140, y + 250, stampK, -14, RC.red, 104); },
  // 저울 (tilt: -1 왼쪽 올라감 ~ 0 수평)
  scale(x, y, sc, tilt, left, right) { const a = tilt * 14, rad = a * Math.PI / 180, dx = Math.cos(rad) * 300, dy = Math.sin(rad) * 300;
    let s = `<path d="M-120 330 L120 330 L60 290 L-60 290Z" fill="${RC.navy}" ${OL}/><rect x="-16" y="0" width="32" height="300" fill="${RC.navy}" ${OL}/><circle r="26" fill="${RC.red}" ${OL}/>`;
    s += `<path d="M${-dx} ${-dy} L${dx} ${dy}" stroke="${RC.ink}" stroke-width="18" stroke-linecap="round"/>`;
    const pan = (px, py, inner) => `<path d="M${px} ${py} L${px - 110} ${py + 150} M${px} ${py} L${px + 110} ${py + 150}" stroke="${RC.ink}" stroke-width="5"/><path d="M${px - 140} ${py + 150} L${px + 140} ${py + 150} Q${px} ${py + 220} ${px - 140} ${py + 150}Z" fill="${RC.mustard}" ${OL}/><g transform="translate(${px} ${py + 150})">${inner}</g>`;
    s += pan(-dx, -dy, left) + pan(dx, dy, right);
    return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)">${s}</g>`; },
  weight(label) { return `<path d="M-80 0 L80 0 L60 -110 L-60 -110Z" fill="${RC.ink}"/><rect x="-26" y="-140" width="52" height="34" rx="10" fill="none" stroke="${RC.ink}" stroke-width="12"/>` + T(label, 0, -40, 34, RC.cream); },
  // 소방 호스 (burst: 0~1)
  hose(t, burst) { let s = '';
    const d = 'M120 1000 C260 1000 260 760 420 760 S620 980 760 860 S900 620 980 640';
    s += `<path d="${d}" fill="none" stroke="${RC.ink}" stroke-width="64" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${RC.cream}" stroke-width="46" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${RC.paper2}" stroke-width="14" stroke-dasharray="18 22"/>`;
    // 펌프
    s += `<g transform="translate(120 1000)"><rect x="-90" y="-140" width="150" height="200" fill="${RC.red}" ${OL}/><circle cx="-15" cy="-40" r="44" fill="${RC.mustard}" ${OL}/><path d="M-15 -40 L${-15 + Math.cos(t * 4) * 36} ${-40 + Math.sin(t * 4) * 36}" stroke="${RC.ink}" stroke-width="10"/></g>`;
    // 노즐
    s += `<g transform="translate(980 640) rotate(${-20})"><path d="M0 -30 L120 -14 L120 14 L0 30Z" fill="${RC.brown2}" ${OL}/></g>`;
    const spray = (px, py, ang, k) => { let r = ''; for (let i = 0; i < 9; i++) { const life = (t * 2.2 + i / 9) % 1, a = ang + (i % 3 - 1) * .35; r += `<circle cx="${px + Math.cos(a) * life * 220 * k}" cy="${py + Math.sin(a) * life * 220 * k + life * life * 120}" r="${(10 + life * 16) * k}" fill="${i % 2 ? RC.navy : '#5b86b8'}" opacity="${(1 - life) * k}"/>`; } return r; };
    const pts = [[330, 860, -2.2], [610, 900, -1.2], [860, 700, -2.6]];
    pts.forEach(([px, py, a], i) => { const k = cl((burst - i * .18) / .3); if (k > 0) s += `<g transform="translate(${px} ${py}) scale(${E.back(k)})"><path d="M-40 -10 L-14 -34 L0 -6 L18 -36 L40 -8 L16 24 L-20 22Z" fill="${RC.red}" ${OL}/></g>` + spray(px, py, a, k); });
    if (burst <= 0) for (let i = 0; i < 6; i++) { const life = (t * 2 + i / 6) % 1; s += `<circle cx="${1100 + life * 10}" cy="${600 + life * 40}" r="12" fill="${RC.navy}" opacity="${1 - life}"/>`; }
    else for (let i = 0; i < 3; i++) { const life = (t * 1.5 + i / 3) % 1; s += `<circle cx="${1090}" cy="${620 + life * 160}" r="${8 * (1 - life)}" fill="${RC.navy}"/>`; }
    return `<g filter="url(#rRough)">${s}</g>`; },
  // 사람 실루엣 + 치마 (여성), 아이는 작게
  woman(x, y, sc, t) { return P.figure(x, y, sc, t, 'stand', 1, { hat: 'none' }) + `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)"><path d="M-40 -80 L70 -80 L95 50 L-65 50Z" fill="${RC.navy}" stroke="${RC.cream}" stroke-width="6"/></g>`; },
  hand(x, y, sc, side) { return `<g transform="translate(${x} ${y}) scale(${sc * side} ${sc})" filter="url(#rRough)"><path d="M-260 70 C-180 50 -110 30 -60 10 L-30 -20 C-10 -36 14 -30 6 -8 L-6 14 C20 10 30 34 10 44 L-40 70 C-100 96 -180 110 -260 120Z" fill="${RC.navy}" stroke="${RC.cream}" stroke-width="6"/></g>`; },
};

const SCN = {
  hook: (lt, t) => { let s = bgSun(t, 540, 860, RC.paper, RC.red, .35);
    s += P.waves(1060, t, RC.navy, 4);
    s += S.boat(540, 980, 1.12, t, .35 + lt * .12);
    s += t < C.hook2 + .3 ? P.bigNum('1,000명', 400, 1500, 150, k01(t, C.hook1 + .2, .4), RC.red) : P.stamp('범인 ≠ 불', 420, 1490, k01(t, C.hook2 + .3, .3), -8, RC.mustard, 90);
    return s; },
  river: (lt, t) => { let s = P.paper() + P.sun(780, 600, 120, RC.mustard) + P.skyline(980, 9, RC.navy, [120, 360]);
    s += P.waves(1000, t, RC.navy, 6);
    s += S.boat(lerp(160, 560, lt / 3.4), 1030, .62, t, 0, { bunting: 1 });
    s += P.bigNum('1904', 300, 620, 170, k01(lt, .1, .4), RC.red);
    s += lab('뉴욕 이스트강', 340, 1480, 52, RC.cream, RC.red, k01(t, C.river2 + .1, .3));
    return s; },
  picnic: (lt, t) => { let s = bgSun(t, 540, 820, RC.paper, RC.mustard, .5);
    s += P.waves(1040, t, RC.navy, 4) + S.boat(540, 990, 1.2, t, 0, { bunting: 1, people: 1 });
    s += P.bigNum('1,300여 명', 420, 1490, 130, k01(t, C.picnic2 + .1, .4) * (1 - k01(t, C.picnic3, .25)), RC.mustard);
    const k3 = k01(t, C.picnic3, .5);
    if (k3 > 0) { s += `<rect x="0" y="1310" width="1080" height="420" fill="${RC.paper2}" opacity="${k3}"/>`;
      const P6 = [[110, .62, 'w'], [190, .4, 'c'], [270, .62, 'w'], [350, .42, 'c'], [420, .38, 'c'], [500, .62, 'w'], [580, .44, 'c'], [650, .62, 'w']];
      P6.forEach(([x, sc, k], i) => { const kk = cl((k3 * 8 - i) / 1.5); if (kk > 0) s += `<g opacity="${kk}">` + (k === 'w' ? S.woman(x, 1690, sc, t + i) : P.figure(x, 1690, sc, t + i, 'stand', 1, { hat: i % 2 ? 'cap' : 'none' })) + `</g>`; }); }
    return s; },
  fire: (lt, t) => { let s = P.paper(RC.paper) + P.sunburst(860, 760, t, RC.red, 20, .3);
    s += P.waves(1060, t, RC.navy, 4) + S.boat(470, 990, 1.45, t, cl((t - C.fire2) / 6) * .25 + (t > C.fire2 ? .06 : 0));
    s += lab('창고', 900, 560, 50, RC.cream, RC.red, k01(t, C.fire2 + .2, .3)) + (t > C.fire2 + .2 ? `<path d="M900 600 L900 760" stroke="${RC.red}" stroke-width="12" marker-end=""/><path d="M876 740 L900 790 L924 740Z" fill="${RC.red}"/>` : '');
    return s; },
  hose: (lt, t) => { let s = bgSun(t, 540, 820, RC.paper, RC.navy, .18);
    s += S.hose(t, cl((t - C.hose2) / .8));
    s += P.stamp('펑!', 640, 560, k01(t, C.hose2 + .05, .25), 8, RC.red, 110);
    return s; },
  spread: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 800, t, RC.red, 24, .35);
    s += P.waves(1060, t, RC.navy, 4) + S.boat(540, 990, 1.3, t, .35 + .65 * E.out(cl(lt / 2.3)));
    return s; },
  toll: (lt, t) => { let s = P.paper(RC.paper2) + `<rect width="1080" height="1920" fill="${RC.navy}" opacity=".15"/>`;
    s += P.newspaper(540, 640, 800, '유람선 참사', '1904년 6월, 뉴욕', k01(lt, .05, .45), -3);
    s += P.bigNum('약 1,000명', 540, 1050, 130, k01(t, C.toll1 + .3, .4), RC.red);
    return s; },
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + S.vest(540, 620, .7 * E.back(cl(lt * 2)), t) + T('그런데 말이죠,', 540, 1000, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  vest: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .55);
    const tear = cl((t - C.vest2) / .6);
    s += S.vest(540, 720, 1.25, t, { tear, rot: .3 });
    s += S.hand(190 - tear * 40, 760, 1, 1) + S.hand(890 + tear * 40, 760, 1, -1);
    s += S.dust(540, 820, 1110, 70, t, cl((t - C.vest2 - .2) / .5) * (t > C.vest3 ? 1 : .5), t > C.vest3 ? 60 : 25);
    s += lab('코르크 가루', 540, 1440, 54, RC.cream, RC.brown2, k01(t, C.vest3 + .2, .3));
    return s; },
  rot: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 760, t, RC.brown2, 20, .25);
    s += S.vest(540, 760, 1.15, t, { rot: cl(lt / .8) });
    const k = k01(lt, .3, .4);
    s += `<g transform="translate(700 640) scale(${E.back(k)})" filter="url(#rRough)"><circle r="150" fill="${RC.brown2}" ${OL}/><circle r="150" fill="url(#rHtB)" opacity=".8"/>` + [...Array(14)].map((_, i) => { const R = rng(i + 4); return `<rect x="${-110 + R() * 200}" y="${-100 + R() * 190}" width="${14 + R() * 20}" height="${10 + R() * 14}" fill="${RC.mustard}" transform="rotate(${R() * 90})" opacity=".85"/>`; }).join('') + `<circle r="150" fill="none" stroke="${RC.navy}" stroke-width="26"/><path d="M106 106 L220 220" stroke="${RC.navy}" stroke-width="40" stroke-linecap="round"/></g>`;
    s += P.stamp('썩음', 300, 1060, k01(lt, .8, .3), -10, RC.brown, 80);
    return s; },
  inspect: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.navy, .15);
    s += S.cert(540, 720, k01(lt, 0, .45), t, (t - C.inspect2) / .9 * 2, k01(t, C.inspect3 + .2, .3));
    s += P.bigNum('6주 전', 330, 1480, 120, k01(t, C.inspect2, .4), RC.red);
    return s; },
  iron: (lt, t) => { let s = P.paper() + P.sunburst(540, 840, t, RC.mustard, 24, .45);
    if (t < C.iron2) { s += P.skyline(1100, 3, RC.navy, [80, 220]) + P.factory(360, 1100, 1.6, t) + lab('구명조끼 공장', 540, 520, 58, RC.cream, RC.navy, k01(lt, .1, .35)); return s; }
    const bal = cl((t - C.iron3 - .3) / .8);
    const tilt = lerp(-1, 0, E.inOut(bal));
    s += S.scale(540, 660, .9, tilt, S.cork(0, -90, .8, t, cl((t - C.iron3) / .7)), S.weight('법정 무게'));
    s += lab('무게 맞추기', 540, 500, 50, RC.cream, RC.navy, k01(t, C.iron2 + .1, .3));
    if (t > C.iron3 + .4) s += lab('쇠막대', 260, 1000, 54, RC.cream, RC.red, k01(t, C.iron3 + .4, .3)) + `<path d="M260 960 L300 800" stroke="${RC.red}" stroke-width="10" opacity="${k01(t, C.iron3 + .4, .3)}"/>`;
    s += P.stamp('숨겨 팔았다', 420, 1480, k01(t, C.iron4 + .2, .3), 10, RC.red, 74);
    return s; },
  outro: (lt, t) => { let s = bgSun(t, 540, 860, RC.paper, RC.red, .3);
    s += S.vest(540, 830, 1.0, t, { rot: .6 });
    s += `<g transform="translate(200 1020)">${P.fire(0, 40, .45, t)}</g>` + (t > C.outro2 ? `<path d="M120 920 L290 1100 M290 920 L120 1100" stroke="${RC.ink}" stroke-width="22" stroke-linecap="round" opacity="${k01(t, C.outro2, .2)}"/>` : '');
    s += P.stamp('진짜 원인', 560, 1480, k01(t, C.outro3 + .5, .3), -8, RC.red, 72);
    return s; },
  ask: (lt, t) => { let s = bgSun(t, 540, 800, RC.paper, RC.red, .25);
    const card = (x, k, rot, inner, txt, bg) => k <= 0 ? '' : `<g transform="translate(${x} 790) rotate(${rot}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><rect x="-210" y="-240" width="420" height="500" fill="${bg}" ${OL}/></g>${inner}${lab(txt, 0, 190, 50, RC.cream, RC.navy)}</g>`;
    s += card(290, k01(lt, .1, .35), -4, S.vest(0, -40, .62, t), '조끼 입고', RC.cream);
    s += card(790, k01(lt, .5, .35), 4, P.figure(0, 120, .9, t, 'run', 1) + P.waves(60, t, RC.navy, 0), '그냥 뛰기', RC.paper2);
    s += T('VS', 540, 820, 80, RC.red, { stroke: RC.ink, sw: 12, op: k01(lt, .7, .3) });
    return s; },
};
