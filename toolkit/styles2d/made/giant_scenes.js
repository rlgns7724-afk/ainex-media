// 개미를 200배 키우면? — 모던 플랫 벡터(과학 what-if)
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '거대 개미가 없는 이유';
const TOPIC = '곤충을 크게 키우면 생기는 일';
const SOURCE = '출처: 아르곤 국립연구소(PNAS 2007), 사이언티픽 아메리칸, 디스커버';
const TAGS = { belief: '다들 믿는 것', galileo: '제곱-세제곱 법칙', scale: '힘 vs 무게', crack: '다리가 버티는 짐', thick: '다리를 굵게?',
  breath: '곤충의 숨', xray: '아르곤 연구소 · 2007', limit: '병목', oxygen: '약 3억 년 전', dragon: '고생대 거대 잠자리', outro: '결론', ask: '', but: '' };
const MASCOT = { hook: 'shock', belief: 'idle', but: 'shock', galileo: 'think', scale: 'point', crack: 'shock', thick: 'think', breath: 'point',
  xray: 'point', limit: 'think', oxygen: 'think', dragon: 'shock', outro: 'point', ask: 'think' };
const at = (n, i) => TL.lines.find(l => l.name === n).chunks[i].start;
const CU = k => TL.cues[k];
const AC = { body: '#d9553a', body2: '#9c3220', hi: '#f2825f', leg: '#7a2618', eye: '#1b1020' };
const BC = { body: '#2fae82', body2: '#1d7a5b', hi: '#7fe0b8', leg: '#14523d' };
const AIR = '#8fe3ff';

// ---------- 배경 ----------
function city(t, seed = 7, dim = 1, G = 1110) { const R = rng(seed); let s = '';
  for (let i = 0; i < 14; i++) { const w = 70 + R() * 70, h = 160 + R() * 330, x = i * 80 - 30 + R() * 20, y = G - h;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${i % 2 ? '#1a2554' : '#22306a'}" opacity="${dim}"/>`;
    for (let wy = y + 24; wy < G - 20; wy += 44) for (let wx = x + 14; wx < x + w - 20; wx += 30) if (R() < 0.45) s += `<rect x="${wx}" y="${wy}" width="14" height="20" rx="3" fill="${FC.yel}" opacity="${0.35 + 0.3 * Math.sin(t * 2 + wx)}"/>`; }
  return s + `<rect y="${G}" width="1080" height="${1920 - G}" fill="#0c1230"/><rect y="${G}" width="1080" height="10" fill="#2a3f7a"/>`; }
function ground(y = 1440, col = '#101a40') { return `<rect y="${y}" width="1080" height="${1920 - y}" fill="${col}"/><rect y="${y}" width="1080" height="8" fill="#2a3f7a" opacity="0.8"/>`; }
function forest(t, o = {}) { const R = rng(o.seed || 31); let s = `<rect width="1080" height="1920" fill="#0a2a2c"/>` + `<g filter="url(#fb70)"><circle cx="300" cy="600" r="320" fill="#2fd3b0" opacity="0.22"/><circle cx="820" cy="420" r="260" fill="#ffd27a" opacity="0.18"/></g>`;
  // 먼 나무(레피도덴드론 같은 비늘 줄기)
  for (let i = 0; i < 7; i++) { const x = 60 + i * 160 + R() * 40, w = 34 + R() * 18, top = 300 + R() * 250;
    s += `<rect x="${x}" y="${top}" width="${w}" height="${1180 - top}" fill="#134a44" opacity="0.8"/>`;
    for (let y = top + 20; y < 1160; y += 34) s += `<path d="M${x + 4} ${y} l${w / 2 - 4} 14 l${w / 2 - 4} -14" fill="none" stroke="#0e3a35" stroke-width="4"/>`;
    s += `<g transform="translate(${x + w / 2} ${top}) rotate(${Math.sin(t * 0.8 + i) * 2})">` + [-50, -20, 20, 50].map(a => `<path d="M0 0 Q${a * 2} -60 ${a * 3.4} ${-10 + Math.abs(a)}" fill="none" stroke="#1d6b5c" stroke-width="16" stroke-linecap="round"/>`).join('') + `</g>`; }
  // 고사리(앞)
  for (let i = 0; i < 6; i++) s += fern(40 + i * 200 + R() * 60, 1150, 230 + R() * 120, t, i * 1.3, i % 2 ? '#2fa37a' : '#3fbf85');
  s += `<rect y="1140" width="1080" height="780" fill="#08302a"/><g opacity="0.55">${[0, 1, 2].map(k => `<path d="M0 ${1170 + k * 40} Q270 ${1160 + k * 40 + Math.sin(t + k) * 8} 540 ${1170 + k * 40} T1080 ${1170 + k * 40}" stroke="#2fd3b0" stroke-width="4" fill="none" opacity="0.4"/>`).join('')}</g>`;
  return s; }
function fern(x, y, h, t, ph, col) { let s = `<g transform="translate(${x} ${y}) rotate(${Math.sin(t * 1.1 + ph) * 3})">`;
  [[-1, 0.9], [1, 0.8], [-0.4, 1]].forEach(([d, k]) => { const ex = d * h * 0.55, ey = -h * k; s += `<path d="M0 0 Q${ex * 0.2} ${ey * 0.7} ${ex} ${ey}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;
    for (let i = 1; i < 9; i++) { const p = i / 9, px = lerp(0, ex, p * p) + ex * 0.2 * p * (1 - p) * 2, py = lerp(0, ey, p), l = 40 * (1 - p * 0.7);
      s += `<ellipse cx="${px - l * 0.5}" cy="${py}" rx="${l * 0.6}" ry="${l * 0.18}" transform="rotate(-25 ${px} ${py})" fill="${col}"/><ellipse cx="${px + l * 0.5}" cy="${py}" rx="${l * 0.6}" ry="${l * 0.18}" transform="rotate(25 ${px} ${py})" fill="${col}"/>`; } });
  return s + `</g>`; }

// ---------- 개미 (옆모습, 왼쪽을 봄). 원점 = 가슴 중심, 바닥은 y+150 ----------
// o: thick(다리 굵기 배수), sink(0~1 주저앉음), walk(걷기 속도), tubes(0~1 공기관), crack(0~1)
function ANT(x, y, sc, t, o = {}) { const th = o.thick || 1, sk = o.sink || 0, wk = o.walk ?? 1, C = o.col || AC;
  const by = 90 * sk + Math.sin(t * 6 * wk) * 3 * wk; let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
  s += `<ellipse cx="0" cy="152" rx="${230 + 30 * sk}" ry="18" fill="#000" opacity="0.3"/>`;
  const legs = [[-70, -90, -150], [-25, -20, -20], [20, 70, 120]];
  const legStr = (back) => legs.map(([hx, kx, fx], i) => { const ph = t * 6 * wk + i * 2.1 + (back ? Math.PI : 0), sw = Math.sin(ph) * 20 * wk, lift = Math.max(0, Math.cos(ph)) * 12 * wk;
    const kxx = hx + kx * 0.6 + sw * 0.5 + (back ? 18 : 0) - sk * (i - 1) * 30, kyy = -40 + by + sk * 70, fxx = hx + fx * 0.75 + sw + (back ? 22 : 0) + sk * (i - 1) * 40, fyy = 150 - lift;
    const col = back ? C.body2 : C.leg, w = 13 * th;
    let l = `<path d="M${hx} ${12 + by} L${kxx} ${kyy} L${fxx} ${fyy}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    l += `<circle cx="${kxx}" cy="${kyy}" r="${w * 0.62}" fill="${col}"/>`;
    if (o.crack > 0 && !back) l += `<path d="M${kxx - 14} ${kyy - 16} l10 12 l-8 6 l12 14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${o.crack}"/>` + `<circle cx="${kxx}" cy="${kyy}" r="${30 + 20 * o.crack}" fill="#ff4f5e" opacity="${0.35 * o.crack}" filter="url(#fb8)"/>`;
    return l; }).join('');
  s += legStr(true);
  s += `<g transform="translate(0 ${by})">`;
  // 배(뒤 큰 덩어리)
  s += `<ellipse cx="150" cy="-6" rx="104" ry="78" fill="${C.body}"/><path d="M150 -84 A104 78 0 0 1 150 72 Q210 0 150 -84Z" fill="${C.body2}" opacity="0.8"/><ellipse cx="120" cy="-46" rx="44" ry="16" fill="${C.hi}" opacity="0.7"/>`;
  [0, 1, 2].forEach(k => s += `<path d="M${105 + k * 38} -70 Q${118 + k * 38} -6 ${105 + k * 38} 62" fill="none" stroke="${C.body2}" stroke-width="5" opacity="0.6"/>`);
  // 허리 마디
  s += `<ellipse cx="48" cy="2" rx="22" ry="24" fill="${C.body2}"/>`;
  // 가슴
  s += `<ellipse cx="-30" cy="0" rx="74" ry="40" fill="${C.body}"/><path d="M-80 -24 Q-30 -46 30 -26" fill="none" stroke="${C.hi}" stroke-width="10" stroke-linecap="round" opacity="0.7"/>`;
  // 머리 + 더듬이 + 턱
  const hb = Math.sin(t * 3) * 3;
  s += `<g transform="rotate(${hb} -120 -10)"><ellipse cx="-150" cy="-22" rx="60" ry="52" fill="${C.body}"/><path d="M-150 -74 A60 52 0 0 0 -150 30 Q-200 -22 -150 -74Z" fill="${C.hi}" opacity="0.35"/>`;
  s += `<circle cx="-168" cy="-36" r="11" fill="${C.eye}"/><circle cx="-172" cy="-40" r="3.5" fill="#fff"/>`;
  s += `<path d="M-200 8 Q-232 18 -226 36 M-196 14 Q-214 34 -200 44" fill="none" stroke="${C.leg}" stroke-width="9" stroke-linecap="round"/>`;
  const aw = Math.sin(t * 4) * 8;
  s += `<path d="M-160 -70 L-176 -140 L${-236 + aw} ${-176 + aw * 0.5}" fill="none" stroke="${C.leg}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-138 -72 L-140 -146 L${-196 - aw} ${-196}" fill="none" stroke="${C.body2}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  // 공기관
  if (o.tubes > 0) s += tubes([[-30, 0, 70, 36], [150, -6, 96, 72], [-150, -22, 52, 44]], [[-60, 34], [-10, 34], [100, 60], [160, 66], [210, 40]], t, o.tubes, o.jam || 0);
  s += `</g>` + legStr(false);
  return s + `</g>`; }

// 공기관: 숨구멍(sp)에서 몸속으로 가지치는 관 + 흐르는 공기 점. k 보임 정도, jam 막힘(점이 멈추고 빨개짐)
function tubes(blobs, sp, t, k, jam = 0) { let s = `<g opacity="${k}">`;
  sp.forEach(([x, y], i) => { const R = rng(13 + i); const tx = x + (R() - 0.5) * 60, ty = y - 60 - R() * 40;
    s += `<path d="M${x} ${y} Q${x} ${y - 30} ${tx} ${ty}" fill="none" stroke="${AIR}" stroke-width="7" stroke-linecap="round"/>`;
    for (let b = 0; b < 3; b++) { const bx = tx + (R() - 0.5) * 90, by = ty - 10 - R() * 40; s += `<path d="M${tx} ${ty} Q${(tx + bx) / 2} ${ty - 10} ${bx} ${by}" fill="none" stroke="${AIR}" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>`; }
    for (let d = 0; d < 3; d++) { const p = jam > 0.5 ? 0.25 + d * 0.05 : ((t * 0.9 + d / 3 + i * 0.17) % 1); const px = lerp(x, tx, p), py = lerp(y, ty, p) - Math.sin(p * Math.PI) * 15;
      s += `<circle cx="${px}" cy="${py}" r="6" fill="${jam > 0.5 ? '#ff6b7a' : '#ffffff'}"/>`; }
    s += `<circle cx="${x}" cy="${y}" r="9" fill="#0b0f26" stroke="${AIR}" stroke-width="4"/>`; });
  return s + `</g>`; }

// ---------- 딱정벌레 (옆모습, 왼쪽을 봄). 원점=몸 중심, 바닥 y+110 ----------
function BEETLE(x, y, sc, t, o = {}) { const C = o.col || BC; let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
  s += `<ellipse cx="0" cy="112" rx="180" ry="14" fill="#000" opacity="0.3"/>`;
  const leg = (hx, kx, fx, i, back) => { const sw = Math.sin(t * 5 + i * 2 + (back ? 3 : 0)) * 8 * (o.walk ?? 1);
    return `<path d="M${hx} 30 L${hx + kx} 70 L${hx + fx + sw} 110" fill="none" stroke="${back ? C.body2 : C.leg}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`; };
  s += [[-70, -30, -70], [0, 10, 0], [60, 40, 90]].map(([a, b, c], i) => leg(a + 14, b, c + 20, i, true)).join('');
  s += `<path d="M-110 30 Q-110 -90 20 -96 Q150 -96 160 30 Z" fill="${C.body}"/><path d="M20 -96 Q150 -96 160 30 L90 30 Q120 -40 20 -96Z" fill="${C.body2}" opacity="0.7"/>`;
  s += `<path d="M-60 -70 Q20 -100 110 -64" fill="none" stroke="${C.hi}" stroke-width="12" stroke-linecap="round" opacity="0.7"/><path d="M24 -94 L24 30" stroke="${C.body2}" stroke-width="4"/>`;
  s += `<ellipse cx="-128" cy="6" rx="34" ry="34" fill="${C.body2}"/><ellipse cx="-168" cy="10" rx="30" ry="26" fill="${C.body}"/><circle cx="-180" cy="0" r="7" fill="#0b0f26"/>`;
  s += `<path d="M-194 12 Q-236 10 -240 -14 M-180 -20 L-200 -62 L-236 -74" fill="none" stroke="${C.leg}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (o.tubes > 0) { const k = o.tubes; s += `<g opacity="${Math.min(1, k * 1.5)}">`;
    for (let i = 0; i < 6; i++) { const bx = -80 + i * 42, top = -80 + Math.abs(i - 2.5) * 8; s += `<path d="M${bx} 26 L${bx} ${lerp(26, top, k)}" stroke="${AIR}" stroke-width="${4 + 6 * k}" stroke-linecap="round" opacity="0.9"/>`;
      s += `<path d="M${bx} ${lerp(26, top + 40, k)} l${16 * k} -${18 * k} M${bx} ${lerp(26, top + 60, k)} l-${14 * k} -${14 * k}" stroke="${AIR}" stroke-width="3" stroke-linecap="round"/>`; }
    s += `</g>`; }
  s += [[-70, -30, -70], [0, 10, 0], [60, 40, 90]].map(([a, b, c], i) => leg(a, b, c, i, false)).join('');
  return s + `</g>`; }

// ---------- 잠자리 (위에서 본 모습, 오른쪽을 향함) ----------
function DRAGON(x, y, sc, t, rot = 0) { const f = 0.55 + 0.45 * Math.abs(Math.sin(t * 22)); let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">`;
  s += `<ellipse cx="0" cy="40" rx="200" ry="30" fill="#000" opacity="0.0"/>`;
  const wing = (wx, dir, len, ang) => `<g transform="translate(${wx} 0) rotate(${ang * dir}) scale(1 ${dir * f})"><path d="M0 0 Q${len * 0.3} -70 ${len} -46 Q${len * 0.6} -10 0 0Z" fill="#cfefff" opacity="0.45" stroke="#bfe9ff" stroke-width="3"/>` +
    [0.25, 0.5, 0.75].map(p => `<path d="M${len * p * 0.5} -4 Q${len * p} -40 ${len * p * 1.1} -${46 + 10 * Math.sin(p * 3)}" fill="none" stroke="#9fd8ff" stroke-width="2" opacity="0.7"/>`).join('') + `</g>`;
  // 날개 4장 (몸 축 위아래로)
  s += `<g transform="translate(-10 0)"><path d="M0 0 Q90 -150 300 -170 Q170 -40 0 0Z" fill="#cfefff" opacity="${0.4 * f + 0.15}" stroke="#bfe9ff" stroke-width="3" transform="scale(1 ${f})"/><path d="M0 0 Q90 150 300 170 Q170 40 0 0Z" fill="#cfefff" opacity="${0.4 * f + 0.15}" stroke="#bfe9ff" stroke-width="3" transform="scale(1 ${f})"/></g>`;
  s += `<g transform="translate(-70 0)"><path d="M0 0 Q-60 -150 -260 -150 Q-150 -30 0 0Z" fill="#d8f2ff" opacity="${0.4 * f + 0.15}" stroke="#bfe9ff" stroke-width="3" transform="scale(1 ${f})"/><path d="M0 0 Q-60 150 -260 150 Q-150 30 0 0Z" fill="#d8f2ff" opacity="${0.4 * f + 0.15}" stroke="#bfe9ff" stroke-width="3" transform="scale(1 ${f})"/></g>`;
  // 꼬리(배) 마디
  for (let i = 0; i < 9; i++) s += `<ellipse cx="${-120 - i * 34}" cy="${Math.sin(t * 2 + i * 0.4) * 3}" rx="22" ry="${13 - i * 0.5}" fill="${i % 2 ? '#1f8fd8' : '#2fb3ff'}"/>`;
  s += `<ellipse cx="-40" cy="0" rx="70" ry="34" fill="#2fb3ff"/><ellipse cx="-40" cy="-10" rx="50" ry="12" fill="#8fe3ff" opacity="0.6"/>`;
  s += `<circle cx="44" cy="-20" r="28" fill="#2fd3b0"/><circle cx="44" cy="20" r="28" fill="#2fd3b0"/><circle cx="50" cy="-26" r="8" fill="#fff" opacity="0.7"/><circle cx="50" cy="14" r="8" fill="#fff" opacity="0.7"/>`;
  return s + `</g>`; }

function lungs(x, y, sc, k, cross) { let s = `<g transform="translate(${x} ${y}) scale(${sc * E.back(cl(k))})" opacity="${cl(k * 2)}">`;
  s += `<path d="M-10 -90 L-10 -20 Q-30 -10 -40 10" stroke="#ffb3c4" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M10 -90 L10 -20 Q30 -10 40 10" stroke="#ffb3c4" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M-20 -40 Q-110 -40 -110 60 Q-110 120 -40 110 Q-20 60 -20 -40Z" fill="${FC.pink}"/><path d="M20 -40 Q110 -40 110 60 Q110 120 40 110 Q20 60 20 -40Z" fill="#e04c8a"/>`;
  if (cross > 0) s += `<g opacity="${cross}"><path d="M-120 -110 L120 130 M120 -110 L-120 130" stroke="#ff4f5e" stroke-width="22" stroke-linecap="round"/></g>`;
  return s + `</g>`; }
function label(s, x, y, size, col = '#e8f2ff', op = 1) { return T(s, x, y, size, col, { stroke: '#0b0f26', sw: size * 0.16, op }); }
function cross(x, y, r, k) { return k <= 0 ? '' : `<g opacity="${k}" transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}" stroke="#ff4f5e" stroke-width="${r * 0.28}" stroke-linecap="round"/></g>`; }
function check(x, y, r, k) { return k <= 0 ? '' : `<g opacity="${k}" transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-r} 0 L${-r * 0.3} ${r * 0.7} L${r} ${-r * 0.7}" fill="none" stroke="#3fe0a0" stroke-width="${r * 0.28}" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
function pill(s, x, y, size, fill, k = 1, tc = '#0b0f26') { if (k <= 0) return ''; const w = textW(s, size) + size * 1.2; return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><rect x="${-w / 2}" y="${-size * 0.95}" width="${w}" height="${size * 1.45}" rx="${size * 0.72}" fill="${fill}"/>${T(s, 0, 0, size, tc)}</g>`; }

const SCN = {
  hook: (lt, t) => { const sk = E.inOut(pr(lt, 2.2, 3.4)) * 0.9;
    let s = F.space(t, 11, { stars: 120 }) + city(t, 7);
    s += F.glow(540, 900, 420, '#ff6b4a', 0.18 + 0.1 * Math.sin(t * 3));
    s += ANT(560, 900, 1.4, t, { walk: 1 - sk, sink: sk, crack: pr(lt, 2.4, 2.9) });
    // 작은 사람들 (크기 비교)
    s += F.person(110, 1040, 0.28, t, 'shock', { hairStyle: 'bob', shirt: FC.teal }) + F.person(190, 1045, 0.25, t, 'shock', { shirt: FC.orange });
    if (sk > 0.3) { const R = rng(3); for (let i = 0; i < 18; i++) { const a = R() * Math.PI, d = 60 + (lt - 2.6) * 220 * (0.5 + R()); s += `<circle cx="${560 + Math.cos(a) * d * 1.6 - 60}" cy="${1100 - Math.sin(a) * d * 0.4}" r="${14 + R() * 20}" fill="#9aa5c6" opacity="${0.5 * (1 - pr(lt, 2.6, 5))}"/>`; } }
    s += F.bigNum('×200', 860, 600, 130, lt, 0.4);
    return s; },
  belief: (lt, t) => { const lift = Math.sin(t * 3) * 10;
    let s = F.lab(t, 5);
    // 작은 개미가 큰 짐(잎)을 들고 있음
    s += `<g transform="translate(360 ${740 + lift})"><path d="M-170 0 Q0 -120 170 0 Q0 80 -170 0Z" fill="#3fbf85"/><path d="M-170 0 Q0 -20 170 0" stroke="#2f9e6c" stroke-width="8" fill="none"/>${[-100, -40, 30, 100].map(x => `<path d="M${x} -6 l30 -40 M${x} -4 l30 30" stroke="#2f9e6c" stroke-width="5"/>`).join('')}</g>`;
    s += `<g transform="translate(380 ${830 + lift}) rotate(-8)"><path d="M-30 0 L-80 -60 M30 0 L60 -66" stroke="${AC.leg}" stroke-width="14" stroke-linecap="round"/></g>`;
    s += ANT(380, 920, 0.75, t, { walk: 0.2 });
    s += label('작은 몸, 센 힘', 380, 1100, 56, FC.yel, pr(lt, 0.4, 0.8));
    // 사람 크기로 커지면 무적? (오른쪽, 반짝이는 그림자)
    const k = pr(lt, at('belief', 2) - at('belief', 0) - 0.2, at('belief', 2) - at('belief', 0) + 0.4);
    s += `<g opacity="${k}">${F.glow(820, 760, 220, FC.yel, 0.35)}${ANT(830, 820, 0.95 + 0.15 * E.back(k), t, { walk: 0, col: { body: '#ffd27a', body2: '#e8b04a', hi: '#fff3c4', leg: '#b8862f', eye: '#1b1020' } })}${pill('무적?', 830, 560, 60, FC.yel, k)}</g>`;
    return s; },
  but: (lt, t) => `<rect width="1080" height="1920" fill="#1f4fd8"/>` + F.glow(540, 900, 400, '#5fd0ff', 0.4) + T('그런데 말이죠,', 540, 960, 120, '#fff', { stroke: '#0b0f26', sw: 14, op: cl(lt * 4) }),
  galileo: (lt, t) => { const g = at('galileo', 1) - at('galileo', 0), op = E.out(pr(lt, g - 0.1, g + 0.8));
    let s = F.lab(t, 9) + F.glow(540, 820, 380, FC.yel, 0.2);
    s += F.bigNum('1638년', 540, 520, 150, lt, 0.05);
    // 펼친 책 + 뼈 그림 (작은 뼈 vs 굵은 뼈)
    s += `<g transform="translate(540 900) scale(${0.9 + 0.1 * E.out(pr(lt, 0, 0.6))})"><path d="M-380 -170 Q-190 -200 0 -160 L0 220 Q-190 180 -380 210Z" fill="#f3e7c9"/><path d="M380 -170 Q190 -200 0 -160 L0 220 Q190 180 380 210Z" fill="#e6d6b0"/><path d="M0 -160 L0 220" stroke="#c4ad7e" stroke-width="6"/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M-330 ${-110 + i * 24} L-60 ${-114 + i * 24}" stroke="#bda67a" stroke-width="5" opacity="0.6"/>`;
    s += `<g opacity="${op}"><g transform="translate(-200 110)"><path d="M-110 0 L110 0" stroke="#6b5a3a" stroke-width="12" stroke-linecap="round"/><circle cx="-112" cy="-8" r="11" fill="#6b5a3a"/><circle cx="-112" cy="8" r="11" fill="#6b5a3a"/><circle cx="112" cy="-8" r="11" fill="#6b5a3a"/><circle cx="112" cy="8" r="11" fill="#6b5a3a"/></g>`;
    s += `<g transform="translate(190 30)"><path d="M-140 0 L140 0" stroke="#6b5a3a" stroke-width="56" stroke-linecap="round"/><circle cx="-150" cy="-30" r="42" fill="#6b5a3a"/><circle cx="-150" cy="30" r="42" fill="#6b5a3a"/><circle cx="150" cy="-30" r="42" fill="#6b5a3a"/><circle cx="150" cy="30" r="42" fill="#6b5a3a"/></g>`;
    s += T('작은 동물', -200, 180, 34, '#6b5a3a') + T('큰 동물', 190, 150, 34, '#6b5a3a') + `</g></g>`;
    return s; },
  scale: (lt, t) => { const c2 = CU('x40k') - at('scale', 0), c3 = CU('x8m') - at('scale', 0), b = at('scale', 1) - at('scale', 0);
    let s = F.lab(t, 12);
    const ph1 = 1 - pr(lt, c2 - 0.3, c2);
    if (ph1 > 0) { s += `<g opacity="${ph1}">`;
      // 왼쪽: 다리 단면 (면적 → 제곱)
      const k1 = E.inOut(pr(lt, 0.3, 1.6)), r = lerp(60, 140, k1);
      s += label('다리 단면적', 290, 520, 50, '#cfe6ff') + `<rect x="${290 - 170}" y="${560}" width="340" height="340" rx="30" fill="#ffffff" opacity="0.06"/>`;
      s += `<circle cx="290" cy="730" r="${r}" fill="${FC.orange}"/><circle cx="290" cy="730" r="${r * 0.75}" fill="${FC.coral}" opacity="0.6"/>` + label('힘', 290, 748, 54, '#fff');
      s += label(`×${Math.round(lerp(1, 4, k1))}`, 290, 980, 64, FC.yel);
      // 오른쪽: 부피 (세제곱)
      const k2 = E.inOut(pr(lt, b, b + 1.4)); s += label('몸 부피', 790, 520, 50, '#cfe6ff', pr(lt, b - 0.2, b + 0.2)) + `<rect x="620" y="560" width="340" height="340" rx="30" fill="#ffffff" opacity="${0.06 * pr(lt, b - 0.2, b + 0.2)}"/>`;
      const n = k2 > 0.02 ? 2 : 1, sz = 70;
      for (let zz = 0; zz < n; zz++) for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) { const idx = zz * 4 + yy * 2 + xx; const kk = idx === 0 ? pr(lt, b - 0.2, b + 0.2) : pr(k2, idx / 8, idx / 8 + 0.3); if (kk <= 0) continue;
        const cx = 740 + xx * sz + zz * 30, cy = 800 - yy * sz - zz * 30; s += `<g opacity="${kk}"><path d="M${cx} ${cy} l${sz} 0 l0 ${-sz} l${-sz} 0Z" fill="${FC.blue}"/><path d="M${cx} ${cy - sz} l30 -30 l${sz} 0 l-30 30Z" fill="${FC.sky}"/><path d="M${cx + sz} ${cy} l30 -30 l0 ${-sz} l-30 30Z" fill="#2a5fc8"/></g>`; }
      s += label(`×${Math.round(lerp(1, 8, k2))}`, 790, 980, 64, FC.yel, pr(lt, b, b + 0.3));
      s += label('2배 키우면', 540, 1090, 44, '#9fd8ff', pr(lt, 0.4, 0.8)) + `</g>`; }
    if (lt > c2 - 0.3) { const k = pr(lt, c2 - 0.3, c2 + 0.1);
      s += `<g opacity="${k}">` + label('200배 키우면', 540, 470, 56, '#cfe6ff');
      const hb = E.out(pr(lt, c2, c2 + 1.2)), hw = E.out(pr(lt, c3, c3 + 1.4));
      s += `<rect x="190" y="${1100 - 40 * hb}" width="230" height="${40 * hb + 2}" rx="14" fill="${FC.orange}"/>` + label('다리 힘', 305, 1160, 44, '#ffcfb8');
      s += label('×' + count(lt, c2, c2 + 1.2, 0, 40000), 305, 1020 - 40 * hb, 62, FC.yel);
      s += `<rect x="640" y="${1100 - 520 * hw}" width="230" height="${520 * hw + 2}" rx="14" fill="${FC.blue}"/><rect x="640" y="${1100 - 520 * hw}" width="230" height="24" rx="12" fill="${FC.sky}"/>` + label('몸무게', 755, 1160, 44, '#cfe6ff');
      s += label('×' + count(lt, c3, c3 + 1.4, 0, 8000000), 755, 1060 - 520 * hw - 20, 62, FC.yel, pr(lt, c3, c3 + 0.2));
      s += `<path d="M150 1100 L930 1100" stroke="#cfe6ff" stroke-width="4" opacity="0.6"/></g>`; }
    return s; },
  crack: (lt, t) => { const sk = E.inOut(pr(lt, 0.6, 2.2)) * 0.8;
    let s = F.space(t, 21, { stars: 90 }) + city(t, 9, 0.8);
    for (let i = 0; i < 3; i++) { const y0 = 520 + ((lt * 300 + i * 90) % 260); s += F.arrow(400 + i * 140, y0 - 140, 400 + i * 140, y0, 1, '#ff6b7a'); }
    s += ANT(560, 900, 1.4, t, { walk: 0, sink: sk, crack: pr(lt, 1.0, 1.5) });
    s += F.bigNum('짐 ×200', 540, 430, 110, lt, 0.2, '#ff8a8a');
    if (lt > 1.0) s += `<rect width="1080" height="1920" fill="#ff4f5e" opacity="${0.18 * (1 - pr(lt, 1.0, 1.5))}"/>`;
    return s; },
  thick: (lt, t) => { const th = lerp(1, 3.2, E.out(pr(lt, 0.3, 1.6)));
    let s = F.lab(t, 14) + ground(1110);
    s += ANT(540, 900, 1.3, t, { walk: 0.3, thick: th });
    s += [[420, 1080], [640, 1080]].map(([x, y]) => F.arrow(x - 90, y, x - 20, y, pr(lt, 0.3, 0.9), FC.yel) + F.arrow(x + 110, y, x + 40, y, pr(lt, 0.3, 0.9), FC.yel)).join('');
    s += pill('다리 굵게', 540, 560, 64, FC.yel, pr(lt, 0.2, 0.6));
    s += T('?', 540 + Math.sin(t * 3) * 6, 800, 160, FC.sky, { stroke: '#0b0f26', sw: 14, op: pr(lt, 1.6, 2.0) });
    return s; },
  breath: (lt, t) => { const l1 = CU('lungs') - at('breath', 0), l2 = CU('tubes') - at('breath', 0);
    let s = F.lab(t, 16);
    // 숨 막힘: 처음엔 개미가 헐떡임
    const pant = 1 - pr(lt, l1 - 0.2, l1 + 0.2);
    s += lungs(250, 620, 1.1, pr(lt, l1, l1 + 0.4), pr(lt, l1 + 0.6, l1 + 1.0)) + label('폐', 250, 820, 54, '#ffd0dd', pr(lt, l1, l1 + 0.4));
    s += ANT(600, 900, 1.1, t, { walk: 0.15, tubes: pr(lt, l2 - 0.2, l2 + 0.6) });
    s += label('숨구멍 → 가는 관', 700, 640, 52, AIR, pr(lt, l2 + 0.2, l2 + 0.7));
    if (pant > 0) { for (let i = 0; i < 3; i++) { const p = (t * 1.2 + i / 3) % 1; s += `<circle cx="${330 - p * 80}" cy="${930 - p * 120}" r="${10 + p * 20}" fill="none" stroke="#cfe6ff" stroke-width="5" opacity="${pant * (1 - p)}"/>`; }
      s += pill('헉헉', 300, 760, 56, '#ff8a8a', pant * pr(lt, 0.2, 0.5)); }
    return s; },
  xray: (lt, t) => { const ar = at('xray', 1) - at('xray', 0), bg = CU('big') - at('xray', 0), sp = CU('space') - at('xray', 0);
    let s = `<rect width="1080" height="1920" fill="#060b24"/>`; for (let x = 0; x <= 1080; x += 60) s += `<path d="M${x} 0 L${x} 1920" stroke="#16306a" stroke-width="2" opacity="0.5"/>`;
    for (let y = 0; y <= 1920; y += 60) s += `<path d="M0 ${y} L1080 ${y}" stroke="#16306a" stroke-width="2" opacity="0.5"/>`;
    s += F.bigNum('2007년', 540, 470, 110, lt, 0.05);
    s += pill('미국 아르곤 국립연구소', 540, 590, 46, FC.sky, pr(lt, ar - 0.1, ar + 0.3));
    // 엑스선 스캐너 빔
    const bx = 100 + ((lt * 380) % 900);
    s += `<g opacity="${pr(lt, ar + 1.2, ar + 1.6)}"><rect x="${bx - 30}" y="680" width="60" height="440" fill="${AIR}" opacity="0.18" filter="url(#fb8)"/><path d="M${bx} 680 L${bx} 1120" stroke="${AIR}" stroke-width="5"/><rect x="${bx - 40}" y="660" width="80" height="26" rx="8" fill="#cfe6ff"/></g>`;
    // 딱정벌레 4종
    const sizes = [0.28, 0.42, 0.62, 0.9], xs = [150, 330, 560, 850], tube = [0.25, 0.4, 0.65, 1];
    sizes.forEach((sc, i) => { const k = pr(lt, ar + 1.2 + i * 0.25, ar + 1.6 + i * 0.25); if (k <= 0) return;
      const hi = i === 3 ? pr(lt, bg, bg + 0.4) : 0;
      s += `<g opacity="${k}">` + (hi > 0 ? F.glow(xs[i], 1010, 200, FC.yel, 0.3 * hi) : '') + BEETLE(xs[i], 1110 - 110 * sc, sc, t, { walk: 0, tubes: pr(lt, sp - 0.1, sp + 1.2) * tube[i] }) + `</g>`; });
    s += label('작은 종', 150, 1360, 40, '#9fd8ff', pr(lt, ar + 1.4, ar + 1.8)) + label('큰 종', 850, 1360, 40, '#9fd8ff', pr(lt, ar + 1.4, ar + 1.8));
    s += F.arrow(240, 1340, 760, 1340, pr(lt, bg, bg + 0.6), FC.yel);
    s += label('공기관 비율 ↑', 540, 820, 52, AIR, pr(lt, sp + 0.4, sp + 0.9));
    return s; },
  limit: (lt, t) => { const c = CU('calc') - at('limit', 0), lm = CU('lim') - at('limit', 0);
    let s = F.lab(t, 18);
    const ph1 = 1 - pr(lt, c - 0.2, c + 0.2);
    if (ph1 > 0) { s += `<g opacity="${ph1}">`;
      // 확대한 다리 관절: 모래시계 모양 좁은 길목
      s += `<path d="M120 620 L460 620 Q520 620 540 760 Q560 620 620 620 L960 620 L960 900 L620 900 Q560 900 540 780 Q520 900 460 900 L120 900Z" fill="${BC.body}"/>`;
      s += `<path d="M120 620 L460 620 Q520 620 540 760 Q560 620 620 620 L960 620" fill="none" stroke="${BC.hi}" stroke-width="8"/>`;
      s += `<path d="M140 760 L500 760 Q540 760 580 760 L940 760" stroke="#0b3a2c" stroke-width="${70}" stroke-linecap="round" opacity="0.6"/>`;
      s += `<path d="M140 760 L480 760" stroke="${AIR}" stroke-width="44" stroke-linecap="round" opacity="0.5"/><path d="M500 760 L580 760" stroke="${AIR}" stroke-width="12" stroke-linecap="round" opacity="0.8"/><path d="M600 760 L940 760" stroke="${AIR}" stroke-width="44" stroke-linecap="round" opacity="0.18"/>`;
      for (let i = 0; i < 14; i++) { const p = ((t * 0.5 + i / 14) % 1), x = lerp(150, 520, Math.min(1, p * 1.25)), jam = x > 470; s += `<circle cx="${jam ? 470 + (i % 4) * 8 : x}" cy="${760 + ((i * 37) % 30) - 15}" r="11" fill="${jam ? '#ff6b7a' : '#fff'}"/>`; }
      s += label('다리 속 좁은 길목', 540, 560, 52, '#cfe6ff') + pill('병목', 540, 1000, 60, '#ff6b7a', pr(lt, 0.8, 1.2), '#fff');
      s += label('몸통 쪽', 260, 960, 38, '#9fd8ff') + label('다리 끝', 820, 960, 38, '#9fd8ff') + `</g>`; }
    if (lt > c - 0.2) { const k = pr(lt, c - 0.2, c + 0.3);
      s += `<g opacity="${k}">` + ground(1110);
      // 더 큰 딱정벌레(점선 실루엣) = 불가능
      const big = pr(lt, lm + 0.6, lm + 1.2);
      s += `<g opacity="${big}"><g transform="translate(560 830) scale(1.7)"><path d="M-110 30 Q-110 -90 20 -96 Q150 -96 160 30 Z" fill="none" stroke="#ff6b7a" stroke-width="5" stroke-dasharray="14 10"/><ellipse cx="-150" cy="10" rx="48" ry="40" fill="none" stroke="#ff6b7a" stroke-width="5" stroke-dasharray="14 10"/></g>${cross(560, 690, 70, big)}</g>`;
      s += BEETLE(560, 1000, 1.0, t, { walk: 0.4, tubes: 0.9 });
      // 키 재는 자
      s += `<path d="M190 1110 L190 870 M170 870 L210 870 M170 1110 L210 1110" stroke="${FC.yel}" stroke-width="6"/>` + label('한계', 190, 840, 50, FC.yel, pr(lt, lm, lm + 0.4));
      s += pill('지금 가장 큰 딱정벌레', 540, 520, 50, FC.yel, pr(lt, lm, lm + 0.4)) + `</g>`; }
    return s; },
  oxygen: (lt, t) => { const r1 = CU('real') - at('oxygen', 0), y3 = CU('y3') - at('oxygen', 0);
    let s = '';
    const ph1 = 1 - pr(lt, r1 - 0.2, r1 + 0.3);
    if (ph1 > 0) { s += `<g opacity="${ph1}">` + F.lab(t, 21);
      // 산소 계기판
      const v = 0.21 + 0.2 * E.inOut(pr(lt, 0.5, 1.6)), a = -Math.PI + v / 0.5 * Math.PI;
      s += `<g transform="translate(540 900)"><path d="M-300 0 A300 300 0 0 1 300 0" fill="none" stroke="#2a3f7a" stroke-width="50"/><path d="M-300 0 A300 300 0 0 1 ${300 * Math.cos(a)} ${300 * Math.sin(a)}" fill="none" stroke="${FC.teal}" stroke-width="50"/>`;
      s += `<path d="M0 0 L${250 * Math.cos(a)} ${250 * Math.sin(a)}" stroke="#fff" stroke-width="14" stroke-linecap="round"/><circle r="28" fill="#fff"/>` + T('O₂', 0, 120, 90, AIR, { stroke: '#0b0f26', sw: 10 });
      const a21 = -Math.PI + 0.42 * Math.PI; s += `<path d="M${270 * Math.cos(a21)} ${270 * Math.sin(a21)} L${360 * Math.cos(a21)} ${360 * Math.sin(a21)}" stroke="${FC.yel}" stroke-width="8"/>` + T('지금 21%', 380 * Math.cos(a21) - 40, 380 * Math.sin(a21) - 10, 44, FC.yel, { stroke: '#0b0f26', sw: 7 }) + `</g>`;
      for (let i = 0; i < 12; i++) { const p = (t * 0.4 + i / 12) % 1; s += `<circle cx="${140 + (i * 83) % 800}" cy="${1150 - p * 700}" r="${10 + (i % 3) * 6}" fill="none" stroke="${AIR}" stroke-width="4" opacity="${0.6 * (1 - p)}"/>`; }
      s += `</g>`; }
    if (lt > r1 - 0.2) { const k = pr(lt, r1 - 0.2, r1 + 0.3);
      s += `<g opacity="${k}">` + forest(t);
      for (let i = 0; i < 16; i++) { const p = (t * 0.35 + i / 16) % 1; s += `<circle cx="${80 + (i * 67) % 920}" cy="${1100 - p * 700}" r="${8 + (i % 3) * 6}" fill="none" stroke="${AIR}" stroke-width="4" opacity="${0.55 * (1 - p)}"/>`; }
      s += F.bigNum('약 3억 년 전', 540, 560, 110, lt, y3);
      s += pill('산소가 훨씬 많던 시절', 540, 700, 48, FC.teal, pr(lt, y3 + 1.2, y3 + 1.6)) + `</g>`; }
    return s; },
  dragon: (lt, t) => { const fx = lerp(1300, 730, E.out(pr(lt, 0, 1.6))) + Math.sin(t * 1.5) * 16, fy = 610 + Math.sin(t * 2.2) * 20;
    let s = forest(t, { seed: 44 });
    s += F.person(160, 900, 0.9, t, 'shock', { hairStyle: 'bun', shirt: FC.orange, coat: '#3a7bff', coat2: '#2a5fc8' });
    s += DRAGON(fx, fy, 1.0, t, -4);
    const k = pr(lt, 1.6, 2.1);
    s += `<g opacity="${k}"><path d="M${fx - 40} ${fy - 175} L${fx - 40} ${fy + 175}" stroke="${FC.yel}" stroke-width="6" stroke-dasharray="12 10"/><path d="M${fx - 60} ${fy - 175} L${fx - 20} ${fy - 175} M${fx - 60} ${fy + 175} L${fx - 20} ${fy + 175}" stroke="${FC.yel}" stroke-width="6"/></g>`;
    s += F.bigNum('60cm+', 640, 1040, 120, lt, 1.7);
    return s; },
  outro: (lt, t) => { const b = CU('breathe') - at('outro', 0);
    let s = F.lab(t, 25) + ground(1110);
    s += ANT(540, 920, 1.15, t, { walk: 0.4, tubes: 1 });
    s += `<g transform="translate(290 500)">${pill('근육', 0, 0, 70, FC.orange, pr(lt, 0.1, 0.5))}${cross(0, -20, 50, pr(lt, 0.9, 1.3))}</g>`;
    s += `<g transform="translate(790 500)">${F.glow(0, -20, 160, AIR, 0.35 * pr(lt, b, b + 0.4))}${pill('숨', 0, 0, 80, AIR, pr(lt, b, b + 0.4))}${check(0, -150, 60, pr(lt, b + 0.3, b + 0.7))}</g>`;
    return s; },
  ask: (lt, t) => { let s = forest(t, { seed: 52 });
    s += DRAGON(lerp(-300, 1400, (lt / 4.0)), 980 + Math.sin(t * 2) * 30, 0.7, t, 2);
    const k = pr(lt, 0.3, 0.7);
    s += `<g opacity="${k}" transform="translate(540 680) scale(${0.9 + 0.1 * E.back(k)})"><rect x="-430" y="-150" width="860" height="300" rx="44" fill="#0b0f26" opacity="0.78"/><rect x="-430" y="-150" width="860" height="300" rx="44" fill="none" stroke="${FC.yel}" stroke-width="5"/>`;
    s += T('거대 잠자리 시대,', 0, -50, 66, '#fff') + `</g>`;
    s += `<g opacity="${k}">${pill('가 본다', 360, 780, 56, FC.teal, pr(lt, 0.8, 1.1))}${pill('안 간다', 720, 780, 56, '#ff8a8a', pr(lt, 1.1, 1.4))}</g>`;
    return s; },
};
