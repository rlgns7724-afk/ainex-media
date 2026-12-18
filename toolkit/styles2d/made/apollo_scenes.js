// 1967 아폴로 1호 화재 — 안쪽으로 열리는 문 (레트로 포스터)
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '안 열린 우주선 문', TOPIC = '1967 아폴로 1호 화재의 진짜 원인', SOURCE = '출처: NASA 아폴로 204 조사위원회, 미국물리학회(AIP), NBC 뉴스, Space.com';
const TAGS = { year: '1967년 1월', test: '발사 전 지상 연습', oxygen: '선실 안 공기', spark: '불씨', fire: '순식간에', rush: '구조', five: '문 여는 데 걸린 시간', lost: '', notlock: '진짜 원인은?', inward: '문의 방향', press: '안과 밖의 압력', rise: '불이 나자', seal: '문이 막힌 이유', after: '사고 뒤', outro: '문을 막은 것', ask: '' };
const MASCOT = { hook: 'shock', year: 'idle', test: 'idle', oxygen: 'think', spark: 'shock', fire: 'shock', rush: 'shock', five: 'think', lost: 'idle', but: 'shock', notlock: 'think', inward: 'point', press: 'point', rise: 'point', seal: 'point', after: 'point', outro: 'point', ask: 'think' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
const g = (x, y, sc, s, rot = 0, f = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" ${f ? 'filter="url(#rRough)"' : ''}>${s}</g>`;
const OL = `stroke="${RC.ink}" stroke-width="8" stroke-linejoin="round"`;
const CONE = `M-200 0 L-52 -330 L52 -330 L200 0 Q0 46 -200 0Z`, CONE_IN = `M-168 -14 L-40 -306 L40 -306 L168 -14 Q0 22 -168 -14Z`;
const Q = {
  // 우주선 사령선 (원점 = 바닥 가운데). o.cut: 단면, o.fire: 0~1 불, o.o2: 산소 방울, o.glow: 문 빛
  capsule(x, y, sc, t, o = {}) { const { cut = 0, fire = 0, o2 = 0, glow = 0, id = 'cp', shake = 0 } = o; let s = '';
    s += `<path d="M-60 -330 h120 v-26 h-120Z" fill="${RC.navy}" ${OL}/><rect x="-14" y="-400" width="28" height="48" fill="${RC.navy}"/>`;
    s += `<path d="${CONE}" fill="${RC.cream}" ${OL}/><path d="M60 -330 L200 0 Q120 26 70 30 L18 -330Z" fill="url(#rHt)" opacity=".28"/>`;
    s += `<path d="M-200 0 Q0 46 200 0 L206 16 Q0 66 -206 16Z" fill="${RC.brown2}" ${OL}/>`;
    [-250, -170, -90].forEach(yy => { const w = 52 + (yy + 330) / 330 * 148; s += `<path d="M${-w} ${yy} H${w}" stroke="${RC.ink}" stroke-width="3" opacity=".35"/>`; });
    if (cut) { s += `<clipPath id="${id}"><path d="${CONE_IN}"/></clipPath><g clip-path="url(#${id})"><rect x="-220" y="-340" width="440" height="380" fill="${RC.ink}"/>`;
      // 의자 3개 (빈 의자 모양)
      [-80, 0, 80].forEach((cx, i) => s += `<path d="M${cx - 44} -40 L${cx - 30} -120 L${cx + 34} -150 L${cx + 44} -138 L${cx - 14} -104 L${cx - 22} -48Z" fill="${RC.navy}" stroke="${RC.cream}" stroke-width="5" stroke-linejoin="round"/>`);
      s += `<path d="M-120 -200 L120 -200" stroke="${RC.mustard}" stroke-width="6" stroke-dasharray="14 10" opacity=".7"/>`;
      if (o2 > 0) for (let i = 0; i < 26; i++) { const p = (t * .35 + i / 26) % 1, bx = -150 + (i * 53) % 300 + Math.sin(t * 2 + i) * 8; s += `<g opacity="${o2 * (1 - p * .6)}"><circle cx="${bx}" cy="${-20 - p * 290}" r="${12 + (i % 3) * 4}" fill="none" stroke="${RC.cream}" stroke-width="4"/>${i % 4 === 0 ? `<text x="${bx}" y="${-14 - p * 290}" font-size="13" font-weight="900" font-family="${RF}" fill="${RC.cream}" text-anchor="middle">O₂</text>` : ''}</g>`; }
      if (fire > 0) { for (let i = 0; i < 9; i++) { const xx = -160 + i * 40, h = (90 + 220 * fire) * (.7 + .3 * Math.sin(t * 7 + i * 1.9)); s += `<path d="M${xx - 34} 10 Q${xx - 40} ${-h * .55} ${xx + 8 * Math.sin(t * 9 + i)} ${-h} Q${xx + 40} ${-h * .5} ${xx + 34} 10Z" fill="${i % 2 ? RC.mustard : RC.red}" opacity="${cl(fire * 2)}"/>`; }
        s += `<rect x="-220" y="-340" width="440" height="380" fill="${RC.red}" opacity="${fire * .25}"/>`; }
      s += `</g><path d="${CONE_IN}" fill="none" stroke="${RC.ink}" stroke-width="6"/>`;
    } else {
      // 옆문(해치)
      const sx = shake ? Math.sin(t * 40) * 4 * shake : 0;
      s += `<g transform="translate(${sx} 0)"><path d="M-62 -214 L62 -214 L72 -70 L-72 -70Z" fill="${RC.navy}" ${OL}/><rect x="-26" y="-190" width="52" height="40" rx="8" fill="${glow ? RC.mustard : RC.cream}" stroke="${RC.ink}" stroke-width="5"/>`;
      if (glow) s += `<rect x="-26" y="-190" width="52" height="40" rx="8" fill="${RC.red}" opacity="${.5 + .5 * Math.sin(t * 10)}"/>`;
      s += `<path d="M30 -110 h24" stroke="${RC.mustard}" stroke-width="10" stroke-linecap="round"/></g>`;
      s += `<rect x="-150" y="-60" width="22" height="22" fill="${RC.navy}"/><rect x="128" y="-60" width="22" height="22" fill="${RC.navy}"/>`;
    }
    return g(x, y, sc, s); },
  // 새턴 로켓 (원점 = 바닥 가운데)
  rocket(x, y, sc, t) { let s = `<path d="M-100 0 L-80 -60 V-380 H80 V-60 L100 0Z" fill="${RC.cream}" ${OL}/><path d="M-80 -380 H80 V-330 H-80Z M-80 -200 H80 V-160 H-80Z" fill="${RC.ink}"/><path d="M-100 0 L-150 0 L-80 -100Z M100 0 L150 0 L80 -100Z" fill="${RC.red}" ${OL}/>`;
    s += `<path d="M-62 -380 V-620 H62 V-380Z" fill="${RC.cream}" ${OL}/><rect x="-62" y="-520" width="124" height="34" fill="${RC.ink}"/><rect x="-62" y="-470" width="124" height="30" fill="url(#rHt)" opacity=".5"/>`;
    s += `<path d="M-62 -620 L-24 -690 H24 L62 -620Z" fill="${RC.cream}" ${OL}/><path d="M0 -690 V-780" stroke="${RC.ink}" stroke-width="8"/><path d="M-20 -740 L0 -800 L20 -740Z" fill="${RC.red}" ${OL}/>`;
    s += `<text x="0" y="-250" font-size="40" font-weight="900" font-family="${RF}" fill="${RC.red}" text-anchor="middle" transform="rotate(-90 0 -250)">USA</text>`;
    return g(x, y, sc, s); },
  gantry(x, y, sc, h = 820) { let s = `<rect x="-60" y="${-h}" width="16" height="${h}" fill="${RC.red}"/><rect x="44" y="${-h}" width="16" height="${h}" fill="${RC.red}"/>`;
    for (let yy = 0; yy > -h; yy -= 80) s += `<path d="M-52 ${yy} L52 ${yy - 80} M52 ${yy} L-52 ${yy - 80} M-60 ${yy} H60" stroke="${RC.red}" stroke-width="8"/>`;
    s += `<rect x="40" y="${-h * .78}" width="150" height="20" fill="${RC.red}"/><rect x="40" y="${-h * .56}" width="150" height="20" fill="${RC.red}"/>`; return g(x, y, sc, s); },
  palm(x, y, sc, t, col = RC.green) { let s = `<path d="M0 0 Q14 -120 -10 -260" fill="none" stroke="${RC.brown}" stroke-width="22" stroke-linecap="round"/>`;
    for (let i = 0; i < 6; i++) { const a = -150 + i * 55 + Math.sin(t * 1.5 + i) * 4; const r = a * Math.PI / 180; s += `<path d="M-10 -260 Q${-10 + Math.cos(r) * 80} ${-260 + Math.sin(r) * 80 - 40} ${-10 + Math.cos(r) * 150} ${-260 + Math.sin(r) * 150 + 30}" fill="none" stroke="${col}" stroke-width="24" stroke-linecap="round"/>`; }
    return g(x, y, sc, s); },
  stopwatch(x, y, r, sec, o = {}) { const { label = null, col = RC.red } = o; const a = (sec % 60) / 60 * 360, m = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    let s = `<rect x="-26" y="${-r - 56}" width="52" height="40" fill="${RC.navy}" ${OL}/><rect x="-46" y="${-r - 70}" width="92" height="22" rx="8" fill="${col}" ${OL}/>`;
    s += `<circle r="${r}" fill="${RC.cream}" ${OL}/><circle r="${r * .86}" fill="none" stroke="${RC.navy}" stroke-width="5"/>`;
    for (let i = 0; i < 12; i++) { const q = i / 12 * 6.2832; s += `<path d="M${Math.sin(q) * r * .72} ${-Math.cos(q) * r * .72} L${Math.sin(q) * r * .82} ${-Math.cos(q) * r * .82}" stroke="${RC.ink}" stroke-width="${i % 3 ? 5 : 10}"/>`; }
    s += `<path d="M0 0 A0 0 0 0 1 0 0" />`;
    if (sec > 0) { const lg = m > 0 ? 1 : (a > 180 ? 1 : 0); s += `<path d="M0 0 L0 ${-r * .7} A${r * .7} ${r * .7} 0 ${m > 0 ? 1 : lg} 1 ${m > 0 ? -0.01 : Math.sin(a * Math.PI / 180) * r * .7} ${m > 0 ? -r * .7 : -Math.cos(a * Math.PI / 180) * r * .7}Z" fill="${col}" opacity=".35"/>`; }
    s += `<g transform="rotate(${a})"><path d="M0 12 V${-r * .74}" stroke="${RC.red}" stroke-width="9" stroke-linecap="round"/></g><circle r="14" fill="${RC.ink}"/>`;
    s += T(label || `${m}:${String(ss).padStart(2, '0')}`, 0, r * .5, r * .3, RC.ink);
    return g(x, y, 1, s); },
  arrow(x0, y0, x1, y1, w, col = RC.red, op = 1) { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return '';
    return `<g transform="translate(${x0} ${y0}) rotate(${a * 180 / Math.PI})" opacity="${op}"><path d="M0 ${-w / 2} H${L - w * 1.3} V${-w * 1.2} L${L} 0 L${L - w * 1.3} ${w * 1.2} V${w / 2} H0Z" fill="${col}" stroke="${RC.ink}" stroke-width="6" stroke-linejoin="round"/></g>`; },
  padlock(x, y, sc, open = 0) { const s = `<path d="M-70 -60 V-130 A70 70 0 0 1 70 -130 V${-60 - open * 60}" fill="none" stroke="${RC.navy}" stroke-width="34" transform="translate(0 ${-open * 50})"/><rect x="-120" y="-70" width="240" height="200" rx="22" fill="${RC.mustard}" ${OL}/><rect x="-120" y="-70" width="240" height="200" rx="22" fill="url(#rHtB)" opacity=".18"/><circle cy="20" r="24" fill="${RC.ink}"/><path d="M-10 30 h20 l8 60 h-36Z" fill="${RC.ink}"/>`; return g(x, y, sc, s); },
  cross(x, y, r, k, w = 40) { if (k <= 0) return ''; const a = E.out(cl(k * 2)), b = E.out(cl(k * 2 - 1)); return `<g stroke="${RC.red}" stroke-width="${w}" stroke-linecap="round" filter="url(#rInk)"><path d="M${x - r} ${y - r} L${x - r + 2 * r * a} ${y - r + 2 * r * a}"/>${k > .5 ? `<path d="M${x + r} ${y - r} L${x + r - 2 * r * b} ${y - r + 2 * r * b}"/>` : ''}</g>`; },
  // 위에서 본 문: 벽(y=wy), 문 폭 dw, 경첩 왼쪽. ang>0 = 아래(선실 안)로 열림, <0 = 위(바깥)로
  doorTop(wy, ang, o = {}) { const { dw = 300, cx = 540, col = RC.red } = o; const hx = cx - dw / 2; let s = '';
    s += `<rect x="40" y="${wy - 22}" width="${hx - 40}" height="44" fill="${RC.navy}" ${OL}/><rect x="${hx + dw}" y="${wy - 22}" width="${1040 - hx - dw}" height="44" fill="${RC.navy}" ${OL}/>`;
    s += `<rect x="${hx - 12}" y="${wy + 14}" width="24" height="16" fill="${RC.mustard}"/><rect x="${hx + dw - 12}" y="${wy + 14}" width="24" height="16" fill="${RC.mustard}"/>`;
    s += `<g transform="translate(${hx} ${wy}) rotate(${ang})"><rect x="0" y="-16" width="${dw}" height="32" rx="6" fill="${col}" ${OL}/><circle cx="${dw - 40}" cy="0" r="9" fill="${RC.cream}"/></g><circle cx="${hx}" cy="${wy}" r="14" fill="${RC.ink}"/>`;
    return `<g filter="url(#rRough)">${s}</g>`; },
  dots(x0, y0, x1, y1, n, t, col, seed = 3, r = 10) { const R = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const px = x0 + R() * (x1 - x0) + Math.sin(t * 2.4 + i) * 10, py = y0 + R() * (y1 - y0) + Math.cos(t * 2 + i * 1.3) * 10; s += `<circle cx="${px}" cy="${py}" r="${r}" fill="${col}"/>`; } return s; },
  star(x, y, r, k, col = RC.cream) { if (k <= 0) return ''; let d = ''; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 - 1.5708, rr = i % 2 ? r * .45 : r; d += `${i ? 'L' : 'M'}${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr} `; } return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))}) translate(${-x} ${-y})"><path d="${d}Z" fill="${col}" filter="url(#rRough)"/></g>`; },
  card(x, y, w, h, k, inner, rot = 0, col = RC.cream) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><rect x="${-w / 2 + 12}" y="${-h / 2 + 12}" width="${w}" height="${h}" fill="#000" opacity=".25"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${col}" ${OL}/></g>${inner}</g>`; },
  smoke(x, y, t, n = 6, col = RC.ink, sp = 1) { let s = ''; for (let i = 0; i < n; i++) { const p = (t * .3 * sp + i / n) % 1; s += `<circle cx="${x + Math.sin(i * 2.1 + t) * 40 + p * 60 * (i % 2 ? 1 : -1)}" cy="${y - p * 360}" r="${30 + p * 70}" fill="${col}" opacity="${.5 * (1 - p)}"/>`; } return `<g filter="url(#rRough)">${s}</g>`; },
};
const bgSun = (t, cx, cy, a = RC.paper, b = RC.mustard, op = .55) => P.paper(a) + P.sunburst(cx, cy, t, b, 24, op);
const labelTop = (s, y) => T(s, 540, y, 54, RC.navy, { stroke: RC.cream, sw: 10 });
const SCN = {
  // 0. 훅: 문이 빛나는 우주선
  hook: (lt, t) => { const z = 1 + lt * .02; let s = bgSun(t, 540, 860, RC.mustard, RC.paper, .6) + P.sun(540, 820, 280);
    s += `<g transform="translate(540 1100) scale(${z}) translate(-540 -1100)">` + Q.smoke(400, 640, t, 5, RC.ink, .8) + Q.capsule(540, 1100, 1.35, t, { glow: 1, shake: .6 }) + `</g>`;
    s += P.ground(1108, RC.paper2);
    return s + Q.stopwatch(250, 1520, 110, Math.min(300, pr(t, C.hook2, C.hook2 + 1.6) * 300), { col: RC.red }) + P.stamp('5분', 520, 1560, k01(t, C.hook2 + .3, .3), -8, RC.red, 120); },
  // 1. 1967 플로리다
  year: (lt, t) => { let s = bgSun(t, 740, 640, RC.paper, RC.mustard, .5) + P.sun(780, 640, 160);
    s += Q.gantry(640, 1120, .9) + Q.rocket(800, 1120, .8, t) + Q.palm(130, 1130, 1.1, t) + Q.palm(300, 1140, .8, t, RC.navy);
    s += P.ground(1120, RC.paper2) + P.bigNum('1967', 330, 640, 220, k01(lt, .05), RC.red);
    return s + P.stamp('플로리다', 340, 1520, k01(t, C.year2 + .1, .35), -6, RC.navy, 96); },
  // 2. 달에 갈 로켓, 지상 연습
  test: (lt, t) => { let s = P.paper(RC.navy) + P.sunburst(540, 1200, t, RC.brown2, 24, .6);
    const R = rng(11); for (let i = 0; i < 40; i++) s += `<circle cx="${R() * 1080}" cy="${330 + R() * 700}" r="${2 + R() * 4}" fill="${RC.cream}" opacity="${.4 + .5 * Math.sin(t * 3 + i) ** 2}"/>`;
    const mk = k01(lt, .1, .6); s += `<g transform="translate(860 480) scale(${E.back(mk)})"><circle r="110" fill="${RC.cream}"/><circle cx="-30" cy="-20" r="22" fill="${RC.paper2}"/><circle cx="34" cy="30" r="16" fill="${RC.paper2}"/><circle cx="20" cy="-46" r="10" fill="${RC.paper2}"/></g>`;
    s += `<path d="M560 520 Q700 330 780 460" fill="none" stroke="${RC.mustard}" stroke-width="8" stroke-dasharray="18 16" stroke-dashoffset="${-t * 60}" opacity="${mk}"/>`;
    s += Q.gantry(400, 1130, 1.0) + Q.rocket(560, 1130, 1.0, t) + P.ground(1130, RC.brown2);
    s += P.figure(160, 1560, .95, t, 'point', 1, { hat: 'cap', col: RC.ink }) + P.figure(330, 1580, .9, t, 'stand', 1, { hat: 'none', col: RC.ink });
    return s + P.stamp('지상 연습', 560, 1430, k01(t, C.test2 + .3, .35), -5, RC.mustard, 90); },
  // 3. 순수 산소
  oxygen: (lt, t) => { let s = bgSun(t, 540, 860, RC.paper, RC.navy, .18);
    s += Q.capsule(540, 1120, 1.8, t, { cut: 1, o2: cl(lt * 1.2), id: 'cpO' }) + P.ground(1128, RC.paper2);
    return s + P.bigNum('산소 100%', 540, 480, 120, k01(t, C.oxygen2 + .2, .35), RC.red) + P.stamp('O₂', 250, 1520, k01(t, C.oxygen2 + .7, .3), -10, RC.navy, 120); },
  // 4. 불꽃 → 찍찍이·나일론
  spark: (lt, t) => { let s = P.paper(RC.ink) + P.sunburst(320, 760, t, RC.navy, 24, .9);
    // 전선 다발
    s += `<g filter="url(#rRough)">${[0, 1, 2].map(i => `<path d="M-20 ${700 + i * 34} C200 ${690 + i * 34} 260 ${760 + i * 30} 420 ${760 + i * 30}" fill="none" stroke="${[RC.red, RC.mustard, RC.cream][i]}" stroke-width="22"/>`).join('')}<path d="M400 740 h50 v80 h-50Z" fill="${RC.navy}" ${OL}/></g>`;
    const zk = k01(t, C.spark1 + .5, .2); if (zk > 0) { const fl = .5 + .5 * Math.sin(t * 30); s += `<g transform="translate(470 780) scale(${E.back(zk) * (1 + fl * .15)})" filter="url(#rInk)"><path d="M0 -90 L24 -24 L90 -30 L34 10 L70 80 L0 30 L-60 90 L-30 16 L-96 -10 L-24 -24Z" fill="${RC.mustard}" stroke="${RC.cream}" stroke-width="6"/></g>`; }
    // 찍찍이 띠
    const vk = k01(t, C.spark2, .35); s += Q.card(760, 620, 330, 130, vk, `<rect x="-150" y="-50" width="300" height="100" fill="${RC.mustard}"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${-140 + i * 12} 40 v-60 q6 -12 10 0" fill="none" stroke="${RC.brown}" stroke-width="3"/>`).join('')}`, -6, RC.mustard);
    s += vk > 0 ? T('찍찍이', 760, 540, 50, RC.cream, { stroke: RC.ink, sw: 10, op: vk }) : '';
    // 나일론 그물
    const nk = k01(t, C.spark2 + .6, .35); if (nk > 0) { let n = ''; for (let i = 0; i < 9; i++) n += `<path d="M${-160 + i * 40} -110 L${-120 + i * 40} 110 M${160 - i * 40} -110 L${120 - i * 40} 110" stroke="${RC.cream}" stroke-width="6"/>`;
      s += `<g transform="translate(760 940) scale(${E.back(nk)})" filter="url(#rRough)"><rect x="-170" y="-120" width="340" height="240" fill="${RC.navy}"/>${n}</g>` + T('나일론 그물', 760, 1110, 50, RC.cream, { stroke: RC.ink, sw: 10, op: nk }); }
    const fk = k01(t, C.spark3, .8); if (fk > 0) s += `<g opacity="${fk}">${P.fire(700, 1050, .55 + fk * .4, t)}${P.fire(860, 720, .4 + fk * .3, t + 1)}</g>`;
    return s; },
  // 5. 불이 선실을 덮침
  fire: (lt, t) => { let s = P.paper(RC.red) + P.sunburst(540, 860, t * 2, '#d24a3a', 24, 1);
    s += Q.smoke(540, 560, t, 7, RC.ink, 1.4) + Q.capsule(540, 1120, 1.8, t, { cut: 1, fire: .35 + E.out(pr(lt, 0, 1.6)) * .65, id: 'cpF' }) + P.ground(1128, RC.brown2);
    return s + P.stamp('순식간에', 300, 1520, k01(t, C.fire1 + .6, .3), -8, RC.cream, 96); },
  // 6. 사람들이 달려왔지만 문이 안 열림
  rush: (lt, t) => { let s = bgSun(t, 700, 700, RC.paper, RC.red, .3);
    s += `<g filter="url(#rRough)"><rect x="0" y="1110" width="1080" height="34" fill="${RC.navy}"/>${[80, 300, 520, 740, 960].map(x => `<rect x="${x}" y="1144" width="20" height="160" fill="${RC.navy}"/>`).join('')}</g>`;
    s += Q.smoke(720, 560, t, 6, RC.ink, 1.2) + Q.capsule(700, 1110, 1.6, t, { glow: 1, shake: k01(t, C.rush2, .3) });
    const rx = lerp(-100, 300, E.out(pr(lt, 0, 1.4))); s += P.figure(rx, 1108, .78, t, lt < 1.4 ? 'run' : 'lift', 1, { hat: 'cap' }) + P.figure(rx - 150, 1108, .72, t + .3, lt < 1.6 ? 'run' : 'stand', 1, { hat: 'cap', hatCol: RC.mustard });
    return s + P.stamp('안 열려!', 330, 560, k01(t, C.rush2 + .2, .3), -8, RC.red, 100); },
  // 7. 세 겹 문, 5분
  five: (lt, t) => { let s = bgSun(t, 540, 640, RC.paper, RC.mustard, .5);
    s += Q.stopwatch(540, 660, 210, Math.min(300, E.inOut(pr(t, C.five1 + .2, C.five2 + .3)) * 300));
    const cols = [RC.navy, RC.red, RC.mustard], names = ['안쪽 문', '바깥 문', '덮개'];
    cols.forEach((c, i) => { const k = k01(lt, .1 + i * .35, .35), off = (2 - i) * 34; s += k > 0 ? `<g transform="translate(${540 + off - 34} ${990 - off + 34}) scale(${E.back(k)})" filter="url(#rRough)"><rect x="-200" y="-110" width="400" height="200" rx="16" fill="${c}" ${OL}/></g>` + T(names[i], 540 + off - 34 + 150, 990 - off + 34 + 70, 34, RC.cream, { stroke: RC.ink, sw: 8, op: k, anchor: 'end' }) : ''; });
    return s + T('3겹', 220, 1010, 90, RC.red, { stroke: RC.cream, sw: 12, op: k01(lt, 1.0, .3) }); },
  // 8. 세 사람 모두 — 조용히 별 셋
  lost: (lt, t) => { let s = P.paper(RC.navy); const R = rng(4); for (let i = 0; i < 50; i++) s += `<circle cx="${R() * 1080}" cy="${330 + R() * 760}" r="${1.5 + R() * 3}" fill="${RC.cream}" opacity="${.3 + .4 * Math.sin(t * 2 + i) ** 2}"/>`;
    [[360, 560], [540, 480], [720, 560]].forEach(([x, y], i) => s += Q.star(x, y + Math.sin(t * 1.5 + i) * 6, 64, k01(lt, .3 + i * .45, .5)));
    s += `<g opacity=".9">${Q.capsule(540, 1110, 1.1, t, {})}</g>` + P.ground(1110, RC.ink);
    return s; },
  // 9. 그런데 말이죠
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  // 10. 잠겨 있던 게 아니다
  notlock: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .45);
    s += Q.padlock(540, 820, 1.7 * E.back(k01(lt, 0, .4)) + .001, 0) + Q.cross(540, 760, 230, k01(t, C.notlock2 + .4, .5));
    return s + P.stamp('잠금 없음', 400, 1520, k01(t, C.notlock2 + .9, .3), -6, RC.red, 96); },
  // 11. 안쪽으로 열리는 문 (위에서 본 그림)
  inward: (lt, t) => { let s = P.paper(RC.paper) + `<rect x="0" y="800" width="1080" height="350" fill="${RC.ink}"/><rect x="0" y="800" width="1080" height="350" fill="url(#rHtC)" opacity=".12"/>`;
    s += labelTop('바깥', 560) + T('선실 안', 540, 1110, 54, RC.cream, { stroke: RC.ink, sw: 8 });
    const ang = 72 * Math.max(0, Math.sin(Math.max(0, lt - .3) * 2.4)); s += Q.doorTop(800, ang);
    s += `<path d="M${390 + 300 * Math.cos(.35)} ${800 + 300 * Math.sin(.35)} A300 300 0 0 1 ${390 + 300 * Math.cos(1.2)} ${800 + 300 * Math.sin(1.2)}" fill="none" stroke="${RC.mustard}" stroke-width="10" stroke-dasharray="20 14" opacity="${k01(lt, .4)}"/>`;
    return s + P.stamp('안쪽으로', 330, 1520, k01(t, C.inward1 + .5, .3), -6, RC.red, 96); },
  // 12. 안이 더 세다
  press: (lt, t) => { const k = E.out(pr(t, C.press2, C.press3 + .6)); let s = P.paper(RC.paper) + `<rect x="0" y="800" width="1080" height="350" fill="${RC.ink}"/>`;
    s += Q.dots(60, 420, 1020, 760, 14, t, RC.navy, 3, 12) + Q.dots(60, 840, 1020, 1130, 16 + Math.round(k * 34), t, RC.cream, 5, 12);
    s += labelTop('바깥 공기', 400) + Q.doorTop(800, 0);
    [-1, 0, 1].forEach(i => s += Q.arrow(540 + i * 110, 1090, 540 + i * 110, 1090 - 220 * k, 40, RC.mustard, k));
    return s + Q.card(800, 560, 330, 150, k01(t, C.press2 + .3), T('안 > 밖', 0, 26, 76, RC.red), 4) + P.stamp('O₂', 200, 1520, k01(t, C.press1 + .3, .3), -10, RC.navy, 110); },
  // 13. 불이 나자 압력 ↑
  rise: (lt, t) => { const k = E.out(pr(lt, .2, 2.0)); let s = P.paper(RC.paper) + `<rect x="0" y="800" width="1080" height="350" fill="${RC.ink}"/>`;
    s += `<clipPath id="rsC"><rect x="0" y="822" width="1080" height="328"/></clipPath><g clip-path="url(#rsC)">${P.fire(250, 1180, .9 + k * .5, t)}${P.fire(830, 1180, .8 + k * .5, t + 2)}${Q.dots(60, 850, 1020, 1120, 40, t * 2, RC.cream, 5, 10)}</g>`;
    s += Q.doorTop(800, 0); [-1, 0, 1].forEach(i => s += Q.arrow(540 + i * 110, 1100, 540 + i * 110, 1100 - (220 + 160 * k), 40 + 26 * k, RC.red));
    // 압력계
    const nd = -80 + 150 * k; s += g(260, 560, 1, `<path d="M-150 0 A150 150 0 0 1 150 0Z" fill="${RC.cream}" ${OL}/><path d="M60 -138 A150 150 0 0 1 150 0 L0 0Z" fill="${RC.red}" opacity=".7"/><g transform="rotate(${nd})"><path d="M0 0 V-128" stroke="${RC.ink}" stroke-width="12" stroke-linecap="round"/></g><circle r="18" fill="${RC.ink}"/>`) + T('압력', 260, 640, 48, RC.navy);
    return s + T('↑', 780, 640, 220, RC.red, { stroke: RC.ink, sw: 12, op: k01(t, C.rise2 + .2, .3) }); },
  // 14. 문틀에 꽉
  seal: (lt, t) => { let s = P.paper(RC.paper) + `<rect x="0" y="830" width="1080" height="320" fill="${RC.ink}"/>`;
    s += `<g filter="url(#rRough)"><rect x="40" y="770" width="330" height="40" fill="${RC.navy}" ${OL}/><rect x="710" y="770" width="330" height="40" fill="${RC.navy}" ${OL}/></g>`;
    const pull = Math.sin(t * 9) * 3; s += `<g filter="url(#rRough)"><rect x="330" y="${812 + pull * .2}" width="420" height="36" rx="6" fill="${RC.red}" ${OL}/><rect x="520" y="${790}" width="40" height="26" fill="${RC.mustard}" ${OL}/></g>`;
    [-150, -50, 50, 150].forEach((dx, i) => s += Q.arrow(540 + dx, 1110, 540 + dx, 868, 34, RC.mustard, k01(lt, .1 + i * .08)));
    s += P.figure(470, 760, .85, t, 'lift', 1, { hat: 'cap' }) + P.figure(640, 760, .8, t + .4, 'lift', -1, { hat: 'cap', hatCol: RC.mustard });
    s += labelTop('바깥', 420);
    return s + P.stamp('꽉!', 830, 560, k01(t, C.seal2 + .5, .25), -10, RC.red, 140); },
  // 15. 사고 뒤: 밖으로 몇 초 만에
  after: (lt, t) => { let s = bgSun(t, 540, 560, RC.paper, RC.mustard, .4) + `<rect x="0" y="800" width="1080" height="350" fill="${RC.navy}"/>`;
    s += labelTop('바깥', 430) + T('선실 안', 540, 1110, 54, RC.cream, { stroke: RC.ink, sw: 8 });
    const op = E.out(pr(t, C.after3, C.after3 + .5)); s += Q.doorTop(800, -78 * op, { col: RC.green });
    if (op > .3) s += Q.arrow(560, 980, 560, 600, 44, RC.green, cl(op * 2 - .6));
    s += Q.stopwatch(820, 590, 110, Math.min(5, pr(t, C.after2, C.after3 + .6) * 5), { label: '몇 초', col: RC.green });
    return s + P.stamp('밖으로', 330, 1520, k01(t, C.after3 + .4, .3), -6, RC.green, 100); },
  // 16. 범인은 자물쇠가 아니라 공기
  outro: (lt, t) => { let s = bgSun(t, 540, 860, RC.mustard, RC.paper, .6);
    s += Q.padlock(290, 820, 1.05, 0) + Q.cross(290, 770, 150, k01(t, C.outro2 + .2, .4), 30);
    s += g(780, 760, 1, `<circle r="170" fill="${RC.cream}" ${OL}/>${[0, 1, 2].map(i => `<path d="M-120 ${-60 + i * 60} q60 -40 120 0 t120 0" fill="none" stroke="${RC.navy}" stroke-width="18" stroke-linecap="round" transform="translate(${Math.sin(t * 3 + i) * 10} 0)"/>`).join('')}`) + T('공기', 780, 1000, 64, RC.navy, { stroke: RC.cream, sw: 10, op: k01(t, C.outro3 + .3) });
    return s + P.stamp('범인은 공기', 540, 1540, k01(t, C.outro3 + .8, .3), -6, RC.red, 100); },
  // 17. 질문 카드
  ask: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.red, .25);
    const door = (dir, col) => `<rect x="-120" y="-170" width="240" height="250" fill="${RC.navy}"/><g transform="translate(-110 0) scale(${.55} 1)"><rect x="0" y="-160" width="200" height="230" fill="${col}" ${OL} transform="skewY(${dir * 10})"/></g>` + Q.arrow(0, 130, 0, 130 + dir * 1, 1) + T(dir > 0 ? '안으로?' : '밖으로?', 0, 170, 64, RC.ink);
    s += Q.card(300, 760, 380, 460, k01(t, C.ask2, .35), door(1, RC.red), -4) + Q.card(780, 760, 380, 460, k01(t, C.ask3, .35), door(-1, RC.green), 4);
    return s; },
};
