// 왜 내 손으로는 간지럽힐 수 없을까? — 모던 플랫 벡터(과학 what-if)
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '셀프 간지럼?';
const TOPIC = '내 손으로 나를 간지럽히면';
const SOURCE = '출처: Blakemore 외(1999), UCL·Science(2003), 사이언티픽 아메리칸';
const TAGS = { try: '직접 해 보기', belief: '다들 믿는 것', cereb: '진짜 범인', predict: '뇌의 미리 계산', ask1: '예상을 틀리면?',
  robot: '간지럼 로봇 실험', delay: '늦출수록 간지럽다', fightq: '싸움이라면?', press: '손가락 되누르기 실험', why: '내 힘은 작게 느낀다',
  siblings: '형제 싸움', outro: '결론', ask: '', but: '' };
const MASCOT = { hook: 'shock', try: 'idle', belief: 'think', but: 'shock', cereb: 'point', predict: 'point', ask1: 'think', robot: 'idle',
  delay: 'shock', fightq: 'think', press: 'point', why: 'point', siblings: 'shock', outro: 'point', ask: 'think' };
const CU = k => TL.cues[k];
const SC = TL.scenes.reduce((o, s) => (o[s.name] = s, o), {});
const rel = (k, n) => CU(k) - SC[n].start;
const INK = '#0b0f26';
const label = (s, x, y, size = 44, col = '#ffffff') => T(s, x, y, size, col, { stroke: INK, sw: Math.max(6, size * 0.16) });
function pill(s, x, y, size, col, k) { if (k <= 0) return ''; const w = textW(s, size) + 64;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.5}" rx="${size * 0.75}" fill="${col}"/>${T(s, 0, size * 0.18, size, INK)}</g>`; }
function bubble(s, x, y, size, k, o = {}) { if (k <= 0) return ''; const w = textW(s, size) + 70, h = size * 1.7, tx = o.tail ?? 0;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${tx - 22} ${h / 2 - 4} L${tx + (o.tdx ?? 10)} ${h / 2 + 42} L${tx + 26} ${h / 2 - 4}Z" fill="${o.fill || '#ffffff'}"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${o.fill || '#ffffff'}"/>${T(s, 0, size * 0.35, size, o.col || INK)}</g>`; }

// ---------- 깃털 ----------
function FEATHER(x, y, sc, rot, col = '#f4f7ff') { let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">`;
  s += `<path d="M0 -130 C52 -96 50 40 6 120 L-6 120 C-50 40 -50 -96 0 -130Z" fill="${col}"/><path d="M0 -130 C52 -96 50 40 6 120 L0 120 Z" fill="#c9d3f0" opacity="0.7"/>`;
  for (let i = -100; i < 100; i += 18) s += `<path d="M0 ${i} L${30 - Math.abs(i) * 0.12} ${i - 22} M0 ${i} L${-30 + Math.abs(i) * 0.12} ${i - 22}" stroke="#aab6dc" stroke-width="3" opacity="0.7"/>`;
  s += `<path d="M0 -120 L0 170" stroke="#8a95b5" stroke-width="7" stroke-linecap="round"/>`;
  return s + `</g>`; }
// 간질간질 물결 표시
function wiggles(x, y, t, n = 3, col = FC.yel, r = 70) { let s = '';
  for (let i = 0; i < n; i++) { const a = -0.9 + i * 0.9, p = (t * 1.6 + i / n) % 1, d = r + p * 50;
    s += `<path d="M${x + Math.cos(a) * d - 16} ${y + Math.sin(a) * d} q8 -12 16 0 t16 0" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity="${1 - p}"/>`; }
  return s; }

// ---------- 간지럼 지수 계기판 ----------
function METER(x, y, r, v, t, lab = '간지럼 지수') { let s = `<g transform="translate(${x} ${y})">`;
  s += `<path d="M${-r - 30} 30 A${r + 30} ${r + 30} 0 0 1 ${r + 30} 30 L${r + 30} 60 L${-r - 30} 60Z" fill="#141c44" opacity="0.92"/>`;
  const cols = ['#2fd3b0', '#8fe07a', FC.yel, FC.orange, FC.pink];
  cols.forEach((c, i) => { const a0 = Math.PI + i * Math.PI / 5, a1 = a0 + Math.PI / 5 - 0.04;
    s += `<path d="M${Math.cos(a0) * r} ${Math.sin(a0) * r} A${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r}" fill="none" stroke="${c}" stroke-width="${r * 0.22}"/>`; });
  const a = Math.PI + cl(v + Math.sin(t * 9) * 0.015) * Math.PI;
  s += `<path d="M0 0 L${Math.cos(a) * r * 0.85} ${Math.sin(a) * r * 0.85}" stroke="#ffffff" stroke-width="${r * 0.07}" stroke-linecap="round"/><circle cx="0" cy="0" r="${r * 0.11}" fill="#ffffff"/>`;
  s += T(lab, 0, 48, r * 0.24, '#cfe6ff');
  return s + `</g>`; }

// ---------- 뇌 (옆모습, 오른쪽이 앞) ----------
function BRAIN(x, y, sc, t, o = {}) { const hi = o.hi || 0, br = 1 + Math.sin(t * 2) * 0.01; let s = `<g transform="translate(${x} ${y}) scale(${sc * br})">`;
  s += F.glow(0, 0, 230, '#ff7aa8', 0.25 + (o.glow || 0) * 0.3);
  s += `<path d="M-36 90 L-24 200 L6 200 L14 90Z" fill="#f2a98a"/><path d="M-6 90 L-2 200 L6 200 L14 90Z" fill="#dc8c6e"/>`;
  // 소뇌
  if (hi > 0) s += F.glow(-112, 112, 110 + 10 * Math.sin(t * 5), FC.yel, 0.55 * hi);
  const cb = hi > 0 ? FC.yel : '#ffb36b';
  s += `<ellipse cx="-112" cy="112" rx="84" ry="54" fill="${cb}"/><path d="M-196 112 A84 54 0 0 0 -28 112 Q-112 140 -196 112Z" fill="${hi > 0 ? '#e8a63a' : '#e8904a'}" opacity="0.7"/>`;
  for (let i = -2; i <= 2; i++) s += `<path d="M${-180 + Math.abs(i) * 8} ${112 + i * 16} Q-112 ${120 + i * 18} ${-44 - Math.abs(i) * 8} ${112 + i * 16}" fill="none" stroke="${hi > 0 ? '#c9861a' : '#d9773a'}" stroke-width="4" opacity="0.8"/>`;
  // 대뇌
  s += `<path d="M-190 40 C-214 -90 -90 -180 20 -170 C150 -162 214 -70 196 30 C186 84 130 104 70 100 L-60 96 C-130 96 -184 84 -190 40Z" fill="#ff9fb8"/>`;
  s += `<path d="M20 -170 C150 -162 214 -70 196 30 C186 84 130 104 70 100 L10 98 C120 60 150 -60 20 -170Z" fill="#f27f9e" opacity="0.8"/>`;
  [['M-150 -40 q30 -40 70 -20 t70 -10', 0], ['M-120 30 q40 -30 80 0 t90 -10', 0], ['M-40 -130 q-10 50 30 70 t20 70', 0], ['M60 -140 q30 40 0 80 t30 80', 0], ['M120 -60 q40 20 50 70', 0], ['M-170 -10 q20 20 10 50', 0]]
    .forEach(([d]) => s += `<path d="${d}" fill="none" stroke="#e0607f" stroke-width="7" stroke-linecap="round"/>`);
  s += `<path d="M-120 -120 Q-60 -160 10 -150" fill="none" stroke="#ffd3df" stroke-width="10" stroke-linecap="round" opacity="0.8"/>`;
  return s + `</g>`; }

// ---------- 주먹 아이콘 ----------
function FIST(x, y, sc, rot = 0) { return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><rect x="-70" y="-60" width="140" height="120" rx="40" fill="#f2a98a"/>
  ${[-45, -15, 15, 45].map(fx => `<rect x="${fx - 14}" y="-78" width="30" height="62" rx="15" fill="#f6b89c"/>`).join('')}<path d="M-70 10 Q-100 -10 -84 -40 Q-60 -30 -50 0Z" fill="#dc8c6e"/>
  <rect x="-60" y="58" width="120" height="50" rx="12" fill="${FC.blue}"/></g>`; }

// ---------- 셀프 간지럼 하는 사람 (가슴 위 확대) ----------
function SELF(x, y, sc, t, o = {}) { const skin = '#f2a98a', skin2 = '#dc8c6e', shirt = o.shirt || FC.teal, shirt2 = '#1fa88a';
  let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
  // 올린 팔 (뒤)
  s += `<path d="M-120 -130 Q-210 -300 -150 -420 Q-110 -460 -40 -420" fill="none" stroke="${shirt2}" stroke-width="74" stroke-linecap="round" stroke-linejoin="round"/>`;
  // 몸통
  s += `<path d="M-170 -110 Q-150 -170 -60 -180 L60 -180 Q150 -170 170 -110 L200 300 L-200 300Z" fill="${shirt}"/><path d="M40 -180 L60 -180 Q150 -170 170 -110 L200 300 L90 300 Q130 60 40 -180Z" fill="${shirt2}" opacity="0.6"/>`;
  s += `<path d="M-150 -90 Q-135 -40 -150 10" fill="none" stroke="${shirt2}" stroke-width="10" stroke-linecap="round"/>`;
  // 목·머리
  s += `<rect x="-34" y="-230" width="68" height="70" fill="${skin2}"/>`;
  const tilt = o.mood === 'laugh' ? Math.sin(t * 10) * 5 : Math.sin(t * 1.3) * 2;
  s += `<g transform="rotate(${tilt} 0 -250)"><ellipse cx="0" cy="-320" rx="104" ry="112" fill="${skin}"/><path d="M40 -420 Q110 -380 100 -300 Q92 -230 40 -212 Q80 -300 40 -420Z" fill="${skin2}" opacity="0.5"/>`;
  s += `<path d="M-108 -320 C-116 -420 -50 -446 6 -446 C70 -446 118 -416 106 -320 C90 -370 50 -390 -10 -384 C-50 -380 -86 -366 -108 -320Z" fill="#2b2f4a"/>`;
  if (o.mood === 'laugh') s += `<path d="M-52 -326 q14 -14 28 0 M24 -326 q14 -14 28 0" fill="none" stroke="${FC.ink}" stroke-width="7" stroke-linecap="round"/><path d="M-34 -270 Q0 -226 34 -270Z" fill="#7a2f3a"/>`;
  else s += `<ellipse cx="-38" cy="-322" rx="10" ry="12" fill="${FC.ink}"/><ellipse cx="38" cy="-322" rx="10" ry="12" fill="${FC.ink}"/><path d="M-26 -262 L26 -262" stroke="#7a2f3a" stroke-width="7" stroke-linecap="round"/><path d="M-60 -350 l30 4 M60 -350 l-30 4" stroke="${FC.ink}" stroke-width="6" stroke-linecap="round"/>`;
  s += `<ellipse cx="-60" cy="-286" rx="16" ry="9" fill="#ff7a8a" opacity="0.35"/><ellipse cx="60" cy="-286" rx="16" ry="9" fill="#ff7a8a" opacity="0.35"/></g>`;
  s += `<circle cx="-40" cy="-420" r="34" fill="${skin}"/>`;
  // 간지럽히는 팔 (앞)
  s += `<path d="M120 -120 Q150 60 20 40 Q-70 30 -110 -60" fill="none" stroke="${shirt}" stroke-width="70" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M120 -120 Q150 60 20 40" fill="none" stroke="${shirt2}" stroke-width="70" stroke-linecap="round" opacity="0.35"/>`;
  s += `<circle cx="-118" cy="-70" r="36" fill="${skin}"/>`;
  for (let i = 0; i < 4; i++) { const w = Math.sin(t * 16 + i * 1.3) * 10; s += `<rect x="${-178 + w}" y="${-118 + i * 18}" width="64" height="20" rx="10" fill="${i % 2 ? skin2 : skin}" transform="rotate(${-20 + w} -118 -70)"/>`; }
  return s + `</g>`; }

// ---------- 간지럼 로봇 장치 ----------
// lag: 로봇 팔이 손잡이보다 늦는 시간(초). 원점=장치 가운데 탁자 위
function ROBOT(x, y, sc, t, o = {}) { const lag = o.lag || 0, ph = t * 3, a = Math.sin(ph) * 24, a2 = Math.sin(ph - lag * 3 * 5);
  let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
  s += `<rect x="-470" y="120" width="940" height="44" rx="14" fill="#2a3f7a"/><rect x="-470" y="120" width="940" height="12" rx="6" fill="#4a64b0"/>`;
  // 왼쪽 손잡이 상자
  s += `<rect x="-400" y="40" width="190" height="84" rx="18" fill="#cfd6ea"/><rect x="-400" y="40" width="190" height="24" rx="12" fill="#eef2fb"/><circle cx="-250" cy="84" r="10" fill="${FC.teal}" opacity="${0.5 + 0.5 * Math.sin(t * 6)}"/>`;
  s += `<g transform="translate(-305 50) rotate(${a})"><rect x="-10" y="-170" width="20" height="170" rx="10" fill="#8a95b5"/><circle cx="0" cy="-178" r="34" fill="${FC.coral}"/></g>`;
  // 손잡이 잡은 손 (왼쪽 화면 밖에서)
  const hx = -305 + Math.sin(a * Math.PI / 180) * 178, hy = 50 - Math.cos(a * Math.PI / 180) * 178;
  s += `<path d="M-560 ${hy + 60} Q${hx - 150} ${hy + 40} ${hx - 40} ${hy + 6}" fill="none" stroke="${FC.blue}" stroke-width="60" stroke-linecap="round"/><circle cx="${hx - 12}" cy="${hy + 4}" r="36" fill="#f2a98a"/><rect x="${hx - 6}" y="${hy - 26}" width="44" height="56" rx="20" fill="#dc8c6e"/>`;
  // 전선 + 지연 시계
  s += `<path d="M-210 90 C-100 150 60 150 170 90" fill="none" stroke="#5fd0ff" stroke-width="8" stroke-dasharray="18 14" stroke-dashoffset="${-t * 60}" opacity="0.8"/>`;
  if (o.clock) { const k = cl(o.clock); s += `<g transform="translate(-20 30) scale(${E.back(k)})"><circle r="52" fill="#141c44"/><circle r="52" fill="none" stroke="${FC.yel}" stroke-width="7"/><path d="M0 0 L${Math.sin(t * 8) * 34} ${-Math.cos(t * 8) * 34}" stroke="${FC.yel}" stroke-width="7" stroke-linecap="round"/><circle r="6" fill="${FC.yel}"/></g>`; }
  // 오른쪽 손바닥 (위로 편 손, 오른쪽 화면 밖에서)
  s += `<path d="M580 96 L370 96" stroke="${FC.coral}" stroke-width="66" stroke-linecap="round"/>`;
  s += `<ellipse cx="300" cy="94" rx="92" ry="40" fill="#f2a98a"/><ellipse cx="300" cy="84" rx="70" ry="22" fill="#f6b89c"/>`;
  [[-1, 0], [0, 0], [1, 0], [2, 0]].forEach(([i]) => s += `<rect x="${170 - Math.abs(i - 0.5) * 6}" y="${60 + i * 16}" width="70" height="18" rx="9" fill="${i % 2 ? '#dc8c6e' : '#f2a98a'}"/>`);
  s += `<path d="M330 60 Q360 20 400 30" fill="none" stroke="#f2a98a" stroke-width="22" stroke-linecap="round"/>`;
  // 로봇 팔
  const tipx = 290 + a2 * 70, tipy = 52;
  s += `<rect x="150" y="60" width="90" height="62" rx="14" fill="#cfd6ea"/><rect x="150" y="60" width="90" height="20" rx="10" fill="#eef2fb"/>`;
  const jx = 220 + a2 * 20, jy = -150;
  s += `<path d="M195 70 L${jx} ${jy} L${tipx} ${tipy - 50}" fill="none" stroke="#9aa5c6" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M195 70 L${jx} ${jy}" fill="none" stroke="#b7c1dc" stroke-width="14" stroke-linecap="round"/><circle cx="${jx}" cy="${jy}" r="22" fill="${FC.orange}"/><circle cx="195" cy="70" r="20" fill="${FC.orange}"/>`;
  s += `<rect x="${tipx - 34}" y="${tipy - 40}" width="68" height="40" rx="16" fill="${FC.yel}"/><rect x="${tipx - 34}" y="${tipy - 40}" width="68" height="14" rx="7" fill="#fff0b8"/>`;
  if (o.tickle) s += wiggles(tipx, tipy - 30, t, 3, FC.pink, 60);
  return s + `</g>`; }

// ---------- 손가락 되누르기 ----------
function PRESSERS(cx, cy, t, turn, lt) { let s = '';
  const L = turn % 2 === 0, k = 1 - (lt % 1.1) / 1.1, push = 16 * k;
  s += `<rect x="${cx - 60}" y="${cy - 80}" width="120" height="160" rx="24" fill="#2a3f7a"/><rect x="${cx - 44}" y="${cy - 64}" width="88" height="128" rx="16" fill="#141c44"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${26 + (L ? 0 : 0) + k * 10}" fill="${L ? FC.sky : FC.coral}" opacity="${0.4 + 0.6 * k}"/>`;
  // 왼쪽 사람 손 (파랑 소매)
  const lx = cx - 70 + (L ? push : 0);
  s += `<path d="M-40 ${cy + 40} Q${lx - 200} ${cy + 50} ${lx - 110} ${cy + 10}" fill="none" stroke="${FC.blue}" stroke-width="80" stroke-linecap="round"/><circle cx="${lx - 80}" cy="${cy + 6}" r="54" fill="#f2a98a"/><rect x="${lx - 60}" y="${cy - 14}" width="70" height="30" rx="15" fill="#f6b89c"/>`;
  const rx = cx + 70 - (L ? 0 : push);
  s += `<path d="M1120 ${cy + 40} Q${rx + 200} ${cy + 50} ${rx + 110} ${cy + 10}" fill="none" stroke="${FC.coral}" stroke-width="80" stroke-linecap="round"/><circle cx="${rx + 80}" cy="${cy + 6}" r="54" fill="#e09a7c"/><rect x="${rx - 10}" y="${cy - 14}" width="70" height="30" rx="15" fill="#eaa98c"/>`;
  return s; }
function STAIRS(x, y, w, h, n, k) { let s = `<rect x="${x - 30}" y="${y - h - 40}" width="${w + 60}" height="${h + 110}" rx="28" fill="#141c44" opacity="0.85"/>`;
  for (let i = 0; i < 8; i++) { const v = 0.12 * Math.pow(1.36, i), bh = h * v / (0.12 * Math.pow(1.36, 7)) * E.out(cl(k * 8 - i)), bw = w / 8 * 0.7, bx = x + i * w / 8 + w / 8 * 0.15;
    if (i < n) s += `<rect x="${bx}" y="${y - bh}" width="${bw}" height="${bh}" rx="8" fill="${i % 2 ? FC.coral : FC.sky}"/>`; }
  s += `<path d="M${x} ${y} L${x + w} ${y}" stroke="#cfe6ff" stroke-width="4" opacity="0.6"/>` + T('주고받은 횟수 →', x + w / 2, y + 50, 34, '#cfe6ff') + T('누른 힘', x + 70, y - h - 2, 32, '#cfe6ff');
  return s; }
const mirror = g => `<g transform="matrix(-1 0 0 1 1080 0)">${g}</g>`;

const SCN = {
  hook: (lt, t) => { let s = F.lab(t, 4) + F.glow(540, 960, 420, FC.pink, 0.25);
    // 스톱워치
    const sw = 300, sy = 930; s += `<g transform="translate(${sw} ${sy}) rotate(${Math.sin(t * 3) * 4})"><rect x="-26" y="-210" width="52" height="40" rx="10" fill="#cfd6ea"/><circle r="170" fill="#eef2fb"/><circle r="170" fill="none" stroke="#c9d2e8" stroke-width="18"/><circle r="140" fill="#141c44"/>`;
    s += `<path d="M0 0 L0 -140 A140 140 0 0 1 ${Math.sin(cl(lt / 1.2) * 0.2 * Math.PI * 2 * 5) * 140} ${-Math.cos(cl(lt / 1.2) * 0.2 * Math.PI * 2 * 5) * 140}Z" fill="${FC.yel}" opacity="0.35"/>`;
    s += `<path d="M0 0 L${Math.sin(lt * 6) * 120} ${-Math.cos(lt * 6) * 120}" stroke="${FC.coral}" stroke-width="10" stroke-linecap="round"/><circle r="14" fill="${FC.coral}"/></g>`;
    // 손바닥 + 깃털
    s += `<g transform="translate(740 1000)"><ellipse cx="0" cy="40" rx="150" ry="70" fill="#f2a98a"/><ellipse cx="0" cy="26" rx="112" ry="40" fill="#f6b89c"/>${[0, 1, 2, 3].map(i => `<rect x="-280" y="${-4 + i * 24}" width="140" height="26" rx="13" fill="${i % 2 ? '#dc8c6e' : '#f2a98a'}"/>`).join('')}<path d="M150 40 L330 40" stroke="${FC.blue}" stroke-width="110" stroke-linecap="round"/></g>`;
    s += FEATHER(760 + Math.sin(t * 7) * 60, 820, 1.15, -30 + Math.sin(t * 7) * 12) + wiggles(740, 980, t, 3, FC.pink, 120);
    s += F.bigNum('0.2초', 540, 700, 190, lt, 0.1);
    return s; },
  try: (lt, t) => { const z = rel('zero', 'try'), sm = rel('same', 'try'); let s = F.lab(t, 6) + F.glow(460, 900, 380, FC.teal, 0.2);
    s += SELF(420, 1040, 1.25, t);
    s += METER(800, 600, 130, lt < z ? 0.05 + 0.03 * Math.sin(t * 3) : 0.02, t);
    s += `<g opacity="${pr(lt, z, z + 0.3)}">${label('0', 980, 560, 90, FC.yel)}</g>`;
    s += pill('손가락 = 같음', 790, 820, 44, FC.sky, pr(lt, sm, sm + 0.4)) + pill('피부 = 같음', 790, 930, 44, FC.sky, pr(lt, sm + 0.7, sm + 1.1));
    return s; },
  belief: (lt, t) => { let s = F.lab(t, 8) + F.glow(540, 800, 380, FC.purple, 0.35);
    s += F.person(330, 860, 1.25, t, 'think', { hairStyle: 'bob', shirt: FC.coral });
    const k = pr(lt, 0.3, 0.8); s += `<g opacity="${k}"><circle cx="470" cy="420" r="16" fill="#fff"/><circle cx="520" cy="370" r="24" fill="#fff"/>`;
    s += `<ellipse cx="740" cy="440" rx="260" ry="190" fill="#ffffff"/><g transform="translate(740 430) scale(${0.95 + 0.05 * Math.sin(t * 3)})"><path d="M0 -90 L80 -60 L80 10 Q80 80 0 110 Q-80 80 -80 10 L-80 -60Z" fill="${FC.blue}"/><path d="M0 -90 L80 -60 L80 10 Q80 80 0 110Z" fill="#2a5fd8"/><path d="M-34 6 L-8 32 L40 -24" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
    s += pill('마음의 준비?', 740, 700, 50, FC.yel, pr(lt, 0.8, 1.2));
    return s; },
  but: (lt, t) => `<rect width="1080" height="1920" fill="#1f4fd8"/>` + F.glow(540, 900, 400, '#5fd0ff', 0.4) + FEATHER(540 + Math.sin(t * 2) * 30, 620, 1.1, 20 + Math.sin(t * 2) * 10) + T('그런데 말이죠,', 540, 960, 120, '#fff', { stroke: INK, sw: 14, op: cl(lt * 4) }),
  cereb: (lt, t) => { const cb = rel('cb', 'cereb'); let s = F.lab(t, 10) + F.glow(540, 760, 420, FC.pink, 0.25);
    const hk = pr(lt, 0.1, 0.5) * (1 - pr(lt, cb - 0.4, cb));
    s += `<g opacity="${hk}" transform="translate(220 520)"><path d="M0 40 C-90 -20 -60 -110 0 -60 C60 -110 90 -20 0 40Z" fill="${FC.pink}"/><path d="M-60 -70 L60 50 M60 -70 L-60 50" stroke="#fff" stroke-width="16" stroke-linecap="round"/></g>`;
    const z = E.inOut(pr(lt, cb - 0.2, cb + 0.6));
    s += BRAIN(lerp(560, 640, z), lerp(800, 760, z), lerp(1.45, 1.9, z), t, { hi: pr(lt, cb, cb + 0.3), glow: z });
    s += F.arrow(240, 1060, lerp(560, 640, z) - 150 * lerp(1.45, 1.9, z), lerp(800, 760, z) + 140 * lerp(1.45, 1.9, z), pr(lt, cb + 0.2, cb + 0.7));
    s += pill('소뇌', 220, 1080, 60, FC.yel, pr(lt, cb + 0.3, cb + 0.7));
    return s; },
  predict: (lt, t) => { const c = rel('calc', 'predict'), u = rel('cut', 'predict'), u2 = rel('cut2', 'predict'); let s = F.lab(t, 12);
    const up = E.inOut(pr(lt, u - 0.3, u + 0.4));
    s += `<g transform="translate(0 ${-up * 60})">`;
    s += BRAIN(640, 560, 1.0, t, { hi: 1 });
    // 손 → 뇌 신호
    s += `<g transform="translate(220 860)"><circle r="70" fill="#f2a98a"/>${[0, 1, 2, 3].map(i => `<rect x="-60" y="${-90 - i * 4}" width="26" height="70" rx="13" transform="rotate(${-30 + i * 20} 0 0)" fill="#f6b89c"/>`).join('')}</g>`;
    s += `<path d="M260 780 Q360 640 500 620" fill="none" stroke="${FC.sky}" stroke-width="10" stroke-dasharray="20 14" stroke-dashoffset="${-t * 80}" opacity="${pr(lt, 0, 0.4)}"/>`;
    // 생각 풍선 (예상)
    const kb = pr(lt, c, c + 0.4); s += `</g><g opacity="${kb}" transform="translate(870 380) scale(${0.9 + 0.1 * E.back(kb)})"><ellipse rx="170" ry="110" fill="#fff"/>${T('예상: 간질', 0, 16, 46, INK)}</g>`;
    s += `<g opacity="${kb}"><circle cx="760" cy="490" r="18" fill="#fff"/><circle cx="730" cy="530" r="12" fill="#fff"/></g>`;
    // 감각 빼기 식
    const ek = pr(lt, u, u + 0.4); if (ek > 0) { const bx = [210, 540, 870], y0 = 1080;
      const bar = (x, h, col, txt, k) => `<g opacity="${k}"><rect x="${x - 70}" y="${y0 - h * k}" width="140" height="${h * k}" rx="16" fill="${col}"/>${T(txt, x, y0 + 54, 38, '#cfe6ff')}</g>`;
      s += `<rect x="80" y="620" width="920" height="540" rx="36" fill="#141c44" opacity="${0.85 * ek}"/>`;
      s += bar(bx[0], 380, FC.pink, '들어온 감각', ek) + `<g opacity="${ek}">${label('−', 375, 900, 110, FC.yel)}</g>` + bar(bx[1], 360, FC.sky, '예상', pr(lt, u + 0.3, u + 0.7));
      s += `<g opacity="${pr(lt, u2, u2 + 0.3)}">${label('=', 705, 900, 110, FC.yel)}</g>` + bar(bx[2], 40 + 10 * Math.sin(t * 6), FC.yel, '남는 느낌', pr(lt, u2 + 0.1, u2 + 0.5)); }
    return s; },
  ask1: (lt, t) => { let s = F.lab(t, 14) + F.glow(540, 800, 400, FC.purple, 0.35);
    s += BRAIN(540, 820, 1.4, t, { hi: 0.6 });
    const k = pr(lt, 0.2, 0.6), j = Math.sin(t * 20) * 6 * pr(lt, 1.2, 1.4);
    s += `<g opacity="${k}" transform="translate(${800 + j} 400)"><ellipse rx="190" ry="110" fill="#fff"/>${T('예상', -40, 16, 50, INK)}${T('≠', 80, 22, 70, FC.pink)}</g>`;
    s += F.bigNum('?', 260, 560, 200, lt, 0.9, FC.yel);
    return s; },
  robot: (lt, t) => { const h = rel('handle', 'robot'), b = rel('brush', 'robot'), fl = rel('flat', 'robot'); let s = F.lab(t, 16) + F.glow(540, 860, 440, FC.blue, 0.3);
    s += pill('UCL 연구팀', 540, 470, 50, FC.sky, pr(lt, 0.2, 0.6));
    s += ROBOT(540, 860, 0.98, t, { tickle: lt > b });
    s += pill('손잡이', 230, 620, 44, FC.yel, pr(lt, h, h + 0.4)) + pill('로봇 팔', 750, 580, 44, FC.yel, pr(lt, b, b + 0.4)) + pill('손바닥', 860, 1080, 40, '#ffffff', pr(lt, b + 0.4, b + 0.8));
    s += `<g opacity="${pr(lt, fl, fl + 0.3)}">${METER(540, 1500, 110, 0.12, t)}${label('밋밋', 540, 1420, 50, '#cfe6ff')}</g>`;
    return s; },
  delay: (lt, t) => { const ot = rel('other', 'delay'); let s = F.lab(t, 18) + F.glow(540, 760, 420, FC.pink, 0.25);
    s += ROBOT(540, 660, 0.75, t, { lag: 0.2, clock: pr(lt, 0, 0.4), tickle: 1 });
    s += F.bigNum('0.2초', 540, 470, 110, lt, 0.1);
    s += `<rect x="90" y="810" width="900" height="370" rx="32" fill="#141c44" opacity="0.85"/>`;
    s += F.bars(150, 1100, 780, 200, [22, 58, 92, 95], ['0초', '0.1초', '0.2초', '남이'], pr(lt, 0.3, 2.0), 2);
    s += `<g opacity="${pr(lt, ot, ot + 0.3)}">${label('간지럼 지수', 300, 870, 40, '#cfe6ff')}</g>` + pill('남이 할 때만큼!', 720, 868, 42, FC.yel, pr(lt, ot + 0.3, ot + 0.7));
    s += `<g opacity="${pr(lt, ot, ot + 0.3)}">${wiggles(870, 900, t, 3, FC.pink, 30)}</g>`;
    return s; },
  fightq: (lt, t) => { let s = F.lab(t, 20) + F.glow(540, 800, 400, FC.coral, 0.25);
    s += F.person(300, 860, 1.15, t, 'stand', { shirt: FC.blue, coat: '#3a7bff', coat2: '#2a5fd8' }) + mirror(F.person(300, 860, 1.15, t + 1, 'stand', { shirt: FC.coral, coat: FC.coral, coat2: '#d9714f', hairStyle: 'bob' }));
    const k = pr(lt, 0.3, 0.7); s += `<g opacity="${k}" transform="translate(540 760) scale(${0.8 + 0.2 * E.back(k)})"><path d="M-40 -120 L30 -20 L-10 -10 L40 110 L-40 0 L0 -10Z" fill="${FC.yel}"/></g>`;
    s += F.bigNum('?', 540, 520, 160, lt, 1.2, FC.yel);
    return s; },
  press: (lt, t) => { const bl = rel('believe', 'press'), gr = rel('grow', 'press'), fi = rel('finger', 'press'); let s = F.lab(t, 22);
    const turn = Math.floor(Math.max(0, lt - fi) / 1.1);
    s += `<g opacity="${pr(lt, 0, 0.3)}">${PRESSERS(540, 760, t, turn, Math.max(0, lt - fi))}</g>`;
    s += pill('A', 150, 600, 50, FC.sky, pr(lt, 0.1, 0.4)) + pill('B', 930, 600, 50, FC.coral, pr(lt, 0.3, 0.6));
    s += bubble('똑같이 눌렀어', 300, 470, 42, pr(lt, bl, bl + 0.4), { tail: -60 }) + bubble('나도 똑같이', 780, 470, 42, pr(lt, bl + 0.5, bl + 0.9), { tail: 60 });
    s += `<g opacity="${pr(lt, fi, fi + 0.4)}">${STAIRS(110, 1590, 620, 230, 8, pr(lt, fi, gr + 1.8))}</g>`;
    s += pill('계속 커짐!', 560, 1360, 40, FC.yel, pr(lt, gr + 0.3, gr + 0.7));
    return s; },
  why: (lt, t) => { const hd = rel('harder', 'why'); let s = F.lab(t, 24) + F.glow(540, 860, 420, FC.blue, 0.25);
    const g = pr(lt, 0.2, 0.9), bump = E.out(pr(lt, hd, hd + 0.6)) * 120, y0 = 1070;
    s += `<rect x="${380 - 100}" y="${y0 - (520 + bump) * g}" width="200" height="${(520 + bump) * g}" rx="22" fill="${FC.coral}"/>` + label('실제로 준 힘', 380, y0 + 62, 42);
    s += `<rect x="${720 - 100}" y="${y0 - 260 * g}" width="200" height="${260 * g}" rx="22" fill="${FC.sky}"/>`;
    s += `<g transform="translate(0 0)">${label('내가 느낀 힘', 720, y0 + 62, 42)}</g>`;
    s += `<g opacity="${pr(lt, 0.6, 1.0)}">${BRAIN(720, 600, 0.55, t, { hi: 1 })}${F.arrow(720, 700, 720, 800, pr(lt, 0.9, 1.4), FC.yel)}</g>`;
    s += pill('더 세게!', 380, 480, 52, FC.yel, pr(lt, hd + 0.2, hd + 0.6));
    return s; },
  siblings: (lt, t) => { const y = rel('yell', 'siblings'); let s = F.lab(t, 26) + F.glow(540, 800, 420, FC.orange, 0.25);
    s += F.person(290, 900, 1.0, t, 'point', { shirt: FC.blue, coat: '#3a7bff', coat2: '#2a5fd8', hairStyle: 'short' }) + mirror(F.person(290, 900, 1.0, t + 0.5, 'point', { shirt: FC.coral, coat: FC.coral, coat2: '#d9714f', hairStyle: 'bun' }));
    const ph = Math.floor(Math.max(0, lt - y) / 0.8);
    s += bubble('네가 더 세게 쳤잖아!', 330, 470, 40, pr(lt, y, y + 0.3) * (ph % 2 === 0 ? 1 : 0.35), { tail: -40 });
    s += bubble('아니, 네가!', 780, 600, 42, pr(lt, y + 0.8, y + 1.1) * (ph % 2 === 1 ? 1 : 0.35), { tail: 40 });
    for (let i = 0; i < 3; i++) s += `<g transform="translate(540 ${700 + i * 90}) rotate(${Math.sin(t * 12 + i) * 10})"><path d="M-14 -30 L10 -4 L-6 0 L14 30" fill="none" stroke="${FC.yel}" stroke-width="7" stroke-linecap="round" opacity="${0.5 + 0.5 * Math.sin(t * 8 + i)}"/></g>`;
    return s; },
  outro: (lt, t) => { const o2 = rel('o2', 'outro'), o3 = rel('o3', 'outro'); let s = F.lab(t, 28) + F.glow(540, 640, 420, FC.purple, 0.3);
    s += BRAIN(540, 620, 1.15, t, { hi: 1, glow: pr(lt, o3, o3 + 0.5) });
    const k1 = pr(lt, 0, 0.4), k2 = pr(lt, o2, o2 + 0.4);
    s += `<g opacity="${k1}"><path d="M440 760 Q300 860 250 920" fill="none" stroke="${FC.sky}" stroke-width="8" stroke-dasharray="16 12" stroke-dashoffset="${-t * 60}"/>${FEATHER(230 + Math.sin(t * 4) * 10, 1020, 0.8, -20)}${pill('간지럼 ↓', 230, 1150, 42, FC.sky, k1)}</g>`;
    s += `<g opacity="${k2}"><path d="M640 760 Q780 860 840 920" fill="none" stroke="${FC.coral}" stroke-width="8" stroke-dasharray="16 12" stroke-dashoffset="${-t * 60}"/>${FIST(850, 1010 + Math.sin(t * 6) * 6, 0.85, 10)}${pill('싸움 ↑', 850, 1150, 42, FC.coral, k2)}</g>`;
    s += pill('같은 예측', 540, 1010, 56, FC.yel, pr(lt, o3 + 0.3, o3 + 0.8));
    return s; },
  ask: (lt, t) => { let s = F.lab(t, 30) + F.glow(540, 800, 420, FC.pink, 0.3);
    const R = rng(3); for (let i = 0; i < 6; i++) { const x = 120 + R() * 840, y = 1000 + ((R() * 400 - t * 40) % 400 + 400) % 400; s += FEATHER(x + Math.sin(t * 1.5 + i) * 30, y - 300, 0.45, Math.sin(t * 1.2 + i) * 30, '#eef2fb'); }
    const k = pr(lt, 0.2, 0.6);
    s += `<g opacity="${k}" transform="translate(540 600) scale(${0.9 + 0.1 * E.back(k)})"><rect x="-430" y="-130" width="860" height="260" rx="44" fill="${INK}" opacity="0.85"/><rect x="-430" y="-130" width="860" height="260" rx="44" fill="none" stroke="${FC.yel}" stroke-width="5"/>`;
    s += T('간지럼, 잘 타요? 안 타요?', 0, 20, 62, '#fff') + `</g>`;
    s += pill('잘 탄다', 340, 860, 58, FC.pink, pr(lt, 1.4, 1.7)) + pill('안 탄다', 740, 860, 58, FC.sky, pr(lt, 1.8, 2.1));
    return s; },
};
