// 얼음물에 빠지면 진짜 위험한 건 첫 1분 — 모던 플랫 벡터(과학 what-if)
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '얼음물의 첫 1분';
const TOPIC = '얼음물에 빠지면 무엇이 먼저 올까?';
const SOURCE = '출처: 영국 RNLI, 포츠머스대(팁턴), 매니토바대(기스브레히트), PBS';
const TAGS = { titanic: '1912년 이후의 믿음', hypo: '다들 믿는 범인', lab: '찬물 실험', hour: '저체온증까지', but: '', most: '실제 사고', moment: '빠지는 순간',
  gasp: '1단계: 헉 반사', liters: '들이켜는 숨', breath: '숨 가빠짐', swim: '수영 실력?', numb: '2단계: 팔다리가 굳는다', how: '살아남으려면', pass: '첫 충격', float: '떠서 버티기', twist: '진짜 범인', ask: '' };
const MASCOT = { hook: 'shock', titanic: 'think', hypo: 'think', lab: 'point', hour: 'point', but: 'shock', most: 'shock', moment: 'think', gasp: 'shock', liters: 'shock',
  breath: 'shock', swim: 'think', numb: 'shock', how: 'think', pass: 'point', float: 'point', twist: 'point', ask: 'think' };
const CU = k => TL.cues[k];
const SC = TL.scenes.reduce((o, s) => (o[s.name] = s, o), {});
const rel = (k, n) => CU(k) - SC[n].start;
const INK = '#0b0f26';
const label = (s, x, y, size = 46, col = '#fff') => T(s, x, y, size, col, { stroke: INK, sw: Math.max(6, size * 0.16) });
function pill(s, x, y, size, col, k) { if (k <= 0) return ''; const w = textW(s, size) + 64;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.5}" rx="${size * 0.75}" fill="${col}"/>${T(s, 0, size * 0.18, size, INK)}</g>`; }
const G = (x, y, sc, rot, g, op = 1) => op <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" opacity="${op}">${g}</g>`;
const XMARK = (x, y, r, k) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="${INK}" stroke-width="${r * 0.5}" stroke-linecap="round"/><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="${FC.pink}" stroke-width="${r * 0.32}" stroke-linecap="round"/></g>`;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mixc = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], cl(k))).toString(16).padStart(2, '0')).join(''); };
let GID = 0;
const SCI = { coat: '#eef2fb', coat2: '#c9d2e8', shirt: '#2fd3b0', hair: '#5a3a2a', hairStyle: 'short', glasses: true };

// ---------- 얼음 바다 배경 (wl = 수면 y) ----------
function SEA(t, wl = 900, o = {}) { const id = 'sg' + (GID++), R = rng(o.seed || 7);
  let s = `<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d2e"/><stop offset="1" stop-color="#1c3470"/></linearGradient>`;
  s += `<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8fd6"/><stop offset="0.35" stop-color="#155aa8"/><stop offset="1" stop-color="#061846"/></linearGradient>`;
  s += `<rect width="1080" height="1920" fill="url(#${id}a)"/>`;
  for (let i = 0; i < 90; i++) { const x = R() * 1080, y = R() * wl * 0.9; s += `<circle cx="${x}" cy="${y}" r="${0.8 + R() * 1.8}" fill="#fff" opacity="${0.3 + 0.5 * Math.abs(Math.sin(t * 1.4 + i))}"/>`; }
  s += F.glow(540, wl - 40, 380, '#5fd0ff', 0.18);
  // 먼 빙산
  if (!o.noBerg) s += `<path d="M-40 ${wl} L60 ${wl - 120} L130 ${wl - 90} L220 ${wl - 210} L330 ${wl}Z" fill="#cfe8ff" opacity="0.5"/><path d="M220 ${wl - 210} L260 ${wl - 120} L330 ${wl}L250 ${wl}Z" fill="#9fc6ee" opacity="0.5"/>`
    + `<path d="M780 ${wl} L880 ${wl - 90} L960 ${wl - 60} L1120 ${wl}Z" fill="#cfe8ff" opacity="0.4"/>`;
  s += `<rect y="${wl}" width="1080" height="${1920 - wl}" fill="url(#${id}b)"/>`;
  // 물결 줄
  for (let j = 0; j < 7; j++) { const y = wl + 40 + j * j * 22; let d = ''; for (let i = 0; i <= 24; i++) d += (i ? 'L' : 'M') + (i * 45) + ' ' + (y + Math.sin(t * 1.6 + i * 0.8 + j) * (4 + j)).toFixed(1);
    s += `<path d="${d}" fill="none" stroke="#bfe8ff" stroke-width="${3 + j * 0.6}" opacity="${0.28 - j * 0.03}"/>`; }
  // 떠다니는 얼음 조각
  if (!o.noIce) for (let i = 0; i < 6; i++) { const x = ((R() * 1200 + t * (10 + R() * 14)) % 1260) - 90, y = wl + 10 + R() * 120, w = 50 + R() * 70, b = Math.sin(t * 1.8 + i) * 4;
    s += `<path d="M${x} ${y + b} l${w * 0.2} ${-w * 0.22} l${w * 0.6} ${-w * 0.05} l${w * 0.2} ${w * 0.27}Z" fill="#eef8ff"/><path d="M${x} ${y + b} l${w} 0 l${-w * 0.1} ${w * 0.12} l${-w * 0.8} 0Z" fill="#9fd0f5" opacity="0.8"/>`; }
  return s; }
// 물속 앞쪽 덮개 (사람 아랫부분을 물빛으로 덮음)
function WATERFRONT(t, wl, op = 0.72) { let d = `M0 ${wl}`; for (let i = 0; i <= 24; i++) d += ` L${i * 45} ${(wl + Math.sin(t * 2.2 + i * 0.7) * 6).toFixed(1)}`;
  return `<path d="${d} L1080 1920 L0 1920Z" fill="#1a62b3" opacity="${op}"/><path d="${d}" fill="none" stroke="#dff4ff" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`; }
// 물에 빠진 사람 (원점 = 수면 위치의 몸 중심). mode: calm|gasp|panic|cold|float
function DIVER(x, wl, sc, t, mode = 'calm', o = {}) { const cold = o.cold || 0, skin = mixc('#f2a98a', '#9fc0e8', cold), skin2 = mixc('#dc8c6e', '#7a9ccc', cold);
  const bob = Math.sin(t * 2) * 8 + (mode === 'panic' ? Math.sin(t * 11) * 10 : 0);
  const P = { coat: o.coat || '#ff8a5b', coat2: o.coat2 || '#dd6a40', shirt: '#fff0d8', hair: o.hair || '#2b2f4a', hairStyle: o.hairStyle || 'short', skin, skin2, pants: '#2b3566' };
  const pose = mode === 'panic' ? 'shock' : mode === 'gasp' ? 'shock' : mode === 'cold' ? 'stand' : 'stand';
  let s = `<g transform="translate(0 ${bob})">` + F.person(x, wl + 40 * sc, sc, t, pose, P) + `</g>`;
  if (mode === 'gasp') { const k = 0.5 + 0.5 * Math.sin(t * 6); s += `<ellipse cx="${x}" cy="${wl + 40 * sc - 104 * sc + bob}" rx="${16 * sc}" ry="${(18 + 6 * k) * sc}" fill="#5a1f2a"/>`; }
  if (mode === 'panic') { const R = rng(4); for (let i = 0; i < 10; i++) { const p = (t * 1.8 + R()) % 1, a = -Math.PI / 2 + (R() - 0.5) * 2.4; s += `<circle cx="${x + Math.cos(a) * (60 + p * 200) * sc}" cy="${wl + Math.sin(a) * p * 160 * sc + p * p * 120}" r="${(6 + R() * 8) * sc}" fill="#dff4ff" opacity="${1 - p}"/>`; } }
  if (cold > 0.2) { for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; s += `<path d="M${x - 30 * sc + i * 30 * sc} ${wl - 220 * sc - p * 80} q12 -16 0 -32 q-12 -16 0 -32" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="${0.5 * Math.sin(p * Math.PI) * cold}"/>`; } }
  return s; }
// 온도계
function THERMO(x, y, sc, v, max = 40, min = 0, o = {}) { const H = 420, f = cl((v - min) / (max - min)) * (H - 40);
  let s = `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-34" y="${-H - 10}" width="68" height="${H + 20}" rx="34" fill="#eef2fb"/><circle cx="0" cy="20" r="56" fill="#eef2fb"/>`;
  const col = o.col || FC.sky; s += `<rect x="-16" y="${-f - 10}" width="32" height="${f + 30}" rx="16" fill="${col}"/><circle cx="0" cy="20" r="40" fill="${col}"/>`;
  for (let i = 1; i < 8; i++) s += `<path d="M18 ${-i * (H - 40) / 8} L34 ${-i * (H - 40) / 8}" stroke="#8a95b5" stroke-width="5"/>`;
  if (o.label) s += label(o.label, 0, -H - 46, 62, FC.yel);
  return s + `</g>`; }
// 시계(분 단위 진행 호). x,y 중심, r, k 진행(0~1), txt 가운데 글
function DIAL(x, y, r, k, txt, col = FC.yel, o = {}) { const a = cl(k) * Math.PI * 2 - Math.PI / 2, big = cl(k) > 0.5 ? 1 : 0;
  let s = `<g transform="translate(${x} ${y})"><circle r="${r * 1.12}" fill="#0b0f26" opacity="0.35"/><circle r="${r}" fill="#eef2fb"/>`;
  if (k > 0.001) s += k >= 0.999 ? `<circle r="${r * 0.86}" fill="${col}" opacity="0.85"/>` : `<path d="M0 0 L0 ${-r * 0.86} A${r * 0.86} ${r * 0.86} 0 ${big} 1 ${Math.cos(a) * r * 0.86} ${Math.sin(a) * r * 0.86}Z" fill="${col}" opacity="0.85"/>`;
  for (let i = 0; i < 12; i++) { const b = i / 12 * Math.PI * 2; s += `<path d="M${Math.cos(b) * r * 0.88} ${Math.sin(b) * r * 0.88} L${Math.cos(b) * r * 0.97} ${Math.sin(b) * r * 0.97}" stroke="#2b2f4a" stroke-width="${i % 3 ? 4 : 8}" stroke-linecap="round"/>`; }
  s += `<path d="M0 0 L${Math.cos(a) * r * 0.8} ${Math.sin(a) * r * 0.8}" stroke="${INK}" stroke-width="${r * 0.06}" stroke-linecap="round"/><circle r="${r * 0.07}" fill="${INK}"/>`;
  if (o.watch) s += `<rect x="${-r * 0.14}" y="${-r * 1.32}" width="${r * 0.28}" height="${r * 0.2}" rx="6" fill="#cfd6ea"/><rect x="${-r * 0.06}" y="${-r * 1.16}" width="${r * 0.12}" height="${r * 0.08}" fill="#cfd6ea"/>`;
  if (txt) s += label(txt, 0, r + 90, r * 0.42, col);
  return s + `</g>`; }
// 폐 (x,y 중심, sc, fill 0~1 = 공기, water 0~1 = 물)
function LUNGS(x, y, sc, t, air = 0.5, water = 0, o = {}) { const id = 'lg' + (GID++), br = 1 + 0.06 * air + (o.pant ? 0.05 * Math.sin(t * 16) : 0);
  const L = `M-30 -150 Q-60 -170 -110 -120 Q-180 -40 -170 90 Q-160 170 -90 170 Q-40 170 -30 110Z`, Rr = `M30 -150 Q60 -170 110 -120 Q180 -40 170 90 Q160 170 90 170 Q40 170 30 110Z`;
  let s = `<g transform="translate(${x} ${y}) scale(${sc * br} ${sc})"><clipPath id="${id}"><path d="${L}"/><path d="${Rr}"/></clipPath>`;
  s += `<path d="M0 -240 L0 -150 M0 -150 Q-20 -130 -60 -110 M0 -150 Q20 -130 60 -110" fill="none" stroke="#f6c9d6" stroke-width="22" stroke-linecap="round"/>`;
  s += `<path d="${L}" fill="#ff9bb8"/><path d="${Rr}" fill="#ff9bb8"/>`;
  s += `<g clip-path="url(#${id})"><rect x="-190" y="${170 - 330 * cl(air)}" width="380" height="${330 * cl(air)}" fill="#ffd1de"/>`;
  if (water > 0) { const wy = 170 - 330 * cl(water); let d = `M-190 ${wy}`; for (let i = 0; i <= 12; i++) d += ` L${-190 + i * 32} ${wy + Math.sin(t * 5 + i) * 6}`; s += `<path d="${d} L190 180 L-190 180Z" fill="#2f8fd6" opacity="0.9"/>`; }
  s += `</g><path d="${L}" fill="none" stroke="#d9607f" stroke-width="7"/><path d="${Rr}" fill="none" stroke="#d9607f" stroke-width="7"/>`;
  return s + `</g>`; }
// 실험 수조
function TANK(x, y, w, h, t, inner = '') { const wl = y - h * 0.62; let s = `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="18" fill="#0f1a44" opacity="0.6"/>`;
  s += `<rect x="${x - w / 2 + 8}" y="${wl}" width="${w - 16}" height="${y - wl - 8}" rx="14" fill="#2f8fd6" opacity="0.55"/>` + inner;
  s += `<rect x="${x - w / 2 + 8}" y="${wl}" width="${w - 16}" height="${y - wl - 8}" rx="14" fill="#2f8fd6" opacity="0.35"/>`;
  const R = rng(11); for (let i = 0; i < 5; i++) { const ix = x - w / 2 + 40 + R() * (w - 80); s += `<path d="M${ix} ${wl + Math.sin(t * 2 + i) * 3} l26 -18 l40 4 l14 14Z" fill="#eef8ff"/>`; }
  s += `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="18" fill="none" stroke="#dff4ff" stroke-width="10" opacity="0.9"/>`;
  s += `<path d="M${x - w / 2 + 30} ${y - h + 30} L${x - w / 2 + 30} ${y - 40}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.3"/>`;
  return s; }
// 여객선 실루엣 (기울기 rot)
function LINER(x, y, sc, rot, t) { let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">`;
  s += `<path d="M-420 0 L420 0 L380 120 L-390 120Z" fill="#1b2147"/><path d="M-420 0 L420 0 L414 20 L-416 20Z" fill="#eef2fb"/><path d="M-390 100 L380 100 L374 120 L-384 120Z" fill="#b83a56"/>`;
  s += `<rect x="-300" y="-60" width="560" height="60" fill="#eef2fb"/><rect x="-240" y="-100" width="420" height="40" fill="#dfe5f4"/>`;
  for (let i = 0; i < 20; i++) s += `<circle cx="${-290 + i * 28}" cy="-30" r="7" fill="#ffd27a" opacity="${0.6 + 0.4 * Math.sin(t * 3 + i)}"/>`;
  [-180, -60, 60, 180].forEach((fx, i) => { s += `<path d="M${fx - 26} -100 L${fx - 32} -220 L${fx + 32} -220 L${fx + 26} -100Z" fill="#ff8a5b"/><rect x="${fx - 32}" y="-232" width="64" height="22" fill="#1b2147"/>`;
    const p = (t * 0.4 + i * 0.25) % 1; if (i < 3) s += `<circle cx="${fx - 20 - p * 80}" cy="${-260 - p * 90}" r="${20 + p * 30}" fill="#cfd6ea" opacity="${0.4 * (1 - p)}"/>`; });
  return s + `</g>`; }
// 위에서 본 떠 있는 사람 (불가사리 자세)
function FLOATER(x, y, sc, t, spread = 1) { const sk = '#f2a98a', sk2 = '#dc8c6e', suit = '#ff8a5b', b = Math.sin(t * 1.5) * 3;
  let s = `<g transform="translate(${x} ${y + b}) rotate(${Math.sin(t * 0.7) * 3}) scale(${sc})">`;
  for (let i = 0; i < 3; i++) { const p = (t * 0.35 + i / 3) % 1; s += `<ellipse cx="0" cy="0" rx="${200 + p * 260}" ry="${260 + p * 300}" fill="none" stroke="#dff4ff" stroke-width="6" opacity="${0.5 * (1 - p)}"/>`; }
  const a = lerp(0.25, 1, spread), limb = (ang, len, w, col) => { const ex = Math.sin(ang) * len, ey = -Math.cos(ang) * len; return `<path d="M0 0 L${ex} ${ey}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="${w * 0.6}" fill="${sk}"/>`; };
  s += `<g transform="translate(0 -60)">${limb(-0.6 - 1.2 * a, 190, 40, sk2)}${limb(0.6 + 1.2 * a, 190, 40, sk2)}</g>`;
  s += `<g transform="translate(0 110)">${limb(-2.6 + 0.5 * (1 - a), 230, 48, sk2)}${limb(2.6 - 0.5 * (1 - a), 230, 48, sk2)}</g>`;
  s += `<ellipse cx="0" cy="20" rx="80" ry="130" fill="${suit}"/><path d="M20 -100 Q80 -60 78 30 Q70 130 10 150 Q50 40 20 -100Z" fill="#dd6a40"/>`;
  s += `<circle cx="0" cy="-160" r="62" fill="${sk}"/><path d="M-60 -170 Q-50 -230 0 -230 Q50 -230 60 -170 Q30 -200 0 -196 Q-30 -200 -60 -170Z" fill="#2b2f4a"/>`;
  s += `<ellipse cx="-22" cy="-150" rx="6" ry="7" fill="${INK}"/><ellipse cx="22" cy="-150" rx="6" ry="7" fill="${INK}"/><path d="M-14 -122 Q0 -112 14 -122" fill="none" stroke="#7a2f3a" stroke-width="5" stroke-linecap="round"/>`;
  return s + `</g>`; }
// 숨 막대 (평소 vs 10배)
function BREATHBARS(x, y, k, t) { let s = ''; const w = 150, h1 = 60, h2 = 520 * E.out(cl(k));
  s += `<rect x="${x - 220}" y="${y - h1}" width="${w}" height="${h1}" rx="16" fill="${FC.sky}"/>` + label('평소', x - 145, y + 60, 44, '#cfe6ff');
  const jit = k > 0.9 ? Math.sin(t * 30) * 6 : 0;
  s += `<rect x="${x + 70}" y="${y - h2 + jit}" width="${w}" height="${h2 - jit}" rx="16" fill="${FC.pink}"/>` + label('빠진 직후', x + 145, y + 60, 44, '#ffd1de');
  return s + `<path d="M${x - 260} ${y} L${x + 260} ${y}" stroke="#cfe6ff" stroke-width="5" opacity="0.7"/>`; }
// 얼음 결정
function SNOWF(x, y, r, t, op = 1) { let s = `<g transform="translate(${x} ${y}) rotate(${t * 20})" opacity="${op}">`; for (let i = 0; i < 6; i++) s += `<g transform="rotate(${i * 60})"><path d="M0 0 L0 ${-r} M0 ${-r * 0.55} l${-r * 0.22} ${-r * 0.22} M0 ${-r * 0.55} l${r * 0.22} ${-r * 0.22}" stroke="#dff4ff" stroke-width="${r * 0.1}" stroke-linecap="round"/></g>`; return s + `</g>`; }
// 시간 막대 (0~60분, 위험 구간)
function TIMEBAR(x, y, w, k, t, o = {}) { let s = `<rect x="${x}" y="${y - 30}" width="${w}" height="60" rx="30" fill="#ffffff" opacity="0.15"/>`;
  const dz = w * (o.zone ?? 0.12) * E.out(cl(k)); s += `<rect x="${x}" y="${y - 30}" width="${dz}" height="60" rx="30" fill="${FC.pink}"/>`;
  if (o.zone2) s += `<rect x="${x + w * 0.12}" y="${y - 30}" width="${w * 0.18 * E.out(cl(o.zone2))}" height="60" fill="${FC.orange}" opacity="0.9"/>`;
  [[0, '0분'], [0.5, '30분'], [1, '60분']].forEach(([p, l]) => s += `<path d="M${x + w * p} ${y + 38} l0 22" stroke="#cfe6ff" stroke-width="5"/>` + label(l, x + w * p, y + 110, 40, '#cfe6ff'));
  return s; }

const SCN = {
  hook: (lt, t) => { const f = rel('first', 'hook'); let s = SEA(t, 880, { seed: 3 });
    s += DIVER(400, 880, 1.25, t, lt < f ? 'panic' : 'gasp', {}) + WATERFRONT(t, 880);
    s += DIAL(820, 650, 120, pr(lt, f - .2, f + 1.2) , '', FC.pink, { watch: 1 });
    s += F.bigNum('1분', 820, 880, 110, lt, f, FC.yel);
    return s; },
  titanic: (lt, t) => { const b = rel('blame', 'titanic'), tilt = 4 + 6 * pr(lt, 0, 4); let s = SEA(t, 980, { seed: 5, noBerg: 1 });
    s += `<path d="M640 980 L760 700 L860 760 L960 600 L1120 980Z" fill="#eef8ff"/><path d="M960 600 L1000 780 L1120 980 L980 980Z" fill="#bfdcf5"/>`;
    s += LINER(430, 900, 0.85, tilt, t) + WATERFRONT(t, 980, 0.5);
    s += F.bigNum('1912', 300, 520, 130, lt, 0.1, FC.yel);
    if (lt > b) { s += G(780, 720, E.back(pr(lt, b, b + .35)), 0, THERMO(0, 0, 0.6, 4, 30, 0, { col: FC.sky })) + pill('범인 = 추위?', 540, 1080, 56, FC.sky, pr(lt, b + .2, b + .5)); }
    return s; },
  hypo: (lt, t) => { const k = pr(lt, 0, 2); let s = SEA(t, 980, { seed: 9 });
    s += DIVER(420, 980, 1.2, t, 'cold', { cold: k }) + WATERFRONT(t, 980);
    s += THERMO(830, 900, 0.9, lerp(37, 30, k), 40, 25, { col: mixc(FC.orange, FC.sky, k), label: `${lerp(37, 30, k).toFixed(0)}°C` });
    for (let i = 0; i < 5; i++) s += SNOWF(140 + i * 200, 380 + (i % 2) * 90, 34, t + i, 0.7);
    s += pill('저체온증', 420, 520, 60, FC.sky, pr(lt, .2, .5));
    return s; },
  lab: (lt, t) => { const ts = rel('test', 'lab'), dip = E.inOut(pr(lt, ts - .2, ts + .9)); let s = F.lab(t, 5);
    const wl = 1130 - 520 * 0.62, py = lerp(wl - 250, wl, dip);
    s += TANK(610, 1130, 560, 520, t, `<clipPath id="tk"><rect x="338" y="0" width="544" height="1130"/></clipPath><g clip-path="url(#tk)">${F.person(610, py + 40, 0.95, t, dip > 0.6 ? 'shock' : 'stand', { coat: '#ff8a5b', coat2: '#dd6a40', shirt: '#fff0d8', skin: '#f2a98a' })}</g>`);
    s += F.person(190, 1110, 1.05, t, lt > ts ? 'point' : 'think', SCI);
    s += pill('캐나다 매니토바대', 540, 470, 50, FC.sky, pr(lt, .1, .4));
    s += THERMO(950, 900, 0.55, 6, 30, 0, { col: FC.sky, label: '6°C' });
    return s; },
  hour: (lt, t) => { const h = rel('hr', 'hour'), k = pr(lt, 0.2, h + 0.8); let s = F.lab(t, 8);
    s += DIAL(540, 720, 230, k, '', FC.sky);
    s += label(`${Math.round(60 * k)}분`, 540, 740, 110, INK).replace('stroke="#0b0f26"', 'stroke="#eef2fb"');
    if (lt > h) s += F.bigNum('약 1시간', 540, 1080, 120, lt, h, FC.yel);
    return s; },
  but: (lt, t) => { let s = `<rect width="1080" height="1920" fill="#1f4fd8"/>`; for (let i = 0; i < 12; i++) s += `<path d="M540 900 L${540 + Math.cos(i / 12 * 6.283 + t * .3) * 1500} ${900 + Math.sin(i / 12 * 6.283 + t * .3) * 1500} L${540 + Math.cos((i + .5) / 12 * 6.283 + t * .3) * 1500} ${900 + Math.sin((i + .5) / 12 * 6.283 + t * .3) * 1500}Z" fill="#2a62f0"/>`;
    s += F.glow(540, 900, 380, '#5fd0ff', 0.4) + DIAL(540, 620, 160 * (0.9 + 0.1 * pop(lt, 0)), 1 / 60, '', FC.pink, { watch: 1 });
    s += T('그런데 말이죠,', 540, 1000, 120, '#fff', { stroke: INK, sw: 14, op: cl(lt * 4) }); return s; },
  most: (lt, t) => { const n = rel('notreach', 'most'); let s = F.lab(t, 14);
    s += TIMEBAR(140, 760, 800, pr(lt, .2, 1.2), t, { zone: 0.1 });
    s += G(140 + 40, 640, E.back(pr(lt, .6, 1)), 0, `<path d="M0 0 l-24 -40 l48 0Z" fill="${FC.pink}"/>`) + pill('대부분 여기서', 300, 560, 46, FC.pink, pr(lt, .7, 1.0));
    if (lt > n) s += G(940, 760, 1, 0, '') + XMARK(940, 760, 70, (lt - n) / .3) + pill('저체온증 도착', 820, 950, 46, FC.sky, pr(lt, n + .2, n + .5));
    s += F.bigNum('?', 540, 1100, 120, lt, n + .6, FC.yel);
    return s; },
  moment: (lt, t) => { const q = rel('q', 'moment'), fall = E.inOut(pr(lt, 0, 1.1)); let s = SEA(t, 980, { seed: 21 });
    const y = lerp(380, 980, fall);
    if (fall < 1) s += G(0, 0, 1, 0, F.person(540, y, 1.0, t, 'shock', { coat: '#ff8a5b', coat2: '#dd6a40', shirt: '#fff0d8' }));
    else s += DIVER(540, 980, 1.0, t, 'panic');
    if (fall >= 1) { const k = pr(lt, 1.1, 1.8), R = rng(3); for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.8, d = E.out(k) * (120 + R() * 220); s += `<circle cx="${540 + Math.cos(a) * d}" cy="${960 + Math.sin(a) * d + k * k * 200}" r="${8 + R() * 12}" fill="#dff4ff" opacity="${1 - k}"/>`; } }
    s += WATERFRONT(t, 980);
    s += F.bigNum('?', 840, 520, 160, lt, q, FC.yel);
    return s; },
  gasp: (lt, t) => { const h = rel('heok', 'gasp'), inh = rel('inhale', 'gasp'); let s = SEA(t, 1000, { seed: 23, noBerg: 1 });
    s += DIVER(360, 1000, 1.45, t, lt > h ? 'gasp' : 'calm', {}) + WATERFRONT(t, 1000);
    if (lt > h) s += G(780, 560, E.back(pr(lt, h, h + .3)) * (1 + 0.05 * Math.sin(t * 12)), -8, `<path d="M-170 -110 L170 -130 L190 100 L-150 120Z" fill="#fff"/>` + T('헉!', 0, 40, 150, FC.pink, { stroke: INK, sw: 14 }));
    if (lt > inh) s += LUNGS(800, 900, 0.55, t, pr(lt, inh, inh + 1), 0);
    s += pill('찬물에 닿자마자', 380, 470, 50, FC.sky, pr(lt, .1, .4));
    return s; },
  liters: (lt, t) => { const f = rel('face', 'liters'), w = rel('water', 'liters'); let s = F.lab(t, 17);
    s += LUNGS(450, 820, 1.2, t, pr(lt, 0, 1), cl((lt - w) / 1.2) * 0.45);
    s += F.bigNum('약 2L', 840, 540, 110, lt, 0.1, FC.yel);
    if (lt > f) s += pill('얼굴이 물속이면', 540, 1080, 52, FC.sky, pr(lt, f, f + .3));
    if (lt > w) { const R = rng(6); for (let i = 0; i < 12; i++) { const p = (t * 1.2 + R()) % 1; s += `<circle cx="${450 + (R() - .5) * 30}" cy="${540 + p * 200}" r="${6 + R() * 6}" fill="#5fd0ff" opacity="${1 - p}"/>`; } }
    return s; },
  breath: (lt, t) => { const ns = rel('nostop', 'breath'); let s = F.lab(t, 19);
    s += BREATHBARS(540, 1080, pr(lt, .2, 1.5), t);
    s += F.bigNum('10배', 685, 470, 110, lt, 1.2, FC.pink);
    s += LUNGS(240, 560, 0.5, t, 0.6, 0, { pant: 1 });
    if (lt > ns) s += XMARK(240, 560, 60, (lt - ns) / .3) + pill('멈출 수 없음', 240, 760, 46, FC.yel, pr(lt, ns + .2, ns + .5));
    return s; },
  swim: (lt, t) => { let s = SEA(t, 900, { seed: 27, noBerg: 1 });
    s += SWIM(520, 920, 1.5, t, { cap: FC.yel }) + WATERFRONT(t, 930, 0.45);
    s += G(830, 520, E.back(pr(lt, .4, .8)), Math.sin(t * 2) * 5, `<path d="M-40 -110 L-60 -40 M40 -110 L60 -40" stroke="#3a7bff" stroke-width="22"/><circle cx="0" cy="0" r="70" fill="#ffd27a"/><circle cx="0" cy="0" r="50" fill="#f0b45e"/>` + T('1', 0, 22, 66, INK));
    s += F.bigNum('?', 260, 560, 150, lt, 1.0, FC.yel);
    return s; },
  numb: (lt, t) => { const st = rel('stiff', 'numb'), fl = rel('fail', 'numb'), k = pr(lt, st, fl + .4); let s = SEA(t, 900, { seed: 29, noBerg: 1 });
    const sink = E.inOut(pr(lt, fl, fl + 1.2)) * 90;
    s += SWIM(520, 920 + sink, 1.5, t * lerp(1, 0.25, k), { cap: FC.yel, rate: lerp(1, 0.2, k), skin: mixc('#f2a98a', '#9fc0e8', k) }) + WATERFRONT(t, 930, lerp(0.45, 0.7, pr(lt, fl, fl + 1)));
    s += DIAL(820, 520, 110, pr(lt, 0, 1.2) / 6, '', FC.orange, { watch: 1 }) + F.bigNum('10분', 820, 730, 90, lt, 0.2, FC.yel);
    for (let i = 0; i < 4; i++) s += SNOWF(380 + i * 120, 760 + (i % 2) * 40, 22 + 10 * k, t + i, k);
    if (lt > fl) s += pill('헤엄 실패', 300, 520, 56, FC.pink, pr(lt, fl, fl + .3));
    return s; },
  how: (lt, t) => { let s = SEA(t, 1000, { seed: 31 });
    s += DIVER(540, 1000, 1.2, t, 'panic') + WATERFRONT(t, 1000);
    s += F.bigNum('?', 860, 560, 170, lt, 0.3, FC.yel);
    return s; },
  pass: (lt, t) => { const m = rel('min1', 'pass'), k = pr(lt, 0, m + 1); let s = F.lab(t, 33);
    s += DIAL(540, 700, 220, k, '', mixc(FC.pink, FC.teal, k), { watch: 1 });
    s += label(`${Math.round(60 * k)}초`, 540, 735, 110, INK).replace('stroke="#0b0f26"', 'stroke="#eef2fb"');
    if (lt > m) s += pill('충격이 지나간다', 540, 1080, 58, FC.teal, pr(lt, m + .2, m + .5));
    return s; },
  float: (lt, t) => { const b = rel('back', 'float'); let s = `<rect width="1080" height="1920" fill="#1a62b3"/>`;
    const R = rng(41); for (let i = 0; i < 14; i++) { const y = (R() * 1920 + t * 20) % 1920; s += `<path d="M${R() * 900} ${y} q40 -14 80 0 t80 0" fill="none" stroke="#bfe8ff" stroke-width="5" opacity="0.35"/>`; }
    s += F.glow(540, 760, 380, '#5fd0ff', 0.3);
    const spread = E.inOut(pr(lt, b, b + 1.2)), panic = lt < b ? Math.sin(t * 12) * 10 : 0;
    s += G(0, 0, 1, panic, FLOATER(540, 760, 1.05, t, spread));
    if (lt < b) s += XMARK(860, 460, 50, (lt - .4) / .3) + pill('버둥', 860, 580, 46, FC.pink, pr(lt, .4, .7));
    else s += pill('등 대고, 팔다리 쫙', 540, 420, 54, FC.yel, pr(lt, b + .3, b + .6));
    return s; },
  twist: (lt, t) => { const nc = rel('notcold', 'twist'), bk = rel('breathk', 'twist'); let s = SEA(t, 1060, { seed: 45 });
    s += G(300, 820, 1, 0, THERMO(0, 0, 0.8, 5, 30, 0, { col: FC.sky }));
    if (lt > nc) s += XMARK(300, 640, 90, (lt - nc) / .3);
    if (lt > bk - .2) s += LUNGS(760, 700, 0.75, t, 0.9, 0, { pant: 1 }) + DIAL(760, 1000, 80, 1, '', FC.pink, { watch: 1 });
    if (lt > bk) s += F.bigNum('첫 1분의 숨', 540, 480, 110, lt, bk, FC.yel);
    return s + WATERFRONT(t, 1060, 0.6); },
  ask: (lt, t) => { const a = rel('swimq', 'ask'), b = rel('floatq', 'ask'); let s = `<rect width="1080" height="1920" fill="#12204f"/><path d="M0 0 H600 L480 1920 H0Z" fill="#7a3a5c"/><path d="M600 0 H1080 V1920 H480Z" fill="#1a62b3"/>` + F.glow(270, 860, 240, FC.coral, .35) + F.glow(810, 860, 240, FC.sky, .35);
    s += `<path d="M600 0 L480 1920" stroke="#fff" stroke-width="10" opacity=".7"/>`;
    s += SWIM(270, 860, 0.85, t, { cap: FC.yel, rate: 1.6 });
    s += FLOATER(800, 860, 0.55, t, 1);
    const q = (txt, x, col, k) => k <= 0 ? '' : G(x, 580, E.back(cl(k)), 0, `<rect x="-210" y="-62" width="420" height="112" rx="56" fill="${col}"/>` + T(txt, 0, 20, 62, INK));
    s += q('바로 헤엄', 270, FC.coral, (lt - a) / .3) + q('1분 떠 있기', 810, FC.yel, (lt - b) / .3);
    if (lt > .2) s += G(460, 1450, E.back(pr(lt, .2, .6)), 0, `<rect x="-340" y="-60" width="680" height="112" rx="34" fill="#fff"/>` + T('헤엄칠까요? 떠 있을까요?', 0, 16, 50, INK)); return s; },
};
function SWIM(x, y, sc, t, o = {}) { const rate = o.rate ?? 1, cap = o.cap || FC.coral, skin = o.skin || '#f2a98a', skin2 = '#d9876a', goo = o.goo || 0, gc = o.gc || "#fff";
  const ph = t * 2.6 * rate; let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
  // 다리 (물장구)
  const k1 = Math.sin(ph * 2.4) * 22 * Math.min(1, rate + 0.2), k2 = -k1;
  s += `<path d="M-90 6 L-200 ${10 + k1} L-262 ${14 + k1 * 1.4}" fill="none" stroke="${skin2}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M-90 -4 L-200 ${-2 + k2} L-262 ${-2 + k2 * 1.4}" fill="none" stroke="${skin}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<ellipse cx="-274" cy="${-2 + k2 * 1.4}" rx="20" ry="10" fill="${skin}"/>`;
  // 팔 2개(풍차). 뒤쪽 팔 먼저
  const arm = (a, front) => { const sx = 96, sy = -14, ex = sx + Math.cos(a) * 150, ey = sy + Math.sin(a) * 118, mx = sx + Math.cos(a) * 80 + 10, my = sy + Math.sin(a) * 60 - 14;
    let r = `<path d="M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}" fill="none" stroke="${front ? skin : skin2}" stroke-width="30" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="19" fill="${front ? skin : skin2}"/>`;
    if (goo > 0 && ey < sy - 30) r += `<path d="M${ex} ${ey} Q${ex - 10} ${(ey + 40) / 2} ${ex - 24} 24" fill="none" stroke="${gc}" stroke-width="${7 * goo}" stroke-linecap="round" opacity="${0.85 * goo}"/>` + `<circle cx="${ex - 4}" cy="${ey + 18}" r="${8 * goo}" fill="${gc}"/>`;
    return r; };
  const a1 = -ph * 2, a2 = a1 + Math.PI;
  s += arm(a2, false);
  // 몸통 (수영복)
  s += `<ellipse cx="0" cy="0" rx="124" ry="38" fill="${skin}"/><path d="M-124 0 Q-120 34 -40 38 L40 38 Q100 34 124 0Z" fill="${skin2}" opacity="0.55"/>`;
  s += `<path d="M-120 -14 Q-100 -40 -60 -38 L-60 36 Q-104 34 -120 14Z" fill="${o.suit || '#1b2550'}"/>`;
  // 머리 + 수모 + 물안경
  s += `<g transform="translate(160 -10) rotate(${Math.sin(ph * 2) * 8})"><circle cx="0" cy="0" r="42" fill="${skin}"/><path d="M-42 0 A42 42 0 0 1 40 -12 Q10 -20 -42 6Z" fill="${cap}"/><path d="M-40 -6 A42 42 0 0 1 36 -22" fill="none" stroke="#ffffff" stroke-width="5" opacity="0.5"/>`;
  s += `<path d="M-30 -2 L30 -6" stroke="#1b2147" stroke-width="7"/><ellipse cx="26" cy="-6" rx="13" ry="10" fill="#2fd3b0" stroke="#1b2147" stroke-width="5"/><circle cx="29" cy="-9" r="3" fill="#fff"/>`;
  s += `<path d="M30 16 Q38 20 44 14" fill="none" stroke="#7a2f3a" stroke-width="4" stroke-linecap="round"/></g>`;
  s += arm(a1, true);
  // 물보라 / 끈적 덩어리
  const R = rng(9); for (let i = 0; i < 6; i++) { const p = (t * 1.4 * rate + i / 6) % 1, dx = 120 + R() * 60 - p * 60, dy = -10 - Math.sin(p * Math.PI) * (goo > 0.5 ? 30 : 70);
    s += goo > 0.5 ? `<ellipse cx="${dx}" cy="${dy}" rx="${10 + R() * 8}" ry="${7 + R() * 5}" fill="${gc}" opacity="${0.8 * (1 - p)}"/>` : `<circle cx="${dx}" cy="${dy}" r="${5 + R() * 6}" fill="#dff4ff" opacity="${0.85 * (1 - p)}"/>`; }
  return s + `</g>`; }

// ---------- 세균 (캡슐 몸 + 꼬리 편모). 원점=몸 중심, 오른쪽으로 감. beat 0이면 꼬리 멈춤 ----------
