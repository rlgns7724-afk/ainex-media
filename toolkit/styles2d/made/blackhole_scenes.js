// 블랙홀은 클수록 안전하다 — 모던 플랫 벡터(과학 what-if)
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '작을수록 위험하다', TOPIC = '블랙홀에 빠지면 생기는 일';
const SOURCE = '출처: NASA(2024 시뮬레이션), Astronomy, PBS NOVA';
const TAGS = { spag: '스파게티화', tidal: '머리와 발의 힘 차이', belief: '다들 믿는 것', flip: '정반대', small: '작은 블랙홀', rip: '경계선 밖에서 찢김',
  big: '우리 은하 중심', nasa: 'NASA 시뮬레이션', cross: '경계선 통과', why: '이유', earthc: '힘 차이 비교', later: '경계선 안쪽', outro: '결론', but: '' };
const at = (n, i) => TL.lines.find(l => l.name === n).chunks[i].start;
const C2 = { hot: '#ff8a3d', hot2: '#ffb35c', gold: '#ffd27a', red: '#ff4f5e', green: '#3fe0a0' };

// 블랙홀: 강착원반(뒤·앞 반쪽), 광자 고리, 빛무리. o.tilt 원반 기울기, o.disk=false면 원반 없음
function BH(cx, cy, r, t, id, o = {}) {
  const tilt = o.tilt || 0.27, spd = o.spd || 1;
  let s = F.glow(cx, cy, r * 2.4, C2.hot, 0.28) + F.glow(cx, cy, r * 1.5, C2.gold, 0.32);
  const rings = [[1.35, C2.gold, 0.16], [1.65, C2.hot2, 0.14], [2.0, C2.hot, 0.12], [2.4, '#ff6a3d', 0.09], [2.8, '#c2378f', 0.07]];
  const disk = () => rings.map(([k, col, w], i) => { const rx = r * k, ry = rx * tilt, L = Math.PI * 2 * rx;
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${col}" stroke-width="${r * w}" opacity="${0.95 - i * 0.12}"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#fff6d8" stroke-width="${r * w * 0.35}" stroke-dasharray="${L * 0.05} ${L * 0.11}" stroke-dashoffset="${-t * spd * (240 - i * 30)}" opacity="0.55"/>`; }).join('');
  if (o.disk !== false) s += `<clipPath id="${id}b"><rect x="${cx - r * 4}" y="${cy - r * 4}" width="${r * 8}" height="${r * 4}"/></clipPath><g clip-path="url(#${id}b)">${disk()}</g>`;
  // 위로 휘어 보이는 원반 빛(렌즈 효과)
  s += `<path d="M${cx - r * 1.32} ${cy} A${r * 1.32} ${r * 1.22} 0 0 1 ${cx + r * 1.32} ${cy}" fill="none" stroke="${C2.hot2}" stroke-width="${r * 0.2}" opacity="0.75" filter="url(#fb8)"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r * 1.08}" fill="none" stroke="#fff1c4" stroke-width="${Math.max(3, r * 0.06)}" opacity="${0.85 + 0.15 * Math.sin(t * 3)}"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#000"/>`;
  if (o.disk !== false) s += `<clipPath id="${id}f"><rect x="${cx - r * 4}" y="${cy}" width="${r * 8}" height="${r * 4}"/></clipPath><g clip-path="url(#${id}f)">${disk()}</g>`;
  // 빨려 드는 입자
  const R = rng(id.length * 7 + Math.round(r));
  for (let i = 0; i < (o.parts ?? 18); i++) { const life = (t * 0.25 * spd + R()) % 1, a = R() * 6.28 + life * 6, rr = r * (3.2 - 2.0 * life);
    s += `<circle cx="${cx + Math.cos(a) * rr}" cy="${cy + Math.sin(a) * rr * tilt}" r="${2 + R() * 4}" fill="#ffe7b0" opacity="${0.8 * (1 - life)}"/>`; }
  return s;
}
// 늘어나는 우주비행사: (x,y) 중심, 늘어나는 방향 ang(도, 0=아래), k 늘어남 정도
function stretchy(x, y, sc, t, k, ang = 0, pose = 'float', op = 1) {
  return `<g opacity="${op}" transform="translate(${x} ${y}) rotate(${ang}) scale(${sc / (1 + 0.35 * k)} ${sc * (1 + k)})">${F.astronaut(0, 0, 1, t * 0.6, pose)}</g>`;
}
// 찢어지는 우주비행사: 3조각이 멀어짐
function torn(x, y, sc, t, k, d) {
  let s = ''; const bands = [[-280, -95], [-95, 70], [70, 230]];
  bands.forEach(([a, b], i) => { const off = (i - 1) * d * 110 + d * 70, rot = (i - 1) * d * 25;
    s += `<clipPath id="tb${i}"><rect x="-300" y="${a}" width="600" height="${b - a}"/></clipPath>` +
      `<g transform="translate(${x} ${y + off}) scale(${sc / (1 + 0.35 * k)} ${sc * (1 + k)}) rotate(${rot})" opacity="${1 - d * 0.8}"><g clip-path="url(#tb${i})">${F.astronaut(0, 0, 1, t * 0.6, 'float')}</g></g>`; });
  return s;
}
function sunIcon(cx, cy, r, t) {
  let s = F.glow(cx, cy, r * 1.8, C2.gold, 0.45);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + t * 0.4; s += `<path d="M${cx + Math.cos(a) * r * 1.15} ${cy + Math.sin(a) * r * 1.15} L${cx + Math.cos(a) * r * 1.45} ${cy + Math.sin(a) * r * 1.45}" stroke="${C2.gold}" stroke-width="${r * 0.12}" stroke-linecap="round"/>`; }
  return s + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffc94a"/><circle cx="${cx - r * 0.25}" cy="${cy - r * 0.25}" r="${r * 0.6}" fill="#ffe08a"/>`;
}
function danger(cx, cy, s, k) { if (k <= 0) return ''; return `<g transform="translate(${cx} ${cy}) scale(${s * E.back(cl(k))})"><path d="M0 -48 L46 34 L-46 34Z" fill="${C2.red}" stroke="${C2.red}" stroke-width="14" stroke-linejoin="round"/>${T('!', 0, 26, 64, '#fff')}</g>`; }
function mark(cx, cy, ok, k) { if (k <= 0) return ''; const c = ok ? C2.green : C2.red;
  return `<g transform="translate(${cx} ${cy}) scale(${E.back(cl(k))})"><circle r="62" fill="${c}"/>` + (ok ? `<path d="M-28 2 L-6 24 L30 -22" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M-24 -24 L24 24 M24 -24 L-24 24" stroke="#fff" stroke-width="16" stroke-linecap="round"/>`) + `</g>`; }
function arrowR(x1, y, x2, col, k, lbl) { if (k <= 0) return ''; return F.arrow(x1, y, x2, y, k, col) + (lbl ? T(lbl, (x1 + x2) / 2, y - 40, 40, col, { stroke: '#0b0f26', sw: 8, op: cl(k * 2) }) : ''); }
function noodles(x1, y1, x2, y2, t, n = 4) { let s = '';
  for (let i = 0; i < n; i++) { let d = `M${x1 + (i - n / 2) * 8} ${y1}`; for (let j = 1; j <= 12; j++) { const f = j / 12, x = lerp(x1, x2, f), y = lerp(y1, y2, f), w = Math.sin(f * 9 + t * 5 + i) * 14 * (1 - f);
    d += ` L${x + w} ${y - w * 0.5}`; } s += `<path d="${d}" fill="none" stroke="${i % 2 ? '#ffe9b0' : C2.gold}" stroke-width="7" stroke-linecap="round" opacity="0.75"/>`; }
  return s; }
function galaxy(cx, cy, R0, t, zoom) { let s = `<g transform="translate(${cx} ${cy}) scale(${zoom}) rotate(${t * 6})">`;
  s += `<ellipse rx="${R0 * 1.1}" ry="${R0 * 1.1}" fill="#6a3fd1" opacity="0.18" filter="url(#fb70)"/>`;
  const R = rng(9);
  for (let arm = 0; arm < 4; arm++) for (let i = 0; i < 70; i++) { const f = i / 70, a = arm * Math.PI / 2 + f * 4.2, rr = R0 * (0.12 + 0.9 * f) + (R() - 0.5) * 30;
    s += `<circle cx="${Math.cos(a) * rr + (R() - 0.5) * 24}" cy="${Math.sin(a) * rr * 0.62 + (R() - 0.5) * 20}" r="${(1 - f) * 7 + 1.5}" fill="${R() < 0.3 ? '#ffd9a0' : R() < 0.5 ? '#bfa8ff' : '#e8f0ff'}" opacity="${0.5 + 0.5 * (1 - f)}"/>`; }
  s += F.glow(0, 0, R0 * 0.25, '#ffe2a8', 0.8) + `<circle r="${R0 * 0.07}" fill="#fff6e0"/>`;
  return s + `</g>`; }
function rack(x, y, w, h, t, seed) { const R = rng(seed); let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#1d2c5e"/><rect x="${x + w * 0.62}" y="${y}" width="${w * 0.38}" height="${h}" rx="14" fill="#16234d"/>`;
  for (let r = 0; r < 12; r++) { const yy = y + 30 + r * (h - 60) / 12; s += `<rect x="${x + 18}" y="${yy}" width="${w - 36}" height="${(h - 60) / 12 - 10}" rx="6" fill="#2a3d7a"/>`;
    for (let c = 0; c < 4; c++) { const on = Math.sin(t * (3 + R() * 6) + R() * 9) > 0; s += `<circle cx="${x + 40 + c * 22}" cy="${yy + 12}" r="6" fill="${on ? (R() < 0.5 ? FC.teal : FC.sky) : '#33457e'}"/>`; } }
  return s; }
function clockIcon(cx, cy, r, t) { return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#eef2fb"/><circle cx="${cx}" cy="${cy}" r="${r * 0.84}" fill="#1b2550"/>` +
  `<path d="M${cx} ${cy} L${cx + Math.sin(t * 6) * r * 0.65} ${cy - Math.cos(t * 6) * r * 0.65}" stroke="${FC.yel}" stroke-width="${r * 0.1}" stroke-linecap="round"/><path d="M${cx} ${cy} L${cx + Math.sin(t * 0.5) * r * 0.45} ${cy - Math.cos(t * 0.5) * r * 0.45}" stroke="#fff" stroke-width="${r * 0.12}" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${r * 0.08}" fill="#fff"/>`; }

const SCN = {
  hook: (lt, t) => { const k = 0.4 + 1.6 * E.inOut(pr(lt, 0, 3.6));
    return F.space(t, 11) + BH(540, 1010, 95, t, 'h1') + noodles(540, 860, 540, 990, t, 3) + stretchy(540, 700 + lt * 12, 0.42, t, k) + F.bigNum('×20억', 540, 1500, 170, lt, 0.4); },
  spag: (lt, t, dur) => { const p = E.inOut(pr(lt, 0, dur)), x = lerp(300, 520, p), y = lerp(560, 860, p), tx = 790, ty = 1460, ang = Math.atan2(ty - y, tx - x) * 180 / Math.PI - 90;
    return F.space(t, 23) + BH(tx, ty, 140, t, 's1') + noodles(x + 60, y + 120, tx - 60, ty - 60, t, 5) + stretchy(x, y, 0.5, t, 0.2 + 1.3 * p, ang); },
  tidal: (lt, t, dur) => { const s1 = at('tidal', 2) - at('tidal', 0), s2 = at('tidal', 4) - at('tidal', 0), k = 1.4 * E.inOut(pr(lt, s1, s1 + 2));
    const ax = 420, ay = 780; const L = 0.5 * (1 + k) * 230, R2 = 0.5 * (1 + k) * 270;
    return F.space(t, 31, { stars: 160 }) + BH(900, ay, 100, t, 't1', { tilt: 0.3 }) + `<g transform="translate(${ax} ${ay}) rotate(-90) translate(${-ax} ${-ay})">${stretchy(ax, ay, 0.5, t, k)}</g>`
      + arrowR(ax + R2 - 20, ay - 140, ax + R2 + 170, C2.red, pr(lt, 0.4, 1.2), '세게') + arrowR(ax - L - 20, ay - 140, ax - L + 40, FC.sky, pr(lt, 0.9, 1.7), '약하게')
      + T('발', ax + R2 - 10, ay + 120, 40, '#cfe6ff', { op: pr(lt, 0.4, 0.8) }) + T('머리', ax - L + 10, ay + 120, 40, '#cfe6ff', { op: pr(lt, 0.4, 0.8) })
      + F.card(540, 1490, 640, '면', '스파게티화', pr(lt, s2 - 0.1, s2 + 0.4), FC.yel); },
  belief: (lt, t) => { const s2 = at('belief', 2) - at('belief', 0);
    return F.lab(t, 5) + BH(290, 760, 55, t, 'b1', { parts: 8 }) + BH(730, 760, 140, t, 'b2')
      + T('작은 블랙홀', 290, 1040, 50, '#e8f2ff', { stroke: '#0b0f26', sw: 8 }) + T('큰 블랙홀', 730, 1040, 50, '#e8f2ff', { stroke: '#0b0f26', sw: 8 })
      + danger(290, 600, 0.8, pr(lt, 0.6, 1.0)) + danger(650, 470, 1.1, pr(lt, s2, s2 + 0.35)) + danger(730, 440, 1.1, pr(lt, s2 + 0.15, s2 + 0.5)) + danger(810, 470, 1.1, pr(lt, s2 + 0.3, s2 + 0.65))
      + F.person(200, 1420, 0.72, t, 'think', { hairStyle: 'bob', shirt: FC.orange }) + F.person(880, 1420, 0.72, t, 'shock', { glasses: true })
      + T('?', 540, 1530, 160, FC.yel, { stroke: '#0b0f26', sw: 14, op: pr(lt, 0.3, 0.6) }); },
  but: (lt, t) => `<rect width="1080" height="1920" fill="#1f4fd8"/>` + F.glow(540, 900, 400, '#5fd0ff', 0.4) + BH(540, 620, 60, t, 'bt', { parts: 6 })
    + T('그런데 말이죠,', 540, 980, 120, '#fff', { stroke: '#0b0f26', sw: 14, op: cl(lt * 4) }),
  flip: (lt, t) => { const p = E.inOut(pr(lt, 0.1, 0.9)), sx = lerp(290, 730, p), bx = lerp(730, 290, p), sy = 760 - Math.sin(p * Math.PI) * 120, by = 760 + Math.sin(p * Math.PI) * 120;
    return F.lab(t, 5) + BH(bx, by, 140, t, 'f2') + BH(sx, sy, 55, t, 'f1', { parts: 8 })
      + danger(650, 520, 1.1, pr(lt, 1.0, 1.3)) + danger(730, 490, 1.1, pr(lt, 1.1, 1.4)) + danger(810, 520, 1.1, pr(lt, 1.2, 1.5))
      + F.bigNum('정반대!', 540, 1500, 150, lt, 0.5); },
  small: (lt, t) => { const s2 = at('small', 1) - at('small', 0), p = pr(lt, s2, s2 + 1.6);
    return F.space(t, 41) + sunIcon(280, 760, 130, t) + T('=', 540, 800, 140, '#fff', { stroke: '#0b0f26', sw: 12, op: pr(lt, 0.4, 0.7) })
      + `<g opacity="${pr(lt, 0.6, 1.0)}">${BH(810, 760, 48, t, 'sm', { parts: 10 })}</g>`
      + T('태양', 280, 1010, 50, '#ffe9b0', { stroke: '#0b0f26', sw: 8 }) + T('같은 무게', 810, 1010, 50, '#ffe9b0', { stroke: '#0b0f26', sw: 8, op: pr(lt, 0.6, 1.0) })
      + F.bigNum('반지름 약 3km', 540, 1490, 110, lt, 1.0, FC.sky)
      + (p > 0 ? stretchy(lerp(980, 870, p), lerp(380, 560, p), 0.28, t, 0.3 * p, 30, 'float', cl(p * 3)) : ''); },
  rip: (lt, t, dur) => { const r20 = TL.cues.rip20 - at('rip', 0), tn = TL.cues.torn - at('rip', 0), k = 0.3 + 1.6 * E.inOut(pr(lt, 0.3, r20 + 0.8)), y = lerp(560, 640, pr(lt, 0, tn));
    const d = E.out(pr(lt, tn, tn + 1.6));
    let s = F.space(t, 51) + BH(540, 940, 52, t, 'rp', { parts: 22, spd: 1.6 }) + `<circle cx="540" cy="940" r="72" fill="none" stroke="#9fd8ff" stroke-width="4" stroke-dasharray="12 10" opacity="0.9"/>`
      + T('경계선', 680, 1060, 40, '#9fd8ff', { stroke: '#0b0f26', sw: 7 });
    s += d > 0 ? torn(540, y, 0.36, t, k, d) : stretchy(540, y, 0.36, t, k);
    if (d > 0) { const R = rng(3); for (let i = 0; i < 26; i++) { const a = R() * 6.28 + lt * 2, rr = lerp(260, 90, (d + R() * 0.3) % 1); s += `<rect x="${540 + Math.cos(a) * rr}" y="${900 + Math.sin(a) * rr * 0.4}" width="9" height="9" fill="#eef2fb" opacity="${0.8 * (1 - d * 0.5)}" transform="rotate(${a * 60} ${540 + Math.cos(a) * rr} ${900 + Math.sin(a) * rr * 0.4})"/>`; } }
    return s + F.bigNum('지구 중력 ×20억', 540, 1500, 120, lt, r20, '#ff8a8a') + T(d > 0 ? '경계선 닿기 전!' : '', 540, 1610, 52, FC.yel, { stroke: '#0b0f26', sw: 8, op: pr(lt, tn + 0.3, tn + 0.6) }); },
  big: (lt, t, dur) => { const s2 = at('big', 1) - at('big', 0), z = 1 + 2.6 * E.inOut(pr(lt, 0.3, s2 + 0.6)), b = pr(lt, s2 - 0.2, s2 + 0.6);
    return F.space(t, 61) + `<g opacity="${1 - b * 0.85}">${galaxy(540, 760, 380, t, z)}</g>` + `<g opacity="${b}" transform="translate(540 760) scale(${0.5 + 0.5 * E.out(b)}) translate(-540 -760)">${BH(540, 760, 150, t, 'bg')}</g>`
      + T('우리 은하', 540, 1060, 48, '#e8f2ff', { stroke: '#0b0f26', sw: 8, op: 1 - b })
      + F.bigNum('태양 ×430만', 540, 1500, 130, lt, s2 + 0.3); },
  nasa: (lt, t) => { const h3 = TL.cues.h3 - at('nasa', 0), s3 = at('nasa', 2) - at('nasa', 0), p = pr(lt, 0.8, 6), a = p * 9, rr = 150 * (1 - p * 0.72);
    return F.lab(t, 7) + rack(70, 470, 170, 600, t, 2) + rack(260, 470, 170, 600, t, 5)
      + `<rect x="470" y="500" width="540" height="420" rx="26" fill="#0a1030" stroke="#5fd0ff" stroke-width="6"/>` + `<g>${BH(740, 720, 46, t, 'nm', { parts: 8 })}</g>`
      + `<path d="${Array.from({ length: 60 }, (_, i) => { const f = i / 59 * p, aa = f * 9, r3 = 150 * (1 - f * 0.72); return (i ? 'L' : 'M') + (740 + Math.cos(aa) * r3).toFixed(1) + ' ' + (720 + Math.sin(aa) * r3 * 0.55).toFixed(1); }).join(' ')}" fill="none" stroke="${FC.teal}" stroke-width="4" stroke-dasharray="10 8" opacity="0.9"/>`
      + `<circle cx="${740 + Math.cos(a) * rr}" cy="${720 + Math.sin(a) * rr * 0.55}" r="11" fill="#fff"/>` + T('NASA 시뮬레이션 (2024)', 740, 980, 40, '#cfe6ff', { stroke: '#0b0f26', sw: 7 })
      + T('경계선까지', 540, 1390, 50, '#e8f2ff', { stroke: '#0b0f26', sw: 8, op: pr(lt, s3, s3 + 0.4) })
      + (lt > h3 - 0.1 ? clockIcon(300, 1500, 72, t) : '') + F.bigNum('약 3시간', 610, 1530, 130, lt, h3); },
  cross: (lt, t, dur) => { const y = lerp(560, 990, E.inOut(pr(lt, 0, 3.0))), nt = TL.cues.nothing - at('cross', 0);
    let s = F.space(t, 71) + F.glow(540, 1950, 1050, C2.hot, 0.35) + `<circle cx="540" cy="1950" r="960" fill="none" stroke="${C2.hot2}" stroke-width="40" opacity="0.6" filter="url(#fb30)"/>`
      + `<circle cx="540" cy="1950" r="920" fill="#000"/><circle cx="540" cy="1950" r="935" fill="none" stroke="#fff1c4" stroke-width="6" opacity="0.9"/>`
      + `<circle cx="540" cy="1950" r="1010" fill="none" stroke="#9fd8ff" stroke-width="5" stroke-dasharray="16 12" opacity="0.9"/>` + T('경계선', 900, 935, 42, '#9fd8ff', { stroke: '#0b0f26', sw: 7 });
    s += stretchy(540, y, 0.5, t, 0.02, Math.sin(t) * 8, 'wave');
    return s + mark(800, 640, true, pr(lt, nt, nt + 0.35)) + T('멀쩡', 800, 760, 50, C2.green, { stroke: '#0b0f26', sw: 8, op: pr(lt, nt + 0.1, nt + 0.4) }); },
  why: (lt, t) => { const b = pr(lt, 1.0, 1.4), df = TL.cues.diff - at('why', 0);
    let s = F.space(t, 81, { stars: 140 });
    s += `<rect x="40" y="420" width="1000" height="640" rx="36" fill="#ffffff" opacity="0.06"/>` + T('작은 블랙홀', 540, 500, 50, FC.yel, { stroke: '#0b0f26', sw: 8 });
    s += BH(860, 760, 40, t, 'w1', { parts: 8 }) + `<g transform="translate(470 760) rotate(-90) translate(-470 -760)">${stretchy(470, 760, 0.34, t, 0.6)}</g>`
      + arrowR(600, 650, 790, C2.red, pr(lt, 0.2, 0.8)) + arrowR(320, 650, 360, FC.sky, pr(lt, 0.3, 0.9)) + T('힘 차이 큼', 540, 1000, 46, '#ff9aa4', { stroke: '#0b0f26', sw: 8, op: pr(lt, 0.5, 0.9) });
    s += `<g opacity="${b}"><rect x="40" y="1330" width="1000" height="340" rx="36" fill="#ffffff" opacity="0.06"/>${T('큰 블랙홀', 300, 1400, 50, FC.yel, { stroke: '#0b0f26', sw: 8 })}`
      + BH(1180, 1560, 240, t, 'w2', { parts: 6, tilt: 0.2 }) + `<g transform="translate(420 1540) rotate(-90) translate(-420 -1540)">${stretchy(420, 1540, 0.3, t, 0.02)}</g>`
      + arrowR(520, 1470, 640, C2.green, pr(lt, df, df + 0.6)) + arrowR(260, 1470, 380, C2.green, pr(lt, df, df + 0.6)) + T('차이 거의 없음', 420, 1640, 44, C2.green, { stroke: '#0b0f26', sw: 8, op: pr(lt, df + 0.3, df + 0.7) }) + `</g>`;
    return s; },
  earthc: (lt, t) => { const ep = TL.cues.earthpt - at('earthc', 0);
    return F.lab(t, 9) + F.bigNum('태양 ×1억', 540, 520, 110, lt, 0.1) + F.bars(240, 1040, 600, 380, [5.5, 1.9], ['지구 위', '1억 배 블랙홀'], pr(lt, ep - 0.2, ep + 1.4), 1)
      + T('머리와 발의 힘 차이', 540, 620, 44, '#cfe6ff', { stroke: '#0b0f26', sw: 7, op: pr(lt, ep - 0.2, ep + 0.2) })
      + F.earth(300, 1980, 400, t, 'ec') + F.person(300, 1395, 0.68, t, 'stand', { hairStyle: 'bun', shirt: FC.teal }) + BH(860, 1520, 90, t, 'e2', { parts: 8 }); },
  later: (lt, t) => { const p = pr(lt, 0.1, 3.6);
    return `<rect width="1080" height="1920" fill="#05030c"/>` + F.glow(540, 760, 420, '#c2378f', 0.18) + F.glow(540, 760, 260, C2.hot, 0.12)
      + stretchy(540, 760, 0.46, t, 1.9 * E.inOut(p)) + T('경계선 안쪽', 540, 450, 44, '#9fd8ff', { stroke: '#0b0f26', sw: 7 })
      + T(count(lt, 0.1, 3.6, 0, 12.8, 1) + '초', 540, 1520, 150, p >= 1 ? '#ff8a8a' : FC.yel, { stroke: '#0b0f26', sw: 14 }); },
  outro: (lt, t) => { const x2 = at('outro', 1) - at('outro', 0), x3 = at('outro', 2) - at('outro', 0), p = E.inOut(pr(lt, x3 - 0.2, x3 + 2.0));
    return F.space(t, 91) + BH(250, 820, 50, t, 'o1', { parts: 8, spd: 1.6 }) + BH(760, 860, 165, t, 'o2')
      + mark(250, 640, false, pr(lt, x2, x2 + 0.35)) + mark(760, 560, true, pr(lt, x3, x3 + 0.35))
      + stretchy(lerp(520, 700, p), lerp(1010, 880, p), 0.34 * (1 - p * 0.6), t, 0.02, -30 + p * 40, 'wave', 1 - pr(lt, x3 + 1.6, x3 + 2.2))
      + T('클수록 안전', 760, 1080, 54, C2.green, { stroke: '#0b0f26', sw: 8, op: pr(lt, x3 + 0.2, x3 + 0.6) }); },
};
