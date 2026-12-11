// 1. 모던 플랫 벡터 — "달이 사라지면?" (1080x1920)
function blob(cx, cy, r, k, fill) {
  let d = '';
  for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; const rr = r * (1 + 0.22 * Math.sin(a * 3 + k) + 0.12 * Math.sin(a * 7 + k * 2) + 0.06 * Math.sin(a * 13 + k));
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr * 1.3).toFixed(1) + ' ' + (cy + Math.sin(a) * rr * 0.75).toFixed(1); }
  return `<path d="${d}Z" fill="${fill}" stroke="${fill}" stroke-width="6" stroke-linejoin="round"/>`;
}
window.sceneFlat = function (t) {
  t = t || 0;
  let seed = 11; const R = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const W = 1080, H = 1920;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060a22"/><stop offset="0.55" stop-color="#121a4d"/><stop offset="1" stop-color="#1d2a6e"/></linearGradient>
  <radialGradient id="ocean" cx="0.38" cy="0.12" r="0.75"><stop offset="0" stop-color="#3a9bff"/><stop offset="0.5" stop-color="#1a5fc8"/><stop offset="1" stop-color="#0a2a6e"/></radialGradient>
  <radialGradient id="moonG" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#fbf7ee"/><stop offset="0.7" stop-color="#e2dccd"/><stop offset="1" stop-color="#b9b19f"/></radialGradient>
  <linearGradient id="visor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2f7a"/><stop offset="0.55" stop-color="#16184a"/><stop offset="1" stop-color="#5a2f8a"/></linearGradient>
  <linearGradient id="panel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f7be0"/><stop offset="1" stop-color="#1d3f8f"/></linearGradient>
  <filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="b30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
  <filter id="b70" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter>
  <filter id="grain"><feTurbulence baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.06 0"/></filter>
  <clipPath id="earthC"><circle cx="540" cy="2380" r="980"/></clipPath>
  <clipPath id="moonC"><circle cx="800" cy="470" r="150"/></clipPath>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  // 성운
  s += `<g filter="url(#b70)" opacity="0.8"><ellipse cx="240" cy="520" rx="320" ry="180" fill="#5b2fc9" opacity="0.45"/><ellipse cx="860" cy="980" rx="300" ry="200" fill="#16a3b8" opacity="0.28"/><ellipse cx="420" cy="1250" rx="380" ry="160" fill="#c2378f" opacity="0.22"/></g>`;
  // 별
  for (let i = 0; i < 260; i++) {
    let x = R() * W, y = R() * 1500; if (y > 100 && y < 370 && x > 120 && x < 960) y += 300; const r = R() < 0.9 ? 0.8 + R() * 1.6 : 2.5 + R() * 1.5, ph = R() * 6;
    const op = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + ph));
    if (r > 2.4) s += `<path d="M${x} ${y - r * 4} Q${x} ${y} ${x + r * 4} ${y} Q${x} ${y} ${x} ${y + r * 4} Q${x} ${y} ${x - r * 4} ${y} Q${x} ${y} ${x} ${y - r * 4}Z" fill="#fff" opacity="${op}"/>`;
    else s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${R() < 0.2 ? '#ffd9a0' : '#ffffff'}" opacity="${op}"/>`;
  }
  // 궤도선
  s += `<ellipse cx="540" cy="1420" rx="640" ry="190" transform="rotate(-14 540 1420)" fill="none" stroke="#9fb8ff" stroke-width="3" stroke-dasharray="14 18" stroke-dashoffset="${-t * 40}" opacity="0.35"/>`;
  // 달 + 빛무리 + 흩어지는 조각
  s += `<circle cx="800" cy="470" r="230" fill="#cfd8ff" opacity="${0.22 + 0.06 * Math.sin(t * 2)}" filter="url(#b30)"/>`;
  s += `<circle cx="800" cy="470" r="150" fill="url(#moonG)"/>`;
  s += `<g clip-path="url(#moonC)">`;
  [[750, 420, 34], [850, 400, 18], [820, 520, 42], [730, 520, 16], [880, 470, 12], [770, 370, 10], [700, 460, 22]].forEach(([x, y, r]) =>
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#c4bba8"/><path d="M${x - r * 0.8} ${y + r * 0.2} A${r} ${r} 0 0 0 ${x + r * 0.7} ${y + r * 0.6}" fill="none" stroke="#f6f1e6" stroke-width="${r * 0.18}" opacity="0.8"/>`);
  s += `<path d="M640 300 A170 170 0 0 1 960 300 L960 660 L900 660 A150 150 0 0 0 700 330 Z" fill="#1a1f50" opacity="0.0"/>`;
  s += `<circle cx="880" cy="540" r="160" fill="#2a2f6e" opacity="0.35"/>`;
  s += `</g>`;
  for (let i = 0; i < 40; i++) {
    const a = -0.6 + R() * 1.2, d0 = 150 + R() * 30, sp = 60 + R() * 140, life = (t * 0.35 + R()) % 1;
    const d = d0 + life * sp * 2.2, x = 800 + Math.cos(a) * d, y = 470 + Math.sin(a) * d, sz = (4 + R() * 12) * (1 - life * 0.7);
    s += `<rect x="${x}" y="${y}" width="${sz}" height="${sz}" transform="rotate(${R() * 90 + t * 60} ${x + sz / 2} ${y + sz / 2})" fill="${R() < 0.5 ? '#e2dccd' : '#c4bba8'}" opacity="${(1 - life) * 0.9}"/>`;
  }
  // 위성
  const sx = 880 + Math.sin(t * 0.5) * 20, sy = 1170 + Math.cos(t * 0.7) * 12;
  s += `<g transform="translate(${sx} ${sy}) rotate(${-18 + Math.sin(t) * 3})">
    <rect x="-120" y="-26" width="90" height="52" rx="4" fill="url(#panel)"/><rect x="30" y="-26" width="90" height="52" rx="4" fill="url(#panel)"/>
    ${[-105, -90, -75, -60, -45, 45, 60, 75, 90, 105].map(x => `<path d="M${x} -26 L${x} 26" stroke="#9cc4ff" stroke-width="1.5" opacity="0.5"/>`).join('')}
    <path d="M-120 0 L120 0" stroke="#9cc4ff" stroke-width="1.5" opacity="0.5"/>
    <rect x="-30" y="-6" width="60" height="12" fill="#8a93b8"/>
    <rect x="-26" y="-34" width="52" height="68" rx="8" fill="#e8b04a"/><rect x="0" y="-34" width="26" height="68" rx="8" fill="#c98f2e"/>
    <circle cx="0" cy="-48" r="14" fill="#eef2fb"/><path d="M0 -48 L0 -76" stroke="#eef2fb" stroke-width="3"/><circle cx="0" cy="-78" r="4" fill="#ff6b6b" opacity="${0.5 + 0.5 * Math.sin(t * 6)}"/>
  </g>`;
  // 지구
  s += `<circle cx="540" cy="2380" r="1040" fill="#5fd0ff" opacity="0.35" filter="url(#b30)"/>`;
  s += `<circle cx="540" cy="2380" r="980" fill="url(#ocean)"/>`;
  s += `<g clip-path="url(#earthC)">`;
  const off = (t * 18) % 1400;
  for (const k of [0, 1]) {
    const ox = -off + k * 1400;
    s += `<g transform="translate(${ox} 0)">` + [[200,1590,150,1],[680,1520,130,2],[1110,1620,140,3],[470,1830,90,4],[920,1900,110,5],[120,1900,80,6]].map(([cx,cy,r,k])=>blob(cx,cy,r,k,'#3fbf85')+blob(cx+r*0.12,cy+r*0.1,r*0.55,k+9,'#2f9e6c')+blob(cx-r*0.2,cy-r*0.25,r*0.3,k+19,'#7fd9a8')).join('') + `</g>`;
    s += `<g transform="translate(${ox * 1.25} 0)" fill="#ffffff" opacity="0.55">
      <path d="M200 1480 Q300 1450 420 1490 Q340 1500 260 1510 Z"/><path d="M700 1560 Q820 1520 960 1570 Q860 1580 760 1590 Z"/><path d="M1100 1480 Q1200 1460 1300 1500 Q1220 1510 1140 1510Z"/>
    </g>`;
  }
  // 밤 쪽 + 도시 불빛
  s += `<path d="M700 1300 C900 1500 1100 1700 1300 2000 L1300 1300 Z" fill="#040a2a" opacity="0.55" filter="url(#b30)"/>`;
  for (let i = 0; i < 70; i++) { const x = 760 + R() * 320, y = 1450 + R() * 450; if (x - 700 > (y - 1300) * 0.6) s += `<circle cx="${x}" cy="${y}" r="${1.5 + R() * 2.5}" fill="#ffd27a" opacity="${0.5 + 0.5 * R()}"/>`; }
  s += `<circle cx="540" cy="2380" r="980" fill="none" stroke="#bfefff" stroke-width="10" opacity="0.6"/>`;
  s += `</g>`;
  // 우주비행사 (떠다님, 달을 가리킴)
  const fy = Math.sin(t * 1.2) * 18, fr = Math.sin(t * 0.9) * 3;
  s += `<g transform="translate(400 ${1080 + fy}) rotate(${-8 + fr}) scale(1.72)">`;
  // 탯줄(안전줄)
  s += `<path d="M-60 40 C-160 120 -120 220 -260 260" fill="none" stroke="#e8edf8" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
  // 배낭
  s += `<rect x="-112" y="-118" width="74" height="160" rx="22" fill="#b7c1dc"/><rect x="-112" y="-118" width="30" height="160" rx="14" fill="#9aa5c6"/><rect x="-98" y="-90" width="40" height="10" rx="5" fill="#6c7aa8"/>`;
  // 다리
  s += `<path d="M-44 64 L-70 170 Q-72 186 -54 188 L-22 188 L-4 70 Z" fill="#dfe5f4"/><path d="M-44 64 L-58 120 L-32 124 L-20 70Z" fill="#c4cce3"/>`;
  s += `<path d="M8 66 L46 150 Q52 162 66 156 L92 142 L48 62 Z" fill="#eef2fb"/><path d="M48 62 L92 142 L78 150 L40 80Z" fill="#cfd6ea"/>`;
  s += `<path d="M-74 176 L-20 176 L-18 196 Q-46 204 -78 198Z" fill="#5b6890"/><path d="M60 150 L96 132 L106 148 Q86 166 66 168Z" fill="#5b6890"/>`;
  // 몸통
  s += `<path d="M-72 -104 Q-84 40 -54 74 L54 74 Q84 40 72 -104 Q0 -134 -72 -104Z" fill="#eef2fb"/>`;
  s += `<path d="M10 -128 Q60 -120 72 -104 Q84 40 54 74 L18 74 Q46 0 10 -128Z" fill="#cfd6ea"/>`;
  s += `<rect x="-36" y="-64" width="62" height="44" rx="9" fill="#2e3a6e"/><circle cx="-20" cy="-48" r="5" fill="#ff6b6b"/><circle cx="-4" cy="-48" r="5" fill="#ffd166" opacity="${0.6 + 0.4 * Math.sin(t * 4)}"/><circle cx="12" cy="-48" r="5" fill="#4ecdc4"/><rect x="-26" y="-34" width="42" height="6" rx="3" fill="#5b6ba8"/>`;
  s += `<rect x="-62" y="50" width="124" height="20" rx="8" fill="#8a95b5"/><rect x="-10" y="50" width="20" height="20" rx="4" fill="#e8b04a"/>`;
  s += `<path d="M-30 -90 L-20 -60 M30 -96 L22 -66" stroke="#c4cce3" stroke-width="3"/>`;
  // 왼팔(아래)
  s += `<path d="M-66 -84 Q-110 -20 -96 34" fill="none" stroke="#dfe5f4" stroke-width="40" stroke-linecap="round"/><circle cx="-96" cy="40" r="22" fill="#ff8a5b"/>`;
  // 오른팔(위로 가리킴)
  s += `<path d="M58 -92 Q110 -130 150 -198" fill="none" stroke="#eef2fb" stroke-width="40" stroke-linecap="round"/>`;
  s += `<path d="M92 -112 Q126 -140 150 -198" fill="none" stroke="#cfd6ea" stroke-width="14" stroke-linecap="round"/>`;
  s += `<circle cx="154" cy="-206" r="22" fill="#ff8a5b"/><path d="M162 -222 L186 -258" stroke="#ff8a5b" stroke-width="13" stroke-linecap="round"/><path d="M146 -214 Q156 -228 172 -226" fill="none" stroke="#e06a3e" stroke-width="4"/>`;
  // 헬멧
  s += `<circle cx="0" cy="-176" r="80" fill="#eef2fb"/><path d="M20 -254 A80 80 0 0 1 20 -98 A90 90 0 0 0 20 -254Z" fill="#cfd6ea"/>`;
  s += `<ellipse cx="16" cy="-174" rx="58" ry="50" fill="url(#visor)"/>`;
  s += `<path d="M-26 -200 Q-4 -222 30 -218" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.75"/>`;
  s += `<path d="M44 -150 Q58 -160 62 -178" fill="none" stroke="#8fd6ff" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`;
  s += `<circle cx="40" cy="-196" r="8" fill="#e2dccd" opacity="0.9"/>`;
  s += `<rect x="-90" y="-186" width="16" height="30" rx="6" fill="#b7c1dc"/>`;
  // 아래 지구빛(청록 테두리)
  s += `<path d="M-54 74 L54 74" stroke="#7fe3ff" stroke-width="5" opacity="0.6"/><path d="M-80 -150 A80 80 0 0 0 -40 -110" fill="none" stroke="#7fe3ff" stroke-width="5" opacity="0.5"/>`;
  s += `</g>`;
  // 제목
  s += `<g font-family="Jua" text-anchor="middle">
    <text x="540" y="${236}" font-size="132" fill="#5fd0ff" opacity="0.45" filter="url(#b8)">달이 사라지면?</text>
    <text x="540" y="236" font-size="132" fill="#ffffff">달이 <tspan fill="#ffd27a">사라지면?</tspan></text>
    <rect x="300" y="282" width="480" height="68" rx="34" fill="#ffffff" opacity="0.12"/>
    <text x="540" y="328" font-size="40" fill="#cfe6ff">지구에 생기는 일 3가지</text>
  </g>`;
  s += `<rect width="${W}" height="${H}" filter="url(#grain)"/>`;
  s += `</svg>`;
  return s;
};
