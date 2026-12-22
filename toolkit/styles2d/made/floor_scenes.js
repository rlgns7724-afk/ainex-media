// 5초 규칙 — 모던 플랫 벡터(과학 what-if)
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '5초 규칙의 배신';
const TOPIC = '떨어진 음식, 5초 안에 주우면 괜찮을까?';
const SOURCE = '출처: 미국 럿거스대(2016), 스미스소니언 매거진, 사이언스 뉴스';
const TAGS = { drop: '다들 아는 규칙', belief: '5초 규칙', rutgers: '진짜 실험', setup: '바닥 4 × 음식 4', times: '닿은 시간', count: '128가지 × 20번', but: '',
  instant: '1초도 안 돼서', longer: '시간이 길면?', yes: '닿은 시간과 세균', which: '음식별 차이', melon: '가장 많이 vs 가장 적게', legs: '세균이 움직이는 법',
  floor: '바닥별 차이', twist: '진짜 범인', ask: '' };
const MASCOT = { hook: 'shock', drop: 'think', belief: 'think', rutgers: 'point', setup: 'point', times: 'point', count: 'shock', but: 'shock', instant: 'shock',
  longer: 'think', yes: 'point', which: 'think', melon: 'shock', legs: 'point', floor: 'shock', twist: 'point', ask: 'think' };
const CU = k => TL.cues[k];
const SC = TL.scenes.reduce((o, s) => (o[s.name] = s, o), {});
const rel = (k, n) => CU(k) - SC[n].start;
const INK = '#0b0f26';
const label = (s, x, y, size = 46, col = '#fff') => T(s, x, y, size, col, { stroke: INK, sw: Math.max(6, size * 0.16) });
function pill(s, x, y, size, col, k, tc = INK) { if (k <= 0) return ''; const w = textW(s, size) + 64;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.5}" rx="${size * 0.75}" fill="${col}"/>${T(s, 0, size * 0.18, size, tc)}</g>`; }
const G = (x, y, sc, rot, g, op = 1) => op <= 0 || sc <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" opacity="${op}">${g}</g>`;
const XMARK = (x, y, r, k) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="${INK}" stroke-width="${r * 0.5}" stroke-linecap="round"/><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="${FC.pink}" stroke-width="${r * 0.32}" stroke-linecap="round"/></g>`;
let GID = 0;
const SCI = { coat: '#eef2fb', coat2: '#c9d2e8', shirt: '#2fd3b0', hair: '#5a3a2a', hairStyle: 'bob', glasses: true };

// ---------- 배경: 부엌(벽 + 원근 바닥 타일) ----------
function KITCHEN(t, fy = 900, o = {}) { const id = 'kt' + (GID++); const R = rng(o.seed || 5);
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1640"/><stop offset="1" stop-color="#1f2f6e"/></linearGradient><rect width="1080" height="1920" fill="url(#${id})"/>`;
  s += F.glow(300 + R() * 400, 420, 300, FC.purple, .35) + F.glow(760, 700, 240, FC.blue, .3);
  // 벽 타일 줄눈
  for (let y = 120; y < fy; y += 110) s += `<path d="M0 ${y} H1080" stroke="#2c3f86" stroke-width="3" opacity=".5"/>`;
  // 찬장 실루엣
  s += `<rect x="60" y="${fy - 300}" width="380" height="300" rx="14" fill="#16215a"/><rect x="80" y="${fy - 280}" width="160" height="200" rx="10" fill="#1d2b6e"/><rect x="260" y="${fy - 280}" width="160" height="200" rx="10" fill="#1d2b6e"/><rect x="40" y="${fy - 330}" width="420" height="34" rx="8" fill="#2b3c8a"/>`;
  s += `<rect x="700" y="160" width="300" height="200" rx="18" fill="#1a2766"/><rect x="716" y="176" width="268" height="168" rx="12" fill="#26408f"/>` + F.glow(850, 260, 90, FC.sky, .25);
  // 바닥 (원근)
  s += `<rect y="${fy}" width="1080" height="${1920 - fy}" fill="${o.floor || '#3b4f9a'}"/>`;
  const vx = 540, vy = fy - 900;
  for (let i = -8; i <= 8; i++) { const bx = 540 + i * 170; s += `<path d="M${lerp(vx, bx, (fy - vy) / (1920 - vy)) } ${fy} L${bx} 1920" stroke="${o.grout || '#5368b5'}" stroke-width="4" opacity=".7"/>`; }
  for (let k = 0; k < 9; k++) { const y = fy + Math.pow(k / 8, 1.8) * (1920 - fy); s += `<path d="M0 ${y} H1080" stroke="${o.grout || '#5368b5'}" stroke-width="4" opacity=".7"/>`; }
  s += `<rect y="${fy - 8}" width="1080" height="16" fill="#151f55"/>`;
  return s; }
// ---------- 세균 (점 눈 + 작은 돌기) ----------
function GERM(x, y, r, t, col = FC.teal, seed = 1, o = {}) { const R = rng(seed * 7 + 3), ph = R() * 6; const wob = Math.sin(t * 5 + ph);
  const dark = o.dark || '#0b5a4c'; let s = `<g transform="translate(${x} ${y}) rotate(${wob * 6}) scale(${1 + wob * .04} ${1 - wob * .04})">`;
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + ph; s += `<path d="M${Math.cos(a) * r * .8} ${Math.sin(a) * r * .8} L${Math.cos(a) * r * 1.28} ${Math.sin(a) * r * 1.28}" stroke="${col}" stroke-width="${r * .16}" stroke-linecap="round"/><circle cx="${Math.cos(a) * r * 1.3}" cy="${Math.sin(a) * r * 1.3}" r="${r * .12}" fill="${col}"/>`; }
  s += F.blob(0, 0, r * .78, ph + t, col);
  s += `<ellipse cx="${r * .25}" cy="${r * .2}" rx="${r * .55}" ry="${r * .35}" fill="${dark}" opacity=".25"/><ellipse cx="${-r * .35}" cy="${-r * .35}" rx="${r * .22}" ry="${r * .12}" fill="#fff" opacity=".45"/>`;
  s += `<circle cx="${-r * .25}" cy="${-r * .05}" r="${r * .13}" fill="${INK}"/><circle cx="${r * .25}" cy="${-r * .05}" r="${r * .13}" fill="${INK}"/>`;
  s += o.mouth === 'o' ? `<ellipse cx="0" cy="${r * .28}" rx="${r * .1}" ry="${r * .13}" fill="${INK}"/>` : `<path d="M${-r * .18} ${r * .22} Q0 ${r * .38} ${r * .18} ${r * .22}" fill="none" stroke="${INK}" stroke-width="${r * .07}" stroke-linecap="round"/>`;
  return s + `</g>`; }
const GCOL = [[FC.teal, '#0b5a4c'], [FC.pink, '#7a1f48'], ['#9be15d', '#2f6a1a'], [FC.orange, '#7a3a1a']];
const germ = (x, y, r, t, i, o = {}) => GERM(x, y, r, t, GCOL[i % 4][0], i, Object.assign({ dark: GCOL[i % 4][1] }, o));
// 세균이 바닥(fx,fy)에서 목표(tx,ty)로 뛰어오름. k=0..1
function JUMP(fx, fy, tx, ty, k, r, t, i) { const p = E.inOut(cl(k)); const x = lerp(fx, tx, p), y = lerp(fy, ty, p) - Math.sin(p * Math.PI) * 160; return germ(x, y, r, t, i); }
// ---------- 음식 ----------
function COOKIE(x, y, r, rot = 0) { let s = `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse cx="0" cy="${r * .55}" rx="${r}" ry="${r * .22}" fill="#000" opacity=".25"/>`;
  s += `<circle r="${r}" fill="#d79a52"/><path d="M${r * .2} ${-r} A${r} ${r} 0 0 1 ${r * .2} ${r} A${r * 1.1} ${r * 1.1} 0 0 0 ${r * .2} ${-r}Z" fill="#b97b3a"/><circle cx="${-r * .3}" cy="${-r * .35}" r="${r * .62}" fill="#e6b06a" opacity=".5"/>`;
  [[-.4, -.3], [.3, -.45], [.1, .2], [-.35, .4], [.5, .3], [-.05, -.65]].forEach(([a, b]) => s += `<ellipse cx="${a * r}" cy="${b * r}" rx="${r * .13}" ry="${r * .1}" fill="#5a3320"/>`);
  return s + `</g>`; }
function MELON(x, y, sc, rot = 0, wet = 0, t = 0) { let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><ellipse cx="0" cy="70" rx="170" ry="22" fill="#000" opacity=".25"/>`;
  s += `<path d="M-170 0 A170 170 0 0 0 170 0Z" fill="#2f9e4f"/><path d="M-150 0 A150 150 0 0 0 150 0Z" fill="#cdf3b0"/><path d="M-132 0 A132 132 0 0 0 132 0Z" fill="#ff4d6d"/><path d="M0 0 L132 0 A132 132 0 0 1 60 118Z" fill="#e23a5a"/>`;
  [[-70, 30], [-30, 60], [10, 34], [50, 64], [80, 26], [-90, 70], [20, 96]].forEach(([a, b]) => s += `<ellipse cx="${a}" cy="${b}" rx="7" ry="11" fill="#2a1a1a" transform="rotate(${a / 4} ${a} ${b})"/>`);
  s += `<path d="M-120 6 Q-60 14 0 6" stroke="#ffb3c1" stroke-width="8" stroke-linecap="round" opacity=".7"/>`;
  if (wet > 0) for (let i = 0; i < 5; i++) { const dx = -100 + i * 50, dy = 20 + (i % 2) * 40 + ((t * 30 + i * 13) % 50); s += DROP(dx, dy, .35 * wet); }
  return s + `</g>`; }
function BREAD(x, y, sc, butter = 0, rot = 0) { let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><ellipse cx="0" cy="110" rx="130" ry="18" fill="#000" opacity=".25"/>`;
  s += `<path d="M-120 100 L-120 -40 C-160 -60 -150 -130 -80 -130 C-40 -160 40 -160 80 -130 C150 -130 160 -60 120 -40 L120 100Z" fill="#b8742e"/>`;
  s += `<path d="M-100 84 L-100 -36 C-130 -56 -122 -110 -72 -110 C-36 -138 36 -138 72 -110 C122 -110 130 -56 100 -36 L100 84Z" fill="#f3d9a4"/><path d="M20 84 L100 84 L100 -36 C130 -56 122 -110 72 -110 C90 -60 60 20 20 84Z" fill="#e3c286"/>`;
  if (butter > 0) s += `<g transform="scale(${E.back(cl(butter))})"><rect x="-46" y="-40" width="92" height="70" rx="12" fill="#ffe26b"/><rect x="-46" y="-40" width="92" height="22" rx="10" fill="#fff3a8"/></g>`;
  return s + `</g>`; }
function JELLY(x, y, sc, col = '#ff6fae', t = 0) { const sq = 1 + Math.sin(t * 6) * .03; let s = `<g transform="translate(${x} ${y}) scale(${sc * sq} ${sc / sq})"><ellipse cx="0" cy="70" rx="80" ry="14" fill="#000" opacity=".25"/>`;
  s += `<path d="M-80 66 C-90 -10 -50 -80 0 -80 C50 -80 90 -10 80 66Z" fill="${col}" opacity=".95"/><path d="M10 -80 C50 -80 90 -10 80 66 L30 66 C60 10 50 -50 10 -80Z" fill="#000" opacity=".15"/>`;
  s += `<path d="M-50 -30 Q-40 -60 -14 -66" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".6"/><rect x="-60" y="58" width="120" height="12" rx="6" fill="#fff" opacity=".2"/>`;
  return s + `</g>`; }
function DROP(x, y, sc) { return `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M0 -60 C24 -24 40 0 40 20 A40 40 0 0 1 -40 20 C-40 0 -24 -24 0 -60Z" fill="${FC.sky}"/><path d="M14 -20 C30 0 32 20 20 40 A40 40 0 0 0 40 20 C40 0 26 -22 14 -20Z" fill="#2a8fd0" opacity=".6"/><ellipse cx="-14" cy="14" rx="9" ry="15" fill="#fff" opacity=".7"/></g>`; }
// 스톱워치 frac=채운 비율, txt=가운데 글
function WATCH(x, y, r, frac, txt, col = FC.yel, o = {}) { let s = `<g transform="translate(${x} ${y})">` + F.glow(0, 0, r * 1.2, col, .25);
  s += `<rect x="${-r * .16}" y="${-r * 1.32}" width="${r * .32}" height="${r * .26}" rx="${r * .06}" fill="#cfd6ea"/><rect x="${-r * .26}" y="${-r * 1.44}" width="${r * .52}" height="${r * .16}" rx="${r * .08}" fill="#eef2fb"/>`;
  s += `<circle r="${r * 1.08}" fill="#eef2fb"/><circle r="${r * 1.08}" fill="none" stroke="#c9d2e8" stroke-width="${r * .08}"/><circle r="${r * .92}" fill="#1b2550"/>`;
  const a = cl(frac) * 6.283 - 1.5708; if (frac > 0.001) s += frac >= .999 ? `<circle r="${r * .8}" fill="${col}" opacity=".85"/>` : `<path d="M0 0 L0 ${-r * .8} A${r * .8} ${r * .8} 0 ${frac > .5 ? 1 : 0} 1 ${Math.cos(a) * r * .8} ${Math.sin(a) * r * .8}Z" fill="${col}" opacity=".85"/>`;
  for (let i = 0; i < 12; i++) { const b = i / 12 * 6.283; s += `<path d="M${Math.cos(b) * r * .82} ${Math.sin(b) * r * .82} L${Math.cos(b) * r * .9} ${Math.sin(b) * r * .9}" stroke="#eef2fb" stroke-width="${r * .04}"/>`; }
  s += `<path d="M0 0 L${Math.cos(a) * r * .75} ${Math.sin(a) * r * .75}" stroke="#fff" stroke-width="${r * .07}" stroke-linecap="round"/><circle r="${r * .08}" fill="#fff"/>`;
  if (txt) s += T(txt, 0, r * .5 + r * .12, r * (o.ts || .34), '#fff', { stroke: INK, sw: r * .06 });
  return s + `</g>`; }
// 바닥 견본 (kind: steel|tile|wood|carpet)
function SWATCH(kind, x, y, w, h, t) { const id = 'sw' + (GID++); let s = `<g transform="translate(${x} ${y})"><clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="22"/></clipPath><g clip-path="url(#${id})">`;
  if (kind === 'steel') { s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#aeb8cc"/>`; for (let i = 0; i < 14; i++) s += `<path d="M${-w / 2} ${-h / 2 + i * h / 14} H${w / 2}" stroke="#d8e0ee" stroke-width="3" opacity=".7"/>`; s += `<path d="M${-w / 2} ${h / 2} L${-w / 6} ${-h / 2} L${w / 12} ${-h / 2} L${-w / 4} ${h / 2}Z" fill="#fff" opacity=".35"/>`; }
  else if (kind === 'tile') { s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#e9eef8"/>`; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) s += `<rect x="${-w / 2 + i * w / 4}" y="${-h / 2 + j * h / 4}" width="${w / 4}" height="${h / 4}" fill="#9fb3dc"/>`; }
  else if (kind === 'wood') { s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#c98a4f"/>`; for (let j = 0; j < 4; j++) s += `<rect x="${-w / 2}" y="${-h / 2 + j * h / 4}" width="${w}" height="${h / 4 - 5}" fill="${j % 2 ? '#b8773d' : '#d39a5f'}"/><path d="M${-w / 2 + 20} ${-h / 2 + j * h / 4 + 24} q60 -10 120 4 t120 -2" stroke="#9a5f2c" stroke-width="3" fill="none" opacity=".6"/>`; }
  else { s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#8a4fd1"/>`; const R = rng(9); for (let i = 0; i < 160; i++) { const a = R() * w - w / 2, b = R() * h - h / 2; s += `<path d="M${a} ${b} l${R() * 6 - 3} -10" stroke="${R() < .5 ? '#a970ee' : '#6a35b0'}" stroke-width="4" stroke-linecap="round"/>`; } }
  return s + `</g><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="22" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/></g>`; }
const FLOORNAME = { steel: '스테인리스', tile: '타일', wood: '나무', carpet: '카펫' };
function TRASH(x, y, sc, open = 0) { return `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-90 -60 L-70 120 L70 120 L90 -60Z" fill="#8aa0d8"/><path d="M10 -60 L90 -60 L70 120 L30 120Z" fill="#6f86c4"/><path d="M-40 -30 L-34 90 M0 -30 L0 90 M40 -30 L34 90" stroke="#5a6fae" stroke-width="10" stroke-linecap="round"/><g transform="rotate(${-open * 30} -100 -70)"><rect x="-104" y="-90" width="208" height="30" rx="10" fill="#b7c6ee"/><rect x="-24" y="-112" width="48" height="24" rx="8" fill="#b7c6ee"/></g></g>`; }

// ---------- 장면 ----------
const SCN = {
  hook: (lt, t) => { const g = rel('germ', 'hook'); let s = KITCHEN(t, 960, { seed: 2 });
    const land = 0.7, cy = lt < land ? lerp(380, 1010, E.inOut(lt / land) ** 1.3) : 1010 - Math.abs(Math.sin((lt - land) * 9)) * 40 * Math.exp(-(lt - land) * 5);
    s += COOKIE(600, cy, 110, lt * 200 * (lt < land ? 1 : 0) + (lt >= land ? 14 : 0));
    if (lt > land) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; s += `<circle cx="${600 + Math.cos(a) * (60 + (lt - land) * 300)}" cy="${1060 + Math.sin(a) * 20 * (lt - land) * 6}" r="${8 * Math.max(0, 1 - (lt - land) * 2)}" fill="#e6b06a"/>`; }
    for (let i = 0; i < 7; i++) { const fx = 200 + i * 110, k = (lt - g - i * .08) / .5; s += k <= 0 ? germ(fx, 1110 + (i % 2) * 30, 34, t, i) : JUMP(fx, 1110 + (i % 2) * 30, 520 + (i % 4) * 50, 950 + Math.floor(i / 4) * 60, k, 30, t, i); }
    s += WATCH(250, 640, 105, pr(lt, g - .2, g + .8) * (1 / 5), '1초', FC.pink, { ts: .3 });
    s += F.bigNum('< 1초', 790, 640, 120, lt, g + .4, FC.pink); return s; },
  drop: (lt, t) => { const c = rel('chant', 'drop'); let s = KITCHEN(t, 960, { seed: 4 });
    s += F.person(300, 860, 1.25, t, lt < c ? 'shock' : 'point', { shirt: FC.orange, hairStyle: 'short' });
    s += COOKIE(700, 1050, 80, 14);
    s += pill('5초!', 660, 560, 96, FC.yel, (lt - c) / .3);
    if (lt > c) for (let i = 0; i < 3; i++) s += `<path d="M${520 + i * 6} ${470 - i * 40} l-40 -30" stroke="${FC.yel}" stroke-width="10" stroke-linecap="round" opacity="${cl((lt - c) * 3)}" transform="rotate(${-20 + i * 20} 560 560)"/>`;
    return s; },
  belief: (lt, t) => { const n = rel('notyet', 'belief'); let s = F.lab(t, 7);
    const left = 5 - cl(lt / 3) * 5; s += WATCH(540, 640, 200, left / 5, Math.ceil(left) + '초', FC.yel, { ts: .4 });
    s += COOKIE(540, 1040, 90, 0);
    for (let i = 0; i < 5; i++) { const x = 220 + i * 160 + (i >= 2 ? 0 : 0), stop = lt > n ? Math.sin(t * 12 + i) * 4 : 0; if (i !== 2) s += germ(x, 1110 + stop, 36, t, i); }
    s += pill('아직 못 올라탐?', 540, 920, 50, '#fff', (lt - n) / .3);
    return s; },
  rutgers: (lt, t) => { const e = rel('exp', 'rutgers'); let s = F.lab(t, 11);
    s += F.person(290, 900, 1.35, t, lt < e ? 'stand' : 'point', SCI);
    s += pill('미국 럿거스대', 700, 520, 60, FC.yel, (lt - .1) / .3);
    // 실험대 + 페트리 접시
    s += `<rect x="470" y="930" width="560" height="40" rx="12" fill="#2b3c8a"/><rect x="500" y="970" width="30" height="160" fill="#22306e"/><rect x="970" y="970" width="30" height="160" fill="#22306e"/>`;
    s += G(740, 860, E.back(pr(lt, e, e + .4)), 0, `<ellipse cx="0" cy="30" rx="190" ry="44" fill="#000" opacity=".25"/><ellipse cx="0" cy="0" rx="180" ry="60" fill="#cfe9ff" opacity=".5"/><ellipse cx="0" cy="-6" rx="160" ry="48" fill="#eaf6ff" opacity=".6"/>` + germ(-70, -10, 26, t, 0) + germ(10, 4, 22, t, 1) + germ(80, -12, 24, t, 2));
    return s; },
  setup: (lt, t) => { const f = rel('foods', 'setup'), j = rel('jelly', 'setup'); let s = F.lab(t, 13);
    const K = ['steel', 'tile', 'wood', 'carpet'];
    K.forEach((k, i) => { const x = 165 + i * 250, kk = pr(lt, i * .25, i * .25 + .35); s += G(x, 560, E.back(kk), 0, SWATCH(k, 0, 0, 210, 210, t) + label(FLOORNAME[k], 0, 160, 40)); });
    // 세균 바르기 (스프레이 점)
    if (lt < f) for (let i = 0; i < 16; i++) { const R = rng(i + 3); s += germ(80 + R() * 920, 470 + R() * 180, 12, t, i, {}); }
    const foods = [(x, y, sc) => MELON(x, y, sc * .62, 0, 0, t), (x, y, sc) => BREAD(x, y, sc * .62), (x, y, sc) => BREAD(x, y, sc * .62, 1), (x, y, sc) => JELLY(x, y, sc * .75, '#ff6fae', t)];
    const tm = [f, f + .8, f + 1.4, j];
    foods.forEach((fn, i) => { const k = pr(lt, tm[i], tm[i] + .45); if (k <= 0) return; const x = 165 + i * 250, y = lerp(720, 960, E.out(k)); s += G(0, 0, 1, 0, fn(x, y, 1)); });
    ['수박', '식빵', '버터 식빵', '젤리'].forEach((n, i) => { if (lt > tm[i] + .3) s += label(n, 165 + i * 250, 1090, 38, FC.yel); });
    return s; },
  times: (lt, t) => { const m = rel('t5m', 'times'); let s = F.lab(t, 17);
    const L = [['1초 미만', .15, .2], ['5초', .2 * 0 + .9, .4], ['30초', 1.7, .7], ['5분', m, 1]];
    L.forEach(([n, t0, fr], i) => { const k = pr(lt, t0, t0 + .35); const x = 165 + i * 250, y = 700; s += G(x, y, E.back(k), 0, WATCH(0, 0, 92, fr * pr(lt, t0, t0 + 1), '', i === 3 ? FC.pink : FC.yel) + label(n, 0, 175, 50, i === 3 ? FC.pink : '#fff')); });
    s += F.arrow(120, 990, 960, 990, pr(lt, .3, 2.5), FC.sky) + label('닿은 시간 →', 540, 1070, 42, FC.sky);
    return s; },
  count: (lt, t) => { let s = F.lab(t, 19);
    s += F.bigNum(count(lt, .1, 1.8, 0, 2560) + '번', 540, 640, 170, lt, .05);
    // 128칸(16×8) 채우기
    for (let i = 0; i < 128; i++) { const c = i % 16, r = Math.floor(i / 16), on = lt > .2 + i * .012; s += `<rect x="${108 + c * 55}" y="${760 + r * 46}" width="44" height="36" rx="8" fill="${on ? GCOL[(c + r) % 4][0] : '#2a3f7a'}" opacity="${on ? .9 : .5}"/>`; }
    s += label('128가지 조합 × 20번씩', 540, 1440, 46, FC.yel);
    return s; },
  but: (lt, t) => { let s = `<rect width="1080" height="1920" fill="#1f4fd8"/>`; for (let i = 0; i < 12; i++) s += `<path d="M540 900 L${540 + Math.cos(i / 12 * 6.283 + t * .3) * 1500} ${900 + Math.sin(i / 12 * 6.283 + t * .3) * 1500} L${540 + Math.cos((i + .5) / 12 * 6.283 + t * .3) * 1500} ${900 + Math.sin((i + .5) / 12 * 6.283 + t * .3) * 1500}Z" fill="#2a62f0"/>`;
    s += F.glow(540, 900, 380, '#5fd0ff', 0.4) + WATCH(540, 620, 150 * (0.9 + 0.1 * pop(lt, 0)), .2, '', FC.pink);
    s += T('그런데 말이죠,', 540, 1000, 120, '#fff', { stroke: INK, sw: 14, op: cl(lt * 4) }); return s; },
  instant: (lt, t) => { const f = rel('fast', 'instant'); let s = KITCHEN(t, 900, { seed: 8 });
    s += MELON(560, 980, 1.25, 0, 1, t);
    s += WATCH(220, 560, 100, pr(lt, .2, f + .3) * .18, '', FC.pink);
    s += label('1초 미만', 220, 720, 44, FC.pink);
    for (let i = 0; i < 10; i++) { const fx = 120 + i * 95, fy = 1140 + (i % 2) * 40, k = (lt - f + .5 - i * .05) / .45; s += k <= 0 ? germ(fx, fy, 30, t, i) : JUMP(fx, fy, 430 + (i % 5) * 60, 960 + Math.floor(i / 5) * 55, k, 28, t, i); }
    s += F.bigNum('벌써!', 760, 600, 120, lt, f + .1, FC.pink); return s; },
  longer: (lt, t) => { let s = F.lab(t, 23);
    s += WATCH(540, 650, 190, (lt * .5) % 1, '', FC.yel);
    s += G(540, 650, 1, lt * 40, `<path d="M0 0 L0 -150" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".0"/>`);
    s += COOKIE(380, 1040, 70) + germ(330, 970, 26, t, 0) + germ(430, 980, 24, t, 1);
    s += T('?', 720, 1060, 200, FC.yel, { stroke: INK, sw: 16, op: pop(lt, .4) }); return s; },
  yes: (lt, t) => { const m = rel('more', 'yes'); let s = F.lab(t, 29);
    const names = ['1초 미만', '5초', '30초', '5분'];
    names.forEach((n, i) => { const x = 165 + i * 250, k = pr(lt, .2 + i * .35, .6 + i * .35); const hgt = 110 + i * 120;
      s += `<rect x="${x - 70}" y="${1060 - hgt * E.out(k)}" width="140" height="${hgt * E.out(k)}" rx="18" fill="${i === 3 ? FC.yel : FC.sky}" opacity=".85"/>` + label(n, x, 1110, 40);
      for (let g = 0; g < i + 1; g++) if (k > .6) s += germ(x - 30 + (g % 2) * 60, 1060 - hgt * E.out(k) - 40 - Math.floor(g / 2) * 60, 26, t, g + i); });
    s += pill('대체로 길수록 더 많이', 540, 470, 50, FC.yel, (lt - m) / .3);
    s += T('세균 양(개념도)', 540, 560, 30, '#cfe6ff', { op: cl(lt * 3) }); return s; },
  which: (lt, t) => { let s = KITCHEN(t, 880, { seed: 12 });
    const sx = 540 + Math.sin(lt * 2.2) * 380; s += `<path d="M${sx - 40} 380 L${sx - 160} 1180 L${sx + 160} 1180 L${sx + 40} 380Z" fill="#fff8c0" opacity=".14"/>`;
    s += MELON(165, 1030, .55, 0, 0, t) + BREAD(415, 1010, .55) + BREAD(665, 1010, .55, 1) + JELLY(905, 1010, .7, '#ff6fae', t);
    [165, 415, 665, 905].forEach((x, i) => s += T('?', x, 860 + Math.sin(t * 3 + i) * 10, 90, FC.yel, { stroke: INK, sw: 10, op: pop(lt, .2 + i * .15) })); return s; },
  melon: (lt, t) => { const jl = rel('jlow', 'melon'); let s = F.lab(t, 31);
    s += MELON(330, 860, 1.0, 0, 1, t);
    for (let i = 0; i < 9; i++) s += germ(220 + (i % 3) * 80 + (Math.floor(i / 3) % 2) * 30, 830 + Math.floor(i / 3) * 50, 24, t, i);
    s += pill('가장 많이', 330, 560, 64, FC.pink, (lt - .1) / .3, '#fff');
    const kj = pr(lt, jl - .1, jl + .3);
    s += G(790, 900, E.back(kj), 0, JELLY(0, 0, 1.1, '#ff6fae', t) + germ(40, -70, 22, t, 2));
    s += pill('가장 적게', 790, 640, 64, FC.teal, (lt - jl) / .3); return s; },
  legs: (lt, t) => { const mv = rel('move', 'legs'); let s = F.lab(t, 37);
    if (lt < mv) { s += germ(540, 700, 170, t, 0); s += XMARK(540, 960, 50, pr(lt, .9, 1.3)); s += label('다리 없음', 540, 1080, 56, FC.yel);
      s += `<path d="M480 900 l-30 60 M600 900 l30 60" stroke="${FC.teal}" stroke-width="18" stroke-linecap="round" opacity="${.5 * (1 - pr(lt, .9, 1.3))}"/>`; }
    else { const k = lt - mv; s += `<path d="M120 1000 Q400 760 620 860 T980 640" fill="none" stroke="${FC.sky}" stroke-width="40" stroke-linecap="round" opacity=".35"/>`;
      for (let i = 0; i < 4; i++) { const p = ((k * .45 + i * .25) % 1); const x = lerp(120, 980, p), y = 1000 - Math.sin(p * 3.1) * 220 - p * 200; s += DROP(x, y + 10, 1.1) + germ(x, y - 40, 26, t, i); }
      s += pill('물기를 타고 이동', 540, 520, 58, FC.sky, k / .3); }
    return s; },
  floor: (lt, t) => { const c = rel('carpet', 'floor'), ti = rel('tile', 'floor'); let s = F.lab(t, 41);
    const items = [['carpet', 200, c, 2], ['tile', 540, ti, 8], ['steel', 880, ti + .3, 8]];
    items.forEach(([k, x, t0, n]) => { const kk = pr(lt, Math.min(t0, .2 + (k === 'carpet' ? 0 : .3)), Math.min(t0, .2 + (k === 'carpet' ? 0 : .3)) + .35);
      s += G(x, 860, E.back(kk), 0, SWATCH(k, 0, 0, 270, 300, t) + BREAD(0, -10, .5) + label(FLOORNAME[k], 0, 210, 46));
      const on = pr(lt, t0, t0 + .8); for (let i = 0; i < n; i++) if (on * n > i) s += germ(x - 70 + (i % 4) * 46, 800 - Math.floor(i / 4) * 50, 18, t, i); });
    s += pill('훨씬 덜', 200, 560, 62, FC.teal, (lt - c - .3) / .3);
    s += pill('많이 옮김', 710, 560, 62, FC.pink, (lt - ti - .5) / .3, '#fff'); return s; },
  twist: (lt, t) => { const w = rel('water', 'twist'); let s = F.lab(t, 43);
    s += WATCH(280, 640, 130, .2, '5초', FC.yel, { ts: .42 }) + XMARK(280, 640, 110, pr(lt, 1.0, 1.4));
    const kw = pr(lt, w - .2, w + .3); s += F.glow(740, 760, 260 * kw, FC.sky, .45 * kw) + G(740, 760, E.back(kw) * 2.6, 0, DROP(0, 0, 1));
    for (let i = 0; i < 6; i++) if (kw > 0) { const a = i / 6 * 6.283 + t * .8; s += germ(740 + Math.cos(a) * 230, 760 + Math.sin(a) * 200, 28 * kw, t, i); }
    s += F.bigNum('물기', 740, 1080, 120, lt, w + .2, FC.sky); return s; },
  ask: (lt, t) => { const a = rel('pick', 'ask'), b = rel('toss', 'ask'); let s = `<rect width="1080" height="1920" fill="#12204f"/><path d="M0 0 H600 L480 1920 H0Z" fill="#1d7a6a"/><path d="M600 0 H1080 V1920 H480Z" fill="#7a3a5c"/>` + F.glow(270, 860, 240, FC.teal, .35) + F.glow(810, 860, 240, FC.pink, .35);
    s += `<path d="M600 0 L480 1920" stroke="#fff" stroke-width="10" opacity=".7"/>`;
    const jy = 900 - Math.abs(Math.sin(t * 3)) * 30; s += JELLY(270, jy, 1.0, '#ff6fae', t) + F.arrow(270, 1060, 270, 1000 - 0, 0) + germ(330, jy - 90, 22, t, 0);
    s += `<path d="M150 760 Q140 640 270 600" fill="none" stroke="${FC.yel}" stroke-width="14" stroke-linecap="round" stroke-dasharray="20 18" opacity="${cl((lt - a) * 3)}"/>`;
    s += TRASH(810, 930, 1.1, cl((lt - b) * 3));
    const q = (txt, x, col, k) => k <= 0 ? '' : G(x, 560, E.back(cl(k)), 0, `<rect x="-200" y="-62" width="400" height="112" rx="56" fill="${col}"/>` + T(txt, 0, 20, 62, INK));
    s += q('주워 먹기', 270, FC.yel, (lt - a) / .3) + q('버리기', 810, '#ffd0e0', (lt - b) / .3);
    if (lt > .2) s += G(460, 1450, E.back(pr(lt, .2, .6)), 0, `<rect x="-340" y="-60" width="680" height="112" rx="34" fill="#fff"/>` + T('젤리라면? 주울까요, 버릴까요?', 0, 16, 46, INK)); return s; },
};
