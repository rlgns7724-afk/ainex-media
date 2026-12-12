// 3. 레트로 포스터 (역사 반전 기본). 종이색 + 빨강·남색·겨자·갈색 4~5색, 망점, 거친 가장자리, 어긋난 인쇄.
const RC = { paper: '#efdfbd', paper2: '#e4cfa4', red: '#c8392b', navy: '#1d2f4f', mustard: '#e3a63c', brown: '#3a1d10', brown2: '#6e3a1c', cream: '#f6ead0', green: '#3f6b4f', ink: '#14213d' };
const RF = 'Noto Sans CJK KR';
KIT.retro = {
  mascotPal: { body: RC.navy, body2: RC.ink, belly: RC.cream, wing: RC.ink, face: RC.paper, eyeRing: RC.mustard, eye: RC.cream, pupil: RC.ink, beak: RC.red, perch: RC.red, mark: RC.red, markStroke: RC.ink, filter: 'rRough' },
  font: RF, weight: 900, kw: RC.mustard, capFill: RC.cream, capStroke: RC.ink, capSW: 13, capSize: 74,
  capBack: (w) => `<rect x="${-w / 2 - 34}" y="-74" width="${w + 68}" height="104" fill="${RC.navy}" opacity="0.92" filter="url(#rRough)"/>`,
  defs: `<pattern id="rHt" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="6" cy="6" r="3" fill="${RC.navy}"/></pattern>
    <pattern id="rHtB" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="6" cy="6" r="3.2" fill="${RC.brown}"/></pattern>
    <pattern id="rHtR" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(15)"><circle cx="5.5" cy="5.5" r="2.4" fill="${RC.red}"/></pattern>
    <pattern id="rHtC" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="6" cy="6" r="2.6" fill="${RC.cream}"/></pattern>
    <pattern id="rLines" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><rect width="10" height="3" fill="${RC.cream}" opacity="0.5"/></pattern>
    <filter id="rRough"><feTurbulence baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
    <filter id="rInk"><feTurbulence baseFrequency="1.2" numOctaves="1" seed="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.4" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
    <filter id="rPaper"><feTurbulence baseFrequency="0.7" numOctaves="3" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.16 0"/></filter>
    <filter id="rStain" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence baseFrequency="0.012" numOctaves="3" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.12  0 0 0 1.6 -0.9"/></filter>
    <filter id="rSepia"><feColorMatrix type="matrix" values="0.5 0.45 0.15 0 0.08  0.42 0.4 0.12 0 0.05  0.3 0.28 0.1 0 0.02  0 0 0 1 0"/></filter>
    <radialGradient id="rVig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a2410" stop-opacity="0.45"/></radialGradient>`,
  post: () => `<rect width="1080" height="1920" filter="url(#rStain)" opacity="0.35"/><rect width="1080" height="1920" filter="url(#rPaper)"/><rect width="1080" height="1920" fill="url(#rVig)"/><rect x="18" y="18" width="1044" height="1884" fill="none" stroke="${RC.navy}" stroke-width="6" opacity="0.8" filter="url(#rRough)"/>`,
  bigTitle: (t1, t2, a) => `<g opacity="${a}"><g filter="url(#rRough)"><rect x="60" y="150" width="960" height="92" fill="${RC.navy}"/></g>${T(t1, 540, 214, 54, RC.cream, { ls: 6 })}
    <g filter="url(#rInk)">${T(t2, 548, 388, textW(t2, 120) > 960 ? 120 * 960 / textW(t2, 120) : 120, RC.navy)}${T(t2, 540, 380, textW(t2, 120) > 960 ? 120 * 960 / textW(t2, 120) : 120, RC.red)}</g></g>`,
  topicBand: (s) => `<g filter="url(#rRough)"><rect x="${540 - textW(s, 40) / 2 - 36}" y="108" width="${textW(s, 40) + 72}" height="66" fill="${RC.navy}"/></g>${T(s, 540, 155, 40, RC.cream, { ls: 2 })}`,
  tag: (s, k) => k <= 0 ? '' : `<g transform="translate(540 300) scale(${k}) rotate(-3)"><g filter="url(#rRough)"><rect x="${-textW(s, 46) / 2 - 30}" y="-50" width="${textW(s, 46) + 60}" height="76" fill="${RC.red}"/><rect x="${-textW(s, 46) / 2 - 22}" y="-42" width="${textW(s, 46) + 44}" height="60" fill="none" stroke="${RC.cream}" stroke-width="3"/></g>${T(s, 0, 4, 46, RC.cream)}</g>`,
  srcFill: RC.cream, srcStroke: RC.ink,
  // 장면 전환: 종이 띠가 쓸고 지나감
  transition: (a, b, k) => { const x = lerp(-200, 1280, E.inOut(k)); return `<clipPath id="rTr${Math.round(k * 100)}"><rect x="0" y="0" width="${x}" height="1920"/></clipPath><g>${a}</g><g clip-path="url(#rTr${Math.round(k * 100)})">${b}</g><rect x="${x - 40}" y="0" width="80" height="1920" fill="${RC.red}" filter="url(#rRough)"/>`; },
};
// ---------- 부품 ----------
const P = {
  paper(col = RC.paper) { return `<rect width="1080" height="1920" fill="${col}"/>`; },
  sunburst(cx, cy, t, col = RC.mustard, n = 24, op = 0.75) { let s = `<g transform="rotate(${t * 3} ${cx} ${cy})">`; for (let i = 0; i < n; i += 2) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832;
    s += `<path d="M${cx} ${cy} L${cx + Math.cos(a) * 1800} ${cy + Math.sin(a) * 1800} L${cx + Math.cos(b) * 1800} ${cy + Math.sin(b) * 1800}Z" fill="${col}" opacity="${op}"/>`; } return s + `</g>`; },
  sun(cx, cy, r, col = RC.red) { return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#rHtR)" opacity="0.5"/><circle cx="${cx}" cy="${cy}" r="${r + 24}" fill="none" stroke="${RC.navy}" stroke-width="8"/>`; },
  // 도시 스카이라인 (바닥 y, seed)
  skyline(base, seed = 5, col = RC.navy, h = [100, 380]) { const R = rng(seed); let s = '', x = -20;
    while (x < 1080) { const w = 70 + R() * 90, bh = h[0] + R() * (h[1] - h[0]); s += `<rect x="${x}" y="${base - bh}" width="${w}" height="${bh + 40}" fill="${col}"/>`;
      for (let wy = base - bh + 22; wy < base - 20; wy += 38) for (let wx = x + 12; wx < x + w - 16; wx += 26) if (R() < 0.75) s += `<rect x="${wx}" y="${wy}" width="11" height="19" fill="${R() < 0.5 ? RC.cream : RC.mustard}" opacity="0.85"/>`;
      if (R() < 0.25) s += `<rect x="${x + w / 2 - 8}" y="${base - bh - 70}" width="16" height="70" fill="${col}"/>`;
      x += w + 6; } return `<g filter="url(#rRough)">${s}</g>`; },
  ground(y, col = RC.paper2) { let s = `<rect x="0" y="${y}" width="1080" height="${1920 - y}" fill="${col}"/><rect x="0" y="${y - 4}" width="1080" height="8" fill="${RC.navy}"/>`;
    for (let i = 0; i < 40; i++) s += `<path d="M${(i * 97) % 1080} ${y + 30 + (i * 53) % 300} l34 0" stroke="${RC.navy}" stroke-width="4" opacity="0.3"/>`; return `<g filter="url(#rRough)">${s}</g>`; },
  // 사람 실루엣 (pose: run|stand|point|fall|lift). dir=1 오른쪽, -1 왼쪽. o:{col, hat:'cap'|'top'|'bowler'|'none', coat}
  figure(x, y, sc, t, pose = 'stand', dir = 1, o = {}) { o = Object.assign({ col: RC.navy, hat: 'cap', hatCol: RC.red, outline: RC.cream }, o);
    const run = Math.sin(t * 9), by = pose === 'run' ? Math.abs(Math.sin(t * 9)) * -10 : Math.sin(t * 2) * 2;
    const L = {
      run: [[10, -64, -40 + run * 40, 10, -90 + run * 40, 30], [30, -62, 70 - run * 40, 0, 60 - run * 40, 60], [0, -170, -70 - run * 20, -120 + run * 30, -96 - run * 20, -150 + run * 30], [20, -168, 70 + run * 22, -112 - run * 30, 102 + run * 22, -90 - run * 30], 8],
      stand: [[0, -60, -6, 20, -10, 60], [24, -60, 30, 20, 34, 60], [-6, -170, -30, -110, -26, -60], [30, -170, 54, -110, 50, -60], 0],
      point: [[0, -60, -6, 20, -10, 60], [24, -60, 30, 20, 34, 60], [-6, -170, -30, -110, -26, -60], [30, -170, 90, -200, 140, -230], 0],
      lift: [[0, -60, -14, 20, -18, 60], [24, -60, 38, 20, 42, 60], [-6, -170, -40, -230, -30, -290], [30, -170, 60, -230, 52, -290], 0],
      fall: [[0, -60, -50, -20, -90, 10], [24, -60, 60, -10, 100, 20], [-6, -170, -80, -200, -120, -170], [30, -170, 100, -210, 130, -170], -30],
    }[pose];
    const draw = (col, add) => { let g = '';
      [L[0], L[1]].forEach(([a, b, c, d, e, f]) => g += `<path d="M${a} ${b} L${c} ${d} L${e} ${f}" fill="none" stroke="${col}" stroke-width="${24 + add}" stroke-linecap="round" stroke-linejoin="round"/>`);
      [L[2], L[3]].forEach(([a, b, c, d, e, f]) => g += `<path d="M${a} ${b} L${c} ${d} L${e} ${f}" fill="none" stroke="${col}" stroke-width="${20 + add}" stroke-linecap="round" stroke-linejoin="round"/>`);
      const sk = add ? `stroke="${col}" stroke-width="${add}" stroke-linejoin="round"` : '';
      g += `<path d="M-26 -186 C-46 -150 -40 -100 -6 -60 L48 -56 C56 -110 40 -170 10 -192 Z" fill="${col}" ${sk}/>`;
      g += `<path d="M-30 -214 C-34 -244 -6 -262 18 -250 C38 -240 40 -212 24 -198 C10 -186 -22 -190 -30 -214 Z" fill="${col}" ${sk}/>`; return g; };
    let s = `<g transform="translate(${x} ${y + by}) scale(${sc * dir} ${sc}) rotate(${L[4]})" filter="url(#rRough)">`;
    if (o.outline) s += draw(o.outline, 10);
    s += draw(o.col, 0);
    s += `<path d="M10 -192 C40 -170 56 -110 48 -56 L30 -58 C34 -110 24 -160 2 -188Z" fill="url(#rLines)"/>`;
    if (o.hat === 'cap') s += `<path d="M-40 -226 C-30 -262 30 -268 44 -232 L56 -228 L50 -220 L-44 -218 Z" fill="${o.hatCol}"/>`;
    if (o.hat === 'top') s += `<rect x="-24" y="-300" width="52" height="64" fill="${o.col}"/><rect x="-40" y="-240" width="84" height="12" fill="${o.col}"/><rect x="-24" y="-256" width="52" height="10" fill="${o.hatCol}"/>`;
    if (o.hat === 'bowler') s += `<path d="M-34 -232 C-34 -272 34 -272 34 -232 Z" fill="${o.col}"/><rect x="-46" y="-236" width="92" height="10" rx="5" fill="${o.col}"/>`;
    return s + `</g>`; },
  // 신문 헤드라인 카드
  newspaper(x, y, w, head, sub, k, rot = -4) { if (k <= 0) return ''; const kk = E.back(cl(k)); return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${kk})" filter="url(#rRough)"><rect x="${-w / 2 + 10}" y="-190" width="${w}" height="380" fill="#000" opacity="0.25"/><rect x="${-w / 2}" y="-200" width="${w}" height="380" fill="${RC.cream}"/>
    <rect x="${-w / 2 + 24}" y="-176" width="${w - 48}" height="6" fill="${RC.ink}"/>${T(head, 0, -90, Math.min(76, (w - 60) / Math.max(1, textW(head, 1))), RC.ink)}<rect x="${-w / 2 + 24}" y="-60" width="${w - 48}" height="3" fill="${RC.ink}"/>${T(sub, 0, 0, 36, RC.red)}
    ${[30, 60, 90, 120, 150].map(yy => `<rect x="${-w / 2 + 30}" y="${yy}" width="${(w - 80) / 2}" height="10" fill="${RC.ink}" opacity="0.35"/><rect x="${10}" y="${yy}" width="${(w - 80) / 2}" height="10" fill="${RC.ink}" opacity="0.35"/>`).join('')}</g>`; },
  // 도장 (빨간 사각 테두리 글자)
  stamp(text, x, y, k, rot = -12, col = RC.red, size = 64) { if (k <= 0) return ''; const s0 = 1 + (1 - E.out(cl(k))) * 1.5, w = textW(text, size) + 60;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s0})" opacity="${cl(k * 3)}" filter="url(#rInk)"><rect x="${-w / 2}" y="${-size}" width="${w}" height="${size * 1.5}" fill="none" stroke="${col}" stroke-width="10"/>${T(text, 0, size * 0.25, size, col)}</g>`; },
  // 큰 연도/숫자 (어긋난 인쇄)
  bigNum(text, x, y, size, k, col = RC.red) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})" filter="url(#rInk)">${T(text, 10, 10, size, RC.navy)}${T(text, 0, 0, size, col)}</g>`; },
  // 공장 굴뚝 + 연기
  factory(x, base, sc, t) { let s = `<g transform="translate(${x} ${base}) scale(${sc})" filter="url(#rRough)"><path d="M0 0 L0 -160 L80 -220 L80 -160 L160 -220 L160 -160 L240 -220 L240 0Z" fill="${RC.navy}"/><rect x="180" y="-380" width="44" height="200" fill="${RC.navy}"/><rect x="176" y="-390" width="52" height="16" fill="${RC.red}"/>`;
    for (let i = 0; i < 6; i++) { const life = (t * 0.25 + i / 6) % 1; s += `<circle cx="${202 + life * 120}" cy="${-400 - life * 300}" r="${24 + life * 60}" fill="${RC.navy}" opacity="${0.55 * (1 - life)}"/>`; }
    for (let i = 0; i < 3; i++) s += `<rect x="${24 + i * 70}" y="-110" width="40" height="50" fill="${RC.mustard}"/>`; return s + `</g>`; },
  // 배 (증기선)
  ship(x, y, sc, t, col = RC.navy) { const b = Math.sin(t * 1.5) * 6; return `<g transform="translate(${x} ${y + b}) rotate(${Math.sin(t * 1.2) * 2}) scale(${sc})" filter="url(#rRough)"><path d="M-260 0 L260 0 L210 90 L-220 90Z" fill="${col}"/><rect x="-160" y="-70" width="300" height="70" fill="${RC.cream}"/><rect x="-140" y="-56" width="260" height="10" fill="${col}"/>${[-120, -60, 0, 60].map(xx => `<circle cx="${xx}" cy="-22" r="9" fill="${col}"/>`).join('')}<rect x="-60" y="-190" width="44" height="120" fill="${RC.red}"/><rect x="20" y="-190" width="44" height="120" fill="${RC.red}"/><rect x="-60" y="-190" width="44" height="18" fill="${col}"/><rect x="20" y="-190" width="44" height="18" fill="${col}"/></g>`; },
  waves(y, t, col = RC.navy, n = 4) { let s = ''; for (let i = 0; i < n; i++) { const yy = y + i * 46, ph = t * (1.2 + i * 0.3) + i; let d = `M-20 ${yy}`; for (let x = -20; x <= 1100; x += 60) d += ` Q${x + 30} ${yy - 18 * Math.sin(ph + x * 0.01)} ${x + 60} ${yy}`; s += `<path d="${d} L1100 1920 L-20 1920Z" fill="${i % 2 ? col : RC.ink}" opacity="${0.9}"/>`; } return `<g filter="url(#rRough)">${s}</g>`; },
  fire(x, y, sc, t) { let s = `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)">`; for (let i = 0; i < 5; i++) { const h = 160 + 40 * Math.sin(t * 7 + i * 1.7), w = 60 + i * 8, xx = (i - 2) * 50;
    s += `<path d="M${xx - w / 2} 0 Q${xx - w / 2} ${-h * 0.6} ${xx + 10 * Math.sin(t * 9 + i)} ${-h} Q${xx + w / 2} ${-h * 0.6} ${xx + w / 2} 0Z" fill="${i % 2 ? RC.mustard : RC.red}"/>`; } return s + `</g>`; },
};
