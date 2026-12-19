// 끓는 물 개구리, 진짜 끝까지 모를까? — 모던 플랫 벡터(과학 what-if)
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '끓는 물 개구리의 진실';
const TOPIC = '천천히 데우면 개구리는 모를까?';
const SOURCE = '출처: 골츠(1869), 허치슨(오클라호마대), 패스트 컴퍼니(1995), 존스홉킨스대 출판부';
const TAGS = { myth: '끓는 물 개구리 이야기', lecture: '단골 비유', but: '', shake: '진짜 실험 결과', okla: '오클라호마대 실험', jump: '결과', harvard: '하버드대 생물학자',
  origin: '이야기의 시작', goltz: '1869년 독일', normal: '개구리 A', still: '개구리 B', why: '두 개구리', reveal: '개구리 B의 정체', twist: '끓는 물 개구리', ask: '' };
const MASCOT = { hook: 'shock', myth: 'think', lecture: 'idle', but: 'shock', shake: 'point', okla: 'point', jump: 'shock', harvard: 'point', origin: 'think', goltz: 'point',
  normal: 'shock', still: 'think', why: 'think', reveal: 'shock', twist: 'point', ask: 'think' };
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
const SCI = { coat: '#eef2fb', coat2: '#c9d2e8', shirt: '#2fd3b0', hair: '#5a3a2a', hairStyle: 'short', glasses: true };
const SCI2 = { coat: '#eef2fb', coat2: '#c9d2e8', shirt: '#ff5f9e', hair: '#2b2f4a', hairStyle: 'bob' };

// ---------- 개구리(정면 플랫). 원점=몸 중심. pose: sit|jump|struggle|still|busy ----------
function FROG(x, y, sc, t, pose = 'sit', o = {}) {
  const gr = o.col || '#7fd36a', gr2 = o.col2 || '#4fae55', bel = '#e6f7c8';
  const wig = pose === 'struggle' ? Math.sin(t * 22) * 9 : pose === 'busy' ? Math.sin(t * 9) * 4 : 0;
  const hop = pose === 'busy' ? -Math.abs(Math.sin(t * 7)) * 18 : 0;
  const br = pose === 'still' ? 1 : 1 + Math.sin(t * 2.4) * 0.015;
  let s = `<g transform="translate(${x} ${y + hop}) rotate(${(o.rot || 0) + wig}) scale(${sc * br} ${sc})">`;
  if (!o.noShadow) s += `<ellipse cx="0" cy="120" rx="170" ry="20" fill="#000" opacity="0.22"/>`;
  // 뒷다리
  if (pose === 'jump') {
    s += `<path d="M-110 60 Q-170 180 -150 300" fill="none" stroke="${gr2}" stroke-width="46" stroke-linecap="round"/><path d="M110 60 Q170 180 150 300" fill="none" stroke="${gr2}" stroke-width="46" stroke-linecap="round"/>`;
    s += `<ellipse cx="-160" cy="318" rx="48" ry="18" fill="${gr}"/><ellipse cx="160" cy="318" rx="48" ry="18" fill="${gr}"/>`;
  } else {
    s += `<ellipse cx="-138" cy="62" rx="74" ry="50" fill="${gr2}"/><ellipse cx="138" cy="62" rx="74" ry="50" fill="${gr2}"/>`;
    s += `<ellipse cx="-176" cy="108" rx="54" ry="18" fill="${gr}"/><ellipse cx="176" cy="108" rx="54" ry="18" fill="${gr}"/>`;
  }
  // 몸
  s += `<ellipse cx="0" cy="10" rx="150" ry="112" fill="${gr}"/><path d="M40 -98 Q150 -80 150 10 Q150 100 60 120 Q120 20 40 -98Z" fill="${gr2}" opacity="0.55"/>`;
  s += `<ellipse cx="0" cy="48" rx="92" ry="66" fill="${bel}"/>`;
  // 앞다리
  if (pose === 'struggle' || pose === 'jump') {
    const a = pose === 'struggle' ? Math.sin(t * 22) * 14 : 0;
    s += `<path d="M-90 20 Q-170 -40 ${-190 + a} -130" fill="none" stroke="${gr2}" stroke-width="30" stroke-linecap="round"/><path d="M90 20 Q170 -40 ${190 - a} -130" fill="none" stroke="${gr2}" stroke-width="30" stroke-linecap="round"/>`;
    s += `<circle cx="${-192 + a}" cy="-138" r="20" fill="${gr}"/><circle cx="${192 - a}" cy="-138" r="20" fill="${gr}"/>`;
  } else s += `<path d="M-74 70 L-84 116" stroke="${gr2}" stroke-width="28" stroke-linecap="round"/><path d="M74 70 L84 116" stroke="${gr2}" stroke-width="28" stroke-linecap="round"/><ellipse cx="-88" cy="120" rx="30" ry="12" fill="${gr}"/><ellipse cx="88" cy="120" rx="30" ry="12" fill="${gr}"/>`;
  // 눈
  const shut = pose === 'still' || (t % 3.1) < 0.12, wide = pose === 'struggle' || pose === 'jump';
  [-72, 72].forEach(ex => {
    s += `<circle cx="${ex}" cy="-92" r="52" fill="${gr}"/>`;
    s += shut ? `<path d="M${ex - 26} -92 Q${ex} -76 ${ex + 26} -92" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`
      : `<circle cx="${ex}" cy="-94" r="34" fill="#fff"/><circle cx="${ex + (o.look || 0)}" cy="-92" r="${wide ? 12 : 17}" fill="${INK}"/><circle cx="${ex + (o.look || 0) - 6}" cy="-99" r="5" fill="#fff"/>`;
  });
  // 입·볼
  s += wide ? `<ellipse cx="0" cy="-20" rx="26" ry="18" fill="#7a2f3a"/>` : `<path d="M-46 -26 Q0 2 46 -26" fill="none" stroke="#2f6a3a" stroke-width="7" stroke-linecap="round"/>`;
  s += `<ellipse cx="-96" cy="-30" rx="18" ry="10" fill="#ff8aa0" opacity="0.55"/><ellipse cx="96" cy="-30" rx="18" ry="10" fill="#ff8aa0" opacity="0.55"/>`;
  if (pose === 'struggle') [[-170, -40], [175, -60]].forEach(([a, b], i) => { const d = (t * 2 + i * .5) % 1; s += `<path d="M${a} ${b + d * 40} q-10 18 0 26 q10 -8 0 -26Z" fill="#9fe0ff" opacity="${1 - d}"/>`; });
  return s + `</g>`;
}
// 뇌 아이콘 (원점 중심)
function BRAIN(x, y, sc, k = 1) { if (k <= 0) return ''; return `<g transform="translate(${x} ${y}) scale(${sc * k})"><path d="M-70 10 Q-90 -40 -50 -60 Q-40 -90 0 -80 Q40 -92 54 -60 Q92 -46 76 6 Q90 44 50 56 Q20 76 -10 60 Q-50 72 -66 46 Q-92 34 -70 10Z" fill="#ff9bb8"/><path d="M0 -80 Q-10 -20 6 60 M-50 -60 Q-30 -30 -50 0 Q-30 20 -40 46 M54 -60 Q30 -30 50 0 Q34 24 46 50" fill="none" stroke="#d9607f" stroke-width="7" stroke-linecap="round"/></g>`; }
// 유리 냄비 + 불 (x=가운데, y=바닥, w,h). heat 0~1. inner: 개구리 등 안에 넣을 SVG
function POT(x, y, w, h, t, heat, inner = '', o = {}) {
  const wl = y - h * (o.level || 0.62), wc = mixc('#4fc3ff', '#ffb070', heat * heat); let s = '';
  // 가스불
  if (o.fire !== false) { s += `<rect x="${x - w * 0.62}" y="${y + 10}" width="${w * 1.24}" height="40" rx="14" fill="#2b3566"/><rect x="${x - w * 0.5}" y="${y + 50}" width="${w}" height="120" rx="10" fill="#1f2750"/>`;
    const fs = 0.4 + heat * 0.9; for (let i = 0; i < 7; i++) { const fx = x - w * 0.36 + i * w * 0.12, fh = (34 + 22 * Math.sin(t * 13 + i * 2)) * fs;
      s += `<path d="M${fx - 14} ${y + 12} Q${fx} ${y + 12 - fh * 2} ${fx + 14} ${y + 12}Z" fill="${FC.sky}" opacity="0.9"/><path d="M${fx - 7} ${y + 12} Q${fx} ${y + 12 - fh} ${fx + 7} ${y + 12}Z" fill="#fff" opacity="0.8"/>`; }
    s += F.glow(x, y + 10, w * 0.4, FC.sky, 0.25 + heat * 0.3); }
  // 물(뒤)
  s += `<rect x="${x - w / 2 + 10}" y="${wl}" width="${w - 20}" height="${y - wl - 8}" rx="26" fill="${wc}" opacity="0.6"/>`;
  s += inner;
  // 물(앞, 반투명) + 수면
  s += `<rect x="${x - w / 2 + 10}" y="${wl}" width="${w - 20}" height="${y - wl - 8}" rx="26" fill="${wc}" opacity="0.22"/>`;
  let d = `M${x - w / 2 + 12} ${wl}`; for (let i = 0; i <= 20; i++) d += ` L${x - w / 2 + 12 + i * (w - 24) / 20} ${wl + Math.sin(t * 4 + i * 0.9) * (3 + heat * 8)}`;
  s += `<path d="${d}" fill="none" stroke="#dff4ff" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`;
  // 거품
  const R = rng(3); for (let i = 0; i < Math.round(heat * 26); i++) { const bx = x - w * 0.42 + R() * w * 0.84, sp = 60 + R() * 120, ph = (t * sp / (y - wl) + R()) % 1, by = y - 20 - ph * (y - wl - 30);
    s += `<circle cx="${bx + Math.sin(t * 5 + i) * 5}" cy="${by}" r="${5 + R() * 9}" fill="none" stroke="#fff" stroke-width="4" opacity="${0.75 * (1 - ph * 0.5)}"/>`; }
  // 유리 냄비 몸
  s += `<path d="M${x - w / 2} ${y - h} L${x - w / 2} ${y - 30} Q${x - w / 2} ${y} ${x - w / 2 + 30} ${y} L${x + w / 2 - 30} ${y} Q${x + w / 2} ${y} ${x + w / 2} ${y - 30} L${x + w / 2} ${y - h}" fill="none" stroke="#dff4ff" stroke-width="12" stroke-linejoin="round" opacity="0.9"/>`;
  s += `<rect x="${x - w / 2 - 18}" y="${y - h - 12}" width="${w + 36}" height="22" rx="11" fill="#dff4ff" opacity="0.95"/>`;
  s += `<rect x="${x - w / 2 - 70}" y="${y - h + 40}" width="74" height="26" rx="13" fill="#2b3566"/><rect x="${x + w / 2 - 4}" y="${y - h + 40}" width="74" height="26" rx="13" fill="#2b3566"/>`;
  s += `<path d="M${x - w / 2 + 30} ${y - h + 40} L${x - w / 2 + 30} ${y - 60}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.35"/>`;
  // 김
  for (let i = 0; i < 4; i++) { const sx = x - w * 0.3 + i * w * 0.2, ph = (t * 0.5 + i * 0.27) % 1;
    s += `<path d="M${sx} ${y - h - 30 - ph * 160} q30 -40 0 -80 q-30 -40 0 -80" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="${heat * 0.5 * Math.sin(ph * Math.PI)}"/>`; }
  return s;
}
// 온도계 (x=가운데, y=전구 중심), v °C, max
function THERMO(x, y, sc, v, max = 40, o = {}) { const H = 420, f = cl(v / max) * (H - 40);
  let s = `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-34" y="${-H - 10}" width="68" height="${H + 20}" rx="34" fill="#eef2fb"/><circle cx="0" cy="20" r="56" fill="#eef2fb"/>`;
  s += `<rect x="-16" y="${-f - 10}" width="32" height="${f + 30}" rx="16" fill="${FC.pink}"/><circle cx="0" cy="20" r="40" fill="${FC.pink}"/>`;
  for (let i = 1; i < 8; i++) s += `<path d="M18 ${-i * (H - 40) / 8} L34 ${-i * (H - 40) / 8}" stroke="#8a95b5" stroke-width="5"/>`;
  if (!o.noLabel) s += label(`${Math.round(v)}°C`, 0, -H - 46, 62, FC.yel);
  return s + `</g>`; }
// 실험실 비커 (원점=바닥 가운데)
function BEAKER(x, y, w, h, t, heat, inner = '') { return POT(x, y, w, h, t, heat, inner, { level: 0.7 }); }
// 말풍선
function BUBBLE(x, y, w, h, txt, size, k, tail = 'left') { if (k <= 0) return ''; const tx = tail === 'left' ? -w * 0.3 : w * 0.3;
  return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><path d="M${-w / 2} ${-h / 2} H${w / 2} Q${w / 2 + 20} ${-h / 2} ${w / 2 + 20} ${-h / 2 + 30} V${h / 2 - 30} Q${w / 2 + 20} ${h / 2} ${w / 2} ${h / 2} H${tx + 40} L${tx - 10} ${h / 2 + 60} L${tx} ${h / 2} H${-w / 2} Q${-w / 2 - 20} ${h / 2} ${-w / 2 - 20} ${h / 2 - 30} V${-h / 2 + 30} Q${-w / 2 - 20} ${-h / 2} ${-w / 2} ${-h / 2}Z" fill="#fff"/>${txt.split('\n').map((l, i, a) => T(l, 0, (i - (a.length - 1) / 2) * size * 1.25 + size * 0.35, size, INK)).join('')}</g>`; }
// 부엌 배경
function KITCHEN(t) { let s = `<rect width="1080" height="1920" fill="#16245a"/>`;
  for (let y = 0; y < 1400; y += 120) for (let x = (y / 120) % 2 ? -60 : 0; x < 1080; x += 120) s += `<rect x="${x + 4}" y="${y + 4}" width="112" height="112" rx="10" fill="#1c2d6a"/>`;
  s += F.glow(540, 700, 380, FC.blue, 0.3) + `<rect y="1400" width="1080" height="520" fill="#0f1a44"/><rect y="1392" width="1080" height="20" fill="#3a4fb8"/>`;
  return s; }
// 옛 실험실(1869) 배경: 따뜻한 갈색 톤
function OLDLAB(t) { let s = `<rect width="1080" height="1920" fill="#2a1f3a"/>`;
  for (let x = 0; x <= 1080; x += 90) s += `<path d="M${x} 0 L${x} 1400" stroke="#3a2c4e" stroke-width="3"/>`;
  s += F.glow(540, 650, 420, '#ffb36b', 0.22) + `<rect y="1380" width="1080" height="540" fill="#3b2a24"/><rect y="1372" width="1080" height="24" fill="#8a5a3a"/>`;
  return s; }

const SCN = {
  hook: (lt, t) => { const heat = cl(lt / 3); let s = KITCHEN(t);
    s += POT(540, 1110, 600, 430, t, heat, FROG(540, 965, 0.72, t, 'still', { noShadow: 1 }));
    s += THERMO(170, 1060, 0.8, lerp(20, 30, heat), 40);
    s += F.bigNum('+1°C', 880, 620, 120, lt, 0.2, FC.pink);
    return s; },
  myth: (lt, t) => { const sl = rel('slow', 'myth'), nf = rel('nofeel', 'myth'), ck = rel('cook', 'myth'), heat = 0.15 + 0.7 * pr(lt, sl, ck + 1); let s = KITCHEN(t);
    s += POT(540, 1110, 600, 430, t, heat, FROG(540, 965, 0.72, t, lt > nf ? 'still' : 'sit', { noShadow: 1 }));
    s += THERMO(150, 1080, 0.8, lerp(15, 38, heat), 45);
    s += pill('천천히…', 830, 560, 56, FC.sky, pr(lt, sl, sl + .3));
    if (lt > nf) s += pill('모른다?', 830, 680, 56, FC.yel, pr(lt, nf, nf + .3));
    if (lt > ck) s += F.bigNum('익는다?', 540, 470, 120, lt, ck, FC.pink);
    return s; },
  lecture: (lt, t) => { const n = rel('news', 'lecture'); let s = F.lab(t, 7);
    const scr = (x, y, w, h, inner, k) => k <= 0 ? '' : G(x, y, E.back(cl(k)), 0, `<rect x="${-w / 2 - 14}" y="${-h / 2 - 14}" width="${w + 28}" height="${h + 28}" rx="22" fill="#2b3566"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="12" fill="#0f1a44"/>${inner}`);
    s += scr(660, 600, 560, 380, `<g transform="translate(0 20) scale(0.42)">${POT(0, 260, 520, 380, t, 0.6, FROG(0, 130, 0.62, t, 'still', { noShadow: 1 }), { fire: false })}</g>` + T('변화에 둔감하면?', 0, -140, 44, '#fff'), lt / .3);
    s += F.person(220, 1110, 1.25, t, 'point', SCI2);
    if (lt > n) s += scr(680, 980, 400, 220, `<rect x="-210" y="60" width="420" height="55" fill="${FC.pink}"/>` + T('NEWS', -110, 100, 40, '#fff') + `<g transform="translate(0 -10) scale(0.24)">${FROG(0, 0, 1, t, 'still')}</g>`, (lt - n) / .3);
    return s; },
  but: (lt, t) => { let s = `<rect width="1080" height="1920" fill="#1f4fd8"/>`; for (let i = 0; i < 12; i++) s += `<path d="M540 900 L${540 + Math.cos(i / 12 * 6.283 + t * .3) * 1500} ${900 + Math.sin(i / 12 * 6.283 + t * .3) * 1500} L${540 + Math.cos((i + .5) / 12 * 6.283 + t * .3) * 1500} ${900 + Math.sin((i + .5) / 12 * 6.283 + t * .3) * 1500}Z" fill="#2a62f0"/>`;
    s += F.glow(540, 900, 380, '#5fd0ff', 0.4) + FROG(540, 640, 0.9 * (0.9 + 0.1 * pop(lt, 0)), t, 'struggle', { noShadow: 1 });
    s += T('그런데 말이죠,', 540, 1000, 120, '#fff', { stroke: INK, sw: 14, op: cl(lt * 4) }); return s; },
  shake: (lt, t) => { const nd = rel('nod', 'shake'); let s = F.lab(t, 9);
    s += G(540, 560, 1, 0, `<rect x="-330" y="-150" width="660" height="300" rx="30" fill="#fff" opacity="0.12"/><g transform="translate(-190 40) scale(0.33)">${POT(0, 260, 520, 380, t, 0.7, FROG(0, 130, 0.62, t, 'still', { noShadow: 1 }), { fire: false })}</g>` + T('천천히 데우면', 110, -20, 50, '#fff') + T('끝까지 모른다', 110, 50, 50, FC.yel), pop(lt, 0));
    s += XMARK(540, 560, 150, (lt - nd - .3) / .3);
    const sh = lt > nd ? Math.sin(t * 14) * 10 * (1 - pr(lt, nd + 1.2, nd + 1.6)) : 0;
    s += G(0, 0, 1, 0, `<g transform="translate(${sh} 0)">${F.person(300, 1090, 1.2, t, 'shrug', SCI)}</g>`) + F.person(700, 1090, 1.2, t, lt > nd ? 'shrug' : 'stand', SCI2);
    return s; },
  okla: (lt, t) => { const r = rel('rate', 'okla'), heat = 0.1 + 0.6 * pr(lt, r, r + 2.5); let s = F.lab(t, 12);
    s += POT(470, 1100, 500, 360, t, heat, FROG(470, 985, 0.58, t, lt > r + 1 ? 'busy' : 'sit', { noShadow: 1 }));
    s += THERMO(880, 1040, 0.75, lerp(18, 30, pr(lt, r, r + 2.5)), 40);
    s += pill('미국 오클라호마대', 540, 470, 52, FC.sky, pr(lt, .1, .4));
    s += F.bigNum('1분에 약 1°C', 540, 620, 100, lt, r, FC.yel);
    return s; },
  jump: (lt, t) => { const lp2 = rel('leap', 'jump'), k = E.inOut(pr(lt, lp2, lp2 + 1.1)), heat = 0.75; let s = F.lab(t, 13);
    const fx = lerp(400, 800, k), fy = lerp(985, 1000, k) - Math.sin(k * Math.PI) * 520;
    const inPot = k <= 0.05;
    s += POT(400, 1100, 480, 350, t, heat, inPot ? FROG(400, 985, 0.56, t, 'busy', { noShadow: 1 }) : '');
    if (!inPot) { s += FROG(fx, fy, 0.56, t, k < 0.95 ? 'jump' : 'sit', { rot: k < 0.95 ? 20 : 0, noShadow: k < 0.95 });
      const R = rng(8); for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.4, d = 40 + E.out(pr(lt, lp2, lp2 + .7)) * (100 + R() * 160); s += `<circle cx="${400 + Math.cos(a) * d}" cy="${750 + Math.sin(a) * d + pr(lt, lp2, lp2 + 1) * 160}" r="${6 + R() * 8}" fill="#9fe0ff" opacity="${1 - pr(lt, lp2 + .3, lp2 + 1)}"/>`; } }
    if (k > 0.95) s += pill('탈출!', 800, 760, 64, FC.yel, pr(lt, lp2 + 1.1, lp2 + 1.4));
    return s; },
  harvard: (lt, t) => { const sy = rel('say', 'harvard'), bf = rel('before', 'harvard'); let s = F.lab(t, 15);
    s += pill('미국 하버드대', 540, 470, 52, FC.sky, pr(lt, .1, .4));
    s += F.person(280, 1100, 1.25, t, lt > sy ? 'point' : 'stand', SCI);
    s += BUBBLE(700, 680, 520, 260, lt > bf ? '뜨거워지기 전에\n뛰어나가요!' : '찬물에서 데우면…', 50, (lt - sy + .3) / .35, 'left');
    if (lt > bf) s += FROG(760, 990, 0.42, t, 'jump', { rot: 15 + Math.sin(t * 3) * 4 });
    return s; },
  origin: (lt, t) => { const w = rel('where', 'origin'); let s = F.space(t, 31);
    const yrs = Math.round(lerp(2026, 1869, E.inOut(pr(lt, w, w + 1.5))));
    s += G(540, 760, 1, -t * 40 % 360, `<circle r="250" fill="none" stroke="${FC.sky}" stroke-width="10" opacity="0.5" stroke-dasharray="40 30"/>`);
    s += G(540, 760, 1, 0, `<circle r="190" fill="#eef2fb"/><circle r="170" fill="#fff"/><path d="M0 0 L0 -130" stroke="${INK}" stroke-width="14" stroke-linecap="round" transform="rotate(${-t * 400})"/><path d="M0 0 L90 0" stroke="${INK}" stroke-width="16" stroke-linecap="round" transform="rotate(${-t * 60})"/><circle r="16" fill="${FC.pink}"/>`, pop(lt, 0));
    if (lt > w) s += F.bigNum(String(yrs), 540, 1100, 110, lt, w, FC.yel);
    s += F.bigNum('?', 860, 480, 160, lt, 0.2, FC.pink);
    return s; },
  goltz: (lt, t) => { const wh = rel('who', 'goltz'), ht = rel('heat', 'goltz'), heat = 0.1 + 0.3 * pr(lt, ht, ht + 1.5); let s = OLDLAB(t);
    s += F.bigNum('1869', 540, 560, 170, lt, 0.05, FC.yel);
    s += pill('독일 생리학자 골츠', 540, 720, 50, '#ffcf8a', pr(lt, wh, wh + .3));
    if (lt > ht - .2) { const k = pop(lt, ht - .2); s += G(0, 0, 1, 0, BEAKER(300, 1150, 330, 330, t, heat, FROG(300, 1050, 0.38, t, 'sit', { noShadow: 1 })) + BEAKER(780, 1150, 330, 330, t, heat, FROG(780, 1050, 0.38, t, 'sit', { noShadow: 1, col: '#8fcf7a', col2: '#5fa95f' })), k); }
    return s; },
  normal: (lt, t) => { const tp = rel('t25', 'normal'), st = rel('strug', 'normal'), heat = 0.25 + 0.35 * pr(lt, 0, tp + 1); let s = OLDLAB(t);
    s += BEAKER(420, 1150, 460, 440, t, heat, FROG(420, 1010, 0.55, t, lt > st ? 'struggle' : lt > tp ? 'busy' : 'sit', { noShadow: 1 }));
    s += THERMO(860, 1070, 0.8, lerp(18, 25, pr(lt, 0, tp + .2)), 40);
    s += pill('멀쩡한 개구리', 420, 520, 54, FC.yel, pr(lt, .1, .4));
    if (lt > tp) s += F.bigNum('25°C', 860, 480, 110, lt, tp, FC.pink);
    if (lt > st) s += pill('탈출 시도!', 420, 640, 50, FC.pink, pr(lt, st, st + .3));
    return s; },
  still: (lt, t) => { const sy = rel('stay', 'still'), heat = 0.5 + 0.3 * pr(lt, 0, 3); let s = OLDLAB(t);
    s += BEAKER(540, 1150, 480, 440, t, heat, FROG(540, 1010, 0.58, t, 'still', { noShadow: 1, col: '#8fcf7a', col2: '#5fa95f' }));
    s += THERMO(160, 1070, 0.75, lerp(25, 35, pr(lt, 0, 3)), 40);
    if (lt > sy) s += pill('끝까지 가만히…', 540, 540, 54, '#ffcf8a', pr(lt, sy, sy + .3));
    s += F.bigNum('?', 880, 560, 150, lt, sy + .4, FC.yel);
    return s; },
  why: (lt, t) => { const w = rel('whyq', 'why'); let s = OLDLAB(t) + `<rect width="1080" height="1920" fill="#000" opacity="0.25"/>`;
    s += FROG(300, 820, 0.78, t, 'struggle') + FROG(790, 820, 0.78, t, 'still', { col: '#8fcf7a', col2: '#5fa95f' });
    s += pill('A', 300, 520, 60, FC.yel, pr(lt, .1, .4)) + pill('B', 790, 520, 60, '#ffcf8a', pr(lt, .2, .5));
    s += F.bigNum('차이는?', 540, 1070, 100, lt, w, FC.yel);
    return s; },
  reveal: (lt, t) => { const b = rel('brain', 'reveal'), k = E.inOut(pr(lt, b, b + .8)); let s = F.lab(t, 21) + F.glow(540, 760, 360, FC.pink, 0.25);
    s += FROG(540, 900, 1.0, t, 'still', { col: '#8fcf7a', col2: '#5fa95f' });
    s += BRAIN(540 + k * 220, 690 - k * 170, 0.9 + 0.5 * k, 1);
    s += XMARK(760, 520, 70, (lt - b - 1.0) / .3);
    if (lt > b + .5) s += F.bigNum('뇌 없음', 290, 560, 110, lt, b + .5, FC.pink);
    return s; },
  twist: (lt, t) => { const nb = rel('nob', 'twist'), fx = rel('frogx', 'twist'); let s = KITCHEN(t);
    s += POT(540, 1110, 520, 380, t, 0.8, FROG(540, 980, 0.62, t, 'still', { noShadow: 1, col: '#8fcf7a', col2: '#5fa95f' }));
    if (lt > nb) s += G(540, 560, 1, 0, `<circle r="110" fill="#fff" opacity="0.15"/>` + BRAIN(0, 0, 0.9) , pop(lt, nb)) + XMARK(540, 560, 110, (lt - nb - .4) / .3);
    s += pill('진짜 주인공 = 뇌 없는 개구리', 540, 420, 50, FC.yel, pr(lt, fx - .2, fx + .2));
    return s; },
  ask: (lt, t) => { const c = rel('choose', 'ask'); let s = `<rect width="1080" height="1920" fill="#12204f"/><path d="M0 0 H600 L480 1920 H0Z" fill="#1a3f8f"/><path d="M600 0 H1080 V1920 H480Z" fill="#7a3a5c"/>` + F.glow(270, 860, 240, FC.sky, .35) + F.glow(810, 860, 240, FC.coral, .35);
    s += `<path d="M600 0 L480 1920" stroke="#fff" stroke-width="10" opacity=".7"/>`;
    s += FROG(270, 860 - Math.abs(Math.sin(t * 4)) * 80, 0.55, t, 'jump', { rot: -10 });
    s += `<g transform="translate(810 0)">${G(0, 0, 1, 0, POT(0, 1080, 320, 260, t, 0.5, FROG(0, 1000, 0.36, t, 'sit', { noShadow: 1 }), { fire: true }))}</g>`;
    const q = (txt, x, col, k) => k <= 0 ? '' : G(x, 480, E.back(cl(k)), 0, `<rect x="-200" y="-62" width="400" height="112" rx="56" fill="${col}"/>` + T(txt, 0, 20, 66, INK));
    s += q('뛰쳐나간다', 270, FC.sky, (lt - c) / .3) + q('버텨 본다', 810, FC.yel, (lt - c - .9) / .3);
    if (lt > .2) s += G(460, 1450, E.back(pr(lt, .2, .6)), 0, `<rect x="-340" y="-60" width="680" height="112" rx="34" fill="#fff"/>` + T('뛰쳐나갈래요? 버텨 볼래요?', 0, 16, 50, INK)); return s; },
};
