// 3. 레트로 포스터 — "1919 보스턴 당밀 홍수" (1080x1920)
window.sceneRetro = function (t) {
  t = t || 0;
  let seed = 5; const R = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const W = 1080, H = 1920;
  const C = { paper: '#efdfbd', paper2: '#e4cfa4', red: '#c8392b', navy: '#1d2f4f', mustard: '#e3a63c', brown: '#3a1d10', brown2: '#6e3a1c', cream: '#f6ead0' };
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
  <pattern id="ht" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="6" cy="6" r="3" fill="${C.navy}"/></pattern>
  <pattern id="htS" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="5" cy="5" r="1.8" fill="${C.navy}"/></pattern>
  <pattern id="htB" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="6" cy="6" r="3.2" fill="${C.brown}"/></pattern>
  <pattern id="htR" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(15)"><circle cx="5.5" cy="5.5" r="2.4" fill="${C.red}"/></pattern>
  <pattern id="lines" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><rect width="10" height="3" fill="${C.cream}" opacity="0.5"/></pattern>
  <filter id="rough"><feTurbulence baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
  <filter id="ink"><feTurbulence baseFrequency="1.2" numOctaves="1" seed="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.4" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
  <filter id="paperN"><feTurbulence baseFrequency="0.7" numOctaves="3" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.16 0"/></filter>
  <filter id="stain" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence baseFrequency="0.012" numOctaves="3" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.12  0 0 0 1.6 -0.9"/></filter>
  <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a2410" stop-opacity="0.45"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="${C.paper}"/>`;
  // 햇살(회전)
  const cx = 540, cy = 860;
  s += `<g transform="rotate(${t * 3} ${cx} ${cy})">`;
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, b = (i + 0.5) / 24 * Math.PI * 2;
    if (i % 2 === 0) s += `<path d="M${cx} ${cy} L${cx + Math.cos(a) * 1600} ${cy + Math.sin(a) * 1600} L${cx + Math.cos(b) * 1600} ${cy + Math.sin(b) * 1600} Z" fill="${C.mustard}" opacity="0.75"/>`; }
  s += `</g>`;
  s += `<circle cx="${cx}" cy="${cy}" r="360" fill="${C.red}"/><circle cx="${cx}" cy="${cy}" r="360" fill="url(#htR)" opacity="0.5"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="384" fill="none" stroke="${C.navy}" stroke-width="8"/>`;
  // 도시 스카이라인
  let sky = '';
  const blds = [[0, 1040, 120], [110, 980, 90], [190, 1060, 110], [790, 1000, 100], [880, 940, 90], [960, 1030, 130]];
  blds.forEach(([x, y, w]) => { sky += `<rect x="${x}" y="${y}" width="${w}" height="${1500 - y}" fill="${C.navy}"/>`;
    for (let wy = y + 24; wy < 1300; wy += 40) for (let wx = x + 14; wx < x + w - 18; wx += 28) sky += `<rect x="${wx}" y="${wy}" width="12" height="20" fill="${R() < 0.5 ? C.cream : C.mustard}" opacity="0.85"/>`; });
  sky += `<path d="M880 940 L925 880 L970 940 Z" fill="${C.navy}"/><rect x="920" y="840" width="10" height="44" fill="${C.navy}"/>`;
  sky += `<rect x="160" y="900" width="26" height="140" fill="${C.navy}"/><rect x="150" y="890" width="46" height="14" fill="${C.navy}"/>`;
  s += `<g filter="url(#rough)">${sky}</g>`;
  // 고가철도
  s += `<g filter="url(#rough)"><rect x="0" y="1180" width="1080" height="34" fill="${C.navy}"/>${[60, 220, 380, 700, 860, 1020].map(x => `<rect x="${x}" y="1214" width="22" height="200" fill="${C.navy}"/><path d="M${x - 40} 1214 L${x + 11} 1260 L${x + 62} 1214" fill="none" stroke="${C.navy}" stroke-width="8"/>`).join('')}</g>`;
  // 거대한 탱크
  const tk = { x: 330, y: 560, w: 420, h: 620 };
  s += `<g filter="url(#rough)">`;
  s += `<path d="M${tk.x} ${tk.y + 60} L${tk.x + tk.w / 2} ${tk.y - 40} L${tk.x + tk.w} ${tk.y + 60} Z" fill="${C.navy}"/>`;
  s += `<rect x="${tk.x}" y="${tk.y + 50}" width="${tk.w}" height="${tk.h}" fill="${C.cream}" stroke="${C.navy}" stroke-width="10"/>`;
  s += `<rect x="${tk.x + tk.w * 0.62}" y="${tk.y + 50}" width="${tk.w * 0.38}" height="${tk.h}" fill="url(#ht)"/>`;
  for (let ry = tk.y + 110; ry < tk.y + tk.h; ry += 90) { s += `<path d="M${tk.x} ${ry} L${tk.x + tk.w} ${ry}" stroke="${C.navy}" stroke-width="5"/>`; for (let rx = tk.x + 16; rx < tk.x + tk.w; rx += 24) s += `<circle cx="${rx}" cy="${ry - 8}" r="3.4" fill="${C.navy}"/>`; }
  s += `<rect x="${tk.x + 40}" y="${tk.y + 150}" width="200" height="64" fill="${C.red}"/><text x="${tk.x + 140}" y="${tk.y + 196}" font-family="Noto Sans CJK KR" font-weight="900" font-size="40" fill="${C.cream}" text-anchor="middle" letter-spacing="8">당밀</text>`;
  // 찢어진 틈
  s += `<path d="M${tk.x + tk.w} ${tk.y + 260} L${tk.x + tk.w - 70} ${tk.y + 330} L${tk.x + tk.w - 30} ${tk.y + 380} L${tk.x + tk.w - 110} ${tk.y + 470} L${tk.x + tk.w - 50} ${tk.y + 540} L${tk.x + tk.w} ${tk.y + 600} Z" fill="${C.brown}"/>`;
  s += `</g>`;
  // 날아가는 리벳·파편
  for (let i = 0; i < 26; i++) { const life = (t * 0.5 + R()) % 1, a = -1.2 + R() * 1.4, sp = 300 + R() * 500;
    const x = tk.x + tk.w - 40 + Math.cos(a) * sp * life, y = tk.y + 380 + Math.sin(a) * sp * life + 400 * life * life, sz = 6 + R() * 18;
    s += `<rect x="${x}" y="${y}" width="${sz}" height="${sz * 0.5}" transform="rotate(${R() * 180 + t * 200} ${x} ${y})" fill="${R() < 0.5 ? C.navy : C.brown}" opacity="${1 - life * 0.6}"/>`; }
  // 거리(바닥)
  s += `<g filter="url(#rough)"><rect x="0" y="1470" width="1080" height="300" fill="${C.paper2}"/>${[...Array(40)].map((_, i) => `<path d="M${(i * 97) % 1080} ${1500 + (i * 53) % 250} l34 0" stroke="${C.navy}" stroke-width="4" opacity="0.35"/>`).join('')}<rect x="0" y="1466" width="1080" height="8" fill="${C.navy}"/></g>`;
  // 당밀 파도: 탱크 틈에서 쏟아져 왼쪽으로 말려 들어오는 큰 물결
  const sw = Math.sin(t * 2) * 12, adv = Math.sin(t * 1.3) * 18;
  const wave = `M712 860 C830 850 940 930 1000 1020 C1050 1090 1070 1110 1080 1120 L1080 1770 L${470 - adv} 1770 C${500 - adv} 1690 ${520 - adv} 1610 ${560 - adv} 1550 C${600 - adv} 1490 ${648 - adv} 1474 ${618 - adv} ${1432 + sw * 0.3} C${596 - adv} 1404 ${546 - adv} 1412 ${534 - adv} 1452 C${520 - adv} ${1378 + sw} ${592 - adv} 1328 ${664 - adv} 1336 C${746 - adv} 1348 ${790} 1414 ${812} 1440 C${776} 1300 ${752} 1160 712 1140 Z`;
  s += `<clipPath id="wv"><path d="${wave}"/></clipPath>`;
  s += `<g filter="url(#rough)"><path d="${wave}" fill="${C.brown}"/>`;
  s += `<g clip-path="url(#wv)">`;
  for (let i = 0; i < 16; i++) { const o = i * 48 - ((t * 40) % 48); s += `<path d="M${700 + o * 0.2} ${880 + o} C${880} ${940 + o} ${980} ${1100 + o} ${1080} ${1140 + o}" fill="none" stroke="${C.brown2}" stroke-width="${14 - (i % 4) * 3}" opacity="0.85"/>`; }
  for (let i = 0; i < 9; i++) { const y0 = 1480 + i * 34; s += `<path d="M${520 - adv} ${y0} C${700} ${y0 - 30 + sw} ${880} ${y0 + 20} 1080 ${y0 - 10}" fill="none" stroke="${C.brown2}" stroke-width="10" opacity="0.8"/>`; }
  s += `<path d="${wave}" fill="url(#htB)" opacity="0.35"/>`;
  s += `</g>`;
  // 물마루 하이라이트
  s += `<path d="M${540 - adv} 1448 C${548 - adv} 1384 ${610 - adv} 1344 ${664 - adv} 1346 C${736 - adv} 1356 ${780} 1416 ${806} 1440" fill="none" stroke="${C.mustard}" stroke-width="9" stroke-linecap="round"/>`;
  s += `<path d="M730 880 C840 880 930 950 990 1040" fill="none" stroke="${C.mustard}" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`;
  for (let i = 0; i < 26; i++) { const a = R() * Math.PI, d = 30 + R() * 90; const x = 640 - adv + Math.cos(a + Math.PI) * d * 1.3, y = 1360 + Math.sin(a + Math.PI) * d * 0.8 + Math.sin(t * 3 + i) * 8, r = 5 + R() * 13; s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.brown}"/>`; }
  s += `</g>`;
  // 날아가는 리벳·파편
  for (let i = 0; i < 26; i++) { const life = (t * 0.5 + R()) % 1, a = -1.0 + R() * 1.2, sp = 300 + R() * 420;
    const x = 720 + Math.cos(a) * sp * life, y = 980 + Math.sin(a) * sp * life + 380 * life * life, sz = 6 + R() * 18;
    s += `<rect x="${x}" y="${y}" width="${sz}" height="${sz * 0.5}" transform="rotate(${R() * 180 + t * 200} ${x} ${y})" fill="${R() < 0.5 ? C.navy : C.brown}" opacity="${1 - life * 0.6}"/>`; }
  // 휩쓸리는 수레
  const cy2 = 1200 + Math.sin(t * 2.4) * 10;
  s += `<g transform="translate(900 ${cy2}) rotate(${-34 + Math.sin(t * 2) * 6}) scale(0.85)" filter="url(#rough)"><rect x="-90" y="-40" width="180" height="70" fill="${C.red}" stroke="${C.navy}" stroke-width="8"/><rect x="-90" y="-40" width="180" height="70" fill="url(#lines)"/><circle cx="-56" cy="40" r="34" fill="none" stroke="${C.navy}" stroke-width="10"/><circle cx="56" cy="40" r="34" fill="none" stroke="${C.navy}" stroke-width="10"/><path d="M-56 6 L-56 74 M-90 40 L-22 40 M56 6 L56 74 M22 40 L90 40" stroke="${C.navy}" stroke-width="5"/></g>`;
  // 도망치는 사람 (왼쪽으로 달림)
  const run = Math.sin(t * 9), by = Math.abs(Math.sin(t * 9)) * -12;
  const fig = (stroke) => {
    const st = stroke ? `stroke="${C.cream}" stroke-width="${stroke}" stroke-linejoin="round"` : '';
    const col = stroke ? C.cream : C.navy;
    let g = '';
    g += `<path d="M10 -64 L${-40 + run * 40} 10 L${-90 + run * 40} 30" fill="none" stroke="${col}" stroke-width="${24 + (stroke || 0)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<path d="M30 -62 L${70 - run * 40} 0 L${60 - run * 40} 60" fill="none" stroke="${col}" stroke-width="${24 + (stroke || 0)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<path d="M0 -170 L${-70 - run * 20} ${-120 + run * 30} L${-96 - run * 20} ${-150 + run * 30}" fill="none" stroke="${col}" stroke-width="${20 + (stroke || 0)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<path d="M20 -168 L${70 + run * 22} ${-112 - run * 30} L${102 + run * 22} ${-90 - run * 30}" fill="none" stroke="${col}" stroke-width="${20 + (stroke || 0)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<path d="M-26 -186 C-46 -150 -40 -100 -6 -60 L48 -56 C56 -110 40 -170 10 -192 Z" fill="${col}" ${st}/>`;
    g += `<path d="M-30 -214 C-34 -244 -6 -262 18 -250 C38 -240 40 -212 24 -198 C10 -186 -22 -190 -30 -214 Z" fill="${col}" ${st}/>`;
    if (!stroke) { g += `<path d="M10 -192 C40 -170 56 -110 48 -56 L30 -58 C34 -110 24 -160 2 -188Z" fill="url(#lines)"/>`;
      g += `<path d="M-40 -226 C-30 -262 30 -268 44 -232 L56 -228 L50 -220 L-44 -218 Z" fill="${C.red}"/>`; }
    return g;
  };
  s += `<g transform="translate(300 ${1700 + by}) scale(-1.5 1.5) rotate(8)" filter="url(#rough)">${fig(10)}${fig(0)}</g>`;
  // 제목 블록 (인쇄 어긋남 효과)
  const T = (dx, dy, fill, op = 1) => `<g transform="translate(${dx} ${dy})" opacity="${op}" font-family="Noto Sans CJK KR" font-weight="900" text-anchor="middle">
    <text x="540" y="300" font-size="260" fill="${fill}" letter-spacing="-6">1919</text></g>`;
  s += `<g filter="url(#ink)">` + T(10, 10, C.navy) + T(0, 0, C.red) + `</g>`;
  s += `<g filter="url(#rough)"><rect x="70" y="340" width="940" height="130" fill="${C.navy}"/></g>`;
  s += `<text x="540" y="436" font-family="Noto Sans CJK KR" font-weight="900" font-size="92" fill="${C.cream}" text-anchor="middle" letter-spacing="4" filter="url(#ink)">보스턴 당밀 홍수</text>`;
  s += `<g font-family="Noto Sans CJK KR" font-weight="900" text-anchor="middle" filter="url(#ink)"><text x="540" y="520" font-size="44" fill="${C.navy}" letter-spacing="3">시속 56km · 870만 리터</text></g>`;
  // 아래 띠
  s += `<g filter="url(#rough)"><rect x="0" y="1760" width="1080" height="160" fill="${C.navy}"/><rect x="40" y="1782" width="1000" height="6" fill="${C.mustard}"/><rect x="40" y="1892" width="1000" height="6" fill="${C.mustard}"/></g>`;
  s += `<text x="540" y="1862" font-family="Noto Sans CJK KR" font-weight="900" font-size="54" fill="${C.cream}" text-anchor="middle" letter-spacing="6" filter="url(#ink)">알고 보면 다른 사건</text>`;
  // 종이 질감·얼룩·비네트
  s += `<rect width="${W}" height="${H}" filter="url(#stain)" opacity="0.35"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#paperN)"/>`;
  s += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  s += `<rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="none" stroke="${C.navy}" stroke-width="6" opacity="0.8" filter="url(#rough)"/>`;
  s += `</svg>`;
  return s;
};
