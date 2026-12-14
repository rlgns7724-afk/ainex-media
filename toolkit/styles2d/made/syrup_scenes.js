// 시럽 수영장에서 헤엄치면? — 모던 플랫 벡터(과학 what-if)
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '시럽 수영장';
const TOPIC = '끈적한 물에서 헤엄치면 생기는 일';
const SOURCE = '출처: 네이처(2004), 미네소타대, AIChE 저널, 퍼셀(1977)';
const TAGS = { place: '미네소타 대학교 · 2003', pour: '수영장에 가루 붓기', goo: '물보다 2배 끈적', race: '물 vs 시럽', belief: '다들 믿는 것',
  result: '실험 결과', where: '끈적함은 어디로?', forces: '두 힘의 줄다리기', germ: '세균이 헤엄치면?', stop: '멈추면 바로 정지',
  human: '사람으로 치면', swamp: '같은 물, 다른 세상', outro: '결론', ask: '', but: '' };
const MASCOT = { hook: 'shock', place: 'idle', pour: 'point', goo: 'shock', race: 'idle', belief: 'think', but: 'shock', result: 'point',
  where: 'think', forces: 'point', germ: 'think', stop: 'shock', human: 'point', swamp: 'think', outro: 'point', ask: 'think' };
const at = (n, i) => TL.lines.find(l => l.name === n).chunks[i].start;
const CU = k => TL.cues[k];
const SC = TL.scenes.reduce((o, s) => (o[s.name] = s, o), {});
const rel = (k, n) => CU(k) - SC[n].start;

// ---------- 색 ----------
const WAT = { top: '#5fc4ff', mid: '#2f8de8', deep: '#1a5fc8', foam: '#dff4ff' };
const SYR = { top: '#ffc964', mid: '#e8962e', deep: '#a8601a', foam: '#fff0c4' };
const MOL = { top: '#a8612a', mid: '#7a3f14', deep: '#4a2208', foam: '#d9a066' };
function hx(c) { return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }
function mixc(a, b, k) { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], cl(k))).toString(16).padStart(2, '0')).join(''); }
function mixL(a, b, k) { return { top: mixc(a.top, b.top, k), mid: mixc(a.mid, b.mid, k), deep: mixc(a.deep, b.deep, k), foam: mixc(a.foam, b.foam, k) }; }
let GID = 0;

// ---------- 수영장 (옆 단면) ----------
// x0~x1, 수면 ys, 바닥 yb. L = 액체 색, goo = 0(물)~1(시럽) : 물결이 느리고 둔해짐
function poolBack(t, x0, x1, ys, yb, L, goo = 0) { const id = 'pg' + (GID++);
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.top}"/><stop offset="0.35" stop-color="${L.mid}"/><stop offset="1" stop-color="${L.deep}"/></linearGradient>`;
  // 벽·바닥 타일
  s += `<rect x="${x0 - 26}" y="${ys - 40}" width="${x1 - x0 + 52}" height="${yb - ys + 70}" rx="18" fill="#c9d6ee"/><rect x="${x0 - 26}" y="${ys - 40}" width="${x1 - x0 + 52}" height="16" rx="8" fill="#eef4ff"/>`;
  s += `<rect x="${x0}" y="${ys - 24}" width="${x1 - x0}" height="${yb - ys + 24}" fill="#e6eefb"/>`;
  for (let x = x0 + 60; x < x1; x += 60) s += `<path d="M${x} ${ys - 24} L${x} ${yb}" stroke="#c4d2ea" stroke-width="3"/>`;
  for (let y = ys + 20; y < yb; y += 60) s += `<path d="M${x0} ${y} L${x1} ${y}" stroke="#c4d2ea" stroke-width="3"/>`;
  // 액체
  const amp = lerp(9, 5, goo), sp = lerp(3.2, 0.9, goo), wl = lerp(70, 160, goo); let d = `M${x0} ${yb} L${x0} ${ys}`;
  for (let x = x0; x <= x1; x += 12) d += ` L${x} ${(ys + Math.sin(x / wl + t * sp) * amp + Math.sin(x / (wl * 0.43) - t * sp * 1.3) * amp * 0.4).toFixed(1)}`;
  d += ` L${x1} ${yb}Z`;
  s += `<path d="${d}" fill="url(#${id})" opacity="${lerp(0.88, 0.97, goo)}"/>`;
  // 물: 반짝이는 빛 무늬 / 시럽: 천천히 오르는 둥근 거품
  const R = rng(17 + Math.round(x0));
  if (goo < 0.5) for (let i = 0; i < 14; i++) { const cx = x0 + R() * (x1 - x0), cy = ys + 40 + R() * (yb - ys - 60), w = 30 + R() * 50;
    s += `<path d="M${cx - w / 2} ${cy} q${w / 4} ${-8 + Math.sin(t * 2 + i) * 6} ${w / 2} 0 t${w / 2} 0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="${(0.25 + 0.2 * Math.sin(t * 3 + i)) * (1 - goo * 2)}"/>`; }
  else for (let i = 0; i < 10; i++) { const cx = x0 + 30 + R() * (x1 - x0 - 60), p = (t * 0.06 + R()) % 1, cy = lerp(yb - 20, ys + 20, p), r = 6 + R() * 12;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${L.foam}" stroke-width="3" opacity="${0.55 * Math.sin(p * Math.PI) * (goo * 2 - 1)}"/><circle cx="${cx - r * 0.3}" cy="${cy - r * 0.3}" r="${r * 0.25}" fill="#fff" opacity="${0.5 * Math.sin(p * Math.PI) * (goo * 2 - 1)}"/>`; }
  // 레인 로프
  for (let x = x0 + 20; x < x1; x += 34) { const y = ys + Math.sin(x / wl + t * sp) * amp - 2; s += `<circle cx="${x}" cy="${y}" r="11" fill="${Math.floor((x - x0) / 34) % 4 < 2 ? '#ff5f6b' : '#ffffff'}"/>`; }
  return s; }
// 수면 아래 반투명 앞막 (헤엄치는 사람 아래쪽이 잠겨 보이게)
function poolFront(x0, x1, ys, yb, L, goo = 0) { return `<rect x="${x0}" y="${ys + 6}" width="${x1 - x0}" height="${yb - ys - 6}" fill="${L.mid}" opacity="${lerp(0.32, 0.55, goo)}"/><path d="M${x0} ${ys + 6} L${x1} ${ys + 6}" stroke="${L.foam}" stroke-width="5" opacity="0.6"/>`; }

// ---------- 자유형 선수 (옆모습, 오른쪽으로 감). 원점 = 몸통 중심(수면 높이) ----------
// o: rate(팔 돌리는 속도), cap, goo(0~1 끈적 실), skin
function SWIM(x, y, sc, t, o = {}) { const rate = o.rate ?? 1, cap = o.cap || FC.coral, skin = o.skin || '#f2a98a', skin2 = '#d9876a', goo = o.goo || 0, gc = o.gc || SYR.top;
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
function GERM(x, y, sc, t, o = {}) { const beat = o.beat ?? 1, C = o.col || { b: '#3fd39a', b2: '#25a676', hi: '#a6f5cf' };
  let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
  s += F.glow(0, 0, 150, C.b, 0.25);
  let d = 'M-104 0'; for (let i = 0; i <= 40; i++) { const u = i / 40, xx = -104 - u * 260, yy = Math.sin(u * 9 - t * 14 * beat) * 26 * Math.min(1, u * 3) * (beat > 0 ? 1 : 0.7);
    d += ` L${xx.toFixed(1)} ${yy.toFixed(1)}`; }
  s += `<path d="${d}" fill="none" stroke="${C.b2}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<rect x="-120" y="-62" width="240" height="124" rx="62" fill="${C.b}"/><path d="M-60 62 L58 62 A62 62 0 0 0 120 0 Q90 44 -60 46Z" fill="${C.b2}" opacity="0.7"/><path d="M-70 -40 Q0 -58 70 -40" fill="none" stroke="${C.hi}" stroke-width="12" stroke-linecap="round" opacity="0.8"/>`;
  [[-40, 10, 14], [10, 24, 10], [-70, -10, 8]].forEach(([a, b, r]) => s += `<circle cx="${a}" cy="${b}" r="${r}" fill="${C.b2}" opacity="0.6"/>`);
  const ey = o.shock ? 2 : 0;
  s += `<ellipse cx="56" cy="-12" rx="8" ry="${10 + ey * 3}" fill="#0b2a20"/><ellipse cx="88" cy="-12" rx="8" ry="${10 + ey * 3}" fill="#0b2a20"/><circle cx="58" cy="-16" r="3" fill="#fff"/><circle cx="90" cy="-16" r="3" fill="#fff"/>`;
  s += o.shock ? `<ellipse cx="74" cy="20" rx="8" ry="10" fill="#0b2a20"/>` : `<path d="M62 14 Q74 24 86 14" fill="none" stroke="#0b2a20" stroke-width="5" stroke-linecap="round"/>`;
  return s + `</g>`; }
// 미시 세계 배경 (청록 + 떠다니는 입자). slow: 입자 속도
function micro(t, seed = 5, slow = 1, tint = '#0b2d3a') { const R = rng(seed); let s = `<rect width="1080" height="1920" fill="${tint}"/>`;
  s += `<g filter="url(#fb70)"><circle cx="280" cy="620" r="300" fill="#2fd3b0" opacity="0.2"/><circle cx="820" cy="1000" r="280" fill="#5fd0ff" opacity="0.16"/></g>`;
  for (let i = 0; i < 60; i++) { const x = (R() * 1080 + t * 8 * slow * (0.5 + R())) % 1080, y = R() * 1900, r = 2 + R() * 7; s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#9fffe0" opacity="${0.12 + R() * 0.25}"/>`; }
  for (let i = 0; i < 8; i++) { const x = R() * 1080, y = 400 + R() * 900, r = 20 + R() * 30; s += `<circle cx="${x}" cy="${y + Math.sin(t * 0.5 + i) * 8}" r="${r}" fill="none" stroke="#5fd0ff" stroke-width="3" opacity="0.15"/>`; }
  return s; }
function ATOM(x, y, r, t) { let s = `<g transform="translate(${x} ${y})">` + F.glow(0, 0, r * 1.2, FC.sky, 0.3);
  [0, 60, 120].forEach((a, i) => { s += `<ellipse cx="0" cy="0" rx="${r}" ry="${r * 0.36}" transform="rotate(${a})" fill="none" stroke="#cfe6ff" stroke-width="${Math.max(2, r * 0.05)}" opacity="0.8"/>`;
    const p = t * 2.2 + i * 2.1, ex = Math.cos(p) * r, ey = Math.sin(p) * r * 0.36, ra = a * Math.PI / 180; s += `<circle cx="${ex * Math.cos(ra) - ey * Math.sin(ra)}" cy="${ex * Math.sin(ra) + ey * Math.cos(ra)}" r="${r * 0.09}" fill="${FC.yel}"/>`; });
  return s + `<circle r="${r * 0.2}" fill="${FC.pink}"/></g>`; }
function CLOCK(x, y, r, t, spd = 1) { let s = `<g transform="translate(${x} ${y})"><circle r="${r * 1.08}" fill="#0b0f26" opacity="0.35"/><circle r="${r}" fill="#eef2fb"/><circle r="${r * 0.88}" fill="none" stroke="#cfd6ea" stroke-width="4"/>`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += `<path d="M${Math.cos(a) * r * 0.76} ${Math.sin(a) * r * 0.76} L${Math.cos(a) * r * 0.86} ${Math.sin(a) * r * 0.86}" stroke="#2b2f4a" stroke-width="${i % 3 ? 4 : 8}" stroke-linecap="round"/>`; }
  const a = t * spd * Math.PI * 2 - Math.PI / 2; s += `<path d="M0 0 L${Math.cos(a) * r * 0.7} ${Math.sin(a) * r * 0.7}" stroke="${FC.coral}" stroke-width="7" stroke-linecap="round"/><path d="M0 0 L0 ${-r * 0.45}" stroke="#2b2f4a" stroke-width="10" stroke-linecap="round"/><circle r="10" fill="#2b2f4a"/>`;
  return s + `<rect x="-14" y="${-r - 26}" width="28" height="22" rx="6" fill="#cfd6ea"/></g>`; }
function WATCH(x, y, r, t, run = 1, col = FC.teal) { return `<g transform="translate(${x} ${y})"><path d="M${r * 0.6} ${-r * 0.8} l18 -18" stroke="#cfd6ea" stroke-width="10" stroke-linecap="round"/>` + CLOCK(0, 0, r, t * run, 0.5).replace('#eef2fb', '#ffffff') + `<circle r="${r * 1.0}" fill="none" stroke="${col}" stroke-width="8"/></g>`; }
function label(s, x, y, size, col = '#e8f2ff', op = 1) { return T(s, x, y, size, col, { stroke: '#0b0f26', sw: size * 0.16, op }); }
function pill(s, x, y, size, fill, k = 1, tc = '#0b0f26') { if (k <= 0) return ''; const w = textW(s, size) + size * 1.2; return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><rect x="${-w / 2}" y="${-size * 0.95}" width="${w}" height="${size * 1.45}" rx="${size * 0.72}" fill="${fill}"/>${T(s, 0, 0, size, tc)}</g>`; }
function cross(x, y, r, k) { return k <= 0 ? '' : `<g opacity="${k}" transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="#ff4f5e" stroke-width="${r * 0.28}" stroke-linecap="round"/></g>`; }
function check(x, y, r, k) { return k <= 0 ? '' : `<g opacity="${k}" transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} 0 L${-r * 0.3} ${r * 0.7} L${r} ${-r * 0.7}" fill="none" stroke="#3fe0a0" stroke-width="${r * 0.28}" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
function floor(y = 1140) { return `<rect y="${y}" width="1080" height="${1920 - y}" fill="#0c1534"/><rect y="${y}" width="1080" height="8" fill="#2a3f7a" opacity="0.8"/>`; }
function speedLines(x, y, t, k = 1, col = '#ffffff') { let s = ''; for (let i = 0; i < 4; i++) { const p = (t * 1.6 + i / 4) % 1; s += `<path d="M${x - p * 160} ${y - 40 + i * 26} l-${70} 0" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity="${k * 0.6 * (1 - p)}"/>`; } return s; }

const SCN = {
  hook: (lt, t) => { let s = F.lab(t, 4) + F.glow(540, 900, 420, SYR.mid, 0.22);
    s += poolBack(t, 60, 1020, 880, 1130, SYR, 1);
    s += SWIM(380 + lt * 50, 880, 0.95, t, { rate: 1, goo: 1, cap: FC.blue });
    s += poolFront(60, 1020, 880, 1130, SYR, 1) + floor(1150);
    // 손끝에서 늘어지는 시럽 방울
    for (let i = 0; i < 5; i++) { const p = (t * 0.5 + i / 5) % 1; s += `<ellipse cx="${200 + i * 170}" cy="${880 + p * 40}" rx="12" ry="${10 + p * 14}" fill="${SYR.top}" opacity="${1 - p}"/>`; }
    s += F.bigNum('×2', 860, 600, 150, lt, 0.4, FC.orange);
    return s; },
  place: (lt, t) => { const c1 = at('place', 1) - SC.place.start; let s = F.lab(t, 6) + floor(1100);
    s += F.bigNum('2003년', 540, 500, 140, lt, 0.05);
    // 대학 건물 (돔 + 기둥)
    const k = E.out(pr(lt, 0, 0.6)); s += `<g transform="translate(540 ${1100 - 0 * k}) scale(${0.9 + 0.1 * k})">`;
    s += F.glow(0, -260, 260, FC.yel, 0.18) + `<path d="M-120 -330 A120 110 0 0 1 120 -330Z" fill="#8fb3ff"/><path d="M0 -440 A120 110 0 0 1 120 -330 L60 -330 Q70 -400 0 -440Z" fill="#6f95e8"/><rect x="-8" y="-470" width="16" height="40" fill="#cfe6ff"/>`;
    s += `<path d="M-300 -330 L300 -330 L320 -300 L-320 -300Z" fill="#cfd6ea"/><rect x="-300" y="-300" width="600" height="260" fill="#eef2fb"/><rect x="40" y="-300" width="260" height="260" fill="#cfd6ea"/>`;
    for (let i = 0; i < 6; i++) s += `<rect x="${-250 + i * 96}" y="-280" width="34" height="220" rx="8" fill="${i > 2 ? '#b8c4e0' : '#dde5f6'}"/>`;
    s += `<rect x="-340" y="-40" width="680" height="40" fill="#b8c4e0"/></g>`;
    // 수영장 표시 (물결 아이콘) + 위치 핀
    const pk = pr(lt, c1 - 0.1, c1 + 0.3), bob = Math.sin(t * 3) * 10;
    s += `<g opacity="${pk}" transform="translate(860 ${640 + bob}) scale(${E.back(pk)})"><path d="M0 70 C-60 0 -60 -70 0 -70 C60 -70 60 0 0 70Z" fill="${FC.coral}"/><circle cx="0" cy="-22" r="26" fill="#fff"/></g>`;
    s += `<g opacity="${pk}" transform="translate(200 680)"><circle r="78" fill="${WAT.mid}"/>${[-22, 6, 34].map(y => `<path d="M-50 ${y} q12 -12 25 0 t25 0 t25 0 t25 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" transform="translate(0 ${Math.sin(t * 3 + y) * 3 - 6})"/>`).join('')}</g>`;
    s += pill('미네소타 대학교 수영장', 540, 1060, 48, FC.sky, pr(lt, c1, c1 + 0.4));
    return s; },
  pour: (lt, t) => { const c2 = at('pour', 1) - SC.pour.start, mixk = E.inOut(pr(lt, c2 + 0.6, 5.6)), L = mixL(WAT, SYR, mixk);
    let s = F.lab(t, 8) + floor(1150);
    s += poolBack(t, 60, 1020, 880, 1130, L, mixk) + poolFront(60, 1020, 880, 1130, L, mixk);
    // 25m 자
    const rk = pr(lt, 0.3, 0.9); s += `<g opacity="${rk}"><path d="M80 790 L1000 790" stroke="${FC.yel}" stroke-width="6"/><path d="M80 770 L80 810 M1000 770 L1000 810" stroke="${FC.yel}" stroke-width="6"/>${pill('25m', 540, 806, 48, FC.yel, rk)}</g>`;
    // 자루 기울여 붓기
    const tilt = lerp(0, 62, E.out(pr(lt, c2 - 0.6, c2 + 0.3))), sx = 760, sy = 560;
    s += `<g transform="translate(${sx} ${sy}) rotate(${-tilt})"><path d="M-80 -110 Q-96 40 -70 110 L70 110 Q96 40 80 -110 Q0 -130 -80 -110Z" fill="#e8d4a8"/><path d="M10 -120 Q70 -120 80 -110 Q96 40 70 110 L30 110 Q50 0 10 -120Z" fill="#d1b984"/><path d="M-80 -110 Q0 -84 80 -110" fill="none" stroke="#b89a5e" stroke-width="8"/>${T('가루', 0, 40, 52, '#7a5a2a')}</g>`;
    // 쏟아지는 가루 줄기
    if (lt > c2 - 0.2) { const R = rng(4), mx = sx - 120 * Math.sin(tilt * Math.PI / 180) - 60, my = sy - 80;
      for (let i = 0; i < 40; i++) { const p = (t * 1.3 + R()) % 1, x = mx - 40 + R() * 40 - p * 50, y = lerp(my, 880, p); s += `<circle cx="${x}" cy="${y}" r="${4 + R() * 6}" fill="#f6ead0" opacity="${0.9 * pr(lt, c2 - 0.2, c2 + 0.2)}"/>`; }
      for (let i = 0; i < 6; i++) { const p = (t * 0.8 + i / 6) % 1; s += `<circle cx="${mx - 60 + Math.sin(i) * 60}" cy="${870 - p * 40}" r="${20 + p * 40}" fill="#f6ead0" opacity="${0.35 * (1 - p)}"/>`; } }
    s += F.bigNum('300kg+', 300, 520, 130, lt, c2);
    return s; },
  goo: (lt, t) => { const c2 = at('goo', 1) - SC.goo.start, ph1 = 1 - pr(lt, c2 - 0.3, c2);
    let s = F.lab(t, 10);
    if (ph1 > 0) { s += `<g opacity="${ph1}">` + floor(1150) + poolBack(t, 60, 1020, 900, 1130, SYR, 1) + poolFront(60, 1020, 900, 1130, SYR, 1);
      // 국자로 떠 올린 시럽이 길게 늘어짐
      const up = E.inOut(pr(lt, 0.1, 1.8)), ly = lerp(900, 560, up), lx = 560;
      s += `<path d="M${lx - 40} ${ly + 30} Q${lx - 30} ${lerp(ly + 30, 900, 0.5)} ${lx - 52} 900 L${lx + 42} 900 Q${lx + 20} ${lerp(ly + 30, 900, 0.5)} ${lx + 30} ${ly + 30}Z" fill="${SYR.top}" opacity="0.9"/>`;
      s += `<path d="M${lx - 6} ${ly + 30} Q${lx - 2} ${lerp(ly + 30, 900, 0.5)} ${lx - 8} 900" stroke="#fff6d8" stroke-width="6" fill="none" opacity="0.7"/>`;
      s += `<g transform="translate(${lx} ${ly})"><path d="M-90 0 A90 60 0 0 0 90 0Z" fill="#cfd6ea"/><path d="M-90 0 A90 60 0 0 0 90 0 L60 0 A70 44 0 0 1 -60 0Z" fill="#b8c4e0"/><ellipse cx="0" cy="0" rx="90" ry="16" fill="${SYR.mid}"/><path d="M80 -6 L320 -230" stroke="#cfd6ea" stroke-width="22" stroke-linecap="round"/></g>`;
      s += pill('콧물처럼 걸쭉', 300, 520, 56, SYR.top, pr(lt, 1.2, 1.6)) + `</g>`; }
    if (lt > c2 - 0.3) { const k = pr(lt, c2 - 0.3, c2 + 0.2); s += `<g opacity="${k}">` + floor(1150);
      // 두 비커: 물은 빨리 떨어지고 시럽은 느리게
      const beaker = (x, L, rate, name) => { let b = `<g transform="translate(${x} 0)">`;
        b += `<path d="M-40 480 L40 480 L30 560 L-30 560Z" fill="#cfd6ea" opacity="0.8"/><rect x="-14" y="560" width="28" height="40" fill="#cfd6ea" opacity="0.8"/>`;
        for (let i = 0; i < 3; i++) { const p = (t * rate + i / 3) % 1, y = lerp(610, 860, p * p); b += `<ellipse cx="0" cy="${y}" rx="${rate > 1 ? 12 : 18}" ry="${rate > 1 ? 16 : 26 + 10 * Math.sin(p * 3)}" fill="${L.top}"/>`; }
        b += `<path d="M-150 760 L-130 1100 L130 1100 L150 760" fill="#ffffff" opacity="0.12" stroke="#cfe6ff" stroke-width="8"/><rect x="-136" y="920" width="272" height="176" rx="10" fill="${L.mid}" opacity="0.9"/>`;
        return b + label(name, 0, 1060, 56, '#ffffff') + `</g>`; };
      s += beaker(290, WAT, 1.8, '물') + beaker(790, SYR, 0.9, '시럽');
      s += F.bigNum('×2', 540, 700, 140, lt, c2 + 0.2, FC.orange) + label('끈적함', 540, 800, 46, '#ffd9a0', pr(lt, c2 + 0.4, c2 + 0.8)) + `</g>`; }
    return s; },
  race: (lt, t) => { const c1 = at('race', 1) - SC.race.start;
    let s = F.lab(t, 12) + floor(1150);
    s += F.bigNum('16명', 540, 470, 120, lt, 0.05);
    const run = pr(lt, c1 - 0.2, c1 + 0.2), px = lerp(240, 720, cl((lt - c1) / 3.2));
    s += poolBack(t, 60, 1020, 640, 800, WAT, 0) + SWIM(run > 0 ? px : 240, 640, 0.5, t, { cap: FC.coral }) + poolFront(60, 1020, 640, 800, WAT, 0);
    s += poolBack(t, 60, 1020, 920, 1100, SYR, 1) + SWIM(run > 0 ? px - 10 : 240, 920, 0.5, t, { cap: FC.blue, goo: 1 }) + poolFront(60, 1020, 920, 1100, SYR, 1);
    s += pill('물', 140, 590, 44, WAT.top, pr(lt, c1, c1 + 0.3)) + pill('시럽', 160, 870, 44, SYR.top, pr(lt, c1 + 0.2, c1 + 0.5));
    s += `<g opacity="${pr(lt, c1 + 0.6, c1 + 1)}">${WATCH(950, 560, 50, t, run)}${WATCH(950, 840, 50, t, run, FC.orange)}</g>`;
    return s; },
  belief: (lt, t) => { let s = F.lab(t, 14) + floor(1150);
    s += F.person(250, 900, 1.05, t, 'think', { hairStyle: 'bob', shirt: FC.teal, coat: '#3a7bff', coat2: '#2a5fc8' });
    // 생각 풍선
    const k = pr(lt, 0.2, 0.7); s += `<g opacity="${k}">`;
    [[360, 640, 16], [400, 590, 24]].forEach(([x, y, r]) => s += `<circle cx="${x}" cy="${y + Math.sin(t * 2) * 4}" r="${r}" fill="#eef2fb"/>`);
    s += `<g transform="translate(700 ${700 + Math.sin(t * 1.5) * 8}) scale(${0.85 + 0.15 * E.back(k)})"><ellipse cx="0" cy="0" rx="330" ry="230" fill="#eef2fb"/><clipPath id="bub"><ellipse cx="0" cy="0" rx="300" ry="200"/></clipPath><g clip-path="url(#bub)">`;
    s += poolBack(t, -330, 330, 10, 240, SYR, 1) + SWIM(-80 + lt * 10, 10, 0.5, t, { rate: 0.25, goo: 1, cap: FC.blue }) + poolFront(-330, 330, 10, 240, SYR, 1);
    // 달팽이 (느림)
    s += `<g transform="translate(150 -60)"><path d="M-60 40 Q-60 20 -30 20 L60 20 Q90 20 90 40Z" fill="#ffd27a"/><circle cx="0" cy="-10" r="44" fill="${FC.coral}"/><path d="M0 -10 m-26 0 a26 26 0 1 1 26 26 a14 14 0 1 1 -10 -16" fill="none" stroke="#b8541f" stroke-width="7"/><path d="M76 20 L84 -14 M90 22 L104 -8" stroke="#ffd27a" stroke-width="6" stroke-linecap="round"/></g>`;
    s += `</g></g>` + pill('훨씬 느리겠지?', 700, 1000, 52, SYR.top, pr(lt, 1.4, 1.8)) + `</g>`;
    return s; },
  but: (lt, t) => `<rect width="1080" height="1920" fill="#1f4fd8"/>` + F.glow(540, 900, 400, '#5fd0ff', 0.4) + T('그런데 말이죠,', 540, 960, 120, '#fff', { stroke: '#0b0f26', sw: 14, op: cl(lt * 4) }),
  result: (lt, t) => { const c1 = at('result', 1) - SC.result.start; let s = F.lab(t, 16) + F.glow(540, 760, 380, FC.teal, 0.15);
    s += F.bigNum('4% 미만', 540, 500, 130, lt, 0.4, FC.teal) + label('기록 차이', 540, 590, 46, '#bff5e6', pr(lt, 0.7, 1.0));
    const g = E.out(pr(lt, 0.3, 2.0)), w1 = 620 * g * (1 + 0.02 * Math.sin(t * 5)), w2 = 620 * g * (1 + 0.02 * Math.sin(t * 5 + 2));
    s += `<rect x="240" y="690" width="${w1}" height="96" rx="48" fill="${WAT.mid}"/><rect x="240" y="690" width="${w1}" height="30" rx="15" fill="${WAT.top}" opacity="0.7"/>` + label('물', 160, 755, 56, WAT.top);
    s += `<rect x="240" y="850" width="${w2}" height="96" rx="48" fill="${SYR.mid}"/><rect x="240" y="850" width="${w2}" height="30" rx="15" fill="${SYR.top}" opacity="0.7"/>` + label('시럽', 150, 915, 56, SYR.top);
    s += SWIM(240 + w1 - 40, 738, 0.32, t, { cap: FC.coral }) + SWIM(240 + w2 - 40, 898, 0.32, t, { cap: FC.blue, goo: 1 });
    s += `<g opacity="${pr(lt, c1, c1 + 0.4)}">${T('=', 540, 1100, 150, FC.yel, { stroke: '#0b0f26', sw: 14 })}</g>`;
    s += pill('승자 없음', 830, 1060, 48, FC.yel, pr(lt, c1 + 0.5, c1 + 0.9));
    return s; },
  where: (lt, t) => { let s = F.lab(t, 18) + floor(1150) + poolBack(t, 60, 1020, 860, 1130, SYR, 1);
    s += SWIM(300 + lt * 90, 860, 0.85, t, { goo: 1, cap: FC.blue }) + poolFront(60, 1020, 860, 1130, SYR, 1);
    // 물음표들이 시럽에서 떠오름
    for (let i = 0; i < 4; i++) { const p = (lt * 0.35 + i / 4) % 1; s += T('?', 180 + i * 230, lerp(820, 470, p), 90 + i * 10, i % 2 ? FC.yel : FC.sky, { stroke: '#0b0f26', sw: 10, op: Math.sin(p * Math.PI) }); }
    // 돋보기
    const mx = 760 + Math.sin(t * 1.2) * 40; s += `<g transform="translate(${mx} 600) rotate(-20)"><circle r="110" fill="#cfefff" opacity="0.25"/><circle r="110" fill="none" stroke="#eef2fb" stroke-width="22"/><path d="M80 80 L170 170" stroke="#eef2fb" stroke-width="32" stroke-linecap="round"/></g>`;
    return s; },
  forces: (lt, t) => { const a = rel('arm', 'forces'), sm = rel('same', 'forces'), cc = rel('cancel', 'forces');
    let s = F.lab(t, 20) + floor(1150) + poolBack(t, 40, 1040, 880, 1130, SYR, 1);
    const glide = pr(lt, cc, cc + 0.6);
    s += SWIM(560 + Math.sin(t * 1.2) * 10, 880, 0.9, t, { goo: 1, cap: FC.blue, rate: 1 });
    s += poolFront(40, 1040, 880, 1130, SYR, 1);
    if (glide > 0) s += speedLines(300, 870, t, glide, SYR.foam);
    const fade = 1 - 0.75 * glide;
    // 붙잡는 힘 (뒤로, 빨강)
    const dk = E.out(pr(lt, 0.2, 1.6)), dl = 260 * dk;
    s += `<g opacity="${fade}">` + (dk > 0 ? F.arrow(470, 690, 470 - dl, 690, 1, '#ff6b7a') : '') + label('붙잡는 힘', 300, 620, 48, '#ffb3bb', pr(lt, 0.3, 0.7));
    // 끈적한 손(뒤에서 잡아당김)
    for (let i = 0; i < 3; i++) { const yy = 860 + i * 30; s += `<path d="M300 ${yy} Q${250 - i * 20} ${yy + Math.sin(t * 2 + i) * 10} ${200 - i * 30} ${yy + 20}" fill="none" stroke="${SYR.top}" stroke-width="10" stroke-linecap="round" opacity="${0.7 * dk}"/>`; }
    // 미는 힘 (앞으로, 청록)
    const pk = E.out(pr(lt, a, sm + 0.3)), pl = 260 * pk;
    s += (pk > 0 ? F.arrow(610, 690, 610 + pl, 690, 1, FC.teal) : '') + label('미는 힘', 780, 620, 48, '#bff5e6', pr(lt, a, a + 0.4));
    // 팔에 밀려나는 시럽 소용돌이
    if (lt > a) for (let i = 0; i < 3; i++) { const p = (t * 0.8 + i / 3) % 1; s += `<circle cx="${560 - p * 200}" cy="${960 + i * 20}" r="${20 + p * 30}" fill="none" stroke="${SYR.foam}" stroke-width="5" opacity="${0.6 * (1 - p) * pr(lt, a, a + 0.4)}"/>`; }
    s += pill('=', 540, 700, 70, FC.yel, pr(lt, sm, sm + 0.3)) + `</g>`;
    s += pill('서로 지워짐 ±0', 540, 540, 54, FC.yel, pr(lt, cc + 0.1, cc + 0.5));
    return s; },
  germ: (lt, t) => { const z = E.inOut(pr(lt, 0, 1.0)), r = lerp(90, 360, z);
    let s = F.lab(t, 22) + floor(1150) + poolBack(t, 40, 1040, 880, 1130, SYR, 1) + poolFront(40, 1040, 880, 1130, SYR, 1);
    s += `<rect width="1080" height="1920" fill="#060a20" opacity="${0.5 * z}"/>`;
    s += `<clipPath id="lens"><circle cx="540" cy="${lerp(960, 780, z)}" r="${r}"/></clipPath><g clip-path="url(#lens)">${micro(t, 7, 1)}${GERM(lerp(380, 520, pr(lt, 0.6, 2.6)), lerp(960, 780, z), lerp(0.3, 1.0, z), t, { beat: 1 })}</g>`;
    s += `<circle cx="540" cy="${lerp(960, 780, z)}" r="${r}" fill="none" stroke="#eef2fb" stroke-width="${lerp(10, 22, z)}"/><circle cx="540" cy="${lerp(960, 780, z)}" r="${r + 18}" fill="none" stroke="${FC.sky}" stroke-width="6" opacity="0.5"/>`;
    s += pill('세균 · 약 1㎛', 540, 1140, 46, '#3fd39a', pr(lt, 1.0, 1.4));
    return s; },
  stop: (lt, t) => { const am = rel('atom', 'stop'), hl = rel('halt', 'stop'), st = 1.7;
    const moving = lt < st, gx = 340 + Math.min(lt, st) * 110 + (moving ? 0 : 6 * (1 - Math.exp(-(lt - st) * 30)));
    let s = micro(t, 9, moving ? 1 : 0.2);
    if (moving) s += speedLines(gx - 150, 800, t, 1, '#9fffe0');
    s += GERM(gx, 800, 1.1, moving ? t : st + SC.stop.start, { beat: moving ? 1 : 0, shock: !moving });
    // 브레이크: 멈춘 순간 충격선
    if (!moving) { const k = 1 - pr(lt, st, st + 0.5); for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36; s += `<path d="M${gx + 150 + Math.cos(a) * 30} ${800 + Math.sin(a) * 60} l${Math.cos(a) * 50} ${Math.sin(a) * 50}" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="${k}"/>`; } }
    // 원자와 비교
    const ak = pr(lt, am, am + 0.5); s += `<g opacity="${ak}">${ATOM(820, 560, 90, t)}${label('원자', 820, 700, 44, '#cfe6ff')}</g>`;
    s += F.bigNum('원자의 1/10', 540, 470, 100, lt, am + 0.3);
    s += `<g opacity="${ak}"><path d="M${gx + 136} 960 L${gx + 144} 960" stroke="${FC.yel}" stroke-width="10" stroke-linecap="round"/><path d="M${gx + 140} 990 L${gx + 140} 1060" stroke="${FC.yel}" stroke-width="5"/>${label('미끄러진 거리', gx + 140, 1110, 40, FC.yel)}</g>`;
    s += pill('정지!', 300, 620, 70, '#ff6b7a', pr(lt, hl, hl + 0.3), '#fff');
    return s; },
  human: (lt, t) => { const cm = rel('cm', 'human');
    let s = F.lab(t, 24) + floor(1150) + poolBack(t, 40, 1040, 880, 1130, MOL, 1);
    const sx = 440 + lt * 6; s += SWIM(sx, 880, 0.9, SC.human.start + lt * 0.08, { rate: 1, goo: 1, gc: MOL.top, cap: FC.coral }) + poolFront(40, 1040, 880, 1130, MOL, 1);
    s += pill('당밀 수영장', 280, 560, 56, MOL.foam, pr(lt, 0.3, 0.7));
    s += `<g opacity="${pr(lt, cm - 0.2, cm + 0.2)}">${CLOCK(820, 600, 110, lt, 1 / 6)}</g>`;
    s += F.bigNum('1분에 1cm', 470, 760, 110, lt, cm + 0.1);
    // 손끝 아래 1cm 자
    s += `<g opacity="${pr(lt, cm + 0.4, cm + 0.8)}"><path d="M${sx + 150} 1000 L${sx + 172} 1000" stroke="${FC.yel}" stroke-width="10" stroke-linecap="round"/><path d="M${sx + 150} 985 L${sx + 150} 1015 M${sx + 172} 985 L${sx + 172} 1015" stroke="${FC.yel}" stroke-width="5"/></g>`;
    return s; },
  swamp: (lt, t) => { const g2 = rel('germ2', 'swamp'); let s = '';
    // 왼쪽: 우리 (맹물)
    s += `<clipPath id="lh"><rect x="0" y="0" width="536" height="1920"/></clipPath><g clip-path="url(#lh)">${F.lab(t, 26)}${floor(1150)}${poolBack(t, 30, 520, 860, 1110, WAT, 0)}${SWIM(220 + (lt * 70) % 120, 860, 0.5, t, { cap: FC.coral })}${poolFront(30, 520, 860, 1110, WAT, 0)}</g>`;
    // 오른쪽: 세균 (늪)
    const rk = pr(lt, g2 - 0.3, g2 + 0.2);
    s += `<clipPath id="rh"><rect x="544" y="0" width="536" height="1920"/></clipPath><g clip-path="url(#rh)">${micro(t, 11, 0.1, '#2a2410')}<rect x="544" y="0" width="536" height="1920" fill="${SYR.deep}" opacity="${0.35 + 0.25 * rk}"/>`;
    for (let i = 0; i < 6; i++) { const p = (t * 0.1 + i / 6) % 1; s += `<circle cx="${600 + (i * 83) % 440}" cy="${lerp(1100, 520, p)}" r="${14 + (i % 3) * 8}" fill="none" stroke="${SYR.foam}" stroke-width="4" opacity="${0.4 * Math.sin(p * Math.PI)}"/>`; }
    s += GERM(810, 860, 0.75, t * 0.15, { beat: 0.3, shock: true, col: { b: '#3fd39a', b2: '#25a676', hi: '#a6f5cf' } }) + `</g>`;
    s += `<path d="M540 380 L540 1150" stroke="#eef2fb" stroke-width="8"/>`;
    s += pill('우리: 맹물', 270, 560, 54, WAT.top, pr(lt, 0.1, 0.5)) + pill('세균: 늪', 810, 560, 54, SYR.top, rk);
    return s; },
  outro: (lt, t) => { const sz = rel('size', 'outro'); let s = F.lab(t, 28) + floor(1150);
    s += `<g transform="translate(290 560)">${pill('힘', 0, 0, 80, '#ff8a8a', pr(lt, 0.1, 0.5))}${cross(78, -58, 34, pr(lt, 1.2, 1.6))}</g>`;
    s += `<g transform="translate(790 560)">${F.glow(0, -20, 170, FC.yel, 0.35 * pr(lt, sz, sz + 0.4))}${pill('크기', 0, 0, 80, FC.yel, pr(lt, sz, sz + 0.4))}${check(0, -170, 60, pr(lt, sz + 0.3, sz + 0.7))}</g>`;
    // 크기 비교: 큰 사람 vs 작은 세균
    s += poolBack(t, 60, 1020, 900, 1120, SYR, 1) + SWIM(560, 900, 0.75, t, { goo: 1, cap: FC.blue }) + GERM(180, 980, 0.12, t, { beat: 0.2 }) + poolFront(60, 1020, 900, 1120, SYR, 1);
    s += `<g opacity="${pr(lt, sz, sz + 0.4)}"><circle cx="180" cy="980" r="40" fill="none" stroke="${FC.yel}" stroke-width="5"/>${label('세균', 180, 1060, 40, FC.yel)}</g>`;
    return s; },
  ask: (lt, t) => { let s = F.lab(t, 30) + floor(1150);
    s += `<clipPath id="al"><rect x="0" y="0" width="540" height="1920"/></clipPath><clipPath id="ar"><rect x="540" y="0" width="540" height="1920"/></clipPath>`;
    s += `<g clip-path="url(#al)">${poolBack(t, 40, 1040, 960, 1130, WAT, 0)}${poolFront(40, 1040, 960, 1130, WAT, 0)}</g><g clip-path="url(#ar)">${poolBack(t, 40, 1040, 960, 1130, SYR, 1)}${poolFront(40, 1040, 960, 1130, SYR, 1)}</g>`;
    s += SWIM(250 + Math.sin(t) * 30, 960, 0.45, t, { cap: FC.coral }) + SWIM(760 + Math.sin(t) * 30, 960, 0.45, t, { cap: FC.blue, goo: 1 });
    const k = pr(lt, 0.3, 0.7);
    s += `<g opacity="${k}" transform="translate(540 650) scale(${0.9 + 0.1 * E.back(k)})"><rect x="-430" y="-130" width="860" height="260" rx="44" fill="#0b0f26" opacity="0.8"/><rect x="-430" y="-130" width="860" height="260" rx="44" fill="none" stroke="${FC.yel}" stroke-width="5"/>`;
    s += T('어디서 헤엄칠래요?', 0, -20, 64, '#fff') + `</g>`;
    s += `<g opacity="${k}">${pill('물', 360, 700, 58, WAT.top, pr(lt, 0.8, 1.1))}${pill('시럽', 720, 700, 58, SYR.top, pr(lt, 1.1, 1.4))}</g>`;
    return s; },
};
