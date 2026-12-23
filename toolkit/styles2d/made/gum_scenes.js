// 껌 7년설 — 모던 플랫 벡터(과학 what-if)
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '껌 삼키면 7년?';
const TOPIC = '삼킨 껌, 정말 7년 동안 배 속에 남을까?';
const SOURCE = '출처: 사이언티픽 아메리칸, 듀크대 병원, 라이브 사이언스, 맥길대, Pediatrics(1998)';
const TAGS = { myth: '다들 들은 말', seven: '7년설', base: '껌의 몸통', rubber: '소화 효소 X', sweet: '분해되는 건', but: '',
  notstay: '소화 안 됨 ≠ 남음', slide: '장을 따라 이동', days: '보통 걸리는 시간', scope: '내시경으로 보니', more: '계속 삼키면?',
  paper: '1998년 사례 보고', habit: '늘 삼키는 버릇', mass: '엿처럼 뭉친 껌', lie: '7년설 vs 진짜 위험', twist: '진짜 범인', ask: '' };
const MASCOT = { hook: 'shock', myth: 'think', seven: 'think', base: 'point', rubber: 'point', sweet: 'point', but: 'shock', notstay: 'shock',
  slide: 'point', days: 'point', scope: 'shock', more: 'think', paper: 'point', habit: 'think', mass: 'shock', lie: 'point', twist: 'point', ask: 'think' };
const CU = k => TL.cues[k];
const SC = TL.scenes.reduce((o, s) => (o[s.name] = s, o), {});
const rel = (k, n) => CU(k) - SC[n].start;
const INK = '#0b0f26';
const label = (s, x, y, size = 46, col = '#fff') => T(s, x, y, size, col, { stroke: INK, sw: Math.max(6, size * 0.16) });
function pill(s, x, y, size, col, k, tc = INK) { if (k <= 0) return ''; const w = textW(s, size) + 64;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.5}" rx="${size * 0.75}" fill="${col}"/>${T(s, 0, size * 0.18, size, tc)}</g>`; }
const G = (x, y, sc, rot, g, op = 1) => op <= 0 || sc <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" opacity="${op}">${g}</g>`;
const XMARK = (x, y, r, k) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="${INK}" stroke-width="${r * 0.5}" stroke-linecap="round"/><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="${FC.pink}" stroke-width="${r * 0.32}" stroke-linecap="round"/></g>`;
const CHECK = (x, y, r, k) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} 0 L${-r * .3} ${r * .7} L${r} ${-r * .7}" fill="none" stroke="${INK}" stroke-width="${r * 0.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${-r} 0 L${-r * .3} ${r * .7} L${r} ${-r * .7}" fill="none" stroke="${FC.teal}" stroke-width="${r * 0.32}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
let GID = 0;
const PINK = '#ff7eb6', PINK2 = '#e0559a', PINK3 = '#ffc2dc';
const KID1 = { shirt: FC.orange, hair: '#3a2a20', hairStyle: 'short', coat: '#5fd0ff', coat2: '#3aa8d8' };
const KID2 = { shirt: FC.yel, hair: '#2b2f4a', hairStyle: 'bob', coat: '#ff8fb8', coat2: '#e06a98' };
const DOC = { coat: '#eef2fb', coat2: '#c9d2e8', shirt: '#2fd3b0', hair: '#5a3a2a', hairStyle: 'bun', glasses: true };

// ---------- 부품 ----------
// 씹던 껌 덩어리 (분홍, 울퉁불퉁 + 이빨 자국)
function SBLOB(cx, cy, r, k, fill) { let d = ''; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, rr = r * (1 + 0.1 * Math.sin(a * 3 + k) + 0.05 * Math.sin(a * 5 + k * 2));
  d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr * 1.12).toFixed(1) + ' ' + (cy + Math.sin(a) * rr * 0.9).toFixed(1); } return `<path d="${d}Z" fill="${fill}" stroke="${fill}" stroke-width="8" stroke-linejoin="round"/>`; }
function GUM(x, y, r, t = 0, rot = 0, o = {}) { const ph = (o.seed || 1) * 1.7; let s = `<g transform="translate(${x} ${y}) rotate(${rot})">`;
  if (!o.noShadow) s += `<ellipse cx="0" cy="${r * .8}" rx="${r * .9}" ry="${r * .16}" fill="#000" opacity=".22"/>`;
  s += SBLOB(0, 0, r * .85, ph, o.col || PINK) + `<g opacity=".5">${SBLOB(r * .2, r * .18, r * .5, ph + 3, o.col2 || PINK2)}</g>`;
  s += `<ellipse cx="${-r * .35}" cy="${-r * .28}" rx="${r * .26}" ry="${r * .13}" fill="#fff" opacity=".55" transform="rotate(-20 ${-r * .35} ${-r * .28})"/>`;
  [[-.3, .1], [.05, -.15], [.35, .05]].forEach(([a, b]) => s += `<path d="M${a * r - r * .1} ${b * r} q${r * .1} ${r * .1} ${r * .2} 0" fill="none" stroke="${o.col2 || PINK2}" stroke-width="${r * .06}" stroke-linecap="round"/>`);
  if (o.face) s += `<circle cx="${-r * .22}" cy="${-r * .02}" r="${r * .08}" fill="${INK}"/><circle cx="${r * .22}" cy="${-r * .02}" r="${r * .08}" fill="${INK}"/>` + (o.face === 'o' ? `<ellipse cx="0" cy="${r * .22}" rx="${r * .07}" ry="${r * .1}" fill="${INK}"/>` : `<path d="M${-r * .12} ${r * .18} Q0 ${r * .3} ${r * .12} ${r * .18}" fill="none" stroke="${INK}" stroke-width="${r * .05}" stroke-linecap="round"/>`);
  return s + `</g>`; }
// 포장된 껌 한 개
function STICK(x, y, sc, rot = 0) { return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><rect x="-130" y="-34" width="260" height="68" rx="10" fill="#eef2fb"/><rect x="-130" y="-34" width="260" height="22" rx="8" fill="#ffffff"/><rect x="-60" y="-34" width="120" height="68" fill="${PINK}"/><rect x="-60" y="-34" width="120" height="20" fill="${PINK3}"/>${T('GUM', 0, 14, 36, '#fff', { stroke: PINK2, sw: 5 })}</g>`; }
// 위(胃) — 원점 중심, 약 460×460
function STOMACH(x, y, sc, t = 0, o = {}) { const sq = 1 + Math.sin(t * 1.6) * .015; let s = `<g transform="translate(${x} ${y}) scale(${sc * sq} ${sc / sq})">`;
  s += F.glow(0, 0, 260, FC.coral, .25);
  s += `<path d="M-30 -260 L40 -260 L40 -150 C140 -150 240 -70 225 50 C212 170 100 230 -20 215 C-150 200 -228 110 -200 10 C-180 -60 -110 -90 -30 -120 Z" fill="#e0715a"/>`;
  s += `<path d="M-10 -250 L22 -250 L22 -132 C120 -130 210 -60 198 48 C186 150 92 200 -18 188 C-130 176 -196 100 -172 16 C-154 -44 -92 -70 -10 -100 Z" fill="#ff9a82"/>`;
  s += `<path d="M60 -110 C150 -90 200 -20 190 60 C180 140 110 190 20 190 C120 150 170 60 140 -20 C120 -70 90 -95 60 -110Z" fill="#e0715a" opacity=".5"/>`;
  [[-110, 20], [-60, 90], [20, 120], [90, 60], [120, -20]].forEach(([a, b], i) => s += `<path d="M${a - 30} ${b} q30 ${-20 + (i % 2) * 40} 60 0" fill="none" stroke="#f07c66" stroke-width="10" stroke-linecap="round" opacity=".7"/>`);
  // 출구(십이지장)
  s += `<path d="M-180 60 C-250 120 -230 220 -160 260" fill="none" stroke="#e0715a" stroke-width="56" stroke-linecap="round"/><path d="M-180 60 C-250 120 -230 220 -160 260" fill="none" stroke="#ff9a82" stroke-width="34" stroke-linecap="round"/>`;
  return s + `</g>`; }
// 꾸불꾸불 장: 행 n개, 너비 w, 줄 간격 g. p(0..1) 위치 반환
function serp(p, x0, y0, w, g, n) { const arc = Math.PI * g / 2, L = n * w + (n - 1) * arc; let d = cl(p) * L;
  for (let i = 0; i < n; i++) { const dir = i % 2 ? -1 : 1, sx = dir > 0 ? x0 : x0 + w, y = y0 + i * g;
    if (d <= w) return [sx + dir * d, y]; d -= w;
    if (i < n - 1) { if (d <= arc) { const a = d / (g / 2), cx = dir > 0 ? x0 + w : x0, cy = y + g / 2; return [cx + dir * Math.sin(a) * g / 2, cy - Math.cos(a) * g / 2]; } d -= arc; } }
  return [n % 2 ? x0 + w : x0, y0 + (n - 1) * g]; }
function GUT(x0, y0, w, g, n, wid = 70) { let d = `M${x0} ${y0}`;
  for (let i = 0; i < n; i++) { const dir = i % 2 ? -1 : 1, y = y0 + i * g; d += ` L${dir > 0 ? x0 + w : x0} ${y}`; if (i < n - 1) d += ` A${g / 2} ${g / 2} 0 0 ${dir > 0 ? 1 : 0} ${dir > 0 ? x0 + w : x0} ${y + g}`; }
  return `<path d="${d}" fill="none" stroke="#c9604c" stroke-width="${wid + 22}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ff9a82" stroke-width="${wid}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ffc0ae" stroke-width="${wid * .22}" stroke-linecap="round" stroke-linejoin="round" opacity=".6" transform="translate(-6 -12)"/>`; }
// 달력
function CAL(x, y, sc, big, sub, col = FC.pink, flip = 0) { let s = `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-150" y="-150" width="300" height="320" rx="26" fill="#000" opacity=".25" transform="translate(10 14)"/><rect x="-150" y="-150" width="300" height="320" rx="26" fill="#eef2fb"/><rect x="-150" y="-150" width="300" height="86" rx="26" fill="${col}"/><rect x="-150" y="-90" width="300" height="26" fill="${col}"/>`;
  s += `<circle cx="-80" cy="-150" r="14" fill="${INK}"/><circle cx="80" cy="-150" r="14" fill="${INK}"/>` + T(sub, 0, -92, 42, '#fff');
  if (flip > 0 && flip < 1) s += `<path d="M-150 -64 L150 -64 L150 ${-64 + 234 * (1 - flip)} L-150 ${-64 + 234 * (1 - flip)}Z" fill="#dfe5f4"/>`;
  s += T(big, 0, 80, 120, INK); return s + `</g>`; }
// 소화 효소 (팩맨 모양 일꾼)
function ENZ(x, y, r, t, mouth = 1, col = FC.teal) { const m = (0.15 + 0.25 * Math.abs(Math.sin(t * 8))) * mouth, a = m * Math.PI;
  return `<g transform="translate(${x} ${y})"><path d="M0 0 L${Math.cos(a) * r} ${-Math.sin(a) * r} A${r} ${r} 0 1 0 ${Math.cos(a) * r} ${Math.sin(a) * r}Z" fill="${col}"/><circle cx="${r * .1}" cy="${-r * .5}" r="${r * .12}" fill="${INK}"/><path d="M0 0 L${Math.cos(a) * r} ${Math.sin(a) * r} A${r} ${r} 0 0 1 ${-r} 0" fill="#000" opacity=".12"/></g>`; }
// 설탕 결정
function SUGAR(x, y, s0, rot) { return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-s0}" y="${-s0}" width="${s0 * 2}" height="${s0 * 2}" rx="${s0 * .2}" fill="#ffffff"/><path d="M${-s0} ${-s0} L${s0} ${-s0} L${s0 * .4} ${-s0 * .4} L${-s0 * .4} ${-s0 * .4}Z" fill="#dfe8ff"/></g>`; }
// 음식 조각들
const BITS = [(x, y, s) => `<circle cx="${x}" cy="${y}" r="${14 * s}" fill="#9be15d"/>`, (x, y, s) => `<rect x="${x - 14 * s}" y="${y - 10 * s}" width="${28 * s}" height="${20 * s}" rx="${5 * s}" fill="#ffd27a"/>`, (x, y, s) => `<ellipse cx="${x}" cy="${y}" rx="${16 * s}" ry="${10 * s}" fill="#f3d9a4"/>`];
// 학술지 표지
function JOURNAL(x, y, sc, k) { if (k <= 0) return ''; return G(x, y, sc * E.back(cl(k)), -4, `<rect x="-190" y="-250" width="380" height="500" rx="18" fill="#000" opacity=".25" transform="translate(14 16)"/><rect x="-190" y="-250" width="380" height="500" rx="18" fill="#eef2fb"/><rect x="-190" y="-250" width="380" height="110" rx="18" fill="${FC.blue}"/><rect x="-190" y="-160" width="380" height="20" fill="${FC.blue}"/>` + T('소아과 학술지', 0, -178, 46, '#fff') + T('1998', 0, -60, 70, INK) + [0, 1, 2, 3, 4, 5].map(i => `<rect x="-140" y="${-10 + i * 36}" width="${i % 3 === 2 ? 180 : 280}" height="14" rx="7" fill="#c9d2e8"/>`).join('') + `<rect x="40" y="130" width="110" height="90" rx="12" fill="${PINK3}"/>` + GUM(95, 172, 34, 0, 0, { noShadow: 1 })); }
// 수술 집게
function FORCEPS(x, y, sc, open, rot = 0) { const a = 8 + open * 14; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><g transform="rotate(${-a})"><path d="M0 0 L0 -300" stroke="#cfd6ea" stroke-width="22" stroke-linecap="round"/><circle cx="0" cy="-320" r="30" fill="none" stroke="#cfd6ea" stroke-width="14"/></g><g transform="rotate(${a})"><path d="M0 0 L0 -300" stroke="#aeb8cc" stroke-width="22" stroke-linecap="round"/><circle cx="0" cy="-320" r="30" fill="none" stroke="#aeb8cc" stroke-width="14"/></g><circle r="14" fill="#8a95b5"/></g>`; }
// 배 윤곽(사람 몸통 실루엣) + 안에 위
function TORSO(x, y, sc, t, inner = '') { return `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-260 -420 Q-300 -300 -280 0 Q-270 300 -200 460 L200 460 Q270 300 280 0 Q300 -300 260 -420 Q150 -480 0 -480 Q-150 -480 -260 -420Z" fill="#26408f" opacity=".55"/><path d="M-260 -420 Q-300 -300 -280 0 Q-270 300 -200 460 L200 460 Q270 300 280 0 Q300 -300 260 -420 Q150 -480 0 -480 Q-150 -480 -260 -420Z" fill="none" stroke="${FC.sky}" stroke-width="8" stroke-dasharray="26 18" opacity=".7"/>${inner}</g>`; }

// ---------- 장면 ----------
const SCN = {
  hook: (lt, t) => { const r = rel('risk', 'hook'); let s = F.lab(t, 5);
    s += STOMACH(560, 880, 1.05, t);
    const fall = E.inOut(pr(lt, .1, 1.0)); const gy = lerp(420, 860, fall);
    s += GUM(560, gy, 62, t, lt * 120 * (1 - fall), { face: lt > 1 ? 'o' : '', seed: 2 });
    s += G(210, 600, E.back(pr(lt, .6, 1.0)), -8, CAL(0, 0, .8, '7년', '배 속에?', FC.pink));
    s += pill('진짜 위험?', 830, 560, 56, FC.yel, (lt - r) / .3);
    if (lt > r) for (let i = 0; i < 3; i++) s += `<circle cx="${560 + Math.cos(t * 2 + i * 2.1) * 130}" cy="${860 + Math.sin(t * 2 + i * 2.1) * 60}" r="10" fill="${FC.pink}" opacity=".8"/>`;
    return s; },
  myth: (lt, t) => { let s = F.lab(t, 9);
    s += F.person(330, 900, 1.25, t, 'point', { shirt: FC.purple, hairStyle: 'bun', coat: '#ff8a5b', coat2: '#d96a40' });
    s += F.person(760, 990, .85, t, lt < 1.4 ? 'stand' : 'shock', KID1);
    s += GUM(860, 760, 26, t, 0, { noShadow: 1, seed: 3 });
    const k = pr(lt, .2, .55); if (k > 0) s += G(520, 470, E.back(k), 0, `<rect x="-250" y="-80" width="500" height="140" rx="60" fill="#fff"/><path d="M-120 50 L-180 130 L-60 56Z" fill="#fff"/>` + T('삼키면 큰일 나!', 0, 16, 56, INK));
    return s; },
  seven: (lt, t) => { const st = rel('stuck', 'seven'); let s = F.lab(t, 12);
    s += TORSO(380, 900, 1.0, t, STOMACH(0, -40, .9, t) + GUM(30, 40, 46, t, 0, { face: lt > st ? 'o' : '', seed: 4, noShadow: 1 }) + (lt > st ? `<path d="M-20 80 q50 30 100 0" stroke="${PINK2}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".8"/>` : ''));
    const yrs = Math.min(7, Math.floor(1 + pr(lt, st, st + 1.8) * 6.99));
    s += G(820, 660, E.back(pr(lt, .2, .6)), 6, CAL(0, 0, .95, lt > st ? yrs + '년' : '1년', '붙어 있음?', FC.pink, lt > st ? (t * 3.5) % 1 : 0));
    s += lt > st ? T('?', 820, 980, 120, FC.yel, { stroke: INK, sw: 12, op: pop(lt, st + 1.5) }) : '';
    return s; },
  base: (lt, t) => { const nd = rel('nodig', 'base'); let s = F.lab(t, 15);
    const peel = pr(lt, .2, 1.0);
    s += G(540, 560, 1.2, 0, STICK(0, 0, 1) , 1 - pr(lt, 1.2, 1.6));
    // 단면: 껌 베이스 핵심 + 겉 성분
    const k = pr(lt, 1.0, 1.5); if (k > 0) { s += G(540, 700, E.back(k), 0, `<circle r="250" fill="${PINK3}" opacity=".35"/><circle r="190" fill="${PINK}"/>` + F.blob(0, 0, 120, 2, PINK2) + label('껌 베이스', 0, 18, 56, '#fff'));
      const R = rng(4); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t * .4, rr = 215; s += SUGAR(540 + Math.cos(a) * rr, 700 + Math.sin(a) * rr, 14, t * 40 + i * 30); } }
    s += pill('소화 못 함', 540, 1060, 58, FC.pink, (lt - nd) / .3, '#fff');
    s += XMARK(800, 520, 40, pr(lt, nd + .2, nd + .5));
    return s; },
  rubber: (lt, t) => { const e = rel('enz', 'rubber'); let s = F.lab(t, 18);
    // 쭉 늘어나는 껌
    const str = 1 + .6 * Math.abs(Math.sin(t * 2.2)) * (lt < e ? 1 : .4);
    s += `<g transform="translate(540 650) scale(${str} ${1 / Math.sqrt(str)})">` + GUM(0, 0, 130, t, 0, { noShadow: 1, seed: 5 }) + `</g>`;
    s += pill('고무 같은 물질', 540, 430, 54, FC.yel, (lt - .1) / .3);
    if (lt > e - .3) { for (let i = 0; i < 3; i++) { const p = ((lt - e) * .9 + i * .33) % 1, side = i % 2 ? 1 : -1, x = 540 + side * lerp(440, 190, Math.sin(p * Math.PI)), y = 900 + (i - 1) * 90;
        s += `<g transform="translate(${x} ${y}) scale(${side} 1)">` + ENZ(0, 0, 58, t + i, 1, [FC.teal, FC.sky, '#9be15d'][i]) + `</g>`;
        if (Math.sin(p * Math.PI) > .9) s += `<path d="M${540 + side * 150} ${y - 40} l${side * 30} -30 M${540 + side * 160} ${y} l${side * 40} 0 M${540 + side * 150} ${y + 40} l${side * 30} 30" stroke="${FC.yel}" stroke-width="10" stroke-linecap="round"/>`; }
      s += label('소화 효소', 540, 1110, 48, FC.teal); s += XMARK(830, 1040, 34, pr(lt, e + .6, e + 1.0)); }
    return s; },
  sweet: (lt, t) => { let s = F.lab(t, 21);
    s += GUM(540, 720, 140, t, 0, { seed: 6 });
    for (let i = 0; i < 12; i++) { const R = rng(i + 11), p = ((lt * .5 + R()) % 1), a = R() * 6.283; s += `<g opacity="${(1 - p) * cl(lt * 3)}">` + SUGAR(540 + Math.cos(a) * (120 + p * 330), 720 + Math.sin(a) * (90 + p * 260), 16 * (1 - p * .5), t * 60 + i * 40) + `</g>`; }
    s += pill('감미료만 분해', 540, 430, 56, FC.teal, (lt - .3) / .3);
    s += label('껌 베이스는 그대로', 540, 1040, 46, PINK3);
    return s; },
  but: (lt, t) => { let s = `<rect width="1080" height="1920" fill="#1f4fd8"/>`; for (let i = 0; i < 12; i++) s += `<path d="M540 900 L${540 + Math.cos(i / 12 * 6.283 + t * .3) * 1500} ${900 + Math.sin(i / 12 * 6.283 + t * .3) * 1500} L${540 + Math.cos((i + .5) / 12 * 6.283 + t * .3) * 1500} ${900 + Math.sin((i + .5) / 12 * 6.283 + t * .3) * 1500}Z" fill="#2a62f0"/>`;
    s += F.glow(540, 900, 380, '#5fd0ff', 0.4) + GUM(540, 640, 110 * (0.9 + 0.1 * pop(lt, 0)), t, 0, { face: 'o', seed: 7 });
    s += T('그런데 말이죠,', 540, 1000, 120, '#fff', { stroke: INK, sw: 14, op: cl(lt * 4) }); return s; },
  notstay: (lt, t) => { const n = rel('nostay', 'notstay'); let s = F.lab(t, 24);
    s += STOMACH(560, 760, 1.0, t);
    const go = pr(lt, n, n + 1.2); const gx = lt < n ? 600 + Math.sin(t * 3) * 20 : lerp(600, 380, go), gy = lt < n ? 780 : lerp(780, 1040, E.inOut(go));
    s += GUM(gx, gy, 46, t, 0, { face: lt > n ? '' : 'o', seed: 8, noShadow: 1 });
    s += pill('소화 안 됨', 300, 470, 52, FC.pink, (lt - .1) / .3, '#fff');
    s += pill('그래도 안 남음', 760, 470, 52, FC.teal, (lt - n) / .3);
    s += F.arrow(560, 1060, 300, 1110, pr(lt, n + .2, n + 1.0), FC.yel);
    return s; },
  slide: (lt, t) => { const p0 = rel('path', 'slide'); let s = F.lab(t, 27);
    const x0 = 200, y0 = 470, w = 680, g = 150, n = 5; s += GUT(x0, y0, w, g, n, 76);
    const p = pr(lt, .2, 4.0) * .92;
    for (let i = 0; i < 9; i++) { const q = p - .03 - i * .045 + (i > 3 ? .3 : 0); if (q < 0 || q > 1) continue; const [x, y] = serp(q, x0, y0, w, g, n); s += BITS[i % 3](x, y + (i % 2 ? 10 : -10), 1.2); }
    const [gx, gy] = serp(p, x0, y0, w, g, n); s += GUM(gx, gy, 40, t, 0, { seed: 9, noShadow: 1, face: 'o' });
    s += label('껌', gx, gy - 60, 40, FC.yel) + pill('음식처럼 쭉 이동', 540, 1110, 50, FC.sky, (lt - p0) / .3);
    
    return s; },
  days: (lt, t) => { const o = rel('out', 'days'); let s = F.lab(t, 30);
    s += G(300, 640, E.back(pr(lt, .1, .45)), -5, CAL(0, 0, .95, '1일', '하루', FC.sky));
    s += G(760, 640, E.back(pr(lt, .5, .85)), 5, CAL(0, 0, .95, '2일', '이틀', FC.teal));
    s += F.bigNum('1~2일', 540, 1060, 130, lt, o - .1, FC.yel);
    s += lt > o ? GUM(540 + (lt - o) * 220, 920, 28, t, (lt - o) * 300, { seed: 10, noShadow: 1 }) : '';
    return s; },
  scope: (lt, t) => { const nn = rel('none', 'scope'); const id = 'sc' + (GID++); let s = F.lab(t, 33);
    s += `<clipPath id="${id}"><circle cx="540" cy="720" r="330"/></clipPath><circle cx="540" cy="720" r="350" fill="#16215a"/><g clip-path="url(#${id})"><rect x="200" y="380" width="700" height="700" fill="#8a2f3a"/>`;
    for (let i = 0; i <= 6; i++) { const z = ((i + (lt * .8) % 1) / 7), r = 360 * (1 - z) + 20; s += `<circle cx="${540 + Math.sin(t + i) * 10 * z}" cy="${720}" r="${r}" fill="${['#c44a52', '#d95a5e', '#e8736c'][i % 3]}"/>`; }
    s += `<circle cx="540" cy="720" r="40" fill="#3a0f18"/>` + `<ellipse cx="420" cy="560" rx="90" ry="40" fill="#fff" opacity=".18"/></g><circle cx="540" cy="720" r="330" fill="none" stroke="#cfd6ea" stroke-width="18"/>`;
    s += `<path d="M150 1110 Q300 1030 330 940" fill="none" stroke="#2b3566" stroke-width="40" stroke-linecap="round"/>`;
    s += pill('몇 년 묵은 껌: 0', 540, 1110, 58, FC.yel, (lt - nn) / .3);
    return s; },
  more: (lt, t) => { let s = F.lab(t, 36);
    s += STOMACH(560, 780, .95, t);
    const n = Math.floor(pr(lt, .1, 1.9) * 9); for (let i = 0; i < n; i++) { const a = i * 2.4, r = 30 + i * 10; s += GUM(600 + Math.cos(a) * r, 790 + Math.sin(a) * r * .6, 34, t, i * 40, { seed: 20 + i, noShadow: 1 }); }
    s += F.bigNum('×' + Math.max(1, n), 860, 520, 110, lt, .1, FC.pink);
    s += T('?', 240, 560, 180, FC.yel, { stroke: INK, sw: 14, op: pop(lt, .5) });
    return s; },
  paper: (lt, t) => { const j = rel('journal', 'paper'), th = rel('three', 'paper'); let s = F.lab(t, 39);
    s += lt < j ? F.bigNum('1998년', 540, 700, 190, lt, .05, FC.yel) : JOURNAL(330, 700, 1.0, (lt - j) / .4);
    if (lt > th) [KID1, KID2, { shirt: FC.teal, hair: '#5a3a2a', hairStyle: 'short', coat: '#9be15d', coat2: '#6fb83a' }].forEach((o, i) => s += G(700 + i * 120, 820, E.back(pr(lt, th + i * .15, th + i * .15 + .35)), 0, F.person(0, 0, .55, t + i, 'stand', o)));
    if (lt > th) s += pill('세 아이', 820, 520, 54, FC.yel, (lt - th - .3) / .3);
    return s; },
  habit: (lt, t) => { const sw = rel('swallow', 'habit'); let s = F.lab(t, 42);
    s += F.person(330, 930, .95, t, lt > sw + 1.2 ? 'shrug' : 'stand', KID1) + F.person(750, 930, .95, t + 1, lt > sw + 1.2 ? 'shrug' : 'stand', KID2);
    // 껌 상(보상) → 꿀꺽
    for (const [cx, k0] of [[330, 0], [750, .4]]) { const c = (lt - sw - k0) * .8; if (c > 0) { const ph = c % 1, y = lerp(560, 770, E.inOut(ph)); s += STICK(cx, y, .7 * (1 - ph * .6), 0); }
      const cnt = Math.max(0, Math.floor((lt - sw - k0) * .8)); s += T('꿀꺽 ×' + cnt, cx, 470, 48, FC.yel, { stroke: INK, sw: 8, op: cl((lt - sw - .5) * 3) }); }
    
    return s; },
  mass: (lt, t) => { const d = rel('doc', 'mass'); let s = F.lab(t, 45);
    const x0 = 180, y0 = 480, w = 720, g = 160, n = 4; s += GUT(x0, y0, w, g, n, 90);
    const grow = pr(lt, .1, d); const [mx, my] = serp(.55, x0, y0, w, g, n);
    for (let i = 0; i < 8; i++) { const a = i * 2.39 + 1, r = 50 * grow + i * 6 * grow; s += GUM(mx + Math.cos(a) * r, my + Math.sin(a) * r * .5, 34 + 30 * grow, t, i * 30, { seed: 30 + i, noShadow: 1 }); }
    s += GUM(mx, my, 50 + 70 * grow, t, 0, { seed: 41, noShadow: 1 });
    s += pill('엿처럼 뭉침', 540, 1110, 54, FC.pink, (lt - .8) / .3, '#fff');
    if (lt > d) { const k = pr(lt, d, d + .8); s += FORCEPS(lerp(1100, mx + 40, E.out(k)), lerp(300, my - 30, E.out(k)), 1.1, 1 - pr(lt, d + .8, d + 1.1), 40); s += G(1000, 1060, 1, 0, `<g transform="scale(-1 1)">${F.person(0, 0, .5, t, 'point', DOC)}</g>`); }
    return s; },
  lie: (lt, t) => { const r = rel('real', 'lie'); let s = F.lab(t, 48);
    s += G(290, 680, 1, -4, CAL(0, 0, 1.0, '7년', '배 속에', '#8a95b5')) + XMARK(290, 700, 110, pr(lt, .4, .8));
    s += label('거짓말', 290, 1020, 60, '#cfd6ea');
    const k = pr(lt, r - .1, r + .3); s += G(790, 690, E.back(k), 4, GUM(0, 0, 120, t, 0, { seed: 50, face: 'o' }) + `<path d="M-40 -150 L40 -150 L0 -230Z" fill="${FC.yel}"/>` + T('!', 0, -158, 60, INK));
    s += k > 0 ? label('위험은 진짜', 790, 1020, 60, FC.yel) : '';
    s += CHECK(920, 560, 46, pr(lt, r + .3, r + .6));
    return s; },
  twist: (lt, t) => { const h = rel('habit', 'twist'); let s = F.lab(t, 51);
    s += G(270, 640, 1, 0, GUM(0, 0, 80, t, 0, { seed: 60 }) + label('1개', 0, 160, 48)) + XMARK(270, 640, 80, pr(lt, .9, 1.3));
    // 반복 고리
    const k = pr(lt, h - .2, h + .3); if (k > 0) { s += G(770, 680, E.back(k), 0, `<circle r="190" fill="none" stroke="${FC.yel}" stroke-width="22" stroke-dasharray="70 40" transform="rotate(${t * 60})"/>`);
      for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + t * 1.05; s += GUM(770 + Math.cos(a) * 190, 680 + Math.sin(a) * 190, 34 * k, t, 0, { seed: 61 + i, noShadow: 1 }); } }
    s += F.bigNum('매번', 770, 700, 100, lt, h, FC.pink);
    s += F.bigNum('버릇', 540, 1060, 130, lt, h + .5, FC.yel);
    return s; },
  ask: (lt, t) => { const a = rel('sw', 'ask'), b = rel('spit', 'ask'); let s = `<rect width="1080" height="1920" fill="#12204f"/><path d="M0 0 H600 L480 1920 H0Z" fill="#7a3a5c"/><path d="M600 0 H1080 V1920 H480Z" fill="#1d7a6a"/>` + F.glow(270, 820, 240, FC.pink, .35) + F.glow(810, 820, 240, FC.teal, .35);
    s += `<path d="M600 0 L480 1920" stroke="#fff" stroke-width="10" opacity=".7"/>`;
    s += STOMACH(270, 860, .5, t) + GUM(290, 700 + ((lt * .9) % 1) * 160, 30, t, 0, { seed: 70, noShadow: 1 });
    const bin = `<path d="M-90 -60 L-70 120 L70 120 L90 -60Z" fill="#8aa0d8"/><rect x="-104" y="-90" width="208" height="30" rx="10" fill="#b7c6ee"/>`;
    s += G(810, 900, 1, 0, bin) + `<path d="M680 600 Q760 560 800 760" fill="none" stroke="${FC.yel}" stroke-width="12" stroke-dasharray="18 16" stroke-linecap="round" opacity="${cl((lt - b) * 3)}"/>` + GUM(lerp(680, 800, pr(lt, b, b + .7)), lerp(600, 800, E.inOut(pr(lt, b, b + .7))) - Math.sin(pr(lt, b, b + .7) * Math.PI) * 80, 26, t, lt * 200, { seed: 71, noShadow: 1 });
    const q = (txt, x, col, k) => k <= 0 ? '' : G(x, 500, E.back(cl(k)), 0, `<rect x="-180" y="-62" width="360" height="112" rx="56" fill="${col}"/>` + T(txt, 0, 20, 62, INK));
    s += q('삼킨다', 270, '#ffd0e0', (lt - a) / .3) + q('뱉는다', 810, FC.yel, (lt - b) / .3);
    if (lt > .2) s += G(460, 1450, E.back(pr(lt, .2, .6)), 0, `<rect x="-340" y="-60" width="680" height="112" rx="34" fill="#fff"/>` + T('껌, 삼키나요? 뱉나요?', 0, 16, 50, INK)); return s; },
};
