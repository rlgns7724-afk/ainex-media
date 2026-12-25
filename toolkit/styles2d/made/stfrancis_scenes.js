// 1928 세인트프랜시스 댐 붕괴 — 새는 물이 아니라 물에 젖은 바위 (레트로 포스터)
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '1928 세인트프랜시스 댐', TOPIC = '안전 판정 받은 댐의 진짜 붕괴 원인', SOURCE = '출처: History.com, 스미스소니언, ENR, ASDSO(미국 댐안전협회)';
const TAGS = { place: '1928년 3월', dam: '도시의 물탱크', leak: '아침 점검', inspect: '수석 기술자', ok: '점검 결과', night: '3월 12일 밤', collapse: '자정 직전', flood: '저수지 전체', wall: '물벽 높이', map: '댐 → 바다', toll: '80km 물길', notleak: '새는 물?', rock: '댐 양쪽 끝', soft: '한쪽 바위', slide: '다른 쪽 땅', outro: '진짜 원인', ask: '' };
const MASCOT = { hook: 'shock', place: 'idle', dam: 'idle', leak: 'think', inspect: 'think', ok: 'point', night: 'think', collapse: 'shock', flood: 'shock', wall: 'shock', map: 'point', toll: 'think', but: 'shock', notleak: 'point', rock: 'point', soft: 'point', slide: 'point', outro: 'point', ask: 'think' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
const rel = (a, b) => C[a] - C[b];
const OL = `stroke="${RC.ink}" stroke-width="8" stroke-linejoin="round"`;
const bgSun = (t, cx, cy, a = RC.paper, b = RC.mustard, op = .55) => P.paper(a) + P.sunburst(cx, cy, t, b, 24, op);
const lab = (s, x, y, size = 44, col = RC.cream, bg = RC.navy, k = 1) => { if (k <= 0) return ''; const w = textW(s, size) + 50;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><rect x="${-w / 2}" y="${-size * .9}" width="${w}" height="${size * 1.45}" fill="${bg}"/></g>${T(s, 0, size * .2, size, col)}</g>`; };
const halfW = y => 310 - 240 * y / 520;
const S = {
  // 정면에서 본 댐 + 골짜기. top=마루 y. o: brk 0~1(양쪽이 떨어져 나감), leak 0~1, night, hl(양쪽 바위 강조 0~1)
  dam(cx, top, sc, t, o = {}) { o = Object.assign({ brk: 0, leak: 0, night: 0, hl: 0, water: 1 }, o);
    const wallCol = o.night ? RC.ink : RC.brown2, face = o.night ? '#b9b08f' : RC.cream;
    let s = '';
    // 먼 산
    s += `<path d="M-620 -40 L-420 -230 L-260 -110 L-80 -260 L120 -120 L300 -250 L460 -120 L620 -220 L620 40 L-620 40Z" fill="${o.night ? '#24365a' : RC.paper2}" ${OL}/>`;
    // 저수지 수면
    if (o.water > 0 && o.brk < 1) s += `<ellipse cx="0" cy="-8" rx="${330}" ry="30" fill="${RC.navy}" opacity="${1 - o.brk}"/><path d="M-260 -12 q20 -8 40 0 M80 -6 q20 -8 40 0" stroke="${RC.cream}" stroke-width="4" opacity=".6"/>`;
    // 골짜기 벽
    const hl = o.hl > 0 ? `<path d="M-620 -150 L-330 -40 L-70 560 L-620 560Z" fill="url(#rHtR)" opacity="${.7 * o.hl}"/><path d="M620 -150 L330 -40 L70 560 L620 560Z" fill="url(#rHtR)" opacity="${.7 * o.hl}"/>` : '';
    s += `<path d="M-620 -150 L-330 -40 L-70 560 L-620 560Z" fill="${wallCol}" ${OL}/><path d="M620 -150 L330 -40 L70 560 L620 560Z" fill="${wallCol}" ${OL}/>` + hl;
    for (let i = 0; i < 8; i++) { const yy = -10 + i * 70; s += `<path d="M${-560 + i * 20} ${yy + 40} l${90 + i * 10} 0 M${470 - i * 20} ${yy + 30} l${-90 - i * 10} 0" stroke="${RC.ink}" stroke-width="5" opacity=".35"/>`; }
    // 댐 몸체
    let body = `<path d="M-310 0 L310 0 L70 520 L-70 520Z" fill="${face}" ${OL}/><path d="M150 0 L310 0 L70 520 L30 520Z" fill="url(#rHt)" opacity=".3"/>`;
    for (let y = 60; y < 520; y += 60) body += `<path d="M${-halfW(y) + 6} ${y} L${halfW(y) - 6} ${y}" stroke="${RC.ink}" stroke-width="3" opacity=".45"/>`;
    body += `<rect x="-322" y="-14" width="644" height="20" fill="${RC.navy}" ${OL}/>`;
    if (o.brk <= 0) s += body;
    else { const b = E.out(o.brk);
      // 쏟아지는 물 (가운데 기둥 양옆)
      s += `<path d="M-330 -10 L-60 -10 L-60 560 L-120 560 Q-260 300 -330 -10Z" fill="${RC.navy}"/><path d="M330 -10 L60 -10 L60 560 L120 560 Q260 300 330 -10Z" fill="${RC.navy}"/>`;
      for (let i = 0; i < 7; i++) { const yy = ((t * 400 + i * 80) % 560); s += `<path d="M${-280 + yy * .35} ${yy} q30 -14 60 0 M${220 - yy * .35} ${yy} q30 -14 60 0" stroke="${RC.cream}" stroke-width="6" opacity=".7"/>`; }
      s += `<clipPath id="dC"><rect x="-60" y="-40" width="120" height="600"/></clipPath><g clip-path="url(#dC)">${body}</g>`;
      if (b < 1) { s += `<clipPath id="dL"><rect x="-400" y="-40" width="340" height="600"/></clipPath><g opacity="${1 - b}" transform="translate(${-b * 260} ${b * 420}) rotate(${-b * 30})"><g clip-path="url(#dL)">${body}</g></g>`;
        s += `<clipPath id="dR"><rect x="60" y="-40" width="340" height="600"/></clipPath><g opacity="${1 - b}" transform="translate(${b * 260} ${b * 420}) rotate(${b * 30})"><g clip-path="url(#dR)">${body}</g></g>`; }
      const R = rng(4); for (let i = 0; i < 16; i++) { const life = (t * .7 + R()) % 1, x = (R() < .5 ? -1 : 1) * (80 + R() * 220), y = life * 560;
        s += `<rect x="${x}" y="${y}" width="${14 + R() * 20}" height="${10 + R() * 10}" fill="${R() < .5 ? face : RC.brown2}" transform="rotate(${t * 180 + i * 40} ${x} ${y})"/>`; } }
    // 새는 물 (서쪽=왼쪽 끝)
    if (o.leak > 0 && o.brk <= 0) { const k = E.out(o.leak), len = 360 * k;
      s += `<path d="M-250 120 Q-232 ${120 + len * .4} -210 ${120 + len * .7} T-190 ${120 + len}" fill="none" stroke="${RC.brown2}" stroke-width="18" stroke-linecap="round"/>`;
      s += `<path d="M-250 120 Q-232 ${120 + len * .4} -210 ${120 + len * .7} T-190 ${120 + len}" fill="none" stroke="${RC.mustard}" stroke-width="6" stroke-dasharray="18 22" stroke-dashoffset="${-t * 120}"/>`;
      s += `<ellipse cx="-190" cy="${126 + len}" rx="${50 * k}" ry="${12 * k}" fill="${RC.brown2}"/>`; }
    return `<g transform="translate(${cx} ${top}) scale(${sc})" filter="url(#rRough)">${s}</g>`; },
  clock(x, y, r, h, m, k = 1) { if (k <= 0) return ''; const ha = (h % 12 + m / 60) * 30, ma = m * 6;
    let s = `<circle r="${r}" fill="${RC.cream}" ${OL}/>`; for (let i = 0; i < 12; i++) s += `<rect x="-4" y="${-r + 12}" width="8" height="${i % 3 ? 14 : 26}" fill="${RC.ink}" transform="rotate(${i * 30})"/>`;
    s += `<path d="M0 0 L0 ${-r * .5}" stroke="${RC.ink}" stroke-width="12" stroke-linecap="round" transform="rotate(${ha})"/><path d="M0 0 L0 ${-r * .78}" stroke="${RC.red}" stroke-width="8" stroke-linecap="round" transform="rotate(${ma})"/><circle r="10" fill="${RC.red}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})" filter="url(#rRough)">${s}</g>`; },
  moon(x, y, r) { return `<circle cx="${x}" cy="${y}" r="${r}" fill="${RC.cream}"/><circle cx="${x + r * .35}" cy="${y - r * .15}" r="${r * .9}" fill="${RC.navy}"/>`; },
  stars(t, n = 30) { const R = rng(3); let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${R() * 1080}" cy="${380 + R() * 500}" r="${2 + R() * 4}" fill="${RC.cream}" opacity="${.4 + .5 * Math.abs(Math.sin(t * 2 + i))}"/>`; return s; },
  sheet(x, y, w, h, rot, k, inner) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${E.back(cl(k))})" filter="url(#rRough)"><rect x="${-w / 2 + 12}" y="${-h / 2 + 12}" width="${w}" height="${h}" fill="#000" opacity=".25"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${RC.cream}" ${OL}/><rect x="-70" y="${-h / 2 - 24}" width="140" height="44" rx="8" fill="${RC.brown2}" ${OL}/>${inner}</g>`; },
  house(x, y, sc, col = RC.navy) { return `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-50 0 L-50 -60 L0 -100 L50 -60 L50 0Z" fill="${col}" ${OL}/><rect x="-14" y="-40" width="28" height="40" fill="${RC.mustard}"/></g>`; },
  cross(x, y, r, k) { if (k <= 0) return ''; const a = r * E.out(cl(k)); return `<g filter="url(#rInk)"><path d="M${x - a} ${y - a} L${x + a} ${y + a} M${x + a} ${y - a} L${x - a} ${y + a}" stroke="${RC.red}" stroke-width="28" stroke-linecap="round"/></g>`; },
  // 돌 덩어리 (자갈 박힌 붉은 돌). melt 0~1 → 흙더미로 주저앉음
  rock(x, y, w, h, melt, t, seed = 2) { const m = E.inOut(cl(melt)), hh = h * (1 - .62 * m), ww = w * (1 + .5 * m);
    const top = m > 0 ? `Q${-ww * .25} ${-hh - 20 * m * Math.sin(t * 3)} 0 ${-hh} Q${ww * .25} ${-hh + 10} ${ww / 2} ${-hh * .3}` : `L${-ww / 2 + 30} ${-hh} L${ww / 2 - 30} ${-hh}`;
    let s = `<path d="M${-ww / 2} 0 ${m > 0 ? `L${-ww / 2} ${-hh * .3}` : `L${-ww / 2} ${-hh + 30}`} ${top} L${ww / 2} 0Z" fill="${m > .5 ? RC.brown2 : RC.red}" ${OL}/>`;
    const R = rng(seed); for (let i = 0; i < 18; i++) { const px = (R() - .5) * ww * .8, py = -R() * hh * .85 - 10; s += `<ellipse cx="${px}" cy="${py}" rx="${10 + R() * 12}" ry="${7 + R() * 8}" fill="${RC.mustard}" opacity="${1 - m * .7}" ${m < .5 ? `stroke="${RC.ink}" stroke-width="3"` : ''}/>`; }
    if (m < .5) s += `<path d="M${-ww / 2 + 30} ${-hh * .5} L${ww / 2 - 30} ${-hh * .5}" stroke="${RC.ink}" stroke-width="4" opacity=".3"/>`;
    return `<g transform="translate(${x} ${y})" filter="url(#rRough)">${s}</g>`; },
  drops(x, y, w, t, k) { if (k <= 0) return ''; let s = ''; for (let i = 0; i < 9; i++) { const life = (t * 1.2 + i / 9) % 1; s += `<path d="M${x - w / 2 + (i * 53) % w} ${y + life * 220} q-10 18 0 26 q10 -8 0 -26Z" fill="${RC.navy}" opacity="${k * (1 - life * .5)}"/>`; } return s; },
};

const SCN = {
  hook: (lt, t) => { const bk = k01(lt, rel('hook2', 'hook1') + .2, 1.4); let s = P.paper(RC.navy) + P.sunburst(540, 760, t, RC.ink, 24, .6) + S.stars(t);
    s += S.dam(540, 620, .9, t, { brk: bk, night: 1 });
    s += P.stamp('안전', 800, 600, k01(lt, .2, .3) * (1 - k01(lt, rel('hook2', 'hook1') + .4, .3)), -12, RC.mustard, 80);
    s += P.bigNum('400명', 540, 760, 200, k01(lt, rel('hook2', 'hook1'), .4), RC.red);
    return s; },
  place: (lt, t) => { let s = bgSun(t, 540, 640) + P.sun(540, 620, 150, RC.red);
    s += `<g filter="url(#rRough)"><path d="M-20 900 L120 720 L260 840 L400 660 L560 820 L700 640 L860 800 L1000 690 L1100 760 L1100 1000 L-20 1000Z" fill="${RC.brown2}" ${OL}/></g>`;
    s += P.skyline(1120, 21, RC.navy, [60, 180]) ;
    s += P.bigNum('1928', 540, 600, 180, k01(lt, .05, .35), RC.cream);
    const a = k01(lt, rel('place2', 'place1'), .6);
    if (a > 0) s += `<g opacity="${a}" filter="url(#rRough)"><path d="M540 ${980 - 160 * E.out(a)} L540 980" stroke="${RC.red}" stroke-width="16"/><path d="M500 ${840 - 160 * E.out(a) + 160} L540 ${780 - 160 * E.out(a) + 160} L580 ${840 - 160 * E.out(a) + 160}Z" fill="${RC.red}"/></g>`;
    s += lab('로스앤젤레스', 540, 1080, 50, RC.cream, RC.navy, k01(lt, rel('place2', 'place1') - .3, .4));
    s += lab('북쪽 산골짜기', 540, 760, 48, RC.ink, RC.mustard, k01(lt, rel('place2', 'place1') + .4, .4));
    return s; },
  dam: (lt, t) => { let s = bgSun(t, 540, 520, RC.paper, RC.mustard, .5) + P.sun(540, 470, 120, RC.red);
    s += S.dam(540, 560, lerp(.8, .95, E.out(k01(lt, 0, 2.5))), t);
    s += P.stamp('거대한 댐', 540, 1010, k01(lt, rel('dam2', 'dam1') + .2, .3), -6, RC.red, 70);
    return s; },
  leak: (lt, t) => { let s = bgSun(t, 900, 420, RC.paper, RC.mustard, .45) + P.sun(900, 420, 90, RC.mustard);
    s += S.dam(540, 520, .95, t, { leak: k01(lt, rel('leak2', 'leak1') + .3, 1.2) });
    s += P.ground(1340) + P.figure(240, 1640, 1.0, t, 'point', 1, { hat: 'cap' });
    s += lab('새는 물', 230, 960, 50, RC.cream, RC.red, k01(lt, rel('leak2', 'leak1') + .9, .4));
    return s; },
  inspect: (lt, t) => { let s = bgSun(t, 540, 700, RC.paper, RC.mustard, .45);
    s += S.dam(540, 600, .8, t, { leak: 1 });
    s += P.ground(1340) + P.figure(200, 1640, 1.0, t, 'stand', 1, { hat: 'bowler' }) + P.figure(400, 1650, .95, t, 'point', -1, { hat: 'cap' });
    const hk = k01(lt, rel('inspect2', 'inspect1'), 1.6); s += S.clock(540, 450, 100, 10 + 2 * hk, (120 * hk) % 60, k01(lt, rel('inspect2', 'inspect1') - .2, .3));
    s += lab('2시간', 740, 450, 56, RC.cream, RC.red, k01(lt, rel('inspect2', 'inspect1') + .3, .4));
    return s; },
  ok: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .5);
    const inner = T('점검 결과', 0, -170, 54, RC.ink) + `<path d="M-220 -130 L220 -130" stroke="${RC.ink}" stroke-width="4"/>` + T('새는 물', -60, -40, 50, RC.navy) + T('→', 110, -40, 50, RC.navy)
      + `<path d="M-120 60 L-60 120 L60 0" fill="none" stroke="${RC.green}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" opacity="${k01(lt, rel('ok2', 'ok1'), .3)}"/>` + T('위험 없음', 0, 210, 56, RC.green, { op: k01(lt, rel('ok2', 'ok1') + .2, .3) });
    s += S.sheet(540, 720, 560, 520, -3, k01(lt, .05, .4), inner);
    s += P.stamp('괜찮다', 760, 1040, k01(lt, rel('ok2', 'ok1') + .5, .3), -12, RC.red, 74);
    return s; },
  night: (lt, t) => { let s = P.paper(RC.navy) + S.stars(t, 40) + S.moon(180, 470, 70);
    s += S.dam(540, 760, .7, t, { night: 1, leak: 1 });
    const m = lerp(30, 57, E.out(k01(lt, rel('night2', 'night1') - .3, 1.2))); s += S.clock(540, 520, 130, 11, m, k01(lt, .05, .35));
    s += lab('자정 직전', 800, 680, 50, RC.cream, RC.red, k01(lt, rel('night2', 'night1'), .4));
    return s; },
  collapse: (lt, t) => { const b = k01(lt, .5, 1.6), sh = (1 - b) * Math.sin(t * 70) * 14 * k01(lt, 0, .3);
    let s = P.paper(RC.navy) + P.sunburst(540, 700, t, RC.ink, 24, .6) + S.stars(t, 20);
    s += `<g transform="translate(${sh} 0)">${S.dam(540, 560, .95, t, { night: 1, brk: b })}</g>`;
    s += P.stamp('붕괴', 540, 470, k01(lt, 1.1, .3), -8, RC.red, 100);
    return s; },
  flood: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 400, t, RC.mustard, 24, .35);
    s += `<g filter="url(#rRough)"><path d="M-20 380 L300 520 L360 1140 L-20 1140Z" fill="${RC.brown2}" ${OL}/><path d="M1100 380 L780 520 L720 1140 L1100 1140Z" fill="${RC.brown2}" ${OL}/></g>`;
    const fk = E.out(k01(lt, .1, 2.2)); let d = `M300 520`; for (let i = 0; i <= 8; i++) { const y = 520 + 620 * fk * i / 8; d += ` L${300 + 60 * i / 8 + 16 * Math.sin(t * 6 + i)} ${y}`; }
    d += ` L${720 - 0} ${520 + 620 * fk} `; for (let i = 8; i >= 0; i--) { const y = 520 + 620 * fk * i / 8; d += ` L${780 - 60 * i / 8 + 16 * Math.sin(t * 6 + i + 2)} ${y}`; }
    s += `<g filter="url(#rRough)"><path d="${d}Z" fill="${RC.navy}"/><path d="${d}Z" fill="url(#rHtC)" opacity=".25"/></g>`;
    for (let i = 0; i < 8; i++) { const life = (t * .9 + i / 8) % 1, y = 520 + 600 * life * fk; s += `<path d="M${380 + (i * 47) % 300} ${y} q30 -16 60 0" stroke="${RC.cream}" stroke-width="7" fill="none" opacity="${fk}"/>`; }
    s += P.bigNum(count(lt, rel('flood1', 'flood1'), 1.2, 0, 450) + '억 L', 540, 860, 150, k01(lt, .05, .35), RC.mustard);
    return s; },
  wall: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .45); const base = 1100, top = 440, k = E.out(k01(lt, .1, 1.4));
    s += `<g filter="url(#rRough)"><rect x="600" y="${top}" width="220" height="${base - top}" fill="${RC.brown2}" ${OL}/>`;
    for (let f = 1; f < 14; f++) { const y = base - f * (base - top) / 14; s += `<path d="M600 ${y} L820 ${y}" stroke="${RC.ink}" stroke-width="3"/><rect x="630" y="${y + 10}" width="34" height="22" fill="${RC.mustard}"/><rect x="760" y="${y + 10}" width="34" height="22" fill="${RC.mustard}"/>`; }
    s += `</g>`;
    const wh = (base - top) * k, wy = base - wh;
    s += `<g filter="url(#rRough)"><path d="M60 ${base} L60 ${wy + 60} C60 ${wy} 160 ${wy - 30} 260 ${wy} C360 ${wy + 30} 400 ${wy + 100} 340 ${wy + 140} C460 ${wy + 120} 520 ${wy + 200} 540 ${base}Z" fill="${RC.navy}" ${OL}/><path d="M80 ${base} L80 ${wy + 80} C120 ${wy + 20} 220 ${wy + 10} 300 ${wy + 40}" fill="none" stroke="${RC.cream}" stroke-width="8" opacity=".7"/></g>`;
    s += `<rect x="20" y="${base}" width="1040" height="14" fill="${RC.ink}"/>` + `<g transform="translate(900 ${base})"><circle cy="-58" r="10" fill="${RC.ink}"/><rect x="-9" y="-48" width="18" height="48" fill="${RC.ink}"/></g>`;
    s += `<g opacity="${k01(lt, rel('wall2', 'wall1'), .3)}"><path d="M880 ${top} L880 ${base - 80}" stroke="${RC.red}" stroke-width="8"/><path d="M856 ${top} L904 ${top}" stroke="${RC.red}" stroke-width="8"/></g>`;
    s += P.bigNum('43m', 300, 760, 130, k01(lt, rel('wall2', 'wall1'), .35), RC.mustard);
    s += lab('약 14층 높이(계산값)', 720, 390, 38, RC.cream, RC.red, k01(lt, rel('wall2', 'wall1') + .5, .4));
    return s; },
  map: (lt, t) => { let s = P.paper(RC.paper2);
    for (let x = 0; x < 1080; x += 90) s += `<path d="M${x} 360 L${x} 1140" stroke="${RC.navy}" stroke-width="1.5" opacity=".18"/>`; for (let y = 360; y < 1140; y += 90) s += `<path d="M0 ${y} L1080 ${y}" stroke="${RC.navy}" stroke-width="1.5" opacity=".18"/>`;
    s += `<g filter="url(#rRough)"><path d="M-20 780 C110 820 200 900 260 980 C300 1040 330 1100 340 1140 L-20 1140Z" fill="${RC.navy}"/><path d="M-20 780 C110 820 200 900 260 980 C300 1040 330 1100 340 1140 L-20 1140Z" fill="url(#rHtC)" opacity=".2"/></g>`;
    for (let i = 0; i < 6; i++) s += `<path d="M${40 + (i * 37) % 160} ${880 + i * 40} q16 -10 32 0" stroke="${RC.cream}" stroke-width="4" fill="none" opacity=".6"/>`;
    for (let i = 0; i < 7; i++) s += `<path d="M${640 + i * 60} ${420 + (i % 3) * 40} l30 -50 l30 50Z" fill="${RC.brown2}" opacity=".7"/>`;
    const river = 'M840 500 C790 580 760 560 700 620 S600 700 540 730 S420 790 360 840 S270 900 230 950';
    const k = E.inOut(k01(lt, .3, rel('map2', 'map1') + 1.4));
    s += `<path d="${river}" fill="none" stroke="${RC.navy}" stroke-width="10" stroke-dasharray="14 12" opacity=".5"/>`;
    s += `<path d="${river}" pathLength="1" fill="none" stroke="${RC.red}" stroke-width="22" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="${1 - k}" filter="url(#rRough)"/>`;
    s += `<g filter="url(#rRough)"><path d="M810 520 L870 520 L840 470Z" fill="${RC.ink}"/></g>` + lab('댐', 900, 440, 44, RC.cream, RC.ink, k01(lt, .05, .3));
    s += T('태평양', 120, 1060, 48, RC.cream);
    s += lab('80km+', 520, 640, 64, RC.cream, RC.red, k01(lt, .5, .4));
    s += S.clock(860, 690, 60, 11, 58, k01(lt, .2, .3)) + lab('자정', 860, 800, 36, RC.cream, RC.navy, k01(lt, .3, .3));
    s += lab('새벽 도착', 320, 700, 44, RC.ink, RC.mustard, k01(lt, rel('map2', 'map1') + .6, .4));
    return s; },
  toll: (lt, t) => { let s = P.paper(RC.navy) + P.sunburst(540, 760, t, RC.ink, 24, .5);
    const wl = 1040 - 120 * E.out(k01(lt, .2, 1.5));
    for (let i = 0; i < 8; i++) s += S.house(110 + i * 123, 1040, .9, i % 2 ? RC.brown2 : '#2c4268');
    s += `<g filter="url(#rRough)"><rect x="0" y="${wl}" width="1080" height="${1140 - wl}" fill="${RC.ink}" opacity=".85"/></g>`;
    s += P.bigNum('400명+', 540, 680, 190, k01(lt, rel('toll2', 'toll1'), .4), RC.red);
    s += lab('물길 위에서', 540, 440, 50, RC.ink, RC.mustard, k01(lt, .1, .4));
    return s; },
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  notleak: (lt, t) => { let s = bgSun(t, 540, 700, RC.paper, RC.mustard, .45);
    s += S.dam(540, 560, .9, t, { leak: 1 });
    s += S.cross(540 - 200 * .9, 560 + 280 * .9, 120, k01(lt, .8, .3));
    s += P.stamp('범인 아님', 700, 1050, k01(lt, 1.3, .3), -10, RC.red, 64);
    return s; },
  rock: (lt, t) => { let s = bgSun(t, 540, 700, RC.paper, RC.mustard, .45); const h = k01(lt, rel('rock2', 'rock1') - .2, .5) * (0.75 + .25 * Math.sin(t * 6));
    s += S.dam(540, 560, .9, t, { hl: h });
    s += lab('받친 바위', 170, 760, 44, RC.cream, RC.red, k01(lt, rel('rock2', 'rock1'), .4)) + lab('받친 땅', 910, 760, 44, RC.cream, RC.red, k01(lt, rel('rock2', 'rock1') + .2, .4));
    for (const [x, d] of [[170, 1], [910, -1]]) if (k01(lt, rel('rock2', 'rock1'), .3) > 0) s += `<path d="M${x} 810 L${x + d * 120} 900" stroke="${RC.red}" stroke-width="10" stroke-linecap="round"/>`;
    return s; },
  soft: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .45); const w = k01(lt, rel('soft2', 'soft1') + .2, 2.2);
    s += P.ground(1040);
    s += S.rock(270, 1040, 300, 360, 0, t, 2) + S.rock(800, 1040, 300, 360, w, t, 2) + S.drops(800, 560, 260, t, k01(lt, rel('soft2', 'soft1'), .3));
    s += lab('마른 돌', 270, 470, 46, RC.cream, RC.navy, k01(lt, .1, .4)) + lab('젖은 돌', 800, 470, 46, RC.cream, RC.navy, k01(lt, .2, .4));
    s += T('→', 540, 860, 90, RC.red, { op: k01(lt, .3, .3) });
    s += lab('흙처럼', 800, 760, 54, RC.ink, RC.mustard, k01(lt, rel('soft2', 'soft1') + 1.4, .4));
    return s; },
  slide: (lt, t) => { let s = bgSun(t, 540, 700, RC.paper, RC.mustard, .4); const sl = E.inOut(k01(lt, rel('slide2', 'slide1') + .6, 2.2)) * 50;
    s += `<g filter="url(#rRough)"><path d="M-20 1120 L-20 1010 L380 1010 L520 560 L1100 380 L1100 1120Z" fill="${RC.brown2}" ${OL}/>`;
    s += `<g transform="translate(${-sl} ${sl * .6})"><path d="M540 620 L1100 450 L1100 760 C900 760 700 900 560 990 L470 1000 Z" fill="${RC.mustard}" ${OL}/><path d="M540 620 L1100 450 L1100 760 C900 760 700 900 560 990 L470 1000 Z" fill="url(#rHtB)" opacity=".35"/></g>`;
    s += `<path d="M1100 760 C900 760 700 900 560 990" fill="none" stroke="${RC.red}" stroke-width="10" stroke-dasharray="26 16"/>`;
    s += `<path d="M180 1010 L380 1010 L380 700 L300 700Z" fill="${RC.cream}" ${OL}/><path d="M-20 760 L300 760 L300 1010 L-20 1010Z" fill="${RC.navy}"/></g>`;
    s += lab('댐', 330, 640, 44, RC.cream, RC.ink, k01(lt, .1, .3));
    s += lab('오래전 산사태 흙', 800, 560, 46, RC.cream, RC.red, k01(lt, rel('slide2', 'slide1') + .3, .4));
    return s; },
  outro: (lt, t) => { let s = P.paper(RC.navy) + P.sunburst(540, 700, t, RC.ink, 24, .5);
    s += S.dam(540, 560, .9, t, { night: 1, brk: 1, hl: k01(lt, rel('outro2', 'outro1'), .5) });
    s += lab('물이 아니라', 540, 420, 50, RC.ink, RC.mustard, k01(lt, .3, .4));
    s += P.stamp('젖은 바위', 540, 1020, k01(lt, rel('outro2', 'outro1') + .3, .3), -8, RC.red, 84);
    return s; },
  ask: (lt, t) => { let s = bgSun(t, 540, 800, RC.paper, RC.mustard, .5);
    s += S.dam(540, 860, .45, t, { leak: 1 });
    s += lab('믿는다', 280, 640, 72, RC.cream, RC.navy, k01(lt, rel('ask2', 'ask1') - .1)) + lab('도망친다', 800, 640, 72, RC.cream, RC.red, k01(lt, rel('ask2', 'ask1') + .5));
    s += T('VS', 540, 660, 60, RC.ink, { op: k01(lt, rel('ask2', 'ask1') + .3) });
    return s; },
};
