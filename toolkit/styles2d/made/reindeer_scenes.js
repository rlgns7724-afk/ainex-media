// 순록의 빨간 코와 파란 눈 — 모던 플랫 벡터(과학 what-if)
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '순록의 진짜 무기는?';
const TOPIC = '빨간 코 vs 파란 눈, 순록의 겨울 생존법';
const SOURCE = '출처: BMJ(2012), Proc. R. Soc. B(2013), 사이언스 뉴스, UCL, NPR';
const TAGS = { scope: '현미경으로 본 코', thermal: '열화상 카메라', real: '빨간 코 = 사실', myth: '다들 믿는 것', but: '', nolight: '코는 빛을 못 낸다',
  heater: '코의 진짜 역할', dark: '해 없는 북극 겨울', eye: '비밀은 눈', mirror: '눈 속 거울 층', color: '여름 vs 겨울', why: '왜 바뀔까',
  trade: '밝게 ↔ 흐리게', food: '먹이 찾기', uv: '자외선 시력', absorb: '튕기는 눈, 삼키는 먹이', view: '사람 눈 vs 순록 눈', twist: '진짜 무기', ask: '' };
const MASCOT = { hook: 'point', scope: 'point', thermal: 'point', real: 'shock', myth: 'think', but: 'shock', nolight: 'shock', heater: 'point',
  dark: 'think', eye: 'point', mirror: 'point', color: 'shock', why: 'point', trade: 'think', food: 'think', uv: 'point', absorb: 'point', view: 'shock', twist: 'point', ask: 'think' };
const CU = k => TL.cues[k];
const SC = TL.scenes.reduce((o, s) => (o[s.name] = s, o), {});
const rel = (k, n) => CU(k) - SC[n].start;
const INK = '#0b0f26';
const label = (s, x, y, size = 46, col = '#fff') => T(s, x, y, size, col, { stroke: INK, sw: Math.max(6, size * 0.16) });
function pill(s, x, y, size, col, k, tc = INK) { if (k <= 0) return ''; const w = textW(s, size) + 64;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.5}" rx="${size * 0.75}" fill="${col}"/>${T(s, 0, size * 0.18, size, tc)}</g>`; }
const XMARK = (x, y, r, k) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="${INK}" stroke-width="${r * 0.5}" stroke-linecap="round"/><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="${FC.pink}" stroke-width="${r * 0.32}" stroke-linecap="round"/></g>`;
const CHECK = (x, y, r, k) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} 0 L${-r * .3} ${r * .7} L${r} ${-r * .7}" fill="none" stroke="${INK}" stroke-width="${r * 0.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${-r} 0 L${-r * .3} ${r * .7} L${r} ${-r * .7}" fill="none" stroke="${FC.teal}" stroke-width="${r * 0.32}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const RED = '#ff3b3b', GOLD = '#ffc24a', DEEP = '#2f6bff', UVC = '#a35bff';

// ---------- 배경 ----------
// 북극의 밤: 하늘 + 오로라 + 눈 언덕 + 침엽수
function ARCTIC(t, seed = 7, o = {}) { const R = rng(seed); let s = `<rect width="1080" height="1920" fill="url(#fSky)"/>`;
  if (o.dusk) s += `<rect y="900" width="1080" height="500" fill="${o.dusk}" opacity="0.35" filter="url(#fb70)"/>`;
  for (let i = 0; i < 120; i++) { const x = R() * 1080, y = R() * 1100, r = 0.8 + R() * 1.8; s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.3 + 0.6 * Math.abs(Math.sin(t * 1.4 + R() * 6))}"/>`; }
  if (o.aurora !== false) { s += `<g filter="url(#fb30)" opacity="0.55">`; for (let k = 0; k < 3; k++) { let d = `M-50 ${420 + k * 70}`; for (let x = 0; x <= 1130; x += 60) d += ` L${x} ${420 + k * 70 + Math.sin(x / 140 + t * 0.6 + k) * 60}`; s += `<path d="${d}" fill="none" stroke="${k === 1 ? '#2fd3b0' : '#5fd0ff'}" stroke-width="${60 - k * 14}" opacity="${0.5 - k * 0.12}"/>`; } s += `</g>`; }
  const hz = o.hz || 1360;
  s += `<path d="M0 ${hz - 60} Q260 ${hz - 160} 540 ${hz - 80} Q820 ${hz - 10} 1080 ${hz - 120} L1080 1920 L0 1920Z" fill="#2a3a78"/>`;
  for (let i = 0; i < 9; i++) { const x = 40 + i * 125 + R() * 40, h = 90 + R() * 70, y = hz - 70 - Math.sin(x / 180) * 40; s += `<path d="M${x} ${y - h} L${x - h * 0.32} ${y} L${x + h * 0.32} ${y}Z" fill="#1b2756"/><path d="M${x} ${y - h} L${x} ${y} L${x + h * 0.32} ${y}Z" fill="#15204a"/>`; }
  s += `<path d="M0 ${hz} Q300 ${hz - 70} 620 ${hz - 20} Q900 ${hz + 20} 1080 ${hz - 30} L1080 1920 L0 1920Z" fill="${o.snow || '#c9d6f5'}"/>`;
  s += `<path d="M0 ${hz + 120} Q400 ${hz + 60} 1080 ${hz + 140} L1080 1920 L0 1920Z" fill="${o.snow2 || '#aebde6'}" opacity="0.7"/>`;
  return s; }
function SNOWFALL(t, seed = 3, n = 60, op = 0.8) { const R = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const x = (R() * 1080 + Math.sin(t + i) * 20), y = ((R() * 1920 + t * (40 + R() * 60)) % 1920); s += `<circle cx="${x}" cy="${y}" r="${2 + R() * 4}" fill="#fff" opacity="${op * (0.4 + R() * 0.6)}"/>`; } return s; }

// ---------- 순록 (옆모습, 오른쪽을 봄, 원점 = 몸통 중심) ----------
function REINDEER(x, y, sc, t, o = {}) {
  o = Object.assign({ walk: 0, nose: 'red', eye: null, glow: 0, thermal: false, beam: 0, flip: false }, o);
  const P = o.thermal ? { b: '#3b2a8a', b2: '#2b1f6e', belly: '#5a2f9a', neck: '#7a2f9a', head: '#c2378f', snout: '#ff6a3d', ruff: '#6a3fd1', ant: '#2b1f6e', leg: '#2b1f6e', hoof: '#1b1450', nose: '#fff2a8' }
    : { b: '#8a5a3c', b2: '#6e452d', belly: '#c79a6e', neck: '#7d5034', head: '#8a5a3c', snout: '#9c6a48', ruff: '#efe4cf', ant: '#e8d5b0', leg: '#5e3a26', hoof: '#2b1d14', nose: o.nose === 'red' ? RED : '#2b1d14' };
  const ph = t * 6, sw = o.walk ? 26 : 0, bob = o.walk ? Math.abs(Math.sin(ph)) * -6 : Math.sin(t * 1.5) * 2;
  let s = `<g transform="translate(${x} ${y + bob}) scale(${o.flip ? -sc : sc} ${sc})">`;
  s += `<ellipse cx="0" cy="${236 - bob}" rx="200" ry="20" fill="#000" opacity="0.22"/>`;
  const leg = (lx, k, back) => { const a = Math.sin(ph + k) * sw; return `<path d="M${lx} 40 L${lx + a * 0.4} 140 L${lx + a} 224" fill="none" stroke="${back ? P.b2 : P.leg}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><rect x="${lx + a - 16}" y="216" width="32" height="18" rx="6" fill="${P.hoof}"/>`; };
  s += leg(-110, Math.PI, 1) + leg(100, 0, 1);
  // 꼬리
  s += `<path d="M-168 -30 Q-196 -40 -192 -10 Q-182 4 -166 -6Z" fill="${P.ruff}"/>`;
  s += `<ellipse cx="0" cy="0" rx="178" ry="92" fill="${P.b}"/><path d="M-160 30 Q0 110 160 30 Q120 92 0 92 Q-120 92 -160 30Z" fill="${P.b2}" opacity="0.7"/><ellipse cx="-10" cy="48" rx="120" ry="34" fill="${P.belly}" opacity="0.55"/>`;
  s += leg(-80, 0, 0) + leg(130, Math.PI, 0);
  // 목 + 갈기
  s += `<path d="M100 -70 L176 -210 L262 -186 L196 -10 Q150 20 110 0Z" fill="${P.neck}"/>`;
  s += `<path d="M150 -60 Q170 -150 210 -170 L232 -120 Q214 -40 176 20 Q150 10 150 -60Z" fill="${P.ruff}"/>`;
  // 머리
  s += `<g transform="translate(232 -196) rotate(${o.walk ? Math.sin(ph) * 3 : Math.sin(t * 1.2) * 3})">`;
  // 뿔
  const antler = (dx, col, w) => `<g transform="translate(${dx} 0)" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"><path d="M-14 -36 C-30 -110 -90 -150 -96 -230"/><path d="M-40 -112 L-6 -168"/><path d="M-70 -160 L-40 -220"/><path d="M-90 -196 L-130 -240"/><path d="M-24 -60 L20 -84 L36 -60"/></g>`;
  s += antler(-14, o.thermal ? P.ant : '#cbb48a', 14) + antler(0, P.ant, 16);
  s += `<path d="M-40 -34 Q-74 -64 -66 -30 Q-56 -14 -36 -16Z" fill="${P.b2}"/>`;
  s += `<ellipse cx="0" cy="0" rx="62" ry="46" fill="${P.head}"/><ellipse cx="70" cy="18" rx="56" ry="32" fill="${P.snout}"/><path d="M-20 40 Q40 56 110 40 Q80 56 20 54Z" fill="${P.b2}" opacity="0.6"/>`;
  // 눈
  if (o.eye) s += `<circle cx="10" cy="-12" r="${16}" fill="${o.eye}" opacity="${0.35 + 0.25 * Math.sin(t * 4)}" filter="url(#fb8)"/>`;
  s += `<ellipse cx="10" cy="-12" rx="10" ry="9" fill="#1a110c"/>` + (o.eye ? `<ellipse cx="10" cy="-11" rx="6" ry="3.5" fill="${o.eye}"/>` : '') + `<circle cx="7" cy="-15" r="3" fill="#fff"/>`;
  // 코
  if (o.glow > 0 && !o.thermal) s += `<circle cx="122" cy="12" r="${46 + Math.sin(t * 5) * 6}" fill="${RED}" opacity="${0.55 * o.glow}" filter="url(#fb30)"/>`;
  if (o.thermal) s += `<circle cx="118" cy="12" r="${60 + Math.sin(t * 4) * 6}" fill="#ffe66d" opacity="${0.6 * o.glow}" filter="url(#fb30)"/><ellipse cx="96" cy="14" rx="30" ry="24" fill="#ffb03d" opacity="${o.glow}"/>`;
  s += `<ellipse cx="120" cy="10" rx="17" ry="15" fill="${P.nose}"/><ellipse cx="115" cy="5" rx="5" ry="4" fill="#fff" opacity="0.6"/>`;
  s += `</g></g>`; return s; }
// 코에서 나가는 빛 (전설 속 '등불'), 원점 = 코
function BEAM(x, y, len, ang, op, t) { if (op <= 0) return ''; const a = ang * Math.PI / 180, sp = 0.32; const x1 = x + Math.cos(a - sp) * len, y1 = y + Math.sin(a - sp) * len, x2 = x + Math.cos(a + sp) * len, y2 = y + Math.sin(a + sp) * len;
  return `<path d="M${x} ${y} L${x1} ${y1} L${x2} ${y2}Z" fill="#ffd27a" opacity="${op * (0.28 + 0.05 * Math.sin(t * 9))}" filter="url(#fb8)"/><path d="M${x} ${y} L${lerp(x, x1, .6)} ${lerp(y, y1, .6)} L${lerp(x, x2, .6)} ${lerp(y, y2, .6)}Z" fill="#fff3c4" opacity="${op * 0.3}" filter="url(#fb8)"/>`; }
// 큰 눈(정면 클로즈업): tap = 반사층 색, pupil 0..1, open 눈꺼풀
function EYE(x, y, r, t, o = {}) { o = Object.assign({ tap: GOLD, pupil: 0.4, blur: 0 }, o); const pw = r * (0.35 + 0.5 * o.pupil), phh = r * (0.16 + 0.3 * o.pupil);
  let s = `<g transform="translate(${x} ${y})">`;
  s += `<path d="M${-r * 1.7} 0 Q0 ${-r * 1.45} ${r * 1.7} 0 Q0 ${r * 1.45} ${-r * 1.7} 0Z" fill="#6e452d"/><path d="M${-r * 1.5} 0 Q0 ${-r * 1.25} ${r * 1.5} 0 Q0 ${r * 1.25} ${-r * 1.5} 0Z" fill="#4a2d1c"/>`;
  s += `<circle r="${r}" fill="#2a1a12"/><circle r="${r * 0.92}" fill="#3a2418"/>`;
  s += `<ellipse rx="${pw * 1.25}" ry="${phh * 1.6}" fill="${o.tap}" opacity="${0.55 + 0.15 * Math.sin(t * 3)}" filter="url(#fb30)"/>`;
  s += `<ellipse rx="${pw}" ry="${phh}" fill="#08060a"/><ellipse rx="${pw * 0.8}" ry="${phh * 0.7}" fill="${o.tap}" opacity="0.85"/><ellipse rx="${pw * 0.45}" ry="${phh * 0.35}" fill="#fff" opacity="0.35"/>`;
  s += `<circle cx="${-r * 0.35}" cy="${-r * 0.4}" r="${r * 0.14}" fill="#fff" opacity="0.85"/><circle cx="${r * 0.3}" cy="${r * 0.35}" r="${r * 0.06}" fill="#fff" opacity="0.6"/>`;
  s += `<path d="M${-r * 1.7} 0 Q0 ${-r * 1.45} ${r * 1.7} 0" fill="none" stroke="#2b1d14" stroke-width="${r * 0.08}" stroke-linecap="round"/>`;
  return s + `</g>`; }
// 늑대 (옆모습, 왼쪽을 봄)
function WOLF(x, y, sc, t, col = '#e6ecf7', col2 = '#c3cde3') { const tw = Math.sin(t * 3) * 6; let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
  s += `<path d="M110 -20 Q170 -40 ${190 + tw} -90 Q170 -20 120 10Z" fill="${col2}"/>`;
  s += `<path d="M-60 30 L-66 110 M-30 34 L-24 110 M60 30 L56 110 M90 30 L98 110" stroke="${col2}" stroke-width="18" stroke-linecap="round"/>`;
  s += `<ellipse cx="20" cy="0" rx="110" ry="50" fill="${col}"/><path d="M-60 -30 L-150 -60 L-190 -40 L-160 -10 L-80 20Z" fill="${col}"/><path d="M-120 -50 L-110 -96 L-90 -46Z M-90 -40 L-76 -84 L-62 -36Z" fill="${col2}"/>`;
  s += `<circle cx="-128" cy="-42" r="5" fill="${INK}"/><circle cx="-190" cy="-42" r="7" fill="${INK}"/>`;
  return s + `</g>`; }
// 이끼(지의류) 덤불
function LICHEN(x, y, sc, col = '#d9e4c8', col2 = '#b9c9a0') { let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
  [[-40, 0, 34], [0, -14, 40], [40, 0, 32], [-14, 14, 28], [22, 16, 26]].forEach(([a, b, r], i) => s += `<circle cx="${a}" cy="${b}" r="${r}" fill="${i % 2 ? col2 : col}"/>`);
  [[-30, -8], [6, -24], [36, -6], [0, 4]].forEach(([a, b]) => s += `<circle cx="${a}" cy="${b}" r="7" fill="${col2}" opacity="0.8"/>`);
  return s + `</g>`; }
// 썰매 (선물 자루)
function SLED(x, y, sc) { return `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-170 40 L170 40 Q210 40 214 0" fill="none" stroke="#ffd27a" stroke-width="14" stroke-linecap="round"/><path d="M-140 -80 L130 -80 L150 26 L-150 26Z" fill="#c2378f"/><path d="M-140 -80 L130 -80 L134 -56 L-142 -56Z" fill="#ff5f9e"/><ellipse cx="-30" cy="-120" rx="80" ry="60" fill="#8a5a3c"/><path d="M-60 -170 L0 -176" stroke="#ffd27a" stroke-width="10"/><rect x="40" y="-150" width="70" height="70" rx="8" fill="#2fd3b0"/><path d="M75 -150 L75 -80 M40 -115 L110 -115" stroke="#ffd27a" stroke-width="10"/></g>`; }
// 혈관망 (현미경 시야)
function VESSELS(cx, cy, r, k, dense, seed) { const R = rng(seed); let s = ''; const n = Math.round(dense * 14);
  for (let i = 0; i < n; i++) { if (pr(k, i / n * 0.7, i / n * 0.7 + 0.3) <= 0) continue; const a = R() * Math.PI * 2, x0 = cx + Math.cos(a) * r * 1.1, y0 = cy + Math.sin(a) * r * 1.1;
    let d = `M${x0} ${y0}`, px = x0, py = y0; const tx = cx + (R() - 0.5) * r, ty = cy + (R() - 0.5) * r;
    for (let j = 1; j <= 5; j++) { px = lerp(x0, tx, j / 5) + (R() - 0.5) * 60; py = lerp(y0, ty, j / 5) + (R() - 0.5) * 60; d += ` L${px.toFixed(0)} ${py.toFixed(0)}`; }
    s += `<path d="${d}" fill="none" stroke="#b0102a" stroke-width="${16 + R() * 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ff4d5e" stroke-width="${8 + R() * 4}" stroke-linecap="round" stroke-linejoin="round"/>`; }
  return s; }
function LENS(cx, cy, r, inner, id, bg = '#ffe1d6') { return `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 26}" fill="#1b2147"/><circle cx="${cx}" cy="${cy}" r="${r + 14}" fill="#5fd0ff" opacity="0.6"/><g clip-path="url(#${id})"><rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" fill="${bg}"/>${inner}<circle cx="${cx - r * 0.4}" cy="${cy - r * 0.45}" r="${r * 0.5}" fill="#fff" opacity="0.12"/></g>`; }
// 온도계
function THERMO(x, y, h, lvl, txt) { return `<g transform="translate(${x} ${y})"><rect x="-26" y="${-h}" width="52" height="${h}" rx="26" fill="#eef2fb"/><circle cy="20" r="44" fill="#eef2fb"/><circle cy="20" r="32" fill="${FC.sky}"/><rect x="-14" y="${-h * lvl}" width="28" height="${h * lvl + 10}" rx="14" fill="${FC.sky}"/>${label(txt, 0, -h - 30, 52, FC.sky)}</g>`; }

// ---------- 장면 ----------
const SCN = {
  hook: (lt, t) => ARCTIC(t, 7) + SNOWFALL(t, 4, 50) + REINDEER(400, 940, 1.05, t, { glow: 1, eye: DEEP })
    + F.bigNum('25%', 800, 640, 150, lt, 1.4, RED) + T('더 빽빽한 코 혈관', 800, 730, 46, '#ffd6d6', { stroke: INK, sw: 8, op: cl((lt - 1.8) * 3) }),
  scope: (lt, t) => { const k1 = cl(lt / 1.6), k2 = pr(lt, rel('vein', 'scope'), rel('vein', 'scope') + 1.6);
    return F.lab(t, 5) + LENS(330, 720, 230, VESSELS(330, 720, 230, k1, 1, 11), 'ln1')
      + label('순록 코 속', 330, 1010, 50, '#ffd27a')
      + (k2 > 0 ? F.bars(600, 980, 420, 420, [100, 125], ['사람', '순록'], k2, 1) : '')
      + F.bigNum('+25%', 900, 470, 92, lt, rel('vein', 'scope') + 0.9, RED)
      + `<g transform="translate(330 1380)">${T('2012 · BMJ 연구', 0, 0, 40, '#cfe6ff', { stroke: INK, sw: 6 })}</g>`; },
  thermal: (lt, t) => { const hk = pr(lt, rel('hot', 'thermal'), rel('hot', 'thermal') + 0.8);
    let s = `<rect width="1080" height="1920" fill="#120a3a"/>` + F.glow(540, 800, 380, '#3b2a8a', 0.6);
    s += REINDEER(150, 1140, 1.9, t, { thermal: true, glow: 0.3 + 0.7 * hk });
    const sb = 'thg'; s += `<linearGradient id="${sb}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1b1450"/><stop offset="0.35" stop-color="#6a3fd1"/><stop offset="0.6" stop-color="#c2378f"/><stop offset="0.8" stop-color="#ff6a3d"/><stop offset="1" stop-color="#fff2a8"/></linearGradient>`;
    s += `<rect x="960" y="420" width="44" height="560" rx="22" fill="url(#${sb})"/>` + T('뜨거움', 982, 400, 34, '#fff2a8') + T('차가움', 982, 1030, 34, '#9fa8ff');
    s += pill('열화상', 180, 430, 44, '#ff6a3d', cl(lt * 3), '#fff');
    return s + (hk > 0 ? `<g opacity="${hk}">${F.arrow(700, 540, 790, 730, hk, '#fff2a8')}</g>` : ''); },
  real: (lt, t) => ARCTIC(t, 9, { aurora: true }) + SNOWFALL(t, 6, 40) + REINDEER(380, 950, 1.0, t, { glow: 0.8 })
    + CHECK(820, 560, 70, pr(lt, rel('real', 'real'), rel('real', 'real') + 0.4)) + label('진짜 빨갛다', 820, 700, 56, FC.teal),
  myth: (lt, t) => { const sw = Math.sin(t * 1.3) * 6; return ARCTIC(t, 13, { aurora: false }) + SNOWFALL(t, 8, 60)
    + BEAM(380 + 1.0 * 352, 1000 - 1.0 * 186, 760, 12 + sw, cl(lt * 2), t)
    + SLED(160, 1100, 0.8) + REINDEER(380, 1000, 1.0, t, { walk: 1, glow: 1 })
    + T('"코가 길을 밝혀 준다?"', 540, 560, 62, '#ffd27a', { stroke: INK, sw: 10, op: cl((lt - 0.3) * 3) }); },
  but: (lt, t) => `<rect width="1080" height="1920" fill="#1f4fd8"/>` + F.glow(540, 900, 400, '#5fd0ff', 0.4) + T('그런데 말이죠,', 540, 960, 120, '#fff', { stroke: INK, sw: 14, op: cl(lt * 4) }),
  nolight: (lt, t) => { const fl = lt < 0.7 ? (Math.sin(lt * 60) > 0 ? 1 - lt / 0.7 : 0) : 0; return ARCTIC(t, 13, { aurora: false }) + SNOWFALL(t, 8, 60)
    + BEAM(380 + 1.0 * 352, 1000 - 1.0 * 186, 760, 12, fl, t) + SLED(160, 1100, 0.8) + REINDEER(380, 1000, 1.0, t, { glow: 0.5 })
    + XMARK(800, 620, 90, pr(lt, 0.7, 1.1)) + label('빛 = 0', 800, 520, 64, FC.pink); },
  heater: (lt, t) => { const wk = pr(lt, rel('warm', 'heater') - 0.4, rel('warm', 'heater') + 0.4); let s = ARCTIC(t, 21, { aurora: false, hz: 1500 });
    s += SNOWFALL(t, 12, 90, 0.9) + REINDEER(120, 1180, 2.6, t, { glow: 0.6 });
    const nx = 120 + 2.6 * 352, ny = 1180 - 2.6 * 186; // 코 위치
    for (let i = 0; i < 3; i++) { const yy = ny - 110 - ((t * 60 + i * 50) % 150); s += `<path d="M${nx - 60 + i * 50} ${yy + 60} q-18 -20 0 -40 q18 -20 0 -40" fill="none" stroke="#ff8a5b" stroke-width="10" stroke-linecap="round" opacity="${0.9 * (1 - ((t * 60 + i * 50) % 150) / 150)}"/>`; }
    s += THERMO(170, 860, 330, 0.1, '-50°C');
    s += pill('언 코 방지 = 난로', 640, 1430, 48, '#ff8a5b', wk, '#fff');
    return s; },
  dark: (lt, t) => { let s = ARCTIC(t, 31, { dusk: '#3a7bff' }); s += `<circle cx="540" cy="1360" r="120" fill="#ffd27a" opacity="0.25" filter="url(#fb30)"/>`;
    s += `<g transform="translate(540 ${1310 + 160 * E.out(cl(lt / 1.5))})"><circle r="70" fill="#ffd27a" opacity="${1 - 0.6 * cl(lt / 1.5)}"/></g>` + ARCTICFG(t);
    s += REINDEER(280, 1530, 0.6, t, { walk: 0 }) + REINDEER(600, 1560, 0.5, t + 1, { flip: true });
    s += label('해가 거의 안 뜸', 540, 620, 64, '#cfe6ff') + T('?', 540, 820, 160, FC.yel, { stroke: INK, sw: 16, op: pr(lt, rel('seeq', 'dark'), rel('seeq', 'dark') + 0.3) });
    return s; },
  eye: (lt, t) => { const z = E.inOut(cl(lt / 1.4)); let s = F.space(t, 41, { stars: 120 });
    s += `<g opacity="${1 - z}">${REINDEER(300, 1100, 1.6, t, { eye: DEEP })}</g>`;
    s += `<g opacity="${z}" transform="translate(540 760) scale(${0.4 + 0.6 * z}) translate(-540 -760)">${EYE(540, 760, 230, t, { tap: DEEP, pupil: 0.6 })}</g>`;
    s += pill('코 ✕', 330, 1420, 52, FC.pink, pr(lt, rel('eyes', 'eye') - 0.6, rel('eyes', 'eye') - 0.2), '#fff') + pill('눈 ✓', 640, 1420, 52, FC.teal, pr(lt, rel('eyes', 'eye'), rel('eyes', 'eye') + 0.4));
    return s; },
  mirror: (lt, t) => { const mk = pr(lt, rel('mir', 'mirror'), rel('mir', 'mirror') + 0.6); let s = F.lab(t, 9);
    const cx = 560, cy = 740, R0 = 330;
    s += `<circle cx="${cx}" cy="${cy}" r="${R0 + 18}" fill="#eef2fb" opacity="0.9"/><circle cx="${cx}" cy="${cy}" r="${R0}" fill="#1b2a5a"/>`;
    s += `<path d="M${cx + R0 * 0.2} ${cy - R0 * 0.98} A${R0} ${R0} 0 0 1 ${cx + R0 * 0.2} ${cy + R0 * 0.98}" fill="none" stroke="#ff9a82" stroke-width="26"/>`;
    s += `<path d="M${cx + R0 * 0.32} ${cy - R0 * 0.9} A${R0 - 26} ${R0 - 26} 0 0 1 ${cx + R0 * 0.32} ${cy + R0 * 0.9}" fill="none" stroke="${GOLD}" stroke-width="${22 * (0.3 + 0.7 * mk)}" opacity="${0.3 + 0.7 * mk}"/>`;
    s += `<ellipse cx="${cx - R0 + 40}" cy="${cy}" rx="44" ry="120" fill="#cfe6ff" opacity="0.8"/>`;
    // 광선: 들어와서 반사
    for (let i = 0; i < 3; i++) { const yy = cy - 90 + i * 90, ph = cl((lt - i * 0.25) / 1.2); const ex = lerp(60, cx + R0 * 0.55, ph);
      s += `<path d="M60 ${yy} L${ex} ${yy + (ex - 60) * (cy - yy) * 0.0006}" stroke="#ffd27a" stroke-width="10" stroke-linecap="round" opacity="0.9"/>`;
      if (mk > 0) { const bp = cl((lt - rel('mir', 'mirror') - i * 0.2) / 1.0); s += `<path d="M${cx + R0 * 0.55} ${yy} L${lerp(cx + R0 * 0.55, cx - R0 * 0.6, bp)} ${yy - 40 * bp}" stroke="#fff3c4" stroke-width="7" stroke-dasharray="18 12" stroke-linecap="round" opacity="${0.9}"/>`; } }
    s += label('빛', 110, cy - 140, 48, '#ffd27a') + label('망막', cx + R0 * 0.35, cy - R0 - 40, 44, '#ff9a82');
    s += pill('거울 층 = 빛을 한 번 더', 540, 1430, 48, GOLD, mk);
    return s; },
  color: (lt, t) => { const bk = pr(lt, rel('blue', 'color'), rel('blue', 'color') + 0.5); let s = F.space(t, 51, { stars: 140 });
    s += `<rect x="40" y="420" width="480" height="640" rx="40" fill="#ffd27a" opacity="0.12"/><rect x="560" y="420" width="480" height="640" rx="40" fill="#3a7bff" opacity="${0.12 + 0.1 * bk}"/>`;
    s += EYE(280, 760, 120, t, { tap: GOLD, pupil: 0.25 }) + `<g opacity="${0.25 + 0.75 * bk}">${EYE(800, 760, 120, t, { tap: bk > 0 ? DEEP : '#555', pupil: 0.9 })}</g>`;
    s += `<g transform="translate(280 520)"><circle r="44" fill="${GOLD}"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${Math.cos(i * .785) * 58} ${Math.sin(i * .785) * 58} L${Math.cos(i * .785) * 78} ${Math.sin(i * .785) * 78}" stroke="${GOLD}" stroke-width="10" stroke-linecap="round"/>`).join('')}</g>`;
    s += `<g transform="translate(800 520) rotate(${t * 20})" stroke="#cfe6ff" stroke-width="10" stroke-linecap="round">${[0, 1, 2].map(i => `<path d="M${Math.cos(i * 1.047) * 52} ${Math.sin(i * 1.047) * 52} L${-Math.cos(i * 1.047) * 52} ${-Math.sin(i * 1.047) * 52}"/>`).join('')}</g>`;
    s += label('여름 · 금색', 280, 990, 54, GOLD) + `<g opacity="${bk}">${label('겨울 · 짙은 파랑', 800, 990, 54, '#7fb0ff')}</g>`;
    s += F.arrow(470, 1380, 640, 1380, pr(lt, rel('blue', 'color') - 0.3, rel('blue', 'color') + 0.3), '#cfe6ff');
    return s; },
  why: (lt, t) => { const pk = pr(lt, 0, 1.4), prk = pr(lt, rel('press', 'why'), rel('press', 'why') + 0.6), fk = pr(lt, rel('fiber', 'why'), rel('fiber', 'why') + 1.0);
    let s = F.space(t, 61, { stars: 120 }) + EYE(540, 640, 170, t, { tap: lerp(0, 1, fk) > 0.5 ? DEEP : GOLD, pupil: 0.2 + 0.8 * pk });
    s += label(pk < 1 ? '동공 활짝' : '동공 활짝 ✓', 540, 420, 48, '#ffd27a');
    if (prk > 0) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r1 = 360 - 30 * Math.sin(t * 6), r2 = 300; s += `<g opacity="${prk}">${F.arrow(540 + Math.cos(a) * r1, 640 + Math.sin(a) * r1 * 0.75, 540 + Math.cos(a) * r2, 640 + Math.sin(a) * r2 * 0.75, prk, FC.coral)}</g>`; }
    if (prk > 0) s += pill('압력 ↑', 880, 940, 44, FC.coral, prk, '#fff');
    // 결(콜라겐 섬유)
    const gap = lerp(70, 26, E.out(fk)); let f = `<rect x="200" y="1330" width="560" height="320" rx="30" fill="#0d1330" opacity="0.8"/><clipPath id="fbc"><rect x="200" y="1330" width="560" height="320" rx="30"/></clipPath><g clip-path="url(#fbc)">`;
    for (let k = 0; k * gap < 340; k++) f += `<path d="M200 ${1345 + k * gap} Q480 ${1335 + k * gap + Math.sin(t * 2 + k) * 6} 760 ${1345 + k * gap}" stroke="${fk > 0.5 ? '#7fb0ff' : GOLD}" stroke-width="10" stroke-linecap="round" opacity="0.85"/>`;
    s += f + `</g>` + T(fk > 0.3 ? '결이 촘촘하게' : '거울 층의 결', 480, 1312, 40, '#cfe6ff', { stroke: INK, sw: 6, op: cl(lt * 2) });
    return s; },
  trade: (lt, t) => { const bk = pr(lt, rel('blur', 'trade'), rel('blur', 'trade') + 0.8), lk = pr(lt, 0, 1.2); let s = `<filter id="tbl" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${bk * 7}"/></filter>`;
    s += `<rect width="1080" height="1920" fill="#050820"/>`;
    s += `<clipPath id="tcl"><path d="M80 760 Q540 280 1000 760 Q540 1240 80 760Z"/></clipPath><g clip-path="url(#tcl)"><g filter="url(#tbl)">${ARCTIC(t, 71, { aurora: false, hz: 1000 })}${LICHEN(380, 1010, 1.2)}${WOLF(720, 940, 0.9, t)}</g><rect width="1080" height="1920" fill="#000" opacity="${0.7 - 0.55 * lk}"/></g>`;
    s += `<path d="M80 760 Q540 280 1000 760 Q540 1240 80 760Z" fill="none" stroke="#6e452d" stroke-width="22"/>`;
    s += pill('밝기 ↑', 300, 1420, 52, FC.yel, lk) + pill('선명함 ↓', 660, 1420, 52, FC.pink, bk, '#fff');
    return s; },
  food: (lt, t) => { let s = ARCTIC(t, 81, { aurora: true, hz: 1100, snow: '#e4ecfb', snow2: '#d5e0f7' });
    s += LICHEN(260, 1360, 0.9, '#e2e9dc', '#d4dccb') + LICHEN(620, 1440, 0.7, '#e2e9dc', '#d4dccb') + LICHEN(180, 1560, 0.8, '#e2e9dc', '#d4dccb');
    s += REINDEER(520, 960, 1.0, t, { walk: 0 }) + T('?', 830, 700, 150, FC.yel, { stroke: INK, sw: 16, op: pr(lt, rel('foodq', 'food'), rel('foodq', 'food') + 0.3) });
    s += label('먹이 = 이끼', 300, 640, 54, '#cfe6ff');
    return s; },
  uv: (lt, t) => { const k = pr(lt, 0.2, 1.2), hk = pr(lt, rel('uvsee', 'uv') - 0.5, rel('uvsee', 'uv') + 0.4); let s = F.lab(t, 19);
    const x0 = 100, w = 880, y0 = 680; const uw = 220;
    s += `<linearGradient id="spg" x1="0" x2="1"><stop offset="0" stop-color="#7a2cff"/><stop offset="0.17" stop-color="#3a7bff"/><stop offset="0.34" stop-color="#2fd3b0"/><stop offset="0.5" stop-color="#9be15d"/><stop offset="0.67" stop-color="#ffd27a"/><stop offset="0.84" stop-color="#ff8a5b"/><stop offset="1" stop-color="#ff3b3b"/></linearGradient>`;
    s += `<rect x="${x0}" y="${y0}" width="${uw * k}" height="120" fill="#3b1a7a"/>` + [0, 1, 2, 3].map(i => `<rect x="${x0 + 20 + i * 52}" y="${y0 + 20}" width="20" height="80" fill="${UVC}" opacity="${0.4 * k}"/>`).join('');
    s += `<rect x="${x0 + uw}" y="${y0}" width="${(w - uw) * k}" height="120" fill="url(#spg)"/>`;
    s += label('자외선', x0 + uw / 2, y0 - 30, 48, UVC) + label('사람이 보는 빛', x0 + uw + (w - uw) / 2, y0 - 30, 48, '#ffffff');
    // 범위 표시
    s += `<path d="M${x0 + uw} ${y0 + 160} L${x0 + w} ${y0 + 160}" stroke="#cfe6ff" stroke-width="12" stroke-linecap="round" opacity="${k}"/>` + label('사람', x0 + uw + (w - uw) / 2, y0 + 230, 48, '#cfe6ff');
    if (hk > 0) s += `<path d="M${x0} ${y0 + 290} L${x0 + w * hk} ${y0 + 290}" stroke="${FC.yel}" stroke-width="14" stroke-linecap="round"/>` + `<g opacity="${hk}">${label('순록', x0 + w / 2, y0 + 360, 52, FC.yel)}</g>`;
    s += REINDEER(300, 1460, 0.6, t, { eye: UVC });
    return s; },
  absorb: (lt, t) => { const ek = pr(lt, rel('eat', 'absorb'), rel('eat', 'absorb') + 0.6); let s = ARCTIC(t, 91, { aurora: false, hz: 1000, snow: '#e4ecfb', snow2: '#d5e0f7' });
    // 눈밭에 튕기는 자외선
    for (let i = 0; i < 3; i++) { const x = 120 + i * 120, ph = (t * 0.8 + i * 0.3) % 1; const hitY = 1060; const y = lerp(460, hitY, cl(ph * 2)), back = cl(ph * 2 - 1);
      s += `<path d="M${x - 120} 460 L${x - 120 + (y - 460) * 0.3} ${y}" stroke="${UVC}" stroke-width="10" stroke-dasharray="20 12" stroke-linecap="round"/>`;
      if (back > 0) s += `<path d="M${x - 120 + 180} ${hitY} L${x - 120 + 180 + back * 160} ${hitY - back * 520}" stroke="${UVC}" stroke-width="10" stroke-dasharray="20 12" stroke-linecap="round"/>`; }
    s += pill('튕김', 260, 600, 46, UVC, cl(lt * 2), '#fff');
    s += LICHEN(620, 1080, 1.1) + WOLF(850, 1040, 0.75, t);
    if (ek > 0) for (let i = 0; i < 2; i++) { const tx = i ? 830 : 620, ty = i ? 1010 : 1060, ph = cl((lt - rel('eat', 'absorb') - i * 0.2) / 0.8);
      s += `<path d="M${tx - 120} 520 L${lerp(tx - 120, tx, ph)} ${lerp(520, ty, ph)}" stroke="${UVC}" stroke-width="10" stroke-dasharray="20 12" stroke-linecap="round"/>` + `<circle cx="${tx}" cy="${ty}" r="${30 * ph}" fill="${UVC}" opacity="${0.5 * ph}" filter="url(#fb8)"/>`; }
    s += pill('꿀꺽', 740, 1420, 52, FC.teal, ek);
    return s; },
  view: (lt, t) => { const dk = pr(lt, rel('dark2', 'view') - 0.3, rel('dark2', 'view') + 0.6); let s = `<rect width="1080" height="1920" fill="#0d1330"/>`;
    const panel = (y, h, uv) => { let p = `<clipPath id="vp${uv}"><rect x="60" y="${y}" width="960" height="${h}" rx="36"/></clipPath><g clip-path="url(#vp${uv})"><rect x="60" y="${y}" width="960" height="${h}" fill="${uv ? '#d9d3f2' : '#f2f5fb'}"/>`;
      const lc = uv ? lerp(0, 1, uv ? (uv === 2 ? dk : 0) : 0) : 0;
      const col = uv ? `rgb(${Math.round(lerp(220, 30, dk))},${Math.round(lerp(228, 26, dk))},${Math.round(lerp(214, 50, dk))})` : '#e3e9de';
      const wc = uv ? `rgb(${Math.round(lerp(230, 26, dk))},${Math.round(lerp(236, 24, dk))},${Math.round(lerp(247, 48, dk))})` : '#eaeef6';
      p += LICHEN(260, y + h * 0.62, 1.1, col, col) + WOLF(720, y + h * 0.55, 0.9, t, wc, wc);
      return p + `</g><rect x="60" y="${y}" width="960" height="${h}" rx="36" fill="none" stroke="${uv ? UVC : '#cfe6ff'}" stroke-width="8"/>`; };
    s += panel(390, 290, 0) + label('사람 눈', 200, 450, 46, '#ffffff');
    s += panel(800, 310, 2) + label('순록 눈', 210, 860, 46, UVC);
    s += F.arrow(300, 700, 300, 780, cl(lt * 2), '#cfe6ff') + T('자외선으로 보면', 560, 760, 48, '#cfe6ff', { stroke: INK, sw: 8, op: cl(lt * 2) });
    return s; },
  twist: (lt, t) => { const nk = pr(lt, rel('notnose', 'twist'), rel('notnose', 'twist') + 0.4), bk = pr(lt, rel('blueeye', 'twist'), rel('blueeye', 'twist') + 0.5);
    let s = ARCTIC(t, 101, { aurora: true }) + SNOWFALL(t, 15, 60) + SLED(170, 1080, 0.8) + REINDEER(420, 990, 1.0, t, { walk: 1, eye: DEEP, glow: 0.4 });
    s += `<g transform="translate(${420 + 242} ${990 - 208})"><circle r="${80 * bk}" fill="${DEEP}" opacity="${0.45 * bk}" filter="url(#fb30)"/></g>`;
    s += XMARK(300, 640, 60, nk) + T('빨간 코', 300, 760, 50, '#ffd6d6', { stroke: INK, sw: 8, op: nk });
    s += `<g opacity="${bk}">${EYE(880, 590, 62, t, { tap: DEEP, pupil: 0.8 })}${label('파란 눈', 880, 720, 60, '#7fb0ff')}</g>`;
    return s; },
  ask: (lt, t) => { let s = F.space(t, 111, { stars: 160 });
    const k1 = pr(lt, rel('a1', 'ask'), rel('a1', 'ask') + 0.4), k2 = pr(lt, rel('a2', 'ask'), rel('a2', 'ask') + 0.4), k3 = pr(lt, rel('a3', 'ask'), rel('a3', 'ask') + 0.4);
    const card = (x, k, inner, txt, col) => k <= 0 ? '' : `<g transform="translate(${x} 860) scale(${E.back(k)})"><rect x="-220" y="-300" width="440" height="560" rx="44" fill="#ffffff" opacity="0.1"/><rect x="-220" y="-300" width="440" height="560" rx="44" fill="none" stroke="${col}" stroke-width="8"/>${inner}${label(txt, 0, 200, 64, col)}</g>`;
    s += card(290, k1, `<circle cy="-60" r="110" fill="${RED}" opacity="0.5" filter="url(#fb30)"/><ellipse cy="-60" rx="100" ry="88" fill="${RED}"/><ellipse cx="-30" cy="-95" rx="28" ry="20" fill="#fff" opacity="0.6"/>`, '빨간 코', '#ff8a8a');
    s += card(790, k2, EYE(0, -60, 80, t, { tap: DEEP, pupil: 0.8 }), '파란 눈', '#7fb0ff');
    s += T('VS', 540, 880, 90, FC.yel, { stroke: INK, sw: 12, op: k2 });
    s += T('하나만 고른다면?', 540, 1460, 64, '#fff', { stroke: INK, sw: 10, op: k3 });
    return s; },
};
function ARCTICFG(t) { return `<path d="M0 1380 Q300 1310 620 1360 Q900 1400 1080 1350 L1080 1920 L0 1920Z" fill="#c9d6f5"/>`; }
