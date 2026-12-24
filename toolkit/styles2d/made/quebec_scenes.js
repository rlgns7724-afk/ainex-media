// 1907 퀘벡 다리 붕괴 — 늘린 다리, 다시 하지 않은 무게 계산 (레트로 포스터)
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '1907 퀘벡 다리 붕괴', TOPIC = '세계 최장 다리 붕괴의 진짜 원인', SOURCE = '출처: 캐나다 백과사전, STRUCTURE, ENR, Engineers Ireland';
const TAGS = { city: '1907년 캐나다', bridge: '세계 최장 캔틸레버 다리', bend: '아래쪽 강철 뼈대', wire: '전보', day: '1907년 8월 29일', fall: '오후 5시 무렵', toll: '86명 중', plan: '처음 설계', longer: '설계 변경', heavy: '길이와 무게', ruler: '쉽게 말하면', nocalc: '빠진 한 가지', snap: '계산 vs 실제', outro: '75명을 삼킨 것', ask: '' };
const MASCOT = { hook: 'shock', city: 'idle', bridge: 'idle', bend: 'think', wire: 'shock', day: 'think', fall: 'shock', toll: 'think', but: 'shock', plan: 'point', longer: 'point', heavy: 'think', ruler: 'point', nocalc: 'shock', snap: 'shock', outro: 'point', ask: 'think' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
const g = (x, y, sc, s, rot = 0, f = 1) => sc <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" ${f ? 'filter="url(#rRough)"' : ''}>${s}</g>`;
const OL = `stroke="${RC.ink}" stroke-width="8" stroke-linejoin="round"`;
const bgSun = (t, cx, cy, a = RC.paper, b = RC.mustard, op = .55) => P.paper(a) + P.sunburst(cx, cy, t, b, 24, op);
const lab = (s, x, y, size = 44, col = RC.cream, bg = RC.navy, k = 1) => { if (k <= 0) return ''; const w = textW(s, size) + 50;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><rect x="${-w / 2}" y="${-size * .9}" width="${w}" height="${size * 1.45}" fill="${bg}"/></g>${T(s, 0, size * .2, size, col)}</g>`; };
const rel = (a, b) => C[a] - C[b];

const S = {
  // 트러스 팔: 교각(0,0)에서 dir 방향으로 길이 L, 교각 쪽 높이 H, 끝 쪽 높이 H*.3
  arm(L, H, dir, col = RC.navy, w = 7, built = 1) { const n = Math.max(2, Math.round(8 * built)), LL = L * built; let s = '';
    const top = u => -H * (1 - .7 * u * built);
    const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([dir * LL * u, top(u)]); }
    s += `<path d="M0 0 L${dir * LL} 0" stroke="${col}" stroke-width="${w * 1.8}"/>`;
    s += `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="${w * 1.6}"/>`;
    for (let i = 0; i <= n; i++) { const [x, y] = pts[i]; s += `<path d="M${x} 0 L${x} ${y}" stroke="${col}" stroke-width="${w}"/>`;
      if (i < n) { const [x2, y2] = pts[i + 1]; s += `<path d="M${x} ${y} L${x2} 0 M${x} 0 L${x2} ${y2}" stroke="${col}" stroke-width="${w * .6}"/>`; } }
    return s; },
  // 교각 (돌 받침)
  pier(x, y, h, col = RC.brown2) { return `<path d="M${x - 46} ${y} L${x + 46} ${y} L${x + 60} ${y + h} L${x - 60} ${y + h}Z" fill="${col}" ${OL}/><path d="M${x - 50} ${y + h * .4} L${x + 50} ${y + h * .4}" stroke="${RC.ink}" stroke-width="4" opacity=".5"/>`; },
  // 캔틸레버 다리. o.fall: 왼쪽 절반 추락 0~1
  bridge(cx, y, sc, t, o = {}) { o = Object.assign({ D: 230, A: 250, Cl: 210, H: 230, built: 1, fall: 0, col: RC.navy, pierH: 220, sag: 0 }, o);
    const half = (dir) => `<g transform="translate(${cx + dir * o.D} 0)">${S.arm(o.A, o.H, dir, o.col)}${S.arm(o.Cl, o.H, -dir, o.col, 7, o.built)}</g>`;
    const left = `<g transform="translate(0 ${o.fall * o.fall * 520}) rotate(${o.fall * 22} ${cx - o.D} 0)">${half(-1)}</g>`;
    const right = half(1);
    let s = `<g transform="translate(0 ${y}) scale(1)">`;
    s += S.pier(cx - o.D, 0, o.pierH) + S.pier(cx + o.D, 0, o.pierH);
    s += `<g transform="rotate(${o.sag} ${cx - o.D} 0)">${left}</g>` + right + '</g>';
    return `<g transform="translate(${cx} ${y}) scale(${sc}) translate(${-cx} ${-y})" filter="url(#rRough)">${s}</g>`; },
  river(y, t, col = RC.navy, h = 1920) { let d = `M-20 ${y}`; for (let x = -20; x <= 1100; x += 60) d += ` Q${x + 30} ${y - 14 * Math.sin(t * 2 + x * .02)} ${x + 60} ${y}`;
    return `<g filter="url(#rRough)"><path d="${d} L1100 ${h} L-20 ${h}Z" fill="${col}"/><path d="${d} L1100 ${h} L-20 ${h}Z" fill="url(#rHtC)" opacity=".18"/></g>`; },
  banks(y, col = RC.brown2) { return `<g filter="url(#rRough)"><path d="M-20 ${y - 30} L140 ${y - 30} L220 ${y + 200} L-20 ${y + 200}Z" fill="${col}" ${OL}/><path d="M1100 ${y - 30} L940 ${y - 30} L860 ${y + 200} L1100 ${y + 200}Z" fill="${col}" ${OL}/></g>`; },
  // 큰 강철 부재(아래쪽 뼈대) 클로즈업. bend 0~1, crack 0~1
  chord(x, y, w, bend, crack = 0, col = RC.navy) { const b = bend * 60; let s = '';
    const yAt = u => -b * Math.sin(Math.PI * u);
    const N = 14; let top = '', bot = '';
    for (let i = 0; i <= N; i++) { const u = i / N, xx = -w / 2 + w * u, yy = yAt(u); top += (i ? 'L' : 'M') + xx.toFixed(1) + ' ' + (yy - 70).toFixed(1) + ' '; bot = 'L' + xx.toFixed(1) + ' ' + (yy + 70).toFixed(1) + ' ' + bot; }
    const body = `<path d="${top} ${bot.replace(/^L/, 'L')}Z" fill="${col}" ${OL}/>`;
    let lat = ''; for (let i = 0; i < N; i++) { const u = i / N, u2 = (i + 1) / N, x1 = -w / 2 + w * u, x2 = -w / 2 + w * u2;
      lat += `<path d="M${x1} ${yAt(u) - 50} L${x2} ${yAt(u2) + 50} M${x1} ${yAt(u) + 50} L${x2} ${yAt(u2) - 50}" stroke="${RC.mustard}" stroke-width="6" opacity=".85"/>`;
      lat += `<circle cx="${x1}" cy="${yAt(u) - 58}" r="6" fill="${RC.cream}"/><circle cx="${x1}" cy="${yAt(u) + 58}" r="6" fill="${RC.cream}"/>`; }
    if (crack > 0) { const k = E.out(crack);
      const L = `<g transform="translate(${-k * 30} ${k * 50}) rotate(${-k * 14})"><clipPath id="cL"><rect x="${-w / 2 - 20}" y="-300" width="${w / 2 + 20}" height="600"/></clipPath><g clip-path="url(#cL)">${body}${lat}</g></g>`;
      const R = `<g transform="translate(${k * 30} ${k * 50}) rotate(${k * 14})"><clipPath id="cR"><rect x="0" y="-300" width="${w / 2 + 20}" height="600"/></clipPath><g clip-path="url(#cR)">${body}${lat}</g></g>`;
      s = L + R; for (let i = 0; i < 8; i++) { const a = i * .8 + 1, r = 40 + k * 160; s += `<path d="M0 0 L${Math.cos(a) * r} ${Math.sin(a) * r - 40}" stroke="${RC.mustard}" stroke-width="${8 - i * .6}" opacity="${1 - k * .6}"/>`; }
    } else s = body + lat;
    return `<g transform="translate(${x} ${y})" filter="url(#rRough)">${s}</g>`; },
  telegram(x, y, sc, l1, l2, rot = -4, k = 1) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc * E.back(cl(k))})" filter="url(#rRough)"><rect x="-250" y="-140" width="510" height="290" fill="#000" opacity=".25"/><rect x="-260" y="-150" width="510" height="290" fill="${RC.cream}" ${OL}/>
    <rect x="-260" y="-150" width="510" height="62" fill="${RC.mustard}"/>${T('전 보', -5, -104, 40, RC.ink, { ls: 10 })}${T(l1, -5, -10, 44, RC.ink)}${T(l2, -5, 70, 48, RC.red)}</g>`; },
  pole(x, y, sc) { return g(x, y, sc, `<rect x="-14" y="-520" width="28" height="520" fill="${RC.brown2}" ${OL}/><rect x="-90" y="-500" width="180" height="22" fill="${RC.brown2}" ${OL}/>${[-70, -24, 24, 70].map(xx => `<circle cx="${xx}" cy="-506" r="10" fill="${RC.mustard}"/>`).join('')}`); },
  crane(x, y, sc, t) { const a = Math.sin(t * .8) * 8; return g(x, y, sc, `<rect x="-12" y="-260" width="24" height="260" fill="${RC.red}" ${OL}/><g transform="rotate(${a} 0 -250)"><rect x="-40" y="-262" width="260" height="20" fill="${RC.red}" ${OL}/><path d="M200 -242 L200 ${-160 + Math.sin(t * 2) * 12}" stroke="${RC.ink}" stroke-width="5"/><rect x="186" y="${-160 + Math.sin(t * 2) * 12}" width="28" height="18" fill="${RC.ink}"/></g>`); },
  splash(x, y, k, sc = 1) { if (k <= 0 || k >= 1) return ''; let s = ''; const R = rng(9);
    for (let i = 0; i < 14; i++) { const a = -Math.PI * (.1 + .8 * R()), v = 200 + 260 * R(), xx = Math.cos(a) * v * k, yy = Math.sin(a) * v * k + 500 * k * k;
      s += `<circle cx="${xx}" cy="${yy}" r="${(16 + 18 * R()) * (1 - k * .6)}" fill="${RC.cream}"/>`; }
    return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)">${s}</g>`; },
  person(x, y, sc, col = RC.navy) { return `<g transform="translate(${x} ${y}) scale(${sc})"><circle cy="-62" r="16" fill="${col}"/><path d="M-18 -42 L18 -42 L22 0 L-22 0Z" fill="${col}"/><rect x="-20" y="-82" width="40" height="10" fill="${RC.red}"/></g>`; },
  sheet(x, y, w, h, rot, k, inner) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${E.back(cl(k))})" filter="url(#rRough)"><rect x="${-w / 2 + 12}" y="${-h / 2 + 12}" width="${w}" height="${h}" fill="#000" opacity=".25"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${RC.cream}" ${OL}/>${Array.from({ length: Math.floor(h / 70) }, (_, i) => `<path d="M${-w / 2 + 30} ${-h / 2 + 80 + i * 70} L${w / 2 - 30} ${-h / 2 + 80 + i * 70}" stroke="${RC.navy}" stroke-width="2" opacity=".25"/>`).join('')}${inner}</g>`; },
  dim(x1, x2, y, label, k = 1, col = RC.red, size = 64) { if (k <= 0) return ''; const xm = (x1 + x2) / 2;
    return `<g opacity="${cl(k * 2)}"><path d="M${x1} ${y} L${x2} ${y}" stroke="${col}" stroke-width="8"/><path d="M${x1} ${y - 30} L${x1} ${y + 30} M${x2} ${y - 30} L${x2} ${y + 30}" stroke="${col}" stroke-width="8"/><path d="M${x1 + 30} ${y - 18} L${x1} ${y} L${x1 + 30} ${y + 18} M${x2 - 30} ${y - 18} L${x2} ${y} L${x2 - 30} ${y + 18}" fill="none" stroke="${col}" stroke-width="8"/></g>` + lab(label, xm, y - 60, size, RC.cream, col, k * 1.4); },
  coin(x, y, r, t) { return g(x, y, 1, `<circle r="${r}" fill="${RC.mustard}" ${OL}/><circle r="${r * .7}" fill="none" stroke="${RC.brown2}" stroke-width="5"/>${T('$', 0, r * .35, r, RC.brown2)}`, Math.sin(t * 3) * 10); },
  clock(x, y, r, t) { return g(x, y, 1, `<circle r="${r}" fill="${RC.cream}" ${OL}/><path d="M0 0 L0 ${-r * .7}" stroke="${RC.ink}" stroke-width="8" transform="rotate(${t * 200})"/><path d="M0 0 L${r * .5} 0" stroke="${RC.red}" stroke-width="8" transform="rotate(${t * 30})"/>`); },
  // 자 (테이블 끝에서 ext만큼 나옴, 끝이 처짐)
  ruler(x0, y, ext, sag, col = RC.mustard) { const L = 200 + ext, n = 16; let top = '', bot = '';
    for (let i = 0; i <= n; i++) { const u = i / n, xx = x0 - 200 + L * u, over = Math.max(0, xx - x0) / Math.max(1, ext), yy = sag * over * over; top += (i ? 'L' : 'M') + xx.toFixed(1) + ' ' + (yy - 22).toFixed(1) + ' '; bot = 'L' + xx.toFixed(1) + ' ' + (yy + 22).toFixed(1) + ' ' + bot; }
    let ticks = ''; for (let xx = x0 - 190; xx < x0 - 200 + L; xx += 40) { const over = Math.max(0, xx - x0) / Math.max(1, ext), yy = sag * over * over; ticks += `<path d="M${xx} ${yy - 22} L${xx} ${yy - 22 + ((xx - x0) % 120 ? 14 : 26)}" stroke="${RC.ink}" stroke-width="4"/>`; }
    return `<g transform="translate(0 ${y})" filter="url(#rRough)"><path d="${top} ${bot}Z" fill="${col}" ${OL}/>${ticks}</g>`; },
  scale(x, y, tilt, lw, rw, t) { const a = tilt * 14; return `<g transform="translate(${x} ${y})" filter="url(#rRough)"><path d="M-80 260 L80 260 L20 0 L-20 0Z" fill="${RC.brown2}" ${OL}/>
    <g transform="rotate(${a})"><rect x="-360" y="-16" width="720" height="32" fill="${RC.navy}" ${OL}/>
    <g transform="translate(-320 0) rotate(${-a})"><path d="M0 0 L-90 160 M0 0 L90 160" stroke="${RC.ink}" stroke-width="5"/><path d="M-130 160 L130 160 L100 190 L-100 190Z" fill="${RC.mustard}" ${OL}/>${lw}</g>
    <g transform="translate(320 0) rotate(${-a})"><path d="M0 0 L-90 160 M0 0 L90 160" stroke="${RC.ink}" stroke-width="5"/><path d="M-130 160 L130 160 L100 190 L-100 190Z" fill="${RC.mustard}" ${OL}/>${rw}</g></g><circle r="20" fill="${RC.red}" ${OL}/></g>`; },
  miniBridge(L, col) { return `<g transform="translate(0 150)">${S.arm(L / 2, 70, -1, col, 5)}${S.arm(L / 2, 70, 1, col, 5)}</g>`; },
};

const SCN = {
  hook: (lt, t) => { const f = E.inOut(k01(lt, .3, 2.0)); let s = P.paper(RC.navy) + P.sunburst(540, 820, t, RC.ink, 24, .6);
    s += S.bridge(540, 1010, .9, t, { built: .85, fall: f, col: RC.paper2, pierH: 260 });
    s += S.river(1100, t, RC.ink, 1920) + S.splash(330, 1100, k01(lt, 1.0, 1.4));
    s += P.bigNum('75명', 540, 650, 210, k01(lt, .05, .4), RC.red);
    s += P.stamp('무게?', 800, 820, k01(lt, rel('hook2', 'hook1') + .2, .3), -12, RC.mustard, 70);
    return s; },
  city: (lt, t) => { let s = bgSun(t, 540, 700) + P.sun(540, 660, 170, RC.red);
    s += P.skyline(900, 11, RC.navy, [80, 260]) + S.river(900, t, RC.navy, 1920) + S.banks(905);
    s += P.bigNum('1907', 540, 720, 190, k01(lt, .05, .35), RC.cream);
    s += lab('세인트로렌스 강', 540, 1060, 54, RC.ink, RC.mustard, k01(lt, rel('city2', 'city1'), .4));
    s += lab('캐나다 퀘벡', 540, 460, 46, RC.cream, RC.navy, k01(lt, rel('city2', 'city1') - .3, .4));
    return s; },
  bridge: (lt, t) => { const b = lerp(.55, .8, E.out(k01(lt, 0, 3))); let s = bgSun(t, 540, 700, RC.paper, RC.mustard, .45);
    s += S.river(1000, t, RC.navy, 1920) + S.banks(1000);
    s += S.bridge(540, 960, 1, t, { built: b });
    s += S.crane(540 - 230 + 210 * b - 20, 720 + 70 * b, .7, t) + S.crane(540 + 230 - 210 * b + 20, 720 + 70 * b, .7, t + 2);
    for (let i = 0; i < 4; i++) s += S.person(220 + i * 70, 955, .7) + S.person(650 + i * 70, 955, .7);
    s += P.stamp('세계 최장', 540, 470, k01(lt, .4, .35), -8, RC.red, 74);
    return s; },
  bend: (lt, t) => { const b = E.inOut(k01(lt, rel('bend2', 'bend1'), 2.3)); let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .4);
    s += S.chord(540, 860, 900, .15 + b * .85);
    s += `<path d="M90 860 L990 860" stroke="${RC.red}" stroke-width="5" stroke-dasharray="20 14" opacity=".8"/>`;
    s += lab('조금씩 휘는 중', 540, 1090, 50, RC.cream, RC.red, k01(lt, rel('bend2', 'bend1') + 1.0, .4));
    s += lab('몇 주 전부터', 540, 520, 54, RC.cream, RC.navy, k01(lt, .1, .4));
    return s; },
  wire: (lt, t) => { let s = bgSun(t, 540, 700, RC.paper, RC.mustard, .45);
    s += P.ground(1080) + S.pole(150, 1100, .9) + S.pole(930, 1100, .9);
    s += `<path d="M90 642 Q540 700 990 642" fill="none" stroke="${RC.ink}" stroke-width="7"/>`;
    for (let i = 0; i < 3; i++) { const u = ((t * .6 + i / 3) % 1), x = lerp(90, 990, u); s += `<circle cx="${x}" cy="${642 + 58 * 4 * u * (1 - u)}" r="12" fill="${RC.red}"/>`; }
    s += S.telegram(540, 820, .95, '다리에 짐을', '더 올리지 말 것', -4, k01(lt, .1, .4));
    s += P.stamp('작업 계속', 780, 1060, k01(lt, rel('wire2', 'wire1') + .4, .3), -12, RC.red, 60);
    return s; },
  day: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.red, .3);
    s += S.river(1010, t, RC.navy, 1920) + S.banks(1010);
    s += S.bridge(540, 960, 1, t, { built: .85, sag: Math.sin(t * 9) * .15 });
    const n = Math.round(43 * k01(lt, rel('day2', 'day1'), 1.2)); for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, j = Math.floor(i / 2); s += S.person(540 + side * (60 + j * 19), 955, .42, i % 3 ? RC.navy : RC.red); }
    s += P.bigNum('8월 29일', 540, 460, 120, k01(lt, .05, .35), RC.red);
    s += P.bigNum('86명', 540, 640, 150, k01(lt, rel('day2', 'day1') + .3, .35), RC.navy);
    return s; },
  fall: (lt, t) => { const f = E.inOut(k01(lt, rel('fall2', 'fall1') - .2, 1.6)); const sh = (1 - f) * f * 4 * 10 * Math.sin(t * 60);
    let s = P.paper(RC.navy) + P.sunburst(540, 700, t, RC.ink, 24, .55);
    s += `<g transform="translate(${sh} 0)">` + S.bridge(540, 930, 1, t, { built: .85, fall: f, col: RC.paper2 }) + '</g>';
    s += S.river(1000, t * 1.6, RC.ink, 1920) + S.splash(330, 1000, k01(lt, rel('fall2', 'fall1') + .6, 1.4), 1.2) + S.splash(200, 1000, k01(lt, rel('fall2', 'fall1') + .9, 1.4));
    s += P.stamp('붕괴', 720, 560, k01(lt, rel('fall2', 'fall1') + 1.2, .3), -10, RC.red, 90);
    return s; },
  toll: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .35);
    const shown = Math.round(86 * k01(lt, 0, 1.0)), hl = k01(lt, rel('toll2', 'toll1'), .5);
    for (let i = 0; i < shown; i++) { const r = Math.floor(i / 11), c = i % 11, alive = i < 11;
      const col = alive ? (hl > 0 ? RC.red : RC.navy) : (hl > 0 ? '#b9a988' : RC.navy);
      s += S.person(150 + c * 78, 560 + r * 70 + 60, .62 * (alive && hl > 0 ? 1 + .25 * E.back(hl) : 1), col); }
    s += P.bigNum('11명', 540, 1110, 160, k01(lt, rel('toll2', 'toll1') + .2, .35), RC.red);
    s += lab('노동자 86명', 540, 430, 48, RC.cream, RC.navy, k01(lt, .1, .4));
    return s; },
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  plan: (lt, t) => { let s = `<rect width="1080" height="1920" fill="${RC.navy}"/>`;
    for (let x = 0; x < 1080; x += 60) s += `<path d="M${x} 0 L${x} 1920" stroke="${RC.cream}" stroke-width="1" opacity=".12"/>`; for (let y = 0; y < 1920; y += 60) s += `<path d="M0 ${y} L1080 ${y}" stroke="${RC.cream}" stroke-width="1" opacity=".12"/>`;
    const k = E.out(k01(lt, .1, 1.4));
    s += `<g opacity="${k}">` + S.bridge(540, 950, .95, t, { D: 210, Cl: 190 * k + 1, built: 1, col: RC.cream, pierH: 180 }) + '</g>';
    s += `<path d="M60 1000 L1020 1000" stroke="${RC.cream}" stroke-width="3" stroke-dasharray="14 10" opacity=".5"/>`;
    s += S.dim(540 - 210 * .95, 540 + 210 * .95, 620, '490m', k01(lt, rel('plan2', 'plan1'), .5), RC.mustard, 70);
    s += lab('처음 설계도', 540, 400, 50, RC.navy, RC.cream, k01(lt, .1, .4));
    return s; },
  longer: (lt, t) => { const k = E.inOut(k01(lt, .6, 1.8)), D = lerp(200, 250, k); let s = bgSun(t, 540, 560, RC.paper, RC.mustard, .4);
    // 강 단면: 가운데가 깊다
    s += `<g filter="url(#rRough)"><path d="M-20 980 L1100 980 L1100 1920 L-20 1920Z" fill="${RC.navy}"/><path d="M-20 1080 C200 1090 360 1180 540 1190 C720 1180 880 1090 1100 1080 L1100 1920 L-20 1920Z" fill="${RC.brown2}" ${OL}/></g>`;
    s += T('깊은 물', 540, 1120, 40, RC.cream, { op: .8 });
    s += S.bridge(540, 930, 1, t, { D, Cl: 175 + 35 * k, built: 1, pierH: 160 + 30 * (1 - k) });
    s += S.dim(540 - D, 540 + D, 600, count(lt, rel('longer2', 'longer1') - .3, rel('longer2', 'longer1') + .5, 490, 550) + 'm', k01(lt, .1, .4), RC.red, 72);
    for (let i = 0; i < 3; i++) s += S.coin(220 + i * 80, 420 + Math.sin(t * 3 + i) * 10, 40 * k01(lt, .2 + i * .12, .3) + .01, t + i);
    s += S.clock(840, 420, 56 * k01(lt, .5, .3) + .01, t);
    return s; },
  heavy: (lt, t) => { const k = E.inOut(k01(lt, rel('heavy2', 'heavy1') - .2, 1.2)); let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .45);
    s += P.ground(1110);
    s += S.scale(540, 820, k * .9, S.miniBridge(200, RC.navy) + `<g transform="translate(0 -40)">${T('490m', 0, 0, 44, RC.ink)}</g>`, S.miniBridge(250, RC.red) + `<g transform="translate(0 -40)">${T('550m', 0, 0, 44, RC.red)}</g>`, t);
    s += lab('더 무겁다', 760, 500, 60, RC.cream, RC.red, k01(lt, rel('heavy2', 'heavy1') + .5, .4));
    return s; },
  ruler: (lt, t) => { const ext = lerp(180, 600, E.inOut(k01(lt, .3, 2.6))), sag = ext * ext / 2200; let s = bgSun(t, 540, 700, RC.paper, RC.mustard, .45);
    s += `<g filter="url(#rRough)"><rect x="-20" y="852" width="380" height="300" fill="${RC.brown2}" ${OL}/><rect x="-20" y="840" width="400" height="30" fill="${RC.brown}" ${OL}/></g>`;
    s += S.ruler(360, 816, ext, sag);
    s += `<path d="M${360 + ext} ${816} L${360 + ext} ${816 + sag}" stroke="${RC.red}" stroke-width="6" stroke-dasharray="12 8"/>`;
    s += lab('처짐', Math.min(940, 360 + ext), 816 + sag + 110, 48, RC.cream, RC.red, k01(lt, rel('ruler2', 'ruler1'), .4));
    s += lab('길게 뺄수록', 540, 520, 54, RC.cream, RC.navy, k01(lt, .1, .4));
    return s; },
  nocalc: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .45);
    const inner = T('다리 길이', -170, -130, 46, RC.ink, { anchor: 'start' }) + T('490m → 550m', 0, -40, 66, RC.navy) + T('무게 =', -170, 90, 60, RC.ink, { anchor: 'start' })
      + `<rect x="40" y="30" width="200" height="80" fill="none" stroke="${RC.red}" stroke-width="6" stroke-dasharray="14 10"/>` + T('?', 140, 100, 80, RC.red);
    s += S.sheet(540, 800, 640, 460, -3, k01(lt, .1, .4), inner);
    s += g(830, 600, 1, `<rect x="-14" y="-160" width="28" height="240" fill="${RC.mustard}" ${OL}/><path d="M-14 80 L14 80 L0 120Z" fill="${RC.cream}" ${OL}/>`, 30 + Math.sin(t * 2) * 4);
    s += P.stamp('다시 계산 안 함', 540, 1080, k01(lt, rel('nocalc2', 'nocalc1') + 1.0, .3), -8, RC.red, 64);
    return s; },
  snap: (lt, t) => { const a = rel('snap2', 'snap1'); let s = bgSun(t, 540, 760, RC.paper, RC.red, .3);
    if (lt < a) { const k1 = E.out(k01(lt, .2, .6)), k2 = E.out(k01(lt, .9, 1.4));
      s += P.ground(1110);
      s += `<g filter="url(#rRough)"><rect x="250" y="${1110 - 360 * k1}" width="200" height="${360 * k1}" fill="${RC.mustard}" ${OL}/><rect x="630" y="${1110 - 450 * k2}" width="200" height="${450 * k2}" fill="${RC.red}" ${OL}/></g>`;
      s += `<path d="M200 750 L880 750" stroke="${RC.navy}" stroke-width="5" stroke-dasharray="18 12"/>`;
      s += lab('계산한 무게', 350, 700, 42, RC.ink, RC.mustard, k1) + lab('실제 무게', 730, 1110 - 450 * k2 - 50, 42, RC.cream, RC.red, k2);
    } else { const c = k01(lt, a, .5);
      s += S.chord(540, 820, 900, 1, c);
      s += P.stamp('꺾임', 540, 1080, k01(lt, a + .4, .3), -10, RC.red, 90); }
    return s; },
  outro: (lt, t) => { const a = rel('outro2', 'outro1'); let s = P.paper(RC.navy) + P.sunburst(540, 760, t, RC.ink, 24, .5);
    s += S.bridge(540, 930, 1, t, { built: .85, fall: 1, col: RC.paper2 });
    s += S.river(990, t * 1.4, RC.ink, 1920);
    s += S.sheet(540, 560, 520, 300, -4, k01(lt, a - .2, .4), T('무게 =', -40, 20, 70, RC.ink) + T('?', 150, 30, 110, RC.red));
    s += P.stamp('하지 않은 계산', 400, 830, k01(lt, a + .6, .3), -10, RC.red, 70);
    s += lab('강물이 아니라', 540, 380, 50, RC.ink, RC.mustard, k01(lt, .3, .4));
    return s; },
  ask: (lt, t) => { let s = bgSun(t, 540, 760, RC.paper, RC.mustard, .5);
    s += S.ruler(380, 640, 300, 30);
    s += lab('다시 잰다', 300, 900, 70, RC.cream, RC.navy, k01(lt, .3)) + lab('그냥 간다', 780, 900, 70, RC.cream, RC.red, k01(lt, .8));
    s += T('VS', 540, 920, 60, RC.ink, { op: k01(lt, .6) });
    return s; },
};
