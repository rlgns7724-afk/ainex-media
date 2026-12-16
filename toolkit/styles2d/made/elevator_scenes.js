// 떨어지는 엘리베이터에서 점프하면 살까? — 모던 플랫 벡터(과학 what-if)
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '엘리베이터 추락';
const TOPIC = '추락 중에 점프하면 살까?';
const SOURCE = '출처: 기네스 세계 기록, 웨스트텍사스 A&M대, 라이브사이언스, 더 컨버세이션';
const TAGS = { snap: '줄이 끊기면', belief: '다들 믿는 것', speed: '15층(약 50m) 추락', jump: '점프의 효과', float: '몸이 뜬다', lie: '누우면?',
  debate: '갈리는 의견', split: '', brake: '요즘 엘리베이터', real: '진짜 있었던 일', nyc: '', crash: '1945년 7월 28일', betty: '기네스 세계 기록', alive: '기적의 생존',
  notjump: '살린 건 무엇?', air: '첫 번째 이유', pile: '두 번째 이유', rope: '진짜 정답', ask: '', but: '' };
const MASCOT = { hook: 'shock', snap: 'shock', belief: 'think', but: 'shock', speed: 'shock', jump: 'point', float: 'idle', lie: 'think', debate: 'think', split: 'think',
  brake: 'point', real: 'think', nyc: 'idle', crash: 'shock', betty: 'shock', alive: 'idle', notjump: 'think', air: 'point', pile: 'think', rope: 'point', ask: 'think' };
const CU = k => TL.cues[k];
const SC = TL.scenes.reduce((o, s) => (o[s.name] = s, o), {});
const rel = (k, n) => CU(k) - SC[n].start;
const INK = '#0b0f26', BLK = '#141c44';
const label = (s, x, y, size = 44, col = '#ffffff') => T(s, x, y, size, col, { stroke: INK, sw: Math.max(6, size * 0.16) });
function pill(s, x, y, size, col, k) { if (k <= 0) return ''; const w = textW(s, size) + 64;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.5}" rx="${size * 0.75}" fill="${col}"/>${T(s, 0, size * 0.18, size, INK)}</g>`; }
function bubble(s, x, y, size, k, tail = 0) { if (k <= 0) return ''; const w = textW(s, size) + 70, h = size * 1.7;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${tail - 22} ${h / 2 - 4} L${tail + 10} ${h / 2 + 42} L${tail + 26} ${h / 2 - 4}Z" fill="#fff"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="#fff"/>${T(s, 0, size * 0.35, size, INK)}</g>`; }
const G = (x, y, sc, rot, g, op = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" opacity="${op}">${g}</g>`;
const RIDER = { coat: '#ff8a5b', coat2: '#dd6a40', shirt: '#fff0d8', hairStyle: 'bob', pants: '#34407e' };
const BETTY = { coat: '#b83a56', coat2: '#8f2a43', shirt: '#ffd27a', hairStyle: 'bun', hair: '#6b3a2a', pants: '#5c1f33' };

// ---------- 승강로: d = 떨어진 거리(px). 벽이 위로 지나간다 ----------
function SHAFT(t, d, o = {}) { const top = o.top ?? 75, sp = o.speed ?? 0, gap = 420; let s = `<rect width="1080" height="1920" fill="#0c1438"/>`;
  s += `<rect x="130" width="820" height="1920" fill="#16225a"/><rect x="250" width="580" height="1920" fill="#1b2a6b"/>` + F.glow(540, 800, 380, o.col || FC.blue, o.glow ?? 0.35);
  // 뒷벽 벽돌 줄
  const off = d * 0.6 % 140; for (let y = -140; y < 2060; y += 140) { const yy = y - off; s += `<path d="M250 ${yy} H830" stroke="#25378a" stroke-width="5"/>`; for (let x = 0; x < 4; x++) s += `<path d="M${320 + x * 150 + (Math.round((y + d * 0.6 - off) / 140) % 2 ? 60 : 0)} ${yy} v140" stroke="#25378a" stroke-width="4" opacity="0.7"/>`; }
  // 옆벽 + 층 표시
  s += `<rect width="130" height="1920" fill="#27357c"/><rect x="950" width="130" height="1920" fill="#202c6a"/><rect x="118" width="12" height="1920" fill="#3a4ba3"/><rect x="950" width="12" height="1920" fill="#3a4ba3"/>`;
  const k0 = Math.floor(d / gap) - 1; for (let k = k0; k < k0 + 7; k++) { const y = k * gap - d, f = top - k; if (f < 1 && !o.nofloor) continue;
    s += `<rect y="${y}" width="130" height="34" fill="#4a5cc0"/><rect x="950" y="${y}" width="130" height="34" fill="#3d4ea8"/>`; if (f >= 1 && !o.nonum) s += T(f + '층', 60, y + 92, 44, '#9fb4ff'); 
    s += `<rect x="985" y="${y + 70}" width="60" height="130" rx="10" fill="#ffd27a" opacity="0.75"/>`; }
  // 레일
  [190, 890].forEach(x => { s += `<rect x="${x - 14}" width="28" height="1920" fill="#8a95b5"/><rect x="${x - 14}" width="9" height="1920" fill="#cfd6ea"/>`; const o2 = d % 260; for (let y = -260; y < 2100; y += 260) s += `<rect x="${x - 26}" y="${y - o2}" width="52" height="22" rx="5" fill="#5b6890"/>`; });
  // 속도선
  if (sp > 0) { const R = rng(21); for (let i = 0; i < 26; i++) { const x = 150 + R() * 780, L = 120 + R() * 260, y = ((R() * 2400 - t * 2600 * (0.7 + R() * 0.6)) % 2400 + 2400) % 2400 - 250; s += `<rect x="${x}" y="${y}" width="5" height="${L}" rx="3" fill="#bfe4ff" opacity="${(0.12 + R() * 0.3) * sp}"/>`; } }
  return s; }
// ---------- 쇠줄 ----------
function ROPE(x, y1, y2, w = 14, col = '#cfd6ea', col2 = '#7f8bb0') { return `<path d="M${x} ${y1} L${x} ${y2}" stroke="${col2}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x} ${y1} L${x} ${y2}" stroke="${col}" stroke-width="${w * 0.6}" stroke-dasharray="${w * 0.9} ${w * 0.5}"/>`; }
function ROPEP(d, w = 14, col = '#cfd6ea', col2 = '#7f8bb0') { return `<path d="${d}" fill="none" stroke="${col2}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w * 0.6}" stroke-dasharray="${w * 0.9} ${w * 0.5}"/>`; }
// 끊어진 줄 끝 (위로 휘날림)
function WHIP(x, y, L, t, ph, w = 13) { const a = Math.sin(t * 9 + ph) * 46, b = Math.sin(t * 7 + ph + 1) * 60; return ROPEP(`M${x} ${y} C${x + a * 0.3} ${y - L * 0.35} ${x + a} ${y - L * 0.6} ${x + b} ${y - L}`, w) + [-1, 0, 1].map(i => `<path d="M${x + b} ${y - L} l${i * 14} -26" stroke="#ffd27a" stroke-width="4" stroke-linecap="round"/>`).join(''); }
// ---------- 엘리베이터 칸 (잘라 본 모습, 중심 원점, 520x640, 바닥 y=290) ----------
function CAR(x, y, sc, t, inner = '', o = {}) { let s = `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${sc})">`;
  s += `<rect x="-120" y="-372" width="240" height="40" rx="10" fill="#8a95b5"/><rect x="-60" y="-398" width="120" height="34" rx="10" fill="#b7c1dc"/>`;
  s += `<rect x="-282" y="-340" width="564" height="680" rx="26" fill="#b7c1dc"/><rect x="200" y="-340" width="82" height="680" rx="26" fill="#8a95b5"/><rect x="-282" y="-340" width="564" height="34" rx="17" fill="#eef2fb"/>`;
  s += `<rect x="-246" y="-296" width="492" height="590" rx="10" fill="#ffe3ae"/><rect x="-246" y="-296" width="164" height="590" fill="#ffd690"/><rect x="82" y="-296" width="164" height="590" fill="#f7c777"/>`;
  s += `<path d="M-82 -296 V294 M82 -296 V294" stroke="#e0a95a" stroke-width="4"/><path d="M-120 -296 L-220 294 L220 294 L120 -296Z" fill="#fff6d8" opacity="0.45"/>`;
  s += `<rect x="-120" y="-300" width="240" height="20" rx="10" fill="#ffffff"/><rect x="-236" y="70" width="472" height="18" rx="9" fill="#c98a3f"/><rect x="-236" y="70" width="472" height="7" rx="4" fill="#f1bd73"/>`;
  // 층수 표시 + 버튼
  s += `<rect x="150" y="-150" width="66" height="150" rx="12" fill="#5b6890"/>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${170 + (i % 2) * 26}" cy="${-124 + Math.floor(i / 2) * 48}" r="9" fill="${(Math.floor(t * 8) + i) % 3 === 0 ? FC.yel : '#cfd6ea'}"/>`).join('')}`;
  s += `<rect x="-246" y="290" width="492" height="22" fill="#a5672f"/>`;
  s += inner + `</g>`; return s; }
const NOSH = g => g.replace('<ellipse cx="0" cy="250" rx="110" ry="16" fill="#000" opacity="0.25"/>', '');
const DAWN = (t, n = 10) => { const R = rng(31); let s = `<linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f4680"/><stop offset="0.6" stop-color="#8299c8"/><stop offset="1" stop-color="#5a70a8"/></linearGradient><rect width="1080" height="1920" fill="url(#dawn)"/><circle cx="860" cy="560" r="150" fill="#ffe9c2" opacity="0.35" filter="url(#fb30)"/>`; return s; };
const FOG = (t, n, op = 0.28, seed = 3) => { const R = rng(seed); let s = '<g filter="url(#fb8)">'; for (let i = 0; i < n; i++) s += `<ellipse cx="${((R() * 1600 + t * (30 + R() * 50)) % 1700) - 300}" cy="${440 + R() * 800}" rx="${200 + R() * 180}" ry="${30 + R() * 34}" fill="#e6edfb" opacity="${op}"/>`; return s + '</g>'; };
const P1 = (t, pose, y = 38, o = RIDER, sc = 1) => F.person(0, y, sc, t, pose, o);
// 누운 사람 (머리 왼쪽)
const LYING = (t, x, y, sc, o = RIDER) => G(x, y, sc, -90, NOSH(F.person(0, 0, 1, t, 'stand', o)));
// ---------- 속도계 ----------
function SPEEDO(x, y, r, v, col = FC.yel) { let s = `<g transform="translate(${x} ${y})"><circle r="${r * 1.18}" fill="${BLK}" opacity="0.94"/><circle r="${r * 1.18}" fill="none" stroke="#5fd0ff" stroke-width="6" opacity="0.6"/>`;
  const A = q => (0.75 + 1.5 * q) * Math.PI, pt = (q, rr) => `${Math.cos(A(q)) * rr} ${Math.sin(A(q)) * rr}`;
  const arc = (q, c) => q <= 0 ? '' : `<path d="M${pt(0, r * 0.95)} A${r * 0.95} ${r * 0.95} 0 ${q > 0.667 ? 1 : 0} 1 ${pt(q, r * 0.95)}" fill="none" stroke="${c}" stroke-width="${r * 0.16}" stroke-linecap="round"/>`;
  s += arc(1, '#2a3f7a') + arc(v / 140, col);
  for (let i = 0; i <= 7; i++) s += `<path d="M${pt(i / 7, r * 0.78)} L${pt(i / 7, r * 0.68)}" stroke="#cfe6ff" stroke-width="5"/>`;
  s += `<path d="M0 0 L${pt(v / 140, r * 0.7)}" stroke="#fff" stroke-width="10" stroke-linecap="round"/><circle r="16" fill="#fff"/>` + T(Math.round(v), 0, r * 0.56, r * 0.42, col) + T('km/h', 0, r * 0.82, r * 0.2, '#cfe6ff'); return s + `</g>`; }
// ---------- 아르데코 고층 빌딩 ----------
function TOWER(cx, base, sc, t, o = {}) { let s = `<g transform="translate(${cx} ${base}) scale(${sc})">`; const st = [[250, 0, 230], [200, 230, 420], [150, 650, 300], [96, 950, 90], [50, 1040, 70]];
  st.forEach(([w, y, h], i) => { s += `<rect x="${-w}" y="${-y - h}" width="${w * 2}" height="${h}" fill="#aebde8"/><rect x="${w * 0.3}" y="${-y - h}" width="${w * 0.7}" height="${h}" fill="#7f90c9"/><rect x="${-w - 8}" y="${-y - h - 10}" width="${w * 2 + 16}" height="14" rx="4" fill="#dfe7fb"/>`;
    if (i < 4) { const R = rng(i + 5); for (let x = -w + 18; x < w - 18; x += 34) for (let yy = -y - h + 26; yy < -y - 16; yy += 36) { const on = R() < 0.55; s += `<rect x="${x}" y="${yy}" width="15" height="21" rx="3" fill="${on ? '#ffd27a' : '#4a5a9a'}" opacity="${on ? 0.75 + 0.25 * Math.sin(t * 2 + x + yy) : 0.8}"/>`; } } });
  s += `<rect x="-14" y="-1190" width="28" height="84" fill="#cfd6ea"/><path d="M0 -1190 V-1290" stroke="#eef2fb" stroke-width="8" stroke-linecap="round"/><circle cy="-1294" r="10" fill="${FC.pink}" opacity="${0.5 + 0.5 * Math.sin(t * 5)}"/>`;
  return s + (o.over || '') + `</g>`; }
function CITY(t, base, seed, col, lit = 0.35, hmax = 420) { const R = rng(seed); let s = ''; for (let x = -20; x < 1100;) { const w = 70 + R() * 90, h = 140 + R() * hmax; s += `<rect x="${x}" y="${base - h}" width="${w}" height="${h + 900}" fill="${col}"/>`; for (let a = 14; a < w - 16; a += 26) for (let b = 18; b < h; b += 36) if (R() < lit) s += `<rect x="${x + a}" y="${base - h + b}" width="10" height="15" fill="#ffd27a" opacity="0.5"/>`; x += w + 4; } return s; }
// ---------- 쌍발 프로펠러 비행기 (오른쪽을 봄) ----------
function PLANE(x, y, sc, t, rot = 0) { const pp = Math.abs(Math.sin(t * 40)); return G(x, y, sc, rot, `<path d="M-230 -10 L-270 -110 L-215 -110 L-150 -20Z" fill="#8a95b5"/><path d="M-250 0 Q-240 -44 -60 -54 L110 -54 Q210 -46 226 0 Q200 44 60 46 L-120 40 Q-240 20 -250 0Z" fill="#dfe5f4"/><path d="M-250 0 Q-230 20 -120 40 L60 46 Q200 44 226 0Z" fill="#b7c1dc"/>
  <path d="M120 -52 Q176 -44 190 -14 L120 -14Z" fill="#2e3a6e"/><path d="M-30 4 L80 4 L20 120 L-50 120Z" fill="#8a95b5"/><rect x="-10" y="24" width="130" height="44" rx="22" fill="#5b6890"/><ellipse cx="126" cy="46" rx="8" ry="${20 + 50 * pp}" fill="#fff" opacity="0.6"/>
  ${[-120, -60].map(a => `<circle cx="${a}" cy="-18" r="10" fill="#2e3a6e"/>`).join('')}`); }
// ---------- 줄 더미 (k: 쌓인 정도, sq: 눌림) ----------
function PILE(cx, base, k, sq = 0, o = {}) { let s = ''; const n = 9, R = rng(9); const c1 = o.dark ? '#0a1030' : '#dfe5f4', c2 = o.dark ? '#0a1030' : '#7f8bb0';
  for (let i = 0; i < n; i++) { const a = cl(k * n - i); if (a <= 0) break; const rx = 235 - i * 11 + R() * 16, y = base - (i * 37 * (1 - sq) + 26) - (1 - a) * 160, ox = (R() - 0.5) * 30; 
    s += `<g opacity="${a}"><ellipse cx="${cx + ox}" cy="${y}" rx="${rx}" ry="34" fill="none" stroke="${c2}" stroke-width="24"/><ellipse cx="${cx + ox}" cy="${y}" rx="${rx}" ry="34" fill="none" stroke="${c1}" stroke-width="15" ${o.dark ? '' : 'stroke-dasharray="20 9"'}/></g>`; }
  return s; }
const FLOORB = y => `<rect y="${y}" width="1080" height="${1920 - y}" fill="#0a1030"/><rect y="${y}" width="1080" height="26" fill="#4a5cc0"/>`;
const XMARK = (x, y, r, k) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="${INK}" stroke-width="${r * 0.5}" stroke-linecap="round"/><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="${FC.pink}" stroke-width="${r * 0.32}" stroke-linecap="round"/></g>`;
const spark = (x, y, t, n, col = FC.yel, sp = 120) => { const R = rng(33); let s = ''; for (let i = 0; i < n; i++) { const a = R() * 6.28, p = (t * 2.2 + R()) % 1; s += `<circle cx="${x + Math.cos(a) * p * sp}" cy="${y + Math.sin(a) * p * sp + p * p * 40}" r="${7 * (1 - p) + 1}" fill="${col}" opacity="${1 - p}"/>`; } return s; };

const SCN = {
  hook: (lt, t) => { const d = 300 + lt * 2300 + lt * lt * 300; let s = SHAFT(t, d, { speed: 1, top: 75 });
    const sh = Math.sin(t * 31) * 5; [-40, 0, 40].forEach((a, i) => s += WHIP(540 + a, 590, 130 + i * 22, t, i * 2));
    s += CAR(540 + sh, 900, 0.82, t, G(0, 10 + Math.sin(t * 5) * 14, 0.95, Math.sin(t * 4) * 9, P1(t, 'shock', -20)), { rot: Math.sin(t * 6) * 2.5 });
    s += F.bigNum('75층', 250, 560, 150, lt, 0.1); s += F.arrow(880, 520, 880, 700, pr(lt, 0.4, 0.8), FC.pink);
    return s; },
  snap: (lt, t) => { const c = rel('cut', 'snap'), dr = rel('drop', 'snap'), f = Math.max(0, lt - c), fall = f * f * 900; let s = SHAFT(t, fall * 0.6, { speed: cl(f), top: 15 });
    // 도르래
    s += `<g transform="translate(0 ${-fall * 0.9})"><rect x="330" y="350" width="420" height="30" rx="10" fill="#5b6890"/><circle cx="540" cy="420" r="84" fill="#8a95b5"/><circle cx="540" cy="420" r="60" fill="#cfd6ea"/><g transform="rotate(${lt * 60} 540 420)"><path d="M480 420 H600 M540 360 V480" stroke="#8a95b5" stroke-width="12"/></g><circle cx="540" cy="420" r="16" fill="${FC.orange}"/>`;
    if (f > 0) s += [-24, 0, 24].map((a, i) => ROPEP(`M${540 + a} 490 q${Math.sin(t * 12 + i) * 30} 50 ${Math.sin(t * 9 + i) * 50} 100`, 12)).join(''); s += `</g>`;
    const cy = 900 + Math.sin(t * 3) * 4 + Math.min(60, fall * 0.1);
    if (f <= 0) [-24, 0, 24].forEach(a => s += ROPE(540 + a, 490, cy - 320, 12)); else [-24, 0, 24].forEach((a, i) => s += WHIP(540 + a, cy - 320, 140 + Math.min(120, f * 200), t, i));
    s += CAR(540 + (f > 0 ? Math.sin(t * 33) * 5 : 0), cy, 0.8, t, f > 0.1 ? G(0, -Math.min(40, f * 60), 1, Math.sin(t * 4) * 6, P1(t, 'shock')) : P1(t, 'stand'));
    if (f > 0 && f < 0.5) s += spark(540, 560, f, 22, FC.yel, 260) + `<circle cx="540" cy="560" r="${f * 300}" fill="none" stroke="#fff" stroke-width="10" opacity="${1 - f * 2}"/>`;
    s += pill('뚝!', 800, 560, 70, FC.yel, pr(lt, c, c + 0.2) * (1 - pr(lt, c + 1.5, c + 1.7)));
    return s; },
  belief: (lt, t) => { const l = rel('leap', 'belief'); let s = SHAFT(t, lt * 1500, { speed: 1 - pr(lt, l, l + 0.3) * 0.5, top: 5, nonum: 1 });
    const gy = lerp(1900, 1170, E.inOut(pr(lt, 0, l + 0.2))); s += FLOORB(gy);
    const j = pr(lt, l, l + 0.6), up = Math.sin(j * Math.PI * 0.75) * 70;
    s += CAR(540, 800, 0.86, t, P1(t, j > 0 ? 'shock' : 'think', 38 - up) + (j > 0 ? `<path d="M-60 284 q60 -26 120 0 M-90 270 q90 -40 180 0" fill="none" stroke="#fff" stroke-width="7" opacity="${1 - j}"/>` : ''));
    s += bubble('지금이야, 점프!', 540, 420, 52, pr(lt, l, l + 0.25), 0);
    return s; },
  but: (lt, t) => `<rect width="1080" height="1920" fill="#1f4fd8"/>` + F.glow(540, 900, 420, '#5fd0ff', 0.45) + [0, 1, 2].map(i => `<circle cx="540" cy="900" r="${((t * 300 + i * 260) % 780)}" fill="none" stroke="#fff" stroke-width="6" opacity="${0.35 * (1 - ((t * 300 + i * 260) % 780) / 780)}"/>`).join('') + CAR(540, 560 + Math.sin(t * 3) * 14, 0.42, t, P1(t, 'shock'), { rot: Math.sin(t * 3) * 5 }) + T('그런데 말이죠,', 540, 960, 120, '#fff', { stroke: INK, sw: 14, op: pr(lt, 0, 0.15) }),
  speed: (lt, t) => { const k = rel('kmh', 'speed'), q = pr(lt, 0.4, k + 0.35), fy = q * q; let s = F.space(t, 14, { stars: 120 }) + CITY(t, 1150, 4, '#172250', 0.25);
    // 15층 건물 단면
    const bx = 110, bw = 330, y0 = 420, fh = 50; s += `<rect x="${bx - 16}" y="${y0 - 16}" width="${bw + 32}" height="${15 * fh + 32}" rx="12" fill="#aebde8"/><rect x="${bx}" y="${y0}" width="${bw}" height="${15 * fh}" fill="#26357c"/>`;
    for (let i = 0; i < 15; i++) { const y = y0 + i * fh; s += `<rect x="${bx}" y="${y + fh - 6}" width="${bw}" height="6" fill="#7f90c9"/>`; [14, 66, 264].forEach((a, j) => s += `<rect x="${bx + a}" y="${y + 9}" width="36" height="26" rx="4" fill="#ffd27a" opacity="${(i * 3 + j) % 4 ? 0.8 : 0.25}"/>`); if (i % 7 === 0) s += T((15 - i) + '층', bx + bw + 62, y + 36, 38, '#cfe6ff'); }
    s += `<rect x="${bx + 120}" y="${y0}" width="120" height="${15 * fh}" fill="#0c1438"/>`;
    const cy = y0 + 40 + fy * (15 * fh - 82); for (let i = 1; i < 5; i++) s += `<rect x="${bx + 128}" y="${cy - 40 - i * 46 * q}" width="104" height="70" rx="8" fill="#ffd27a" opacity="${cy - 40 - i * 46 * q > y0 ? 0.16 / i * 2 : 0}"/>`;
    s += CAR(bx + 180, cy, 0.17, t, P1(t, 'shock'));
    s += `<rect y="1170" width="1080" height="750" fill="#0a1030"/><rect y="1170" width="1080" height="18" fill="#4a5cc0"/>`;
    if (q >= 1) s += spark(bx + 180, 1160, lt, 20, FC.orange, 170);
    s += SPEEDO(770, 760, 205, 116 * q, q > 0.75 ? FC.pink : FC.yel) + pill('바닥에 닿을 때', 770, 1060, 44, FC.yel, pr(lt, k - 0.6, k - 0.2));
    return s; },
  jump: (lt, t) => { const v = rel('v105', 'jump'), j = pr(lt, 0.3, 1.1); let s = SHAFT(t, lt * 2400, { speed: 0.9, nonum: 1 });
    s += `<g opacity="${1 - pr(lt, v - 0.35, v - 0.05) * 0.85}">${CAR(540, 800, 0.86, t, P1(t, 'shock', 38 - Math.sin(j * Math.PI * 0.7) * 80))}</g>`;
    const b = pr(lt, v - 0.25, v + 0.2); if (b > 0) { s += `<g opacity="${b}"><rect x="110" y="400" width="860" height="750" rx="40" fill="${BLK}" opacity="0.94"/>`;
      const bar = (x, val, col, tx, k) => { const h = val / 116 * 430 * E.out(k); return `<rect x="${x - 110}" y="${1060 - h}" width="220" height="${h}" rx="22" fill="${col}"/><rect x="${x + 40}" y="${1060 - h}" width="70" height="${h}" rx="22" fill="#000" opacity="0.14"/>` + label(Math.round(val * E.out(k)), x, 1035 - h, 92, col) + T(tx, x, 1118, 46, '#cfe6ff'); };
      s += bar(330, 116, FC.pink, '그냥 있으면', pr(lt, v - 0.2, v + 0.25)) + bar(750, 105, FC.yel, '점프하면', pr(lt, v, v + 0.5)) + T('충돌 속도 (km/h)', 540, 462, 40, '#9fd8ff'); s += pill('겨우 −11', 540, 720, 54, '#ffffff', pr(lt, v + 0.6, v + 0.9)) + `</g>`; }
    return s; },
  float: (lt, t) => { const h = rel('hard', 'float'); let s = SHAFT(t, lt * 2400, { speed: 0.9, col: FC.teal, nonum: 1 });
    const fy = -46 + Math.sin(t * 2) * 16, kick = lt > h ? Math.sin(t * 9) * 8 : 0;
    const it = (x, y, ph, g) => G(x + Math.sin(t * 1.4 + ph) * 12, y + Math.cos(t * 1.7 + ph) * 18, 1, t * 30 + ph * 60, g);
    s += CAR(540, 790, 1.0, t, G(0, fy, 0.82, 14 + Math.sin(t * 1.5) * 8 + kick, NOSH(P1(t, 'shrug', 0))) + it(-170, -170, 1, `<rect x="-20" y="-34" width="40" height="68" rx="8" fill="${INK}"/><rect x="-15" y="-26" width="30" height="50" rx="3" fill="${FC.sky}"/>`) + it(-175, 60, 3, `<path d="M-26 -22 H26 L20 36 H-20Z" fill="#fff"/><rect x="-30" y="-32" width="60" height="13" rx="6" fill="${FC.coral}"/>`) + it(165, 60, 5, `<rect x="-42" y="-26" width="84" height="60" rx="10" fill="#8f5a2e"/><path d="M-18 -26 q18 -34 36 0" fill="none" stroke="#8f5a2e" stroke-width="9"/>`));
    s += `<path d="M420 1050 H660" stroke="${FC.pink}" stroke-width="8" stroke-dasharray="18 14" opacity="${pr(lt, h, h + 0.3)}"/>` + pill('발이 안 닿음', 540, 1120, 46, FC.yel, pr(lt, h, h + 0.35));
    return s; },
  lie: (lt, t) => { let s = SHAFT(t, 5000 + lt * 2400, { speed: 0.9, col: FC.purple, nonum: 1 }); const k = E.inOut(pr(lt, 0.2, 0.9));
    s += CAR(540, 790, 1.0, t, G(lerp(0, 5, k), lerp(38, 218, k), lerp(1, 0.94, k), -90 * k, NOSH(F.person(0, 0, 1, t, 'stand', RIDER))));
    s += F.bigNum('?', 830, 560, 190, lt, 0.9);
    return s; },
  debate: (lt, t) => { const sp = rel('spread', 'debate'), br = rel('brain', 'debate'), lg = rel('legs', 'debate'); let s = F.lab(t, 8), R = pr(lt, br - 0.1, br + 0.25);
    const pane = (y, col, op) => `<rect x="70" y="${y}" width="940" height="365" rx="36" fill="${BLK}" opacity="0.92"/><rect x="70" y="${y}" width="940" height="365" rx="36" fill="none" stroke="${col}" stroke-width="6" opacity="${op}"/>`;
    s += `<g opacity="${1 - R * 0.35}">${pane(385, FC.sky, 1)}<rect x="110" y="650" width="620" height="18" rx="9" fill="#a5672f"/>${LYING(t, 415, 588, 0.95)}`;
    for (let i = 0; i < 7; i++) s += F.arrow(170 + i * 82, 735, 170 + i * 82, 696 + Math.sin(t * 6 + i) * 4, pr(lt, 0.4 + i * 0.1, 0.7 + i * 0.1), FC.sky);
    s += pill('눕기', 860, 500, 60, FC.sky, pr(lt, 0.1, 0.4)) + `<g opacity="${pr(lt, sp, sp + 0.3)}">${T('충격 분산', 860, 620, 46, '#fff')}</g></g>`;
    s += `<g opacity="${R}" transform="translate(0 ${(1 - E.out(R)) * 60})">${pane(775, FC.coral, 1)}<rect x="110" y="1094" width="620" height="18" rx="9" fill="#a5672f"/>${F.person(400, 964, 0.52, t, 'stand', RIDER)}`;
    const g = pr(lt, br + 0.2, br + 0.5); s += `<g opacity="${g}">${F.glow(400, 890, 56 + Math.sin(t * 7) * 8, FC.pink, 0.75)}${F.person(400, 964, 0.52, t, 'stand', RIDER)}<circle cx="400" cy="890" r="62" fill="none" stroke="${FC.pink}" stroke-width="7" stroke-dasharray="16 10"/>${T('뇌 보호', 570, 902, 44, FC.pink)}</g>`;
    const q = pr(lt, lg, lg + 0.4); s += F.arrow(330, 1090, 330, 1020, q, FC.coral) + F.arrow(470, 1090, 470, 1020, q, FC.coral) + `<g opacity="${q}">${T('다리로 버팀', 615, 1060, 44, FC.yel)}</g>`;
    s += pill('서기', 860, 900, 60, FC.coral, pr(lt, br, br + 0.3)) + `</g>`;
    return s; },
  split: (lt, t) => { let s = F.lab(t, 12) + `<path d="M540 380 L500 620 L580 760 L500 960 L540 1180" fill="none" stroke="${FC.yel}" stroke-width="12" stroke-linejoin="round" stroke-dasharray="900" stroke-dashoffset="${900 * (1 - pr(lt, 0.1, 0.6))}"/>` + F.glow(260, 820, 260, FC.sky, 0.3) + F.glow(820, 820, 260, FC.coral, 0.3);
    s += F.person(265, 880, 1.1, t, 'think', { glasses: true }) + F.person(815, 880, 1.1, t + 1, 'think', { hairStyle: 'bun', shirt: FC.coral });
    s += bubble('눕는 게 낫다', 270, 500, 54, pr(lt, 0.1, 0.4), 0) + bubble('머리부터 지켜라', 800, 500, 54, pr(lt, 0.4, 0.7), 0);
    return s; },
  brake: (lt, t) => { const c = rel('cut2', 'brake'), b = rel('bite', 'brake'), f = Math.max(0, Math.min(lt, b) - c - 0.4), d = f * f * 1100, bk = E.out(pr(lt, b - 0.1, b + 0.1)); let s = SHAFT(t, d, { speed: lt > c + 0.4 && lt < b ? 1 : 0, col: bk ? FC.teal : FC.blue, top: 20 });
    const cut = lt > c + 0.4, sh = lt > b && lt < b + 0.4 ? Math.sin(t * 60) * 8 : 0;
    [-40, -20, 0, 20, 40].forEach((a, i) => s += lt > c + i * 0.1 ? WHIP(540 + a, 480, 150, t * (bk ? 0.3 : 1), i) : ROPE(540 + a, 0, 480, 11));
    s += CAR(540, 800 + sh, 0.86, t, P1(t, bk ? 'stand' : cut ? 'shock' : 'stand', cut && !bk ? 10 : 38));
    // 레일을 무는 집게
    [[190, 1], [890, -1]].forEach(([x, dir]) => { const op = lerp(46, 16, bk); s += `<rect x="${dir > 0 ? x + 20 : x - 130}" y="1030" width="110" height="50" rx="10" fill="#5b6890"/>`; [-1, 1].forEach(q => s += `<path d="M${x + q * op} 985 l${q * 36} 14 v90 l${-q * 36} 14Z" fill="${FC.orange}"/><path d="M${x + q * op} 985 v118" stroke="#fff0d8" stroke-width="7"/>`); if (bk && lt < b + 1) s += spark(x, 1000, lt, 18, FC.yel, 130); });
    s += pill('꽉!', 330, 1130, 54, FC.yel, pr(lt, b, b + 0.2)) + pill('멈춤', 740, 1130, 54, FC.teal, pr(lt, b + 0.25, b + 0.5));
    return s; },
  real: (lt, t) => { let s = `<rect width="1080" height="1920" fill="#070b24"/>`; // 승강로를 올려다본 모습
    for (let i = 9; i >= 0; i--) { const z = ((i + t * 0.8) % 10), r = 900 * Math.pow(0.68, 9 - z) + 40; s += ''; }
    const L = []; for (let i = 0; i < 9; i++) L.push((i + (t * 0.9) % 1)); L.sort((a, b) => b - a).forEach((z, i) => { const r = 60 * Math.pow(1.5, z); s += `<rect x="${540 - r}" y="${800 - r}" width="${2 * r}" height="${2 * r}" fill="${Math.round(z - (t * 0.9) % 1) % 2 ? '#141f52' : '#1b2a6b'}" stroke="#3a4ba3" stroke-width="${2 + z * 1.4}"/>`; });
    s += `<rect x="480" y="740" width="120" height="120" fill="#ffd27a"/>` + F.glow(540, 800, 130, FC.yel, 0.7);
    s += `<path d="M540 800 L0 260 M540 800 L1080 260 M540 800 L0 1340 M540 800 L1080 1340" stroke="#3a4ba3" stroke-width="5" opacity="0.6"/>`;
    s += F.bigNum('?', 540, 900, 320, lt, 0.5, '#ffffff'); return s; },
  nyc: (lt, t) => { const w = rel('tower', 'nyc'); let s = DAWN(t) + CITY(t, 1180, 6, '#5d75ad', 0.06, 480) + FOG(t, 8, 0.3, 5) + TOWER(540, 1560, lerp(0.84, 0.9, cl(lt / 3)), t) + FOG(t, 6, 0.22, 8) + CITY(t, 1500, 9, '#1c2b60', 0.3, 200);
    s += F.bigNum('1945', 250, 560, 160, lt, 0.1) + pill('뉴욕', 250, 660, 56, FC.sky, pr(lt, 0.9, 1.2)) + pill('102층', 860, 780, 54, FC.yel, pr(lt, w + 0.2, w + 0.5));
    return s; },
  crash: (lt, t) => { const six = rel('six', 'crash'), al = rel('allcut', 'crash'), hit = 1.15, z = pr(lt, six - 0.2, six); let s = '';
    if (z < 1) { s += DAWN(t) + CITY(t, 1180, 6, '#5d75ad', 0.06) + FOG(t, 6, 0.3, 5) + TOWER(760, 2060, 1.35, t);
      s += FOG(t, 9, 0.3, 3);
      const p = pr(lt, 0, hit); if (p < 1) s += PLANE(lerp(-150, 420, p), 720 + Math.sin(t * 5) * 8, 0.95, t, 2); else { const e = lt - hit; s += F.glow(575, 720, 100 + e * 260, FC.orange, 0.9) + F.glow(575, 720, 60 + e * 120, '#fff', 0.8) + spark(575, 720, e, 34, FC.yel, 380); for (let i = 0; i < 6; i++) s += `<circle cx="${575 - i * 26 - e * 60}" cy="${700 - i * 46 * e * 2}" r="${50 + i * 12}" fill="#5b6890" opacity="${0.5 * cl(e * 3)}"/>`; } }
    if (z > 0) { let q = SHAFT(t, 0, { top: 80, col: FC.orange, glow: 0.45 }); for (let i = 0; i < 6; i++) { const x = 340 + i * 80, tc = six + 0.15 + i * 0.22, c = lt > tc; q += c ? ROPEP(`M${x} 0 V${560 + (i % 3) * 40} q${Math.sin(t * 10 + i) * 30} 40 ${Math.sin(t * 8 + i) * 44} 90`, 22) + WHIP(x, 1180, 240 + (i % 2) * 40, t, i, 22) : ROPE(x, 0, 1190, 22); if (c && lt < tc + 0.5) q += spark(x, 720, lt - tc, 12, FC.yel, 160); }
      q += `<rect x="290" y="1150" width="500" height="60" rx="14" fill="#8a95b5"/><rect x="240" y="1200" width="600" height="800" rx="26" fill="#b7c1dc"/><rect x="290" y="1270" width="500" height="700" fill="#ffd690"/>`;
      q += pill('6가닥 모두', 540, 470, 64, FC.pink, pr(lt, al, al + 0.3)); s += `<g opacity="${z}">${q}</g>`; }
    return s; },
  betty: (lt, t) => { const f = rel('fall75', 'betty'), p = pr(lt, f - 0.2, f + 1.2), q = p * p; let s = '';
    const zi = pr(lt, f - 0.5, f - 0.1);
    if (zi < 1) s += SHAFT(t, 0, { top: 80 }) + CAR(540, 840, 0.86, t, F.person(0, 38, 1, t, 'stand', BETTY) + `<path d="M-60 -196 q60 -44 120 0 l-6 18 q-54 -26 -108 0Z" fill="#8f2a43"/>`) + pill('엘리베이터 안내원, 20살', 540, 415, 50, FC.yel, pr(lt, 0.3, 0.6));
    if (zi > 0) { let g = DAWN(t) + CITY(t, 1180, 6, '#5d75ad', 0.06) + FOG(t, 7, 0.25, 5); const y0 = 470, y1 = 1130;
      g += TOWER(400, 1200, 0.72, t, { over: '' }) + `<rect x="368" y="${y0 - 20}" width="64" height="${y1 - y0 + 60}" fill="#0c1438"/><rect y="1200" width="1080" height="720" fill="#0a1030"/><rect y="1200" width="1080" height="14" fill="#4a5cc0"/>`;
      const cy = lerp(y0, y1, q); g += `<rect x="376" y="${y0}" width="48" height="${Math.max(0, cy - y0)}" fill="${FC.pink}" opacity="0.35"/><rect x="372" y="${cy - 26}" width="56" height="56" rx="8" fill="${FC.yel}"/><circle cx="400" cy="${cy - 4}" r="9" fill="#b83a56"/><path d="M400 ${cy + 8} v16" stroke="#b83a56" stroke-width="14" stroke-linecap="round"/>`;
      g += `<path d="M660 ${y0} H700 M680 ${y0} V${y1} M660 ${y1} H700" stroke="#fff" stroke-width="7"/>` + label(count(lt, f, f + 1.2, 0, 75) + '층', 840, 780, 110, FC.yel) + label('약 300m', 845, 880, 64, '#fff'); s += `<g opacity="${zi}">${g}</g>`; }
    return s; },
  alive: (lt, t) => { const sv = rel('surv', 'alive'), g = pr(lt, sv, sv + 0.3); let s = F.lab(t, 5) + F.glow(540, 780, 360, g ? FC.teal : FC.pink, 0.4);
    s += `<rect x="150" y="390" width="780" height="770" rx="40" fill="${BLK}" opacity="0.85"/>` + F.person(400, 830, 1.35, t, 'stand', BETTY) + `<rect x="372" y="722" width="56" height="34" rx="14" fill="#fff"/>`;
    [[400, 740, '목', 520, 0.05], [400, 850, '등', 720, 0.5], [400, 990, '골반', 920, 0.95]].forEach(([x, y, tx, ly, t0]) => { const k = pr(lt, t0, t0 + 0.3); s += `<g opacity="${k}"><circle cx="${x}" cy="${y}" r="${34 + Math.sin(t * 7) * 5}" fill="${FC.pink}" opacity="0.45"/><circle cx="${x}" cy="${y}" r="13" fill="#fff"/><path d="M${x + 20} ${y} L620 ${ly}" stroke="${FC.pink}" stroke-width="6"/></g>` + pill(tx + ' 골절', 760, ly, 48, FC.pink, k * (g > 0 && ly === 720 ? 1 - g : 1)); });
    s += `<path d="M190 1110 ${Array.from({ length: 36 }, (_, i) => { const x = 190 + i * 20, p = (i + Math.floor(t * 14)) % 12; return `L${x} ${1110 + (p === 5 ? -46 : p === 6 ? 30 : 0)}`; }).join(' ')}" fill="none" stroke="${FC.teal}" stroke-width="7" stroke-linejoin="round"/>`;
    if (g > 0) s += G(700, 720, E.back(g), -6, `<rect x="-230" y="-95" width="460" height="180" rx="30" fill="${FC.teal}" stroke="#fff" stroke-width="9"/>` + T('생존!', 0, 42, 130, '#fff', { stroke: INK, sw: 12 }));
    return s; },
  notjump: (lt, t) => { let s = F.lab(t, 9) + F.glow(540, 800, 380, FC.pink, 0.3); const j = Math.abs(Math.sin(lt * 4));
    s += `<ellipse cx="540" cy="1120" rx="${170 - j * 50}" ry="22" fill="#000" opacity="0.4"/>` + F.person(540, 800 - j * 60, 1.25, t, 'shock', BETTY) + [0, 1].map(i => `<path d="M${420 + i * 240} 1090 v${-60 - j * 40}" stroke="${FC.sky}" stroke-width="10" stroke-linecap="round" opacity="0.7"/>`).join('');
    s += XMARK(540, 780, 190, pr(lt, 0.45, 0.75)); return s; },
  air: (lt, t) => { const sl = rel('slow', 'air'), v = lerp(1, 0.35, pr(lt, sl, sl + 0.6)); let s = SHAFT(t, 9000 + (lt - Math.max(0, lt - sl) * 0.4) * 1900, { speed: v, col: FC.sky, nonum: 1 });
    s += `<rect x="214" y="900" width="652" height="1020" fill="#5fd0ff" opacity="${0.12 + 0.12 * pr(lt, 0, 1)}"/>`; const R = rng(12);
    for (let i = 0; i < 70; i++) { const x = 230 + R() * 620, y = 930 + R() * R() * 900; s += `<circle cx="${x + Math.sin(t * 5 + i) * 8}" cy="${y + Math.cos(t * 6 + i) * 8}" r="${5 + R() * 9}" fill="#bfefff" opacity="${0.35 + R() * 0.5}"/>`; }
    s += CAR(540, 715 + Math.sin(t * 20) * 3, 0.72, t, F.person(0, 24, 1, t, 'shock', BETTY)); [-24, 0, 24].forEach((a, i) => s += WHIP(540 + a, 430, 80, t, i));
    [330, 540, 750].forEach((x, i) => s += F.arrow(x, 1120 + Math.sin(t * 8 + i) * 12, x, 985 + Math.sin(t * 8 + i) * 12, pr(lt, 0.3 + i * 0.15, 0.7 + i * 0.15), '#ffffff'));
    s += pill('눌린 공기', 540, 1390, 60, FC.sky, pr(lt, 0.8, 1.1)) + pill('느려짐', 860, 520, 50, FC.yel, pr(lt, sl, sl + 0.3));
    return s; },
  pile: (lt, t) => { const c = rel('coil', 'pile'); let s = SHAFT(t, 0, { nonum: 1, nofloor: 1, glow: 0.15 }) + `<rect width="1080" height="1920" fill="#050820" opacity="0.45"/>` + F.glow(540, 960, 300, FC.yel, 0.3 + 0.15 * Math.sin(t * 4)) + FLOORB(1170);
    const sq = 0.12 + 0.12 * Math.sin(t * 5) * pr(lt, c, c + 0.4); s += PILE(540, 1165, pr(lt, 0, 0.9), sq, { dark: 1 });
    s += `<path d="M330 400 L540 330 L750 400 L860 1170 H220Z" fill="#ffd27a" opacity="${0.12 * pr(lt, 0.3, 0.8)}"/>` + F.bigNum('?', 540, 730, 260, lt, 0.4);
    if (lt > c) [300 - 60, 840].forEach((x, i) => s += `<path d="M${x} 1120 V860 M${x - 24} 900 L${x} 860 L${x + 24} 900 M${x - 24} 1080 L${x} 1120 L${x + 24} 1080" fill="none" stroke="${FC.sky}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="${pr(lt, c, c + 0.3)}"/>`);
    return s; },
  rope: (lt, t) => { const r = rel('reveal', 'rope'), land = 0.55, e = Math.max(0, lt - land), sq = lt < land ? 0 : 0.22 + 0.22 * Math.exp(-e * 2) * Math.cos(e * 9), top = 1165 - (8 * 37 * (1 - sq) + 26);
    let s = SHAFT(t, 0, { nonum: 1, nofloor: 1, col: FC.yel, glow: 0.3 + 0.2 * pr(lt, r, r + 0.5) }) + FLOORB(1170);
    const cy = lt < land ? lerp(-300, top - 245, Math.pow(lt / land, 1.6)) : top - 245;
    [-30, 0, 30].forEach((a, i) => s += ROPEP(`M${540 + a} ${cy - 235} C${540 + a * 3} ${cy - 330} ${700 + i * 60} ${cy - 260} ${836 + i * 14} ${cy} S${850 + i * 10} ${1000} ${720} 1120`, 13));
    s += PILE(540, 1165, 1, sq) + CAR(540, cy, 0.66, t, e > 0.2 ? F.person(0, 38, 1, t, 'stand', BETTY) : F.person(0, 10, 1, t, 'shock', BETTY));
    if (lt > land && e < 0.7) s += [-1, 1].map(q => `<ellipse cx="${540 + q * (220 + e * 260)}" cy="1140" rx="${60 + e * 80}" ry="${28 + e * 20}" fill="#cfd6ea" opacity="${0.6 * (1 - e / 0.7)}"/>`).join('');
    if (lt > r) { const k = pr(lt, r, r + 0.4); s += F.glow(540, 1080, 260, FC.yel, 0.35 * k * (0.8 + 0.2 * Math.sin(t * 6))) + PILE(540, 1165, 1, sq); s += pill('끊어진 줄 = 용수철', 540, 1410, 66, FC.yel, pr(lt, r + 0.7, r + 1.05)) + ''; }
    return s; },
  ask: (lt, t) => { const c = rel('choose', 'ask'); let s = F.lab(t, 17) + F.glow(280, 800, 260, FC.sky, 0.35) + F.glow(800, 800, 260, FC.coral, 0.35);
    const cd = (x, col, tx, g, k) => k <= 0 ? '' : `<g transform="translate(${x} 780) scale(${E.back(cl(k))})"><rect x="-225" y="-300" width="450" height="640" rx="44" fill="${BLK}" opacity="0.92"/><rect x="-225" y="-300" width="450" height="640" rx="44" fill="none" stroke="${col}" stroke-width="8"/>${g}<rect x="-225" y="210" width="450" height="130" rx="44" fill="${col}"/>${T(tx, 0, 300, 76, INK)}</g>`;
    s += cd(285, FC.sky, '눕기', `<rect x="-195" y="130" width="390" height="16" rx="8" fill="#a5672f"/>` + LYING(t, 10, 78, 0.78), pr(lt, 0.2, 0.55)) + cd(795, FC.coral, '서기', `<rect x="-195" y="130" width="390" height="16" rx="8" fill="#a5672f"/>` + F.person(0, -62, 0.76, t, 'stand', RIDER), pr(lt, 0.55, 0.9));
    s += `<g opacity="${pr(lt, 0.8, 1.1)}">${label('VS', 540, 800, 90, FC.yel)}</g>`;
    return s; },
};
