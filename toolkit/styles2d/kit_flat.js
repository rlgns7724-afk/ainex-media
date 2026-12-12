// 1. 모던 플랫 벡터 (과학 what-if 기본). 선 없음, 2~3단 명암, 빛무리, 은은한 입자.
const FC = { navy: '#0d1330', navy2: '#1b2550', blue: '#3a7bff', sky: '#5fd0ff', teal: '#2fd3b0', yel: '#ffd27a', orange: '#ff8a5b', coral: '#f28c6b', pink: '#ff5f9e', purple: '#6a3fd1', white: '#eef2fb', grey: '#cfd6ea', ink: '#2b2f4a' };
KIT.flat = {
  mascotPal: { body: '#3a4fb8', body2: '#2c3d94', belly: '#cfe2ff', wing: '#2c3d94', face: '#eef2fb', eyeRing: '#ffd27a', eye: '#ffffff', pupil: '#1b2147', beak: '#ff8a5b', perch: '#5fd0ff', mark: '#ffd27a', markStroke: '#0b0f26' },
  font: 'Jua', weight: 400, kw: FC.yel, capFill: '#ffffff', capStroke: '#0b0f26', capSW: 12, capSize: 78,
  defs: `<linearGradient id="fSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060a22"/><stop offset="0.55" stop-color="#121a4d"/><stop offset="1" stop-color="#1d2a6e"/></linearGradient>
    <linearGradient id="fLab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#13234f"/><stop offset="1" stop-color="#0b1533"/></linearGradient>
    <radialGradient id="fOcean" cx="0.38" cy="0.12" r="0.75"><stop offset="0" stop-color="#3a9bff"/><stop offset="0.5" stop-color="#1a5fc8"/><stop offset="1" stop-color="#0a2a6e"/></radialGradient>
    <radialGradient id="fMoon" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#fbf7ee"/><stop offset="0.7" stop-color="#e2dccd"/><stop offset="1" stop-color="#b9b19f"/></radialGradient>
    <linearGradient id="fVisor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2f7a"/><stop offset="0.55" stop-color="#16184a"/><stop offset="1" stop-color="#5a2f8a"/></linearGradient>
    <filter id="fb8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="fb30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
    <filter id="fb70" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter>
    <filter id="fGrain"><feTurbulence baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.06 0"/></filter>`,
  post: () => `<rect width="1080" height="1920" filter="url(#fGrain)"/>`,
  chromeBack: () => `<rect y="1120" width="1080" height="320" fill="#050820" opacity="0.0"/>`,
  bigTitle: (t1, t2, a) => `<g opacity="${a}">${T(t1, 540, 230, 64, '#cfe6ff', { stroke: '#0b0f26', sw: 10 })}<g filter="url(#fb8)" opacity="0.5">${T(t2, 540, 380, 124, FC.sky)}</g>${T(t2, 540, 380, 124, FC.yel, { stroke: '#0b0f26', sw: 14 })}</g>`,
  topicBand: (s) => `<rect x="${540 - textW(s, 40) / 2 - 34}" y="112" width="${textW(s, 40) + 68}" height="64" rx="32" fill="#ffffff" opacity="0.14"/>${T(s, 540, 158, 40, '#e8f2ff')}`,
  tag: (s, k) => k <= 0 ? '' : `<g transform="translate(540 300) scale(${k})"><rect x="${-textW(s, 46) / 2 - 30}" y="-46" width="${textW(s, 46) + 60}" height="70" rx="35" fill="${FC.yel}"/>${T(s, 0, 4, 46, '#1b2147')}</g>`,
  transition: (a, b, k) => `<g>${a}</g><g opacity="${E.out(k)}" transform="translate(540 960) scale(${1.06 - 0.06 * E.out(k)}) translate(-540 -960)">${b}</g>`,
};
// ---------- 부품 ----------
const F = {
  // 우주 배경(별·성운). seed로 장면마다 다르게
  space(t, seed = 11, o = {}) { const R = rng(seed); let s = `<rect width="1080" height="1920" fill="url(#fSky)"/>`;
    s += `<g filter="url(#fb70)" opacity="0.8"><ellipse cx="${200 + R() * 300}" cy="${400 + R() * 300}" rx="320" ry="180" fill="${FC.purple}" opacity="0.45"/><ellipse cx="${700 + R() * 200}" cy="${900 + R() * 300}" rx="300" ry="200" fill="#16a3b8" opacity="0.28"/><ellipse cx="420" cy="${1250 + R() * 200}" rx="380" ry="160" fill="#c2378f" opacity="0.2"/></g>`;
    for (let i = 0; i < (o.stars || 220); i++) { let x = R() * 1080, y = R() * 1900; const r = R() < 0.9 ? 0.8 + R() * 1.6 : 2.5 + R() * 1.5, op = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + R() * 6));
      s += r > 2.4 ? `<path d="M${x} ${y - r * 4} Q${x} ${y} ${x + r * 4} ${y} Q${x} ${y} ${x} ${y + r * 4} Q${x} ${y} ${x - r * 4} ${y} Q${x} ${y} ${x} ${y - r * 4}Z" fill="#fff" opacity="${op}"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${op}"/>`; }
    return s; },
  // 실내/실험실 배경 (어두운 남색 + 격자 + 빛)
  lab(t, seed = 3) { const R = rng(seed); let s = `<rect width="1080" height="1920" fill="url(#fLab)"/>`;
    for (let x = 0; x <= 1080; x += 90) s += `<path d="M${x} 0 L${x} 1920" stroke="#2a3f7a" stroke-width="2" opacity="0.35"/>`;
    for (let y = 0; y <= 1920; y += 90) s += `<path d="M0 ${y} L1080 ${y}" stroke="#2a3f7a" stroke-width="2" opacity="0.35"/>`;
    s += `<g filter="url(#fb70)"><circle cx="${300 + R() * 500}" cy="700" r="260" fill="${FC.blue}" opacity="0.35"/><circle cx="${200 + R() * 600}" cy="1300" r="220" fill="${FC.teal}" opacity="0.2"/></g>`;
    for (let i = 0; i < 40; i++) { const x = R() * 1080, y = (R() * 1920 - t * 20 * (0.5 + R())) % 1920; s += `<circle cx="${x}" cy="${(y + 1920) % 1920}" r="${1 + R() * 3}" fill="#9fd8ff" opacity="${0.2 + R() * 0.4}"/>`; }
    return s; },
  glow(cx, cy, r, col, op = 0.5) { return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" opacity="${op}" filter="url(#fb30)"/>`; },
  blob(cx, cy, r, k, fill) { let d = ''; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, rr = r * (1 + 0.22 * Math.sin(a * 3 + k) + 0.12 * Math.sin(a * 7 + k * 2) + 0.06 * Math.sin(a * 13 + k));
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr * 1.3).toFixed(1) + ' ' + (cy + Math.sin(a) * rr * 0.75).toFixed(1); } return `<path d="${d}Z" fill="${fill}" stroke="${fill}" stroke-width="6" stroke-linejoin="round"/>`; },
  // 지구 (cx,cy 중심, r 반지름, 대륙이 천천히 돎)
  earth(cx, cy, r, t, id = 'e1') { let s = `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r * 1.06}" fill="${FC.sky}" opacity="0.35" filter="url(#fb30)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#fOcean)"/><g clip-path="url(#${id})">`;
    const off = (t * r * 0.02) % (r * 2.8);
    for (const k of [0, 1]) { const ox = cx - r * 1.4 - off + k * r * 2.8;
      s += `<g transform="translate(${ox} ${cy - r})">` + [[0.3, 0.45, 0.16, 1], [0.95, 0.35, 0.14, 2], [1.6, 0.55, 0.15, 3], [0.7, 0.95, 0.1, 4], [1.9, 1.1, 0.12, 5], [2.4, 0.7, 0.1, 6]].map(([x, y, rr, k2]) =>
        F.blob(x * r, y * r, rr * r, k2, '#3fbf85') + F.blob(x * r + rr * r * 0.12, y * r + rr * r * 0.1, rr * r * 0.55, k2 + 9, '#2f9e6c') + F.blob(x * r - rr * r * 0.2, y * r - rr * r * 0.25, rr * r * 0.3, k2 + 19, '#7fd9a8')).join('') + `</g>`; }
    s += `<circle cx="${cx + r * 0.55}" cy="${cy + r * 0.3}" r="${r * 0.9}" fill="#040a2a" opacity="0.45" filter="url(#fb30)"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#bfefff" stroke-width="${Math.max(3, r * 0.012)}" opacity="0.6"/></g>`; return s; },
  moon(cx, cy, r, t, o = {}) { const id = 'm' + Math.round(cx) + Math.round(cy); let s = F.glow(cx, cy, r * 1.5, '#cfd8ff', 0.25) + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#fMoon)"/><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><g clip-path="url(#${id})">`;
    [[-.33, -.33, .23], [.33, -.47, .12], [.13, .33, .28], [-.47, .33, .11], [.53, 0, .08], [-.2, -.67, .07], [-.67, -.07, .15]].forEach(([x, y, rr]) => s += `<circle cx="${cx + x * r}" cy="${cy + y * r}" r="${rr * r}" fill="#c4bba8"/>`);
    s += `<circle cx="${cx + r * 0.53}" cy="${cy + r * 0.47}" r="${r * 1.07}" fill="#2a2f6e" opacity="0.35"/></g>`;
    if (o.dissolve) { const R = rng(5); for (let i = 0; i < 40; i++) { const a = -0.6 + R() * 1.2, life = (t * 0.35 + R()) % 1, d = r * (1 + R() * 0.2) + life * (60 + R() * 140) * 2.2, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, sz = (4 + R() * 12) * (1 - life * 0.7) * r / 150;
      s += `<rect x="${x}" y="${y}" width="${sz}" height="${sz}" transform="rotate(${R() * 90 + t * 60} ${x} ${y})" fill="#d8d1c0" opacity="${(1 - life) * 0.9}"/>`; } }
    return s; },
  // 우주비행사 (pose: point|wave|float), 원점=몸통 중심
  astronaut(x, y, sc, t, pose = 'point') { const fy = Math.sin(t * 1.2) * 14, fr = Math.sin(t * 0.9) * 3; let s = `<g transform="translate(${x} ${y + fy}) rotate(${-6 + fr}) scale(${sc})">`;
    s += `<rect x="-112" y="-118" width="74" height="160" rx="22" fill="#b7c1dc"/><rect x="-112" y="-118" width="30" height="160" rx="14" fill="#9aa5c6"/>`;
    s += `<path d="M-44 64 L-70 170 Q-72 186 -54 188 L-22 188 L-4 70 Z" fill="#dfe5f4"/><path d="M8 66 L46 150 Q52 162 66 156 L92 142 L48 62 Z" fill="${FC.white}"/><path d="M-74 176 L-20 176 L-18 196 Q-46 204 -78 198Z" fill="#5b6890"/><path d="M60 150 L96 132 L106 148 Q86 166 66 168Z" fill="#5b6890"/>`;
    s += `<path d="M-72 -104 Q-84 40 -54 74 L54 74 Q84 40 72 -104 Q0 -134 -72 -104Z" fill="${FC.white}"/><path d="M10 -128 Q60 -120 72 -104 Q84 40 54 74 L18 74 Q46 0 10 -128Z" fill="${FC.grey}"/>`;
    s += `<rect x="-36" y="-64" width="62" height="44" rx="9" fill="#2e3a6e"/><circle cx="-20" cy="-48" r="5" fill="#ff6b6b"/><circle cx="-4" cy="-48" r="5" fill="#ffd166" opacity="${0.6 + 0.4 * Math.sin(t * 4)}"/><circle cx="12" cy="-48" r="5" fill="#4ecdc4"/><rect x="-62" y="50" width="124" height="20" rx="8" fill="#8a95b5"/><rect x="-10" y="50" width="20" height="20" rx="4" fill="#e8b04a"/>`;
    s += `<path d="M-66 -84 Q-110 -20 -96 34" fill="none" stroke="#dfe5f4" stroke-width="40" stroke-linecap="round"/><circle cx="-96" cy="40" r="22" fill="${FC.orange}"/>`;
    if (pose === 'point') s += `<path d="M58 -92 Q110 -130 150 -198" fill="none" stroke="${FC.white}" stroke-width="40" stroke-linecap="round"/><circle cx="154" cy="-206" r="22" fill="${FC.orange}"/><path d="M162 -222 L186 -258" stroke="${FC.orange}" stroke-width="13" stroke-linecap="round"/>`;
    else if (pose === 'wave') { const w = Math.sin(t * 6) * 12; s += `<path d="M58 -92 Q120 -110 ${130 + w} -200" fill="none" stroke="${FC.white}" stroke-width="40" stroke-linecap="round"/><circle cx="${132 + w}" cy="-210" r="24" fill="${FC.orange}"/>`; }
    else s += `<path d="M58 -92 Q110 -40 104 30" fill="none" stroke="${FC.white}" stroke-width="40" stroke-linecap="round"/><circle cx="104" cy="38" r="22" fill="${FC.orange}"/>`;
    s += `<circle cx="0" cy="-176" r="80" fill="${FC.white}"/><path d="M20 -254 A80 80 0 0 1 20 -98 A90 90 0 0 0 20 -254Z" fill="${FC.grey}"/><ellipse cx="16" cy="-174" rx="58" ry="50" fill="url(#fVisor)"/>`;
    s += `<path d="M-26 -200 Q-4 -222 30 -218" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.75"/><path d="M44 -150 Q58 -160 62 -178" fill="none" stroke="#8fd6ff" stroke-width="5" stroke-linecap="round" opacity="0.6"/><rect x="-90" y="-186" width="16" height="30" rx="6" fill="#b7c1dc"/>`;
    return s + `</g>`; },
  // 사람(플랫, 얼굴은 점 눈만). pose: stand|point|shrug|think|shock. o: {coat, shirt, hair, skin, pants, hairStyle:'short'|'bob'|'bun'}
  person(x, y, sc, t, pose = 'stand', o = {}) { o = Object.assign({ coat: '#eef2fb', coat2: '#c9d2e8', shirt: '#3a7bff', hair: '#2b2f4a', skin: '#f2a98a', skin2: '#dc8c6e', pants: '#2b3566', hairStyle: 'short', glasses: false }, o);
    const br = Math.sin(t * 2.4) * 3; let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
    s += `<ellipse cx="0" cy="250" rx="110" ry="16" fill="#000" opacity="0.25"/>`;
    s += `<path d="M-46 120 L-52 240 L-14 240 L-6 130Z M6 130 L14 240 L52 240 L46 120Z" fill="${o.pants}"/><path d="M-60 236 L-10 236 L-8 252 L-64 252Z M10 236 L60 236 L64 252 L8 252Z" fill="#1c1f33"/>`;
    s += `<g transform="translate(0 ${br * 0.3})">`;
    s += `<path d="M-74 -40 Q-80 60 -70 140 L70 140 Q80 60 74 -40 Q40 -64 0 -64 Q-40 -64 -74 -40Z" fill="${o.coat}"/><path d="M10 -64 Q40 -64 74 -40 Q80 60 70 140 L24 140 Q40 40 10 -64Z" fill="${o.coat2}"/>`;
    s += `<path d="M-20 -60 L0 10 L20 -60Z" fill="${o.shirt}"/><path d="M-26 -62 L-6 20 L-40 -10Z M26 -62 L6 20 L40 -10Z" fill="${o.coat}" opacity="0.95"/>`;
    s += `<rect x="-16" y="-84" width="32" height="30" fill="${o.skin2}"/>`;
    const arm = (sx, path, hx, hy) => `<path d="${path}" fill="none" stroke="${sx < 0 ? o.coat : o.coat2}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${hx}" cy="${hy}" r="17" fill="${o.skin}"/>`;
    const w = Math.sin(t * 5) * 6;
    const P = { stand: [['M-66 -30 Q-86 40 -74 100', -74, 108], ['M66 -30 Q86 40 74 100', 74, 108]],
      point: [['M-66 -30 Q-86 40 -74 100', -74, 108], [`M66 -30 Q120 -60 ${170 + w * 0.3} -120`, 176 + w * 0.3, -126]],
      shrug: [['M-66 -30 Q-120 10 -130 -40', -134, -50], ['M66 -30 Q120 10 130 -40', 134, -50]],
      think: [['M-66 -30 Q-86 40 -74 100', -74, 108], ['M66 -30 Q70 40 20 -70', 18, -80]],
      shock: [['M-66 -30 Q-110 -80 -90 -170', -88, -180], ['M66 -30 Q110 -80 90 -170', 88, -180]] }[pose];
    s += arm(-1, P[0][0], P[0][1], P[0][2]) + arm(1, P[1][0], P[1][1], P[1][2]);
    // 머리
    s += `<g transform="rotate(${pose === 'think' ? 6 : pose === 'shock' ? -3 : Math.sin(t * 1.3) * 2} 0 -90)">`;
    s += `<ellipse cx="0" cy="-140" rx="58" ry="64" fill="${o.skin}"/><path d="M20 -200 Q64 -180 58 -130 Q54 -90 20 -78 Q44 -130 20 -200Z" fill="${o.skin2}" opacity="0.6"/>`;
    s += `<circle cx="-58" cy="-134" r="12" fill="${o.skin2}"/><circle cx="58" cy="-134" r="12" fill="${o.skin2}"/>`;
    if (o.hairStyle === 'bob') s += `<path d="M-66 -120 C-74 -200 -30 -214 0 -214 C40 -214 76 -196 66 -120 L60 -98 L48 -150 C20 -160 -10 -176 -30 -186 C-40 -160 -52 -140 -56 -98Z" fill="${o.hair}"/>`;
    else if (o.hairStyle === 'bun') s += `<circle cx="0" cy="-214" r="26" fill="${o.hair}"/><path d="M-60 -140 C-64 -196 -30 -208 0 -208 C34 -208 64 -196 60 -140 C40 -170 -20 -176 -60 -140Z" fill="${o.hair}"/>`;
    else s += `<path d="M-60 -136 C-66 -196 -30 -212 2 -212 C38 -212 66 -194 60 -138 C52 -160 30 -176 -6 -170 C-30 -166 -48 -158 -60 -136Z" fill="${o.hair}"/>`;
    const ey = pose === 'shock' ? 4 : 0, bl = (t % 3.7) < 0.12;
    s += bl ? `<path d="M-30 -136 l14 0 M16 -136 l14 0" stroke="${FC.ink}" stroke-width="4" stroke-linecap="round"/>` : `<ellipse cx="-22" cy="-136" rx="6" ry="${7 + ey}" fill="${FC.ink}"/><ellipse cx="22" cy="-136" rx="6" ry="${7 + ey}" fill="${FC.ink}"/>`;
    if (o.glasses) s += `<g fill="none" stroke="${FC.ink}" stroke-width="4"><circle cx="-22" cy="-136" r="17"/><circle cx="22" cy="-136" r="17"/><path d="M-5 -136 L5 -136"/></g>`;
    s += pose === 'shock' ? `<ellipse cx="0" cy="-104" rx="10" ry="13" fill="#7a2f3a"/>` : pose === 'shrug' || pose === 'think' ? `<path d="M-12 -104 Q0 -100 12 -106" fill="none" stroke="#7a2f3a" stroke-width="4" stroke-linecap="round"/>` : `<path d="M-14 -106 Q0 -96 14 -106" fill="none" stroke="#7a2f3a" stroke-width="4" stroke-linecap="round"/>`;
    s += `<ellipse cx="-34" cy="-116" rx="9" ry="5" fill="#ff7a8a" opacity="0.35"/><ellipse cx="34" cy="-116" rx="9" ry="5" fill="#ff7a8a" opacity="0.35"/>`;
    s += `</g></g></g>`; return s; },
  // 큰 숫자 팝 (빛무리 포함)
  bigNum(text, x, y, size, lt, t0 = 0, col = FC.yel) { const k = pop(lt, t0); if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) scale(${k})"><g filter="url(#fb8)" opacity="0.6">${T(text, 0, 0, size, col)}</g>${T(text, 0, 0, size, col, { stroke: '#0b0f26', sw: size * 0.1 })}</g>`; },
  // 정보 카드 (둥근 반투명 판 + 아이콘 원 + 글)
  card(x, y, w, title, body, k, col = FC.sky) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><rect x="${-w / 2}" y="-70" width="${w}" height="140" rx="30" fill="#ffffff" opacity="0.1"/><rect x="${-w / 2}" y="-70" width="${w}" height="140" rx="30" fill="none" stroke="${col}" stroke-width="4" opacity="0.7"/><circle cx="${-w / 2 + 74}" cy="0" r="44" fill="${col}"/>${T(title, -w / 2 + 74, 16, 44, '#0b0f26')}${T(body, 40, 16, 46, '#ffffff', { anchor: 'middle' })}</g>`; },
  arrow(x1, y1, x2, y2, k, col = FC.yel) { if (k <= 0) return ''; const p = E.out(cl(k)), ex = lerp(x1, x2, p), ey = lerp(y1, y2, p), a = Math.atan2(y2 - y1, x2 - x1);
    return `<path d="M${x1} ${y1} L${ex} ${ey}" stroke="${col}" stroke-width="14" stroke-linecap="round"/><path d="M${ex + Math.cos(a) * 26} ${ey + Math.sin(a) * 26} L${ex + Math.cos(a + 2.5) * 30} ${ey + Math.sin(a + 2.5) * 30} L${ex + Math.cos(a - 2.5) * 30} ${ey + Math.sin(a - 2.5) * 30}Z" fill="${col}"/>`; },
  // 막대 그래프 (값 배열, 강조 인덱스)
  bars(x, y, w, h, vals, labels, k, hi = -1) { const n = vals.length, bw = w / n * 0.6, mx = Math.max(...vals); let s = '';
    vals.forEach((v, i) => { const bh = h * v / mx * E.out(pr(k, i * 0.12, i * 0.12 + 0.6)), bx = x + (i + 0.2) * w / n;
      s += `<rect x="${bx}" y="${y - bh}" width="${bw}" height="${bh}" rx="12" fill="${i === hi ? FC.yel : FC.sky}" opacity="${i === hi ? 1 : 0.75}"/>` + T(labels[i], bx + bw / 2, y + 52, 38, '#cfe6ff'); });
    return s + `<path d="M${x} ${y} L${x + w} ${y}" stroke="#cfe6ff" stroke-width="4" opacity="0.6"/>`; },
};
