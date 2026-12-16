// 1952 런던 대스모그 — 레트로 포스터
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '12,000명 삼킨 안개', TOPIC = '1952 런던 스모그의 진짜 원인', SOURCE = '출처: 런던 박물관, 영국 기상청, 스미스소니언, 내셔널 지오그래픽, JSTOR';
const TAGS = { year: '12월 5일', door: '첫날 아침', feet: '거리 한복판', bus: '멈춘 도시', indoor: '집도 안전하지 않다', coffin: '5일 동안', toll: '사망자 수', notfog: '진짜 원인은?', smoke: '안개의 정체', hearth: '연기가 나온 곳', cold: '추운 겨울밤', dirty: '석탄의 비밀', debt: '전쟁이 끝난 뒤', export: '좋은 석탄의 행방', ad: '안개 직전', outro: '진짜 원인', ask: '' };
const MASCOT = { hook: 'shock', year: 'idle', door: 'shock', feet: 'think', bus: 'shock', indoor: 'shock', coffin: 'think', toll: 'shock', but: 'shock', notfog: 'think', smoke: 'point', hearth: 'point', cold: 'idle', dirty: 'shock', debt: 'think', export: 'point', ad: 'shock', outro: 'point', ask: 'think' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
const FOG = '#c9a868', FOG2 = '#b08d4e', COAL = '#191516', COAL2 = '#2e2627', SOOT = '#4a3a2c';
const Q = {
  // 뭉게 안개 띠: y 중심, h 두께
  fog(y, h, t, o = {}) { const { col = FOG, op = .85, sp = 20, seed = 3 } = o; const R = rng(seed); let s = '';
    const n = 11; let d = ''; for (let i = 0; i < n; i++) { const r = h * (.45 + R() * .35), x = ((i * 128 + t * sp * (seed % 2 ? 1 : -1)) % 1400 + 1400) % 1400 - 160, yy = y + (R() - .5) * h * .5 + Math.sin(t * .8 + i) * 7; d += `<ellipse cx="${x}" cy="${yy}" rx="${r * 1.55}" ry="${r}"/>`; }
    return `<g fill="${col}" opacity="${op}" filter="url(#rRough)">${d}<rect x="-20" y="${y - h * .28}" width="1120" height="${h * .56}"/></g>`; },
  // 연기 기둥 (굴뚝)
  plume(x, y, sc, t, o = {}) { const { col = COAL2, n = 7, h = 320, dx = 90, op = .75, sp = .28 } = o; let s = ''; for (let i = 0; i < n; i++) { const p = (t * sp + i / n) % 1; s += `<circle cx="${x + (p * dx + Math.sin(p * 7 + t + i) * 14) * sc}" cy="${y - p * h * sc}" r="${(16 + p * 58) * sc}" fill="${col}" opacity="${op * (1 - p * p)}"/>`; } return s; },
  // 런던 하늘선: 시계탑 + 돔 + 지붕
  london(base, o = {}) { const { col = RC.navy, lit = 1, sc = 1, x = 540, t = 0 } = o; let s = '';
    const R = rng(8); for (let i = 0; i < 13; i++) { const xx = -620 + i * 100, h = 120 + R() * 110; s += `<path d="M${xx} 40 V${-h} L${xx + 49} ${-h - 46} L${xx + 98} ${-h} V40Z" fill="${col}"/><rect x="${xx + 66}" y="${-h - 70}" width="22" height="60" fill="${col}"/>`; if (lit) for (let j = 0; j < 2; j++) s += `<rect x="${xx + 18 + j * 38}" y="${-h + 26}" width="18" height="30" fill="${RC.mustard}" opacity="${R() < .7 ? .9 : .2}"/>`; }
    // 시계탑
    s += `<rect x="150" y="-560" width="110" height="600" fill="${col}"/><rect x="138" y="-620" width="134" height="140" fill="${col}"/><path d="M138 -620 L205 -790 L272 -620Z" fill="${col}"/><rect x="201" y="-840" width="8" height="60" fill="${col}"/><circle cx="205" cy="-550" r="48" fill="${RC.cream}" stroke="${RC.mustard}" stroke-width="8"/><path d="M205 -550 V-584 M205 -550 L${205 + 24 * Math.cos(t * .6)} ${-550 + 24 * Math.sin(t * .6)}" stroke="${RC.ink}" stroke-width="7" stroke-linecap="round"/>`;
    for (let i = 0; i < 6; i++) s += `<rect x="${172 + (i % 2) * 42}" y="${-450 + Math.floor(i / 2) * 110}" width="20" height="70" fill="${RC.mustard}" opacity=".55"/>`;
    // 돔
    s += `<rect x="-360" y="-330" width="230" height="340" fill="${col}"/><path d="M-350 -330 Q-350 -480 -245 -490 Q-140 -480 -140 -330Z" fill="${col}"/><rect x="-262" y="-560" width="34" height="76" fill="${col}"/><path d="M-266 -560 L-245 -620 L-224 -560Z" fill="${col}"/>`;
    return `<g transform="translate(${x} ${base}) scale(${sc})" filter="url(#rRough)">${s}</g>`; },
  lamp(x, y, sc, t, on = 1) { return `<g transform="translate(${x} ${y}) scale(${sc})"><circle cx="0" cy="-380" r="${130 + Math.sin(t * 3) * 6}" fill="${RC.mustard}" opacity="${.3 * on}"/><circle cx="0" cy="-380" r="80" fill="${RC.cream}" opacity="${.45 * on}"/><g filter="url(#rRough)"><rect x="-9" y="-330" width="18" height="330" fill="${RC.ink}"/><rect x="-26" y="-16" width="52" height="22" fill="${RC.ink}"/><rect x="-52" y="-300" width="104" height="10" fill="${RC.ink}"/><path d="M-36 -425 H36 L24 -330 H-24Z" fill="${RC.cream}" stroke="${RC.ink}" stroke-width="9"/><path d="M-44 -425 L0 -470 L44 -425Z" fill="${RC.ink}"/></g></g>`; },
  // 2층 버스
  bus(x, y, sc, t, o = {}) { const g = Math.max(0, o.light ?? 1); let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
    if (g) s += `<path d="M300 -70 L760 -190 V90Z" fill="${RC.cream}" opacity="${.4 * g}"/>`;
    s += `<g filter="url(#rRough)"><path d="M-320 -400 Q-320 -440 -280 -440 H250 Q300 -440 306 -390 L316 -210 V-10 H-320Z" fill="${RC.red}"/><path d="M-320 -400 Q-320 -440 -280 -440 H250 Q300 -440 306 -390 L316 -210 V-10 H-320Z" fill="url(#rHtB)" opacity=".16"/><rect x="-320" y="-232" width="636" height="22" fill="${RC.cream}"/>`;
    for (let i = 0; i < 5; i++) s += `<rect x="${-290 + i * 114}" y="-396" width="94" height="104" rx="10" fill="${RC.mustard}"/><rect x="${-290 + i * 114}" y="-190" width="94" height="96" rx="10" fill="${i === 0 ? RC.ink : RC.mustard}"/><circle cx="${-243 + i * 114}" cy="${-320}" r="20" fill="${RC.ink}"/><path d="M${-275 + i * 114} -292 q32 -40 64 0Z" fill="${RC.ink}"/>`;
    s += [-200, 190].map(w => `<circle cx="${w}" cy="-4" r="58" fill="${RC.ink}"/><circle cx="${w}" cy="-4" r="26" fill="${RC.cream}"/>`).join('') + `<circle cx="304" cy="-66" r="20" fill="${RC.cream}" stroke="${RC.ink}" stroke-width="6"/>`;
    return s + `</g></g>`; },
  car(x, y, sc, col = RC.navy, door = 0) { return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)"><path d="M-200 -20 V-80 Q-190 -110 -120 -112 L-80 -190 Q-70 -204 -50 -204 H60 Q80 -204 92 -188 L130 -116 Q200 -112 206 -70 V-20Z" fill="${col}" stroke="${RC.cream}" stroke-width="6"/><path d="M-86 -116 L-60 -180 H0 V-116Z M16 -116 V-180 H64 L98 -116Z" fill="${RC.paper}"/>${door ? `<path d="M0 -116 L-70 -90 L-70 30 L0 -20Z" fill="${RC.mustard}" stroke="${RC.ink}" stroke-width="6"/>` : ''}<circle cx="-120" cy="-16" r="40" fill="${RC.ink}"/><circle cx="-120" cy="-16" r="17" fill="${RC.cream}"/><circle cx="124" cy="-16" r="40" fill="${RC.ink}"/><circle cx="124" cy="-16" r="17" fill="${RC.cream}"/></g>`; },
  // 석탄 덩어리
  coal(x, y, r, seed = 3, o = {}) { const R = rng(seed * 17 + 5), n = 8, p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + (o.rot || 0), q = r * (.8 + R() * .3); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q * .88]); }
    const cx = x - r * .12, cy = y - r * .15, col = o.col || COAL; let s = `<path d="M${p.map(a => a.join(' ')).join(' L')}Z" fill="${col}" stroke="${o.st || RC.cream}" stroke-width="${o.sw ?? Math.max(3, r * .045)}" stroke-linejoin="round"/>`;
    s += `<path d="M${cx} ${cy} L${p[5].join(' ')} L${p[6].join(' ')}Z" fill="#fff" opacity="${o.shine ?? .26}"/><path d="M${cx} ${cy} L${p[4].join(' ')} L${p[5].join(' ')}Z" fill="#fff" opacity="${(o.shine ?? .26) * .5}"/><path d="M${cx} ${cy} L${p[0].join(' ')} L${p[1].join(' ')}Z" fill="#000" opacity=".35"/><path d="M${cx} ${cy} L${p[1].join(' ')} L${p[2].join(' ')}Z" fill="#000" opacity=".2"/>`; return s; },
  flame(x, y, w, h, t, i = 0, a = RC.red, b = RC.mustard) { const f = (w, h, c, j) => `<path d="M${x - w / 2} ${y} Q${x - w * .62} ${y - h * .5} ${x + w * .12 * Math.sin(t * 8 + i + j)} ${y - h * (1 + .1 * Math.sin(t * 9 + i * 2 + j))} Q${x + w * .62} ${y - h * .45} ${x + w / 2} ${y}Z" fill="${c}"/>`; return f(w, h, a, 0) + f(w * .6, h * .62, b, 1) + f(w * .28, h * .32, RC.cream, 2); },
  // 벽난로 (원점 = 바닥 가운데, 폭 약 560)
  hearth(x, y, sc, t, o = {}) { const f = o.fire ?? 1; let s = `<g transform="translate(${x} ${y}) scale(${sc})"><g filter="url(#rRough)"><rect x="-290" y="-430" width="580" height="430" fill="${RC.red}"/>`;
    for (let r = 0; r < 7; r++) for (let i = 0; i < 6; i++) s += `<rect x="${-288 + i * 100 - (r % 2) * 46}" y="${-420 + r * 60}" width="92" height="52" fill="${RC.brown2}" opacity=".35"/>`;
    s = s.replace(/x="-334"/g, 'x="-288"') + `<rect x="-330" y="-470" width="660" height="50" fill="${RC.cream}" stroke="${RC.ink}" stroke-width="7"/><path d="M-200 0 V-220 Q-200 -330 0 -330 Q200 -330 200 -220 V0Z" fill="${RC.ink}"/><circle cx="0" cy="-90" r="${170 + Math.sin(t * 8) * 8}" fill="${RC.red}" opacity="${.35 * f}"/>`;
    if (f > 0) for (let i = 0; i < 4; i++) s += Q.flame(-105 + i * 70, -50, 110, (170 + (i % 2) * 60) * f, t, i * 1.7);
    for (let i = 0; i < 6; i++) s += Q.coal(-135 + i * 54, -38 - (i % 2) * 16, 38, i + 2, { sw: 4, st: f > .3 ? RC.red : RC.cream });
    s += `<path d="M-190 -60 V-6 H190 V-60 M-130 -50 V-6 M-65 -50 V-6 M0 -50 V-6 M65 -50 V-6 M130 -50 V-6" stroke="${RC.mustard}" stroke-width="10" fill="none"/><rect x="-330" y="-8" width="660" height="30" fill="${RC.cream}" stroke="${RC.ink}" stroke-width="7"/>`;
    return s + `</g></g>`; },
  // 연립 주택 줄
  terrace(base, t, o = {}) { const { n = 4, h = 330, smoke = 1, col = RC.brown2 } = o, w = 1080 / n; let s = '', pl = '';
    for (let i = 0; i < n; i++) { const x = i * w, c = i % 2 ? col : RC.navy; s += `<rect x="${x + 4}" y="${base - h}" width="${w - 8}" height="${h + 40}" fill="${c}"/><path d="M${x - 8} ${base - h} L${x + w / 2} ${base - h - 100} L${x + w + 8} ${base - h}Z" fill="${RC.ink}"/><rect x="${x + w * .66}" y="${base - h - 150}" width="${w * .2}" height="130" fill="${RC.red}"/><rect x="${x + w * .63}" y="${base - h - 164}" width="${w * .26}" height="20" fill="${RC.cream}"/>`;
      for (let j = 0; j < 2; j++) s += `<rect x="${x + w * (.16 + j * .42)}" y="${base - h + 44}" width="${w * .26}" height="80" fill="${RC.mustard}"/><path d="M${x + w * (.29 + j * .42)} ${base - h + 44} v80 M${x + w * (.16 + j * .42)} ${base - h + 84} h${w * .26}" stroke="${RC.ink}" stroke-width="6"/>`;
      s += `<rect x="${x + w * .16}" y="${base - 130}" width="${w * .26}" height="170" fill="${RC.red}"/><rect x="${x + w * .56}" y="${base - 130}" width="${w * .3}" height="90" fill="${RC.mustard}"/>`;
      if (smoke > 0) pl += Q.plume(x + w * .76, base - h - 170, smoke, t + i * .37, { n: 8 }); }
    return `<g filter="url(#rRough)">${pl}${s}</g>`; },
  factory(x, y, sc, t, sm = 1) { let s = Q.plume(-70, -500, sm, t, {}) + Q.plume(90, -420, sm, t + .5, {}); s += `<rect x="-100" y="-490" width="60" height="420" fill="${RC.red}"/><rect x="-108" y="-500" width="76" height="24" fill="${RC.cream}"/><rect x="62" y="-410" width="56" height="340" fill="${RC.red}"/><rect x="54" y="-420" width="72" height="22" fill="${RC.cream}"/><path d="M-190 0 V-150 L-90 -210 V-150 L10 -210 V-150 L110 -210 V-150 L210 -210 V0Z" fill="${RC.navy}"/>`; for (let i = 0; i < 4; i++) s += `<rect x="${-164 + i * 96}" y="-100" width="56" height="54" fill="${RC.mustard}"/>`; return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)">${s}</g>`; },
  coffin(x, y, sc, k = 1, rot = 0) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc * E.back(cl(k))})" filter="url(#rRough)"><path d="M-56 -170 H56 L96 -84 L58 170 H-58 L-96 -84Z" fill="${RC.brown2}" stroke="${RC.ink}" stroke-width="9"/><path d="M-42 -148 H42 L74 -82 L44 148 H-44 L-74 -82Z" fill="none" stroke="${RC.mustard}" stroke-width="6"/><path d="M0 -110 V30 M-36 -66 H36" stroke="${RC.mustard}" stroke-width="13"/></g>`; },
  flower(x, y, sc, t, col, i) { let s = `<g transform="translate(${x} ${y}) scale(${sc}) rotate(${Math.sin(t * 2 + i) * 5})"><path d="M0 0 Q8 60 0 130" stroke="${RC.green}" stroke-width="10" fill="none"/><path d="M2 70 q40 -30 50 -4 q-26 22 -50 4Z" fill="${RC.green}"/>`; for (let j = 0; j < 6; j++) s += `<ellipse cx="0" cy="-26" rx="15" ry="26" fill="${col}" transform="rotate(${j * 60})"/>`; return s + `<circle r="14" fill="${RC.mustard}"/></g>`; },
  ship(x, y, sc, t) { const b = Math.sin(t * 1.5) * 6; let s = `<g transform="translate(${x} ${y + b}) rotate(${Math.sin(t * 1.2) * 1.4}) scale(${sc})"><g filter="url(#rRough)">` + Q.plume(-180, -300, 1, t, { dx: -190, h: 260 });
    for (let i = 0; i < 9; i++) s += Q.coal(-60 + i * 38, -24 - (i % 3) * 26 - (4 - Math.abs(i - 4)) * 10, 42, i + 1, { shine: .45, sw: 4 });
    s += `<rect x="-270" y="-130" width="170" height="130" fill="${RC.cream}"/><rect x="-250" y="-104" width="130" height="30" fill="${RC.navy}"/><rect x="-214" y="-290" width="70" height="165" fill="${RC.red}"/><rect x="-214" y="-290" width="70" height="30" fill="${RC.ink}"/><path d="M-340 -14 H370 L310 120 H-290Z" fill="${RC.red}"/><path d="M-340 -14 H370 L358 22 H-326Z" fill="${RC.ink}"/><rect x="320" y="-110" width="10" height="100" fill="${RC.ink}"/></g>`; return s + `</g>`; },
  sea(y, t) { let s = ''; for (let i = 0; i < 9; i++) { const yy = y + i * 74; let d = `M-20 ${yy}`; for (let x = -20; x <= 1100; x += 70) d += ` Q${x + 35} ${yy - 22 * Math.sin(t * (1.4 + i * .1) + x * .02 + i)} ${x + 70} ${yy}`; s += i ? `<path d="${d}" fill="none" stroke="${i % 2 ? RC.cream : RC.ink}" stroke-width="${i % 2 ? 5 : 11}" opacity="${i % 2 ? .35 : .8}"/>` : `<path d="${d} V1930 H-20Z" fill="${RC.navy}"/>`; } return `<g filter="url(#rRough)">${s}</g>`; },
  cross(x, y, r, k, w = 34) { if (k <= 0) return ''; const a = E.out(cl(k)), b = E.out(cl(k * 2 - 1)); return `<g stroke="${RC.red}" stroke-width="${w}" stroke-linecap="round" filter="url(#rInk)"><path d="M${x - r} ${y - r} L${x - r + 2 * r * a} ${y - r + 2 * r * a}"/>${k > .5 ? `<path d="M${x + r} ${y - r} L${x + r - 2 * r * b} ${y - r + 2 * r * b}"/>` : ''}</g>`; },
  arrow(x1, y1, x2, y2, k, col = RC.red, w = 30) { if (k <= 0) return ''; const a = E.out(cl(k)), ex = lerp(x1, x2, a), ey = lerp(y1, y2, a), g = Math.atan2(y2 - y1, x2 - x1) * 57.3; return `<g filter="url(#rRough)"><path d="M${x1} ${y1} L${ex} ${ey}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path transform="translate(${ex} ${ey}) rotate(${g})" d="M-10 ${-w * 1.6} L${w * 1.8} 0 L-10 ${w * 1.6}Z" fill="${col}"/></g>`; },
  snow(t, n = 40, col = RC.cream) { const R = rng(11); let s = ''; for (let i = 0; i < n; i++) { const x = R() * 1080, sp = 60 + R() * 80, y = (R() * 1500 + t * sp) % 1500 + 320; s += `<circle cx="${x + Math.sin(t + i) * 16}" cy="${y}" r="${4 + R() * 6}" fill="${col}" opacity=".85"/>`; } return s; },
  road(y, col = SOOT) { let s = `<rect x="0" y="${y}" width="1080" height="${1920 - y}" fill="${col}"/><rect x="0" y="${y - 6}" width="1080" height="14" fill="${RC.ink}"/>`; for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) s += `<ellipse cx="${i * 136 + (r % 2) * 66}" cy="${y + 60 + r * 82}" rx="54" ry="27" fill="${RC.ink}" opacity=".3"/>`; return `<g filter="url(#rRough)">${s}</g>`; },
};
const SCN = {
  // 0. 훅: 안개에 잠긴 런던 + 12,000명
  hook: (lt, t) => { const k = E.inOut(pr(lt, 0, 2.6));
    return P.paper(RC.mustard) + P.sunburst(560, 760, t, RC.paper, 24, .6) + P.sun(330, 700, 130) + Q.london(1180, { t, sc: .86, x: 600 }) + Q.road(1180)
      + Q.fog(1180 - 130 * k, 250, t, { op: .9, seed: 3, sp: 46 }) + Q.fog(980 - 180 * k, 170, t, { op: .62, seed: 4, sp: 60, col: RC.paper2 }) + Q.fog(1420, 300, t, { op: .8, seed: 5, sp: 30, col: FOG2 })
      + P.stamp('왜?', 380, 1510, k01(t, C.hook2 + .6, .3), -8, RC.red, 150); },
  year: (lt, t) => P.paper() + P.sunburst(540, 560, t, RC.mustard, 22, .55) + P.bigNum('1952', 540, 590, 270, k01(lt, .08), RC.red)
    + Q.london(1170, { t, sc: .62, x: 470 }) + Q.road(1170) + `<g filter="url(#rRough)">${Q.snow(t, 30, RC.navy)}</g>` + Q.fog(1330, 130, t, { op: .5, seed: 7 }) + Q.lamp(960, 1300, 1.05, t) + P.stamp('런던', 360, 1530, k01(t, C.year2, .35), -7, RC.cream, 110),
  // 2. 문을 열자 거리가 사라짐 (안에서 밖을 봄)
  door: (lt, t) => { const op = E.inOut(pr(lt, .25, 1.1)), gone = E.inOut(pr(t, C.door2 - .25, C.door2 + .7));
    let s = P.paper(RC.navy) + `<g filter="url(#rRough)">`; for (let i = 0; i < 12; i++) s += `<path d="M${i * 100} 340 V1300" stroke="${RC.ink}" stroke-width="16" opacity=".45"/>`;
    s += `<rect x="0" y="1300" width="1080" height="620" fill="${RC.brown}"/><path d="M0 1410 H1080 M0 1540 H1080 M0 1690 H1080" stroke="${RC.ink}" stroke-width="9"/><rect x="235" y="400" width="610" height="910" fill="${RC.cream}"/></g><clipPath id="dr"><rect x="270" y="435" width="540" height="865"/></clipPath><g clip-path="url(#dr)">`;
    s += P.paper(RC.paper2) + P.sun(690, 600, 70) + Q.london(1100, { t, sc: .5, x: 520 }) + Q.road(1100) + Q.lamp(370, 1200, 1, t, 1 - gone);
    s += `<rect width="1080" height="1920" fill="${FOG}" opacity="${gone * .86}"/>` + Q.fog(1150 - gone * 60, 260, t, { op: .4 + gone * .55, sp: 60 }) + Q.fog(760, 240, t, { op: gone * .85, sp: 50, seed: 4, col: RC.paper2 }) + Q.fog(560, 190, t, { op: gone * .85, sp: 40, seed: 5 }) + `</g>`;
    const w = 540 * (1 - op * .78); s += `<g filter="url(#rRough)"><path d="M270 435 L${270 + w} ${435 - op * 50} V${1300 + op * 70} L270 1300Z" fill="${RC.red}"/><path d="M${270 + w * .16} 500 L${270 + w * .84} ${500 - op * 34} V820 L${270 + w * .16} 820Z M${270 + w * .16} 890 H${270 + w * .84} V${1230 + op * 40} L${270 + w * .16} 1230Z" fill="${RC.brown}" opacity=".55"/><circle cx="${270 + w * .88}" cy="870" r="18" fill="${RC.mustard}"/></g>`;
    if (gone > .4) s += Q.fog(1370, 110, t, { op: (gone - .4) * .9, sp: 70, seed: 9 });
    return s + P.figure(430, 1620, .95, t, gone > .3 ? 'lift' : 'stand', 1, { hat: 'bowler' }) ; },
  // 3. 내려다본 다리: 발이 안 보임
  feet: (lt, t) => { const k = E.inOut(pr(t, C.feet2 - .5, C.feet2 + .3)); let s = P.paper(SOOT) + `<g filter="url(#rRough)">`;
    for (let r = 0; r < 16; r++) for (let i = 0; i < 8; i++) s += `<rect x="${i * 150 - (r % 2) * 74}" y="${330 + r * 100}" width="138" height="88" rx="16" fill="${r % 3 ? RC.brown2 : RC.brown}" opacity=".8"/>`;
    const sw = Math.sin(t * 3) * 10; [[-1, 380], [1, 660]].forEach(([d, x]) => { s += `<path d="M${x - 92} 330 L${x - 74 + sw * d} 900 H${x + 74 + sw * d} L${x + 92} 330Z" fill="${RC.navy}" stroke="${RC.cream}" stroke-width="7"/><path d="M${x} 340 L${x + sw * d} 890" stroke="${RC.ink}" stroke-width="10"/><path d="M${x - 70} 900 Q${x - 96} 1080 ${x - 20 + d * 14} 1130 Q${x + 60 + d * 14} 1130 ${x + 70} 900Z" fill="${COAL}" stroke="${RC.cream}" stroke-width="7"/><path d="M${x - 34} 940 h60 M${x - 34} 980 h60" stroke="${RC.cream}" stroke-width="8"/>`; });
    s += `<path d="M150 330 H930 L980 560 L760 500 L540 560 L320 500 L100 560Z" fill="${RC.ink}"/></g>`;
    s += Q.fog(1060, 330, t, { op: k, sp: 40, seed: 3 }) + Q.fog(860, 170, t, { op: k * .82, sp: 55, seed: 6, col: RC.paper2 }) + Q.fog(1400, 380, t, { op: .3 + k * .6, sp: 30, seed: 5, col: FOG2 });
    if (k > .5) s += [380, 660].map(x => `<path d="M${x - 66} 950 Q${x - 90} 1090 ${x} 1130 Q${x + 80} 1120 ${x + 66} 950" fill="none" stroke="${RC.red}" stroke-width="9" stroke-dasharray="24 18" opacity="${(k - .5) * 2}"/>`).join('') + T('?', 520, 1090, 190 * E.back(k01(t, C.feet2 + .1)), RC.red, { stroke: RC.cream, sw: 18 });
    return s; },
  bus: (lt, t) => { const st = E.out(pr(lt, 0, 1)), cr = k01(t, C.bus2, .4);
    return P.paper(FOG) + P.sunburst(540, 700, t, RC.paper2, 24, .4) + Q.london(1010, { t, sc: .6, x: 560, col: FOG2, lit: 0 }) + Q.road(1080) + Q.fog(950, 170, t, { op: .7, seed: 4, sp: 40 })
      + Q.bus(330 + 90 * st, 1130, 1, t, { light: 1 - cr * .4 }) + P.figure(930, 1140, 1.05, t, 'lift', -1, { hat: 'cap' }) + `<g transform="translate(868 825)">${Q.flame(0, 0, 60, 90, t, 2)}</g>`
      + (cr > 0 ? `<g transform="translate(${(1 - E.out(cr)) * -600} 0)">${Q.car(210, 1480, 1, RC.navy, 1)}${Q.car(560, 1600, 1.05, RC.green, 1)}</g>` : '')
      + Q.fog(1190, 80, t, { op: .55, seed: 8, sp: 50 }) + Q.fog(1660, 130, t, { op: .75, seed: 7, sp: 36 }) + Q.fog(590, 120, t, { op: .55, seed: 5, sp: 26, col: RC.paper2 }); },
  // 5. 문틈으로 들어오는 안개
  indoor: (lt, t) => { const k = E.out(pr(lt, .2, 2.2)); let s = P.paper(RC.red) + `<g filter="url(#rRough)">`; for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) s += `<path d="M${60 + i * 120} ${380 + j * 120} l16 24 l-16 24 l-16 -24Z" fill="${RC.mustard}" opacity=".45"/>`;
    s += `<rect x="0" y="1170" width="1080" height="750" fill="${RC.brown2}"/><rect x="0" y="1140" width="1080" height="36" fill="${RC.cream}"/><rect x="120" y="440" width="400" height="720" fill="${RC.cream}"/><rect x="155" y="475" width="330" height="665" fill="${RC.navy}"/><rect x="195" y="520" width="250" height="240" fill="${RC.ink}" opacity=".5"/><rect x="195" y="810" width="250" height="270" fill="${RC.ink}" opacity=".5"/><circle cx="445" cy="790" r="18" fill="${RC.mustard}"/>`;
    s += `<rect x="650" y="450" width="340" height="360" fill="${RC.cream}"/><rect x="678" y="478" width="284" height="304" fill="${FOG2}"/></g><clipPath id="wn"><rect x="678" y="478" width="284" height="304"/></clipPath><g clip-path="url(#wn)">${Q.fog(640, 170, t, { sp: 40, seed: 4 })}</g><path d="M820 478 V782 M678 630 H962" stroke="${RC.cream}" stroke-width="18"/>`;
    s += `<g filter="url(#rRough)"><path d="M620 1010 Q620 880 740 880 H880 Q990 880 990 1010 V1180 H620Z" fill="${RC.green}" stroke="${RC.ink}" stroke-width="8"/></g>` + P.figure(800, 1140, 1, t, 'lift', -1, { hat: 'none', col: RC.ink });
    // 문틈 흐름
    for (let i = 0; i < 16; i++) { const p = (t * .45 + i / 16) % 1, a = k * Math.min(1, p * 5) * (1 - p * .5); s += `<ellipse cx="${300 + (i % 5 - 2) * 60 + p * (i % 2 ? 420 : 120)}" cy="${1150 + p * 130 - (i % 3) * p * 160}" rx="${50 + p * 150}" ry="${24 + p * 66}" fill="${i % 2 ? FOG : RC.paper2}" opacity="${a * .85}"/>`; }
    for (let i = 0; i < 5; i++) { const p = (t * .35 + i / 5) % 1; s += `<path d="M${490 + p * 130} ${560 + i * 110} q50 -30 100 0 t100 0" stroke="${FOG}" stroke-width="${26 * (1 - p) + 6}" fill="none" stroke-linecap="round" opacity="${k * (1 - p)}"/>`; }
    return s + Q.fog(1480, 330, t, { op: k * .85, seed: 3, sp: 46 }) + Q.fog(1360, 110, t, { op: k * .7, seed: 6, sp: 60, col: RC.paper2 }); },
  // 6. 꽃과 관이 동남
  coffin: (lt, t) => { const f = t >= C.coffin2, c = t >= C.coffin3; let s = P.paper(RC.paper2) + P.sunburst(540, 700, t, RC.navy, 24, .18);
    if (!f) return s + P.bigNum('5일', 540, 900, 400, k01(lt, .05), RC.red) + Q.fog(1180, 170, t, { op: .8 }) + Q.fog(1480, 260, t, { op: .8, seed: 4, col: FOG2 });
    const shop = (y, name, col) => `<g filter="url(#rRough)"><rect x="70" y="${y}" width="940" height="310" fill="${RC.brown}"/><path d="M50 ${y} H1030 L1000 ${y + 70} H80Z" fill="${col}"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${110 + i * 190} ${y} h90 l-4 70 h-86Z" fill="${RC.cream}" opacity=".85"/>`).join('')}<rect x="100" y="${y + 272}" width="880" height="26" fill="${RC.mustard}"/></g><g filter="url(#rRough)"><rect x="390" y="${y - 44}" width="300" height="74" fill="${RC.ink}"/></g>${T(name, 540, y + 12, 52, RC.cream)}`;
    s += shop(440, '꽃집', RC.red); for (let i = 0; i < 6; i++) { const out = k01(t, C.coffin2 + .15 + i * .11, .25); if (out < 1) s += `<g opacity="${1 - out}" transform="translate(0 ${-out * 60})">${Q.flower(180 + i * 144, 590, .9, t, i % 2 ? RC.red : RC.cream, i)}</g>`; }
    s += P.stamp('품절', 540, 645, k01(t, C.coffin2 + .75, .25), -8, RC.cream, 110);
    const k = k01(t, C.coffin3 - .05, .35); if (k > 0) { s += `<g transform="translate(0 ${(1 - E.out(k)) * 500})">` + shop(825, '장의사', RC.navy); for (let i = 0; i < 5; i++) { const out = k01(t, C.coffin3 + .3 + i * .12, .25); if (out < 1) s += `<g opacity="${1 - out}" transform="translate(${out * 60} 0)">${Q.coffin(200 + i * 170, 995, .5)}</g>`; } s += P.stamp('품절', 540, 1030, k01(t, C.coffin3 + 1.0, .25), -8, RC.cream, 110) + `</g>`; }
    return s + Q.road(1330) + Q.fog(1400, 120, t, { op: .8, seed: 3, sp: 30 }) + Q.fog(1640, 190, t, { op: .7, seed: 4, sp: 26, col: FOG2 }); },
  // 7. 4,000 → 12,000
  toll: (lt, t) => { const b = k01(t, C.toll2 + .25, .5); let s = P.paper(RC.ink) + P.sunburst(540, 700, t, RC.navy, 24, .9);
    s += P.bigNum('4,000명', 540, lerp(700, 520, E.out(b)), lerp(210, 110, E.out(b)), k01(lt, .25), RC.mustard);
    if (b > 0) s += P.bigNum(count(t, C.toll2 + .25, C.toll2 + 1.2, 4000, 12000).replace(/\.\d+/, '') + '명', 540, 760, 210, b, RC.red);
    const R = rng(6); for (let r = 0; r < 3; r++) { const on = r === 0 ? k01(lt, .2, .5) : k01(t, C.toll2 + .2 + r * .22, .4); if (on <= 0) continue; for (let i = 0; i < 9; i++) s += `<g transform="translate(${60 + i * 120} ${940 + r * 92}) scale(${E.back(on) * .62})" filter="url(#rRough)"><path d="M-50 70 V-20 Q-50 -72 0 -72 Q50 -72 50 -20 V70Z" fill="${r ? RC.red : RC.mustard}" stroke="${RC.cream}" stroke-width="5"/><path d="M0 -46 V20 M-24 -20 H24" stroke="${RC.ink}" stroke-width="12"/></g>`; }
    if (b > 0) s += P.stamp('나중 추정', 360, 1500, k01(t, C.toll2 + .6, .3), -7, RC.cream, 84); else s += P.stamp('그때만', 360, 1500, k01(lt, .4, .3), -7, RC.cream, 84);
    return s + Q.fog(1680, 150, t, { op: .35, seed: 4, sp: 30, col: FOG2 }); },
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  // 9. 안개 용의자 사진 → X
  notfog: (lt, t) => { const k = E.back(k01(lt, .05, .35)); let s = P.paper(RC.navy) + P.sunburst(540, 780, t, '#2b4470', 24, 1);
    s += `<g transform="translate(540 765) rotate(${-4 + Math.sin(t * 1.5)}) scale(${k * .94})"><g filter="url(#rRough)"><rect x="-340" y="-370" width="700" height="790" fill="#000" opacity=".3"/><rect x="-350" y="-390" width="700" height="780" fill="${RC.cream}"/><rect x="-300" y="-340" width="600" height="560" fill="${RC.mustard}"/>${[0, 1, 2, 3, 4].map(i => `<path d="M-300 ${-260 + i * 100} H300" stroke="${RC.brown2}" stroke-width="6" opacity=".5"/>`).join('')}</g>`;
    const b = Math.sin(t * 2.4) * 8; s += `<g transform="translate(0 ${-40 + b})" filter="url(#rRough)"><path d="M-210 120 Q-270 20 -170 -20 Q-170 -140 -50 -130 Q10 -210 100 -140 Q210 -140 190 -20 Q270 30 200 120 Q100 170 0 130 Q-110 170 -210 120Z" fill="${RC.paper}" stroke="${RC.ink}" stroke-width="10"/><circle cx="-60" cy="-10" r="17" fill="${RC.ink}"/><circle cx="60" cy="-10" r="17" fill="${RC.ink}"/><path d="M-84 -50 l44 14 M84 -50 l-44 14" stroke="${RC.ink}" stroke-width="10" stroke-linecap="round"/><path d="M-40 62 q40 -30 80 0" fill="none" stroke="${RC.ink}" stroke-width="10" stroke-linecap="round"/></g>` + T('용의자: 안개', 0, 320, 72, RC.ink) + `</g>`;
    return s + Q.cross(540, 725, 240, k01(t, C.notfog2 + .1, .45), 54) + P.stamp('범인 아님', 380, 1500, k01(t, C.notfog2 + .55, .3), -7, RC.mustard, 92) + Q.fog(1680, 130, t, { op: .5, seed: 4, sp: 30 }); },
  // 10. 뚜껑처럼 덮인 공기 아래 연기가 갇힘
  smoke: (lt, t) => { const k = E.out(pr(lt, .1, 1.6)); let s = P.paper(RC.mustard) + P.sunburst(540, 430, t, RC.paper, 24, .7) + P.sun(840, 500, 70);
    s += `<g filter="url(#rRough)">`; for (let i = 0; i < 30; i++) { const R = (i * 73) % 100 / 100, x = (i * 157 + t * 24 * (i % 2 ? 1 : -1) + 2400) % 1240 - 80; s += `<circle cx="${x}" cy="${1010 - k * (R * 300) + Math.sin(t + i) * 8}" r="${70 + (i % 4) * 22}" fill="${i % 3 ? COAL2 : SOOT}" opacity="${.35 + k * .4}"/>`; } s += `</g>`;
    s += Q.terrace(1170, t, { n: 5, h: 170, smoke: .7 });
    // 안개 뚜껑
    s += Q.fog(640, 130, t, { op: 1, seed: 4, sp: 14, col: RC.paper }) + `<g filter="url(#rRough)"><rect x="-10" y="684" width="1100" height="16" fill="${RC.navy}"/></g>` + T('안개 뚜껑', 540, 664, 66, RC.navy);
    for (let i = 0; i < 4; i++) { const p = (t * .8 + i * .25) % 1, x = 150 + i * 255; s += `<path d="M${x} ${900 - p * 130} l-34 44 M${x} ${900 - p * 130} l34 44" stroke="${RC.cream}" stroke-width="16" stroke-linecap="round" opacity="${1 - p}"/>`; }
    return s + Q.road(1180) + P.stamp('석탄 연기', 390, 1510, k01(t, C.smoke2 + .15, .3), -7, RC.cream, 100); },
  // 11. 공장 → 집집마다
  hearth: (lt, t) => { const k = E.inOut(pr(t, C.hearth2 - .3, C.hearth2 + .25)); let s = P.paper() + P.sunburst(540, 640, t, RC.mustard, 24, .6);
    s += `<g transform="translate(${-k * 1100} 0)">${Q.factory(540, 1140, 1.45, t, .9)}${Q.road(1140)}${P.stamp('공장만?', 360, 1500, k01(lt, .5, .3), -7, RC.cream, 100)}</g>`;
    if (k > 0) s += `<g transform="translate(${(1 - k) * 1100} 0)">${Q.terrace(1140, t, { n: 4, h: 420, smoke: 1 })}${Q.road(1140)}<g transform="translate(350 1640)">${Q.hearth(0, 0, .72, t)}</g></g>`;
    return s; },
  // 12. 추워서 석탄을 더
  cold: (lt, t) => { const add = t - C.cold2, f = .7 + .5 * E.out(pr(add, .2, 1.4)); let s = P.paper(RC.navy) + `<g filter="url(#rRough)">`; for (let i = 0; i < 10; i++) s += `<rect x="${i * 110}" y="330" width="55" height="850" fill="#2b4470" opacity=".7"/>`;
    s += `<rect x="40" y="430" width="300" height="350" fill="${RC.cream}"/><rect x="66" y="456" width="248" height="298" fill="${RC.ink}"/></g><clipPath id="cw"><rect x="66" y="456" width="248" height="298"/></clipPath><g clip-path="url(#cw)">${Q.snow(t * 1.6, 70)}</g><path d="M190 456 V754 M66 605 H314" stroke="${RC.cream}" stroke-width="16"/>`;
    s += `<g filter="url(#rRough)"><rect x="0" y="1170" width="1080" height="750" fill="${RC.brown2}"/><ellipse cx="540" cy="1420" rx="470" ry="150" fill="${RC.red}"/><ellipse cx="540" cy="1420" rx="400" ry="115" fill="none" stroke="${RC.mustard}" stroke-width="10"/></g>`;
    s += `<circle cx="680" cy="1010" r="${330 + Math.sin(t * 7) * 10}" fill="${RC.mustard}" opacity="${.16 * f}"/>` + Q.hearth(690, 1180, 1.12, t, { fire: f });
    const sh = Math.sin(t * 34) * 4 * (add < 0 ? 1 : .2); s += P.figure(240 + sh, 1150, 1.45, t, add > 0 ? 'point' : 'stand', 1, { hat: 'cap', col: RC.ink });
    if (add > 0) for (let i = 0; i < 4; i++) { const p = (add - i * .38) / .5; if (p > 0 && p < 1) s += `<g filter="url(#rRough)">${Q.coal(lerp(450, 690, p), lerp(830, 1100, p) - Math.sin(p * 3.14) * 130, 46, i + 3, { rot: p * 4 })}</g>`; }
    if (add < 0) s += T('덜덜…', 250, 1350, 70, RC.cream, { stroke: RC.ink, sw: 10, op: k01(lt, .1, .2) });
    s += `<g filter="url(#rRough)"><path d="M190 1430 H510 L470 1610 H230Z" fill="${RC.ink}" stroke="${RC.cream}" stroke-width="8"/>${[0, 1, 2, 3, 4].map(i => Q.coal(240 + i * 56, 1420 - (i % 2) * 26, 44, i + 6)).join('')}</g>`;
    return s; },
  // 13. 더러운 석탄 큼직하게
  dirty: (lt, t) => { const k = k01(t, C.dirty2, .4); let s = P.paper(k > 0 ? FOG2 : RC.paper) + P.sunburst(540, 770, t, k > 0 ? SOOT : RC.mustard, 24, .55);
    s += `<g filter="url(#rRough)">` + (k > 0 ? Q.plume(330, 640, 1.5, t, { h: 270, dx: -120, op: .8 }) + Q.plume(540, 560, 1.7, t + .4, { h: 200, dx: 20, op: .8 }) + Q.plume(760, 640, 1.5, t + .2, { h: 270, dx: 140, op: .8 }) : '') + Q.coal(540, 830 + Math.sin(t * 2) * 8, 290 * E.back(k01(lt, .05, .4)), 4, { rot: .3 + Math.sin(t) * .04 }) + `</g>`;
    if (k > 0) { const R = rng(5); s += `<g filter="url(#rRough)">`; for (let i = 0; i < 22; i++) { const p = (t * .5 + R()) % 1; s += `<circle cx="${120 + R() * 840}" cy="${820 + p * 360}" r="${6 + R() * 14}" fill="${COAL}" opacity="${1 - p}"/>`; } s += `</g>`; }
    return s + P.stamp(k > 0 ? '연기 가득!' : '이 석탄', 380, 1510, k > 0 ? k01(t, C.dirty2 + .35, .3) : k01(lt, .4, .3), -7, k > 0 ? RC.cream : RC.navy, 100) + Q.fog(1690, 130, t, { op: .5 * k, seed: 4, col: COAL2 }); },
  // 14. 전쟁 빚 청구서
  debt: (lt, t) => { const k = E.back(k01(lt, .02, .35)); let s = P.paper(RC.red) + P.sunburst(540, 760, t, '#d24a3a', 24, 1);
    s += `<g transform="translate(540 780) rotate(${-3 + Math.sin(t * 2) * 1.2}) scale(${k})"><g filter="url(#rRough)"><rect x="-300" y="-390" width="620" height="800" fill="#000" opacity=".3"/><path d="M-310 -400 H310 V380 l-52 -34 l-52 34 l-52 -34 l-52 34 l-52 -34 l-52 34 l-52 -34 l-52 34 l-52 -34 l-52 34 l-50 -34 l-50 34Z" fill="${RC.cream}"/><rect x="-260" y="-260" width="520" height="8" fill="${RC.ink}"/></g>` + T('전쟁 빚', 0, -290, 104, RC.red);
    for (let i = 0; i < 4; i++) { const a = k01(lt, .25 + i * .13, .2); s += `<rect x="-250" y="${-200 + i * 84}" width="${270 * a}" height="26" fill="${RC.ink}" opacity=".5"/><rect x="110" y="${-200 + i * 84}" width="${140 * a}" height="26" fill="${RC.ink}" opacity=".8"/>`; }
    s += P.stamp('갚으시오', 0, 220, k01(lt, .75, .25), -8, RC.red, 96) + `</g>`;
    for (let i = 0; i < 7; i++) { const p = cl((lt - .3 - i * .09) / .5); if (p > 0) s += `<g transform="translate(${130 + (i % 4) * 130 + (i > 3 ? 60 : 0)} ${lerp(1250, 1610 - (i > 3 ? 100 : 0), E.out(p))})" filter="url(#rRough)"><circle r="62" fill="${RC.mustard}" stroke="${RC.ink}" stroke-width="8"/>${T('£', 0, 26, 72, RC.ink)}</g>`; }
    return s; },
  // 15. 좋은 석탄은 배로 외국에
  export: (lt, t) => P.paper(RC.paper2) + P.sunburst(760, 560, t, RC.mustard, 24, .6) + P.sun(820, 570, 110) + Q.ship(330 + E.inOut(pr(lt, .2, 2.6)) * 320, 1010, 1.15, t) + Q.sea(1110, t)
    + `<g transform="translate(330 590) scale(${E.back(k01(lt, .35, .35))})"><g filter="url(#rRough)"><path d="M-210 -80 H210 V70 H60 L20 140 L-10 70 H-210Z" fill="${RC.cream}" stroke="${RC.ink}" stroke-width="9"/></g>${T('연기 적음', 0, 20, 78, RC.navy)}</g>`
    + Q.arrow(130, 1400, 560, 1400, k01(t, C.export2 - .1, .5), RC.mustard, 34) + P.stamp('수출', 360, 1590, k01(t, C.export2 + .05, .3), -6, RC.cream, 120),
  // 16. 싸구려 석탄 광고판
  ad: (lt, t) => { const k = E.back(k01(t, C.ad2 - .25, .4)); let s = P.paper(FOG) + P.sunburst(540, 720, t, RC.paper2, 24, .5) + Q.london(1170, { t, sc: .6, x: 300, col: FOG2, lit: 0 }) + Q.road(1170);
    s += `<g filter="url(#rRough)"><rect x="200" y="900" width="34" height="300" fill="${RC.brown}"/><rect x="846" y="900" width="34" height="300" fill="${RC.brown}"/><rect x="90" y="410" width="900" height="630" fill="${RC.ink}"/><rect x="116" y="436" width="848" height="578" fill="${RC.red}"/></g><clipPath id="ab"><rect x="116" y="436" width="848" height="578"/></clipPath>`;
    s += `<g clip-path="url(#ab)" opacity="${cl(k)}">` + P.sunburst(540, 800, t * 2, '#d95140', 20, 1) + `<g transform="translate(540 850) scale(${k})" filter="url(#rRough)">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => Q.coal(-280 + i * 70, 90 - (4 - Math.abs(i - 4)) * 30 + (i % 2) * 34, 78, i + 2)).join('')}</g></g>`;
    s += `<g transform="translate(540 590) scale(${k})">${T('싸구려 석탄', 0, 0, 132, RC.cream, { stroke: RC.ink, sw: 16 })}</g>` + `<g transform="translate(540 700) scale(${E.back(k01(t, C.ad2 + .45, .35))})">${T('마음껏 사세요!', 0, 10, 88, RC.mustard, { stroke: RC.ink, sw: 14 })}</g>`;
    if (t < C.ad2 - .2) s += T('국민 여러분!', 540, 760, 130 * E.back(k01(lt, .1, .3)), RC.cream, { stroke: RC.ink, sw: 16 });
    [140, 330, 520, 690].forEach((x, i) => s += P.figure(x + Math.sin(t * 1.4 + i) * 6, 1590 + (i % 2) * 40, 1.05, t + i, i % 2 ? 'lift' : 'point', 1, { hat: ['cap', 'bowler', 'cap', 'top'][i], col: i % 2 ? RC.ink : RC.navy }));
    return s + Q.fog(1690, 110, t, { op: .7, seed: 4, sp: 30 }); },
  // 17. 안개 걷히고 거대한 석탄
  outro: (lt, t) => { const r = E.inOut(pr(t, C.outro2, C.outro3 + .15)), f = k01(t, C.outro3 + .05, .4); let s = P.paper(f > 0 ? RC.mustard : RC.paper2) + P.sunburst(540, 760, t, f > 0 ? RC.red : RC.mustard, 24, .6);
    const y = lerp(700, 660, f); s += `<g filter="url(#rRough)" opacity="${.25 + .75 * r}">${Q.coal(540, y + Math.sin(t * 2) * 6, 300 + 30 * E.back(f), 4, { rot: .3 })}</g>`;
    s += Q.london(1180, { t, sc: .5, x: 540 }) + Q.road(1180);
    s += `<g transform="translate(${-r * 1200} 0)">${Q.fog(620, 280, t, { seed: 3, op: .95 })}${Q.fog(1000, 200, t, { seed: 5, op: .85 })}</g><g transform="translate(${r * 1200} 0)">${Q.fog(820, 270, t, { seed: 4, op: .95, col: RC.paper })}</g>`;
    if (t < C.outro3) s += Q.cross(540, 740, 200, k01(t, C.outro2 + .2, .4), 46) + (t < C.outro2 ? '' : P.stamp('안개', 340, 1500, k01(t, C.outro2 + .1, .3), -7, RC.cream, 110));
    if (f > 0) s += `<g transform="translate(540 ${y + 10}) rotate(-6) scale(${E.back(f)})"><g filter="url(#rRough)"><rect x="-250" y="-78" width="500" height="150" fill="${RC.cream}" stroke="${RC.red}" stroke-width="12"/></g>${T('팔고 남은 것', 0, 26, 82, RC.red)}</g>` + P.stamp('범인은 석탄', 380, 1510, k01(t, C.outro3 + .6, .3), -7, RC.mustard, 96);
    return s; },
  // 18. 질문 카드
  ask: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 860, t, RC.mustard, 24, .5); const a = k01(t, C.ask2, .4), b = k01(t, C.ask3, .4);
    const card = (x, r, col, k, warm, label) => k <= 0 ? '' : `<g transform="translate(${x} 850) rotate(${r}) scale(${E.back(k)})"><g filter="url(#rRough)"><rect x="-215" y="-280" width="430" height="550" fill="${col}"/><rect x="-195" y="-260" width="390" height="510" fill="none" stroke="${RC.cream}" stroke-width="5"/></g>${warm ? Q.hearth(0, 120, .58, t) : `<g transform="translate(${Math.sin(t * 30) * 3} 0)">${P.figure(-10, 70, 1.02, t, 'stand', 1, { hat: 'cap', col: RC.ink })}</g>` + [[-130, -190], [120, -150], [-140, -20], [140, 40], [90, -220], [-110, 80]].map(([x, y], i) => `<g transform="translate(${x} ${y + Math.sin(t * 2 + i) * 10}) rotate(${t * 30 + i * 20})" stroke="${RC.cream}" stroke-width="7" stroke-linecap="round"><path d="M-22 0 H22 M-11 -19 L11 19 M11 -19 L-11 19"/></g>`).join('')}${T(label, 0, 222, 62, RC.cream)}</g>`;
    s += card(285, -4, RC.navy, a, 0, '춥게 버틴다') + card(795, 4, RC.brown2, b, 1, '그냥 땐다');
    if (b > 0) s += T('VS', 540, 870, 96, RC.mustard, { stroke: RC.ink, sw: 14, op: cl(b) });
    s += T('여러분이라면?', 540, 520, 80, RC.navy, { op: cl(lt * 3) });
    return s + Q.terrace(1690, t, { n: 5, h: 190, smoke: .55 }) + Q.road(1690) + Q.fog(1720, 100, t, { op: .6, seed: 4, sp: 30 }); },
};
