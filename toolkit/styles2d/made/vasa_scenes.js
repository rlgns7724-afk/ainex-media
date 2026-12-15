// 1628 바사호 침몰 — 레트로 포스터
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '20분 만에 침몰한 군함', TOPIC = '1628 바사호 침몰의 진짜 원인', SOURCE = '출처: 바사 박물관(스톡홀름), 아이리시 타임스, 디스커버, 메리 로즈 박물관';
const TAGS = { year: '8월 10일', sail: '첫 항해', guns: '왕의 초대형 군함', crowd: '스톡홀름 항구', tilt: '출항 직후', heel: '두 번째 바람', flood: '배 옆구리', toll: '출발 약 20분 뒤', seen: '출항 전', run: '침몰 한 달 전', stop: '흔들림 시험', heavy: '배의 약점', king: '왕은 어디에?', silent: '왕에게 간 보고', nobody: '조사 결과', outro: '진짜 원인', ask: '' };
const MASCOT = { hook: 'shock', year: 'idle', sail: 'point', guns: 'shock', crowd: 'idle', tilt: 'think', heel: 'shock', flood: 'shock', toll: 'think', but: 'shock', seen: 'think', run: 'point', stop: 'shock', heavy: 'point', king: 'think', silent: 'shock', nobody: 'think', outro: 'point', ask: 'think' };
const C = TL.cues;
const k01 = (t, a, d = .4) => cl((t - a) / d);
const Q = {
  // 돛 (위 폭 w1, 아래 폭 w2, 바람에 부푼 아래선)
  sailp(x, y, w1, w2, h, t, o = {}) { const b = 14 + Math.sin(t * 2 + x * .01) * 8, k = o.k ?? 1; h = h * k; if (k <= .02) return `<rect x="${x - w1 / 2}" y="${y - 6}" width="${w1}" height="18" rx="9" fill="${RC.cream}"/>`;
    const d = `M${x - w1 / 2} ${y} L${x + w1 / 2} ${y} Q${x + w2 / 2 + b} ${y + h * .5} ${x + w2 / 2} ${y + h} Q${x} ${y + h - 34 * k} ${x - w2 / 2} ${y + h} Q${x - w2 / 2 + b} ${y + h * .5} ${x - w1 / 2} ${y}Z`;
    return `<path d="${d}" fill="${o.col || RC.cream}" stroke="${RC.ink}" stroke-width="5"/><path d="${d}" fill="url(#rHtB)" opacity=".13"/>${[-.25, 0, .25].map(f => `<path d="M${x + w1 * f} ${y + 4} Q${x + w2 * f + b} ${y + h * .5} ${x + w2 * f} ${y + h - 28 * k}" stroke="${RC.brown2}" stroke-width="3" fill="none" opacity=".45"/>`).join('')}<rect x="${x - w1 / 2 - 16}" y="${y - 9}" width="${w1 + 32}" height="14" rx="7" fill="${RC.brown}"/>`; },
  flag(x, y, w, t, dir = 1) { const a = Math.sin(t * 4 + x) * 8, b = Math.sin(t * 4 + x + 1.5) * 8; return `<path d="M${x} ${y} Q${x + dir * w * .5} ${y + a - 10} ${x + dir * w} ${y + b} L${x + dir * w * .8} ${y + 20 + b} L${x + dir * w} ${y + 42 + b} Q${x + dir * w * .5} ${y + 34 + a} ${x} ${y + 44}Z" fill="${RC.navy}"/><path d="M${x} ${y + 16} Q${x + dir * w * .5} ${y + a + 6} ${x + dir * w * .82} ${y + b + 16} L${x + dir * w * .82} ${y + b + 26} Q${x + dir * w * .5} ${y + a + 18} ${x} ${y + 28}Z" fill="${RC.mustard}"/>`; },
  // 바사호 옆모습 (원점 = 물 높이, 오른쪽이 뱃머리)
  vasa(x, y, sc, t, o = {}) { o = Object.assign({ tilt: 0, open: 1, sail: 1, crowd: 1, rock: 1 }, o);
    let s = `<g transform="translate(${x} ${y + Math.sin(t * 1.4) * 5 * o.rock}) rotate(${Math.sin(t * 1.1) * 1.2 * o.rock + o.tilt}) scale(${sc})" filter="url(#rRough)">`;
    // 밧줄
    s += `<path d="M-230 -690 L-380 -330 M-30 -900 L-230 -330 M-30 -900 L190 -240 M190 -790 L440 -250 M-230 -690 L-30 -300" stroke="${RC.ink}" stroke-width="4" opacity=".7"/>`;
    // 돛대
    [[-230, -700], [-30, -920], [190, -810]].forEach(([mx, my]) => s += `<rect x="${mx - 9}" y="${my}" width="18" height="${-my - 100}" fill="${RC.brown}"/>`);
    s += `<path d="M300 -190 L520 -330" stroke="${RC.brown}" stroke-width="18" stroke-linecap="round"/>`;
    s += Q.sailp(-230, -650, 110, 150, 170, t, { k: o.sail }) + Q.sailp(-30, -860, 130, 180, 150, t, { k: o.sail }) + Q.sailp(-30, -680, 190, 240, 300, t, { k: o.sail }) + Q.sailp(190, -750, 110, 160, 140, t, { k: o.sail }) + Q.sailp(190, -580, 160, 200, 250, t, { k: o.sail });
    s += Q.flag(-230, -740, 90, t) + Q.flag(-30, -965, 130, t) + Q.flag(190, -852, 90, t);
    // 선체 (뒤쪽 성루 높음)
    const hull = `M-420 -370 L-300 -350 L-290 -270 L-120 -240 L100 -215 L130 -250 L300 -250 L330 -190 L470 -205 L440 -150 Q380 -110 350 -20 L330 110 L-340 110 Q-400 0 -400 -140Z`;
    s += `<path d="${hull}" fill="${RC.brown2}"/><path d="${hull}" fill="url(#rHtB)" opacity=".28"/>`;
    s += `<path d="M-420 -370 L-300 -350 L-290 -270 L-400 -280Z" fill="${RC.red}"/>`;
    s += `<path d="M-402 -262 L-120 -226 L100 -200 L335 -186" stroke="${RC.mustard}" stroke-width="12" fill="none"/><path d="M-400 -155 L-100 -128 L120 -120 L372 -122" stroke="${RC.mustard}" stroke-width="8" fill="none"/><path d="M-392 -45 L-100 -25 L120 -20 L350 -30" stroke="${RC.ink}" stroke-width="8" fill="none" opacity=".8"/>`;
    s += `<path d="M436 -205 q44 -10 50 -50 q-30 0 -50 22Z" fill="${RC.mustard}"/>`;
    [-390, -350, -315].forEach(xx => s += `<rect x="${xx}" y="-345" width="22" height="34" fill="${RC.mustard}"/>`);
    // 포문 두 줄
    for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { const gx = -345 + i * 55, gy = (r ? -86 : -190) + (i < 4 ? -10 + i * 2 : 4); if (!r && i > 11) continue;
      s += `<rect x="${gx - 13}" y="${gy - 13}" width="26" height="26" fill="${RC.ink}"/>`;
      if (o.open) s += `<rect x="${gx - 14}" y="${gy - 34}" width="28" height="20" fill="${RC.red}"/><circle cx="${gx}" cy="${gy}" r="8" fill="${RC.mustard}"/><circle cx="${gx}" cy="${gy}" r="4" fill="${RC.ink}"/>`; else s += `<rect x="${gx - 14}" y="${gy - 14}" width="28" height="28" fill="${RC.red}"/>`; }
    if (o.crowd) for (let i = 0; i < 13; i++) { const xx = -270 + i * 29; if (Math.abs(xx + 30) < 14) continue; s += `<circle cx="${xx}" cy="${-262 + i * 4 - (i < 6 ? 10 : 8) + Math.sin(t * 4 + i) * 2}" r="11" fill="${i % 3 ? RC.ink : RC.navy}" stroke="${RC.cream}" stroke-width="2"/>`; }
    return s + `</g>`; },
  // 뒤에서 본 바사호 (좌우로 기우는 것이 보임). o.x: 위쪽 강조
  stern(x, y, sc, t, o = {}) { o = Object.assign({ tilt: 0, sail: 1, top: 0, low: 0, men: null, masts: 1 }, o);
    let s = `<g transform="translate(${x} ${y}) rotate(${o.tilt}) scale(${sc})"><g filter="url(#rRough)">`;
    if (o.masts) { s += `<rect x="-11" y="-980" width="22" height="600" fill="${RC.brown}"/><path d="M0 -940 L-150 -420 M0 -940 L150 -420" stroke="${RC.ink}" stroke-width="4" opacity=".7"/>`;
      s += Q.sailp(0, -900, 200, 270, 150, t, { k: o.sail }) + Q.sailp(0, -720, 320, 380, 250, t, { k: o.sail }) + Q.flag(0, -1020, 120, t); }
    // 대포 (양옆)
    [-90, -200].forEach(gy => [-1, 1].forEach(d => s += `<rect x="${d > 0 ? 178 : -252}" y="${gy - 15}" width="74" height="30" rx="6" fill="${RC.ink}"/><rect x="${d > 0 ? 240 : -258}" y="${gy - 19}" width="18" height="38" rx="5" fill="${RC.mustard}"/><path d="M${d * 190} ${gy - 22} l${d * 44} -26 l0 10 l${-d * 40} 26Z" fill="${RC.red}"/>`));
    const hull = `M-140 -440 L140 -440 L165 -300 Q215 -180 205 -60 Q190 90 40 170 L0 190 L-40 170 Q-190 90 -205 -60 Q-215 -180 -165 -300Z`;
    s += `<path d="${hull}" fill="${RC.brown2}"/><path d="${hull}" fill="url(#rHtB)" opacity=".28"/>`;
    s += `<path d="M-140 -440 Q0 -520 140 -440 L148 -396 L-148 -396Z" fill="${RC.red}"/><circle cx="0" cy="-444" r="30" fill="${RC.mustard}"/><path d="M-18 -446 l8 -18 l10 12 l10 -12 l8 18Z" fill="${RC.brown}"/>`;
    [-360, -285].forEach((yy, r) => { for (let i = -2; i <= 2; i++) s += `<rect x="${i * 52 - 17}" y="${yy}" width="34" height="46" rx="4" fill="${RC.mustard}"/><path d="M${i * 52} ${yy} v46 M${i * 52 - 17} ${yy + 23} h34" stroke="${RC.brown}" stroke-width="4"/>`; });
    s += `<rect x="-172" y="-228" width="344" height="12" fill="${RC.mustard}"/><rect x="-196" y="-136" width="392" height="10" fill="${RC.mustard}"/><rect x="-14" y="-130" width="28" height="290" fill="${RC.brown}"/>`;
    [-1, 1].forEach(d => s += `<rect x="${d * 90 - 22}" y="-196" width="44" height="40" fill="${RC.ink}"/>`);
    if (o.top > 0) s += `<path d="M-140 -440 Q0 -520 140 -440 L165 -300 Q196 -230 204 -150 L-204 -150 Q-196 -230 -165 -300Z" fill="${RC.red}" opacity="${o.top * .62}"/>`;
    if (o.low > 0) s += `<path d="M205 -20 Q190 90 40 170 L0 190 L-40 170 Q-190 90 -205 -20Z" fill="${RC.navy}" opacity="${o.low * .7}"/>`;
    return s + `</g>${o.men ? o.men() : ''}</g>`; },
  sea(y, t, o = {}) { o = Object.assign({ col: RC.navy, col2: RC.ink, op: 1 }, o); let d0 = `M-20 ${y}`; for (let x = -20; x <= 1100; x += 70) d0 += ` Q${x + 35} ${y - 22 * Math.sin(t * 1.6 + x * .02)} ${x + 70} ${y}`;
    let s = `<path d="${d0} L1100 1930 L-20 1930Z" fill="${o.col}" opacity="${o.op}"/>`;
    for (let i = 0; i < 9; i++) { const yy = y + 40 + i * 74, ph = t * (1 + i * .2) + i; let d = `M-20 ${yy}`;
      for (let x = -20; x <= 1100; x += 70) d += ` Q${x + 35} ${yy - 16 * Math.sin(ph + x * .012)} ${x + 70} ${yy}`; s += `<path d="${d}" fill="none" stroke="${i % 2 ? RC.cream : o.col2}" stroke-width="${i % 2 ? 5 : 11}" opacity="${i % 2 ? .35 : .8}"/>`; }
    return `<g filter="url(#rRough)">${s}</g>`; },
  // 스톡홀름 옛 도시 (뾰족 지붕 + 첨탑)
  town(base, seed = 4, col = RC.navy) { const R = rng(seed); let s = '', x = -20; while (x < 1080) { const w = 66 + R() * 60, h = 90 + R() * 110; s += `<path d="M${x} ${base + 30} L${x} ${base - h} L${x + w / 2} ${base - h - 50 - R() * 30} L${x + w} ${base - h} L${x + w} ${base + 30}Z" fill="${R() < .35 ? RC.brown2 : col}"/>`;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (R() < .8) s += `<rect x="${x + 14 + i * (w - 42)}" y="${base - h + 20 + j * 44}" width="14" height="22" fill="${RC.mustard}" opacity=".9"/>`;
      if (R() < .22) s += `<rect x="${x + w / 2 - 20}" y="${base - h - 130}" width="40" height="130" fill="${col}"/><path d="M${x + w / 2 - 28} ${base - h - 130} L${x + w / 2} ${base - h - 290} L${x + w / 2 + 28} ${base - h - 130}Z" fill="${RC.green}"/>`;
      x += w + 2; } return `<g filter="url(#rRough)">${s}</g>`; },
  cloud(x, y, sc, t, op = 1) { x += Math.sin(t * .3 + y) * 20; return `<g transform="translate(${x} ${y}) scale(${sc})" filter="url(#rRough)" opacity="${op}"><path d="M-130 30 Q-150 -20 -90 -24 Q-70 -80 -10 -60 Q40 -100 80 -40 Q150 -40 130 30Z" fill="${RC.cream}"/><path d="M-130 30 Q-150 -20 -90 -24 Q-70 -80 -10 -60 Q40 -100 80 -40 Q150 -40 130 30Z" fill="url(#rHt)" opacity=".15"/></g>`; },
  // 바람 줄기
  wind(y, t, n = 4, w = 14, k = 1, col = RC.cream) { let s = ''; for (let i = 0; i < n; i++) { const p = (t * (.7 + i * .13) + i * .37) % 1.4 - .2, x = p * 1300 - 300, yy = y + i * 95; s += `<path d="M${x} ${yy} q90 -40 180 0 t180 0 q50 -30 20 -60 q-30 -14 -36 14" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${k}"/>`; } return `<g filter="url(#rRough)">${s}</g>`; },
  heads(y, n, sc, t, seed = 4, col = RC.navy) { const R = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const x = (i + .5) * 1080 / n + (R() - .5) * 30, bob = Math.sin(t * 2.4 + i * 1.3) * 5, hat = R();
      s += `<g transform="translate(${x} ${y + bob}) scale(${sc * (R() < .3 ? .88 : 1)})"><path d="M-52 110 Q-52 24 0 24 Q52 24 52 110Z" fill="${col}" stroke="${RC.cream}" stroke-width="4"/><circle cx="0" cy="0" r="30" fill="${col}" stroke="${RC.cream}" stroke-width="4"/>`;
      if (hat < .6) s += `<ellipse cx="0" cy="-12" rx="54" ry="11" fill="${RC.ink}"/><path d="M-28 -14 L-22 -54 L22 -54 L28 -14Z" fill="${RC.ink}"/><rect x="-27" y="-24" width="54" height="9" fill="${hat < .3 ? RC.red : RC.mustard}"/>`; s += `</g>`; }
    return `<g filter="url(#rRough)">${s}</g>`; },
  arrow(x1, y1, x2, y2, k, col = RC.red, w = 30) { if (k <= 0) return ''; const a = E.out(cl(k)), ex = lerp(x1, x2, a), ey = lerp(y1, y2, a), ang = Math.atan2(y2 - y1, x2 - x1) * 57.3;
    return `<g filter="url(#rRough)"><path d="M${x1} ${y1} L${ex} ${ey}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><g transform="translate(${ex} ${ey}) rotate(${ang})"><path d="M-10 -${w * 1.6} L${w * 1.8} 0 L-10 ${w * 1.6}Z" fill="${col}"/></g></g>`; },
  cross(x, y, r, k, w = 34) { if (k <= 0) return ''; const a = E.out(cl(k)); return `<g filter="url(#rInk)" stroke="${RC.red}" stroke-width="${w}" stroke-linecap="round"><path d="M${x - r} ${y - r} L${x - r + 2 * r * a} ${y - r + 2 * r * a}"/>${k > .5 ? `<path d="M${x + r} ${y - r} L${x + r - 2 * r * E.out(cl(k * 2 - 1))} ${y - r + 2 * r * E.out(cl(k * 2 - 1))}"/>` : ''}</g>`; },
  cannon(x, y, sc, rot = 0) { return `<g transform="translate(${x} ${y}) scale(${sc}) rotate(${rot})"><path d="M-110 -26 L90 -18 L90 18 L-110 26 Q-134 0 -110 -26Z" fill="${RC.mustard}"/><path d="M-110 -26 L90 -18 L90 -4 L-118 -4Z" fill="${RC.cream}" opacity=".35"/><rect x="84" y="-24" width="20" height="48" rx="5" fill="${RC.brown}"/><rect x="-40" y="-25" width="12" height="50" fill="${RC.brown}"/><path d="M-110 20 L20 20 L34 50 L-124 50Z" fill="${RC.brown2}"/><circle cx="-84" cy="54" r="22" fill="${RC.ink}"/><circle cx="6" cy="54" r="22" fill="${RC.ink}"/></g>`; },
  // 앞을 보는 인물 반신 (실루엣). kind: king|admiral|sailor, mute: 입 막음
  bust(x, y, sc, t, kind, o = {}) { const col = o.col || RC.navy, b = Math.sin(t * 2 + x) * 3; let s = `<g transform="translate(${x} ${y + b}) scale(${sc})" filter="url(#rRough)">`;
    s += `<path d="M-130 200 Q-130 40 -40 24 L40 24 Q130 40 130 200Z" fill="${col}" stroke="${RC.cream}" stroke-width="6"/><circle cx="0" cy="-40" r="62" fill="${col}" stroke="${RC.cream}" stroke-width="6"/>`;
    s += `<path d="M-78 34 Q0 84 78 34 L64 8 Q0 44 -64 8Z" fill="${RC.cream}"/>`;
    if (kind === 'king') s += `<path d="M-62 -82 L-74 -158 L-34 -120 L0 -172 L34 -120 L74 -158 L62 -82Z" fill="${RC.mustard}"/><circle cx="0" cy="-104" r="11" fill="${RC.red}"/>`;
    if (kind === 'admiral') s += `<ellipse cx="0" cy="-82" rx="112" ry="20" fill="${RC.ink}"/><path d="M-58 -84 L-46 -150 L46 -150 L58 -84Z" fill="${RC.ink}"/><rect x="-57" y="-102" width="114" height="16" fill="${RC.red}"/><path d="M50 -110 Q120 -190 150 -130 Q110 -130 60 -92Z" fill="${RC.cream}"/><path d="M-100 90 L90 190 L70 200 L-112 112Z" fill="${RC.mustard}"/>`;
    if (kind === 'sailor') s += `<path d="M-66 -60 Q-60 -118 0 -118 Q60 -118 66 -60Z" fill="${RC.red}"/>`;
    if (o.mute) s += `<rect x="-40" y="-34" width="80" height="30" rx="6" fill="${RC.red}" transform="rotate(-5)"/><path d="M-24 -30 l14 22 M-4 -32 l14 22 M16 -32 l14 22" stroke="${RC.cream}" stroke-width="5"/>`;
    return s + `</g>`; },
  bubble(x, y, w, h, k, txt, size, o = {}) { if (k <= 0) return ''; const col = o.col || RC.cream; return `<g transform="translate(${x} ${y}) scale(${E.back(cl(k))})"><g filter="url(#rRough)"><path d="M${-w / 2} ${-h / 2} H${w / 2} V${h / 2} H${(o.tx || 0) + 34} L${(o.tx || 0) - 6} ${h / 2 + 62} L${(o.tx || 0) - 22} ${h / 2} H${-w / 2}Z" fill="${col}" stroke="${RC.ink}" stroke-width="9" ${o.dash ? 'stroke-dasharray="26 16"' : ''} stroke-linejoin="round"/></g>${T(txt, 0, size * .35, size, o.fill || RC.red, { op: o.op ?? 1 })}</g>`; },
};
const SCN = {
  // 0. 훅: 기울어 가라앉는 군함 + 20분
  hook: (lt, t) => { const k = E.inOut(pr(lt, .9, 3.4));
    return P.paper() + P.sunburst(540, 820, t, RC.mustard, 24, .75) + P.sun(540, 820, 300)
      + Q.vasa(520, 1090 + 130 * k, .68, t, { tilt: 4 + 15 * k, crowd: 0 }) + Q.sea(1090, t)
      + (t < C.hook2 ? P.bigNum('30명', 400, 1530, 190, k01(lt, .25), RC.mustard) : '') + P.bigNum('20분', 400, 1530, 190, k01(t, C.hook2 + .25), RC.red) + P.stamp('왜?', 720, 1440, k01(t, C.hook2 + .05, .3), 10, RC.cream, 84); },
  // 1. 1628 스톡홀름
  year: (lt, t) => P.paper() + P.sunburst(540, 640, t, RC.mustard, 20, .5) + Q.cloud(220, 700, .9, t) + Q.cloud(880, 610, .7, t)
    + P.bigNum('1628', 540, 560, 260, k01(lt, .08), RC.red)
    + Q.town(1000, 4) + Q.sea(1010, t) + Q.vasa(250 + lt * 10, 1110, .22, t, { sail: 0, crowd: 0 })
    + P.stamp('스톡홀름', 400, 1500, k01(t, C.year2 + .1, .35), -7, RC.cream, 76),
  // 2. 바사호 돛 올림
  sail: (lt, t) => P.paper(RC.paper2) + P.sunburst(560, 760, t, RC.red, 24, .35) + Q.cloud(170, 560, .9, t) + Q.cloud(930, 480, .8, t)
    + Q.vasa(510 + lt * 8, 1090, .74, t, { sail: .02 + .98 * E.inOut(pr(t, C.sail2, C.sail2 + .9)), open: 0 }) + Q.sea(1090, t)
    + P.stamp('바사호', 400, 1510, k01(t, C.sail1 + .9, .35), -7, RC.mustard, 96),
  // 3. 대포 64문
  guns: (lt, t) => { let s = P.paper() + P.sunburst(540, 520, t, RC.red, 24, .4);
    s += P.bigNum('64문', 540, 600, 250, k01(lt, .55), RC.red);
    s += `<g filter="url(#rRough)"><rect x="0" y="690" width="1080" height="440" fill="${RC.brown2}"/><rect x="0" y="690" width="1080" height="440" fill="url(#rHtB)" opacity=".28"/><rect x="0" y="690" width="1080" height="18" fill="${RC.mustard}"/><rect x="0" y="905" width="1080" height="14" fill="${RC.mustard}"/><rect x="0" y="1116" width="1080" height="14" fill="${RC.ink}"/>`;
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const gx = 100 + i * 178 - r * 20, gy = 815 + r * 210, k = E.back(k01(lt, .1 + (r * 6 + i) * .06, .3)); s += `<rect x="${gx - 46}" y="${gy - 46}" width="92" height="92" fill="${RC.ink}"/><rect x="${gx - 50}" y="${gy - 92}" width="100" height="44" fill="${RC.red}"/><g transform="translate(${gx} ${gy}) scale(${Math.max(0, k)})"><circle r="36" fill="${RC.mustard}"/><circle r="36" fill="url(#rHtB)" opacity=".2"/><circle r="20" fill="${RC.ink}"/></g>`; }
    s += `</g>` + Q.sea(1140, t) + `<g filter="url(#rRough)">${Q.cannon(390, 1500, 1.9, -6)}</g>`;
    return s; },
  // 4. 구경꾼 가득
  crowd: (lt, t) => P.paper(RC.mustard) + P.sunburst(540, 620, t, RC.paper, 24, .55) + Q.cloud(200, 480, .8, t)
    + Q.vasa(600 + lt * 12, 940, .5, t, {}) + Q.sea(940, t)
    + `<g filter="url(#rRough)"><rect x="0" y="1090" width="1080" height="840" fill="${RC.brown2}"/><rect x="0" y="1090" width="1080" height="18" fill="${RC.ink}"/></g>`
    + Q.heads(1090, 11, .85, t, 2, RC.navy) + Q.heads(1430, 8, 1.3, t + 1, 5, RC.ink) + Q.heads(1840, 7, 1.6, t + 2, 7, RC.navy)
    + P.stamp('항구가 꽉!', 250, 620, k01(lt, .75, .35), -8, RC.red, 62),
  // 5. 약한 바람에 기우뚱 (뒤에서 본 모습)
  tilt: (lt, t) => { const a = 11 * E.back(pr(t, C.tilt2 - .05, C.tilt2 + .7));
    return P.paper(RC.paper2) + P.sunburst(540, 700, t, RC.mustard, 24, .5) + Q.town(1010, 9) + Q.wind(480, t, 3, 10, .95)
      + Q.stern(540, 1010, .66, t, { tilt: a + Math.sin(t * 2) }) + Q.sea(1030, t, { op: .93 })
      + P.stamp('산들바람', 260, 1450, k01(t, C.tilt1 + .5, .35), -7, RC.cream, 62) + P.stamp('기우뚱!', 520, 1590, k01(t, C.tilt2 + .25, .35), 6, RC.mustard, 78); },
  // 6. 더 센 바람, 옆으로 누움
  heel: (lt, t) => { const a = 9 + 10 * E.out(pr(t, C.heel1, C.heel1 + .8)) + 50 * E.inOut(pr(t, C.heel2 - .1, C.heel2 + .9));
    return P.paper(RC.red) + P.sunburst(540, 760, t, '#d24a3a', 24, 1) + Q.cloud(180, 500, 1.2, t) + Q.cloud(820, 420, 1, t) + Q.wind(560, t * 1.6, 5, 20, 1)
      + Q.stern(430, 1010 + 30 * pr(t, C.heel2, C.heel2 + 1), .66, t, { tilt: a }) + Q.sea(1030, t * 1.5, { op: .95 })
      + P.stamp('쿵!', 400, 1540, k01(t, C.heel2 + .75, .3), -8, RC.mustard, 130); },
  // 7. 열린 포문으로 바닷물 (배 안쪽)
  flood: (lt, t) => { const k = pr(t, C.flood2 - .2, C.flood2 + 1.2); let s = P.paper(RC.brown) + `<g filter="url(#rRough)">`;
    for (let i = 0; i < 9; i++) s += `<rect x="0" y="${380 + i * 92}" width="1080" height="84" fill="${RC.brown2}" opacity="${i % 2 ? .95 : .8}"/>`;
    [40, 540, 1040].forEach(x => s += `<rect x="${x - 34}" y="360" width="68" height="900" fill="${RC.ink}" opacity=".8"/>`);
    [290, 790].forEach((x, i) => { s += `<rect x="${x - 135}" y="560" width="270" height="230" fill="${RC.mustard}"/><rect x="${x - 110}" y="585" width="220" height="180" fill="${RC.paper}"/><path d="M${x - 110} ${700 - 90 * k} q55 ${-20 * Math.sin(t * 5 + i)} 110 0 t110 0 V765 H${x - 110}Z" fill="${RC.navy}"/>`; });
    s += `</g>`;
    if (k <= 0.02) s += P.stamp('열린 포문', 540, 1040, k01(lt, .45, .3), -6, RC.cream, 84);
    if (k > 0) { s += `<g filter="url(#rRough)">`; [290, 790].forEach((x, i) => { const L = 560 * E.out(cl(k * 1.6)); s += `<path d="M${x - 108} 640 Q${x - 150 + Math.sin(t * 9) * 8} ${760} ${x - 170} ${765 + L} H${x + 170} Q${x + 150 + Math.sin(t * 8) * 8} 760 ${x + 108} 640 Z" fill="${RC.navy}"/>`;
        for (let j = 0; j < 6; j++) { const ph = (t * 1.6 + j / 6) % 1; s += `<path d="M${x - 90 + j * 36} ${660 + ph * L} l${(j - 2.5) * 6} ${70}" stroke="${RC.cream}" stroke-width="11" stroke-linecap="round" opacity="${.8 * (1 - ph * .5)}"/>`; } }); s += `</g>`;
      for (let i = 0; i < 10; i++) { const ph = (t * 1.1 + i * .37) % 1; s += `<circle cx="${140 + i * 90}" cy="${1200 - Math.sin(ph * 3.14) * 190}" r="${10 + i % 3 * 5}" fill="${RC.cream}" opacity=".75"/>`; } }
    return s + Q.sea(1480 - 420 * E.inOut(k), t * 1.6, { op: .96 }); },
  // 8. 1km, 30명
  toll: (lt, t) => { const k = k01(lt, .2, 1.3); let s = P.paper(RC.ink) + P.sunburst(540, 760, t, RC.navy, 24, .9) + Q.cloud(200, 480, .8, t, .35);
    s += `<g opacity="${cl(1.1 - k01(t, C.toll2 + .1, .4))}">` + T('출발', 170, 780, 46, RC.cream) + `<path d="M170 840 L${170 + 620 * E.out(k)} 840" stroke="${RC.mustard}" stroke-width="14" stroke-dasharray="34 20"/><circle cx="170" cy="840" r="22" fill="${RC.mustard}"/>` + P.bigNum('1km', 540, 650, 190, k01(lt, .5), RC.mustard) + (k > .9 ? Q.cross(840, 840, 44, 1, 22) : '') + `</g>`;
    s += P.bigNum('30명', 540, 700, 280, k01(t, C.toll2 + .2), RC.red);
    const sink = E.inOut(pr(lt, .3, 3.1));
    s += `<g opacity=".98">${Q.stern(760, 1260 + 260 * sink, .45, t, { tilt: -20 + sink * 8, sail: .35 })}</g>` + Q.sea(1060, t, { col: RC.navy });
    for (let i = 0; i < 5; i++) s += `<g transform="translate(${130 + i * 175} ${1120 + (i % 2) * 260 + Math.sin(t * 2 + i) * 8}) rotate(${Math.sin(t + i) * 8 + i * 13})" filter="url(#rRough)"><rect x="-60" y="-12" width="120" height="24" fill="${RC.brown2}"/></g>`;
    return s; },
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  // 10. 미리 본 사람들: 큰 눈 + 눈동자 속 기운 배
  seen: (lt, t) => { const op = E.out(k01(lt, .05, .35)); let s = P.paper(RC.mustard) + P.sunburst(540, 780, t, RC.paper, 24, .55);
    s += `<g transform="translate(540 780) scale(1 ${Math.max(.05, op)})"><g filter="url(#rRough)"><path d="M-470 0 Q0 -400 470 0 Q0 400 -470 0Z" fill="${RC.cream}" stroke="${RC.ink}" stroke-width="22"/><circle r="205" fill="${RC.navy}"/><circle r="168" fill="${RC.paper}"/></g><clipPath id="eyeC"><circle r="166"/></clipPath><g clip-path="url(#eyeC)">${Q.stern(0, 80, .23, t, { tilt: 8 + 34 * E.inOut(pr(t, C.seen1 + .2, C.seen1 + 1.2)) })}<rect x="-180" y="86" width="360" height="120" fill="${RC.navy}"/></g><circle cx="-95" cy="-105" r="26" fill="#fff" opacity=".8"/></g>`;
    for (let i = -3; i <= 3; i++) s += `<path d="M${540 + i * 115} ${560 + Math.abs(i) * 42} l${i * 26} -90" stroke="${RC.ink}" stroke-width="18" stroke-linecap="round" opacity="${op}"/>`;
    for (let i = 0; i < 3; i++) { const k = E.back(k01(t, C.seen2 + i * .15, .35)); if (k > 0) s += `<g transform="translate(0 ${(1 - k) * 300})">${Q.bust(170 + i * 225, 1480, .8, t, ['sailor', 'admiral', 'sailor'][i], { col: i === 1 ? RC.navy : RC.ink })}</g>`; }
    return s; },
  // 11. 30명이 갑판을 이리저리 (배를 가로로 자른 모습)
  run: (lt, t) => { const w = (t - C.run1) * 2.9, ph = Math.sin(w), dir = Math.cos(w) >= 0 ? 1 : -1, g = E.out(pr(lt, .2, 2.8)), a = Math.sin(w - .7) * (3 + 8 * g);
    let h = `<g transform="translate(540 1010) rotate(${a})"><g filter="url(#rRough)"><rect x="-9" y="-620" width="18" height="400" fill="${RC.brown}"/>`;
    const hull = `M-430 -250 L430 -250 L420 -120 Q410 60 250 160 L0 230 L-250 160 Q-410 60 -420 -120Z`;
    h += `<path d="${hull}" fill="${RC.brown2}"/><path d="${hull}" fill="url(#rHtB)" opacity=".28"/><rect x="-450" y="-262" width="900" height="26" fill="${RC.mustard}"/><rect x="-424" y="-130" width="848" height="12" fill="${RC.mustard}"/>`;
    for (let q = -3; q <= 3; q++) h += `<rect x="${q * 112 - 28}" y="-214" width="56" height="56" fill="${RC.ink}"/><rect x="${q * 112 - 28}" y="-92" width="56" height="56" fill="${RC.ink}"/><circle cx="${q * 112}" cy="-186" r="17" fill="${RC.mustard}"/><circle cx="${q * 112}" cy="-64" r="17" fill="${RC.mustard}"/>`;
    [-1, 1].forEach(d => h += `<rect x="${d * 436 - 10}" y="-330" width="20" height="80" fill="${RC.brown}"/>`);
    h += `</g>`;
    for (let q = 0; q < 8; q++) h += P.figure(ph * 150 + (q - 3.5) * 66, -302 - (q % 2) * 12, .72, t + q * .23, 'run', dir, { hat: 'cap', hatCol: q % 3 ? RC.red : RC.mustard, col: q % 2 ? RC.navy : RC.ink });
    h += `</g>`;
    return P.paper() + P.sunburst(540, 700, t, RC.mustard, 24, .55) + Q.town(1030, 6) + h + Q.sea(1060, t, { op: .95 })
      + P.bigNum('30명', 540, 478, 150, k01(lt, .9), RC.red)
      + `<g transform="translate(400 1500)"><g filter="url(#rRough)"><rect x="-210" y="-15" width="420" height="30" fill="${RC.mustard}"/><path d="M-200 -58 L-290 0 L-200 58Z M200 -58 L290 0 L200 58Z" fill="${RC.mustard}"/></g><circle cx="${ph * 190}" cy="0" r="42" fill="${RC.red}" stroke="${RC.cream}" stroke-width="8"/></g>`; },
  // 12. 제독이 시험을 멈춤
  stop: (lt, t) => { const st = pr(t, C.stop2 + .7, C.stop2 + 1.1), a = Math.sin(t * 5) * 17 * (1 - st) + 3 * st;
    let s = P.paper(RC.paper2) + P.sunburst(700, 720, t, RC.red, 24, .4);
    s += Q.stern(720, 1040, .62, t, { tilt: a, sail: .02 }) + Q.sea(1060, t * 1.4, { op: .95 });
    const k = E.back(k01(t, C.stop2, .4)); if (k > 0) s += `<g transform="translate(${(1 - k) * -700} 0)">${Q.bust(250, 930, 1.35, t, 'admiral')}</g>`;
    s += P.stamp('시험 중단', 420, 1520, k01(t, C.stop2 + .8, .35), -7, RC.mustard, 96);
    return s; },
  // 13. 위쪽이 무거움: 위 빨강 크게 / 아래 파랑 작게
  heavy: (lt, t) => { let s = P.paper() + P.sunburst(540, 760, t, RC.mustard, 24, .5);
    const a = Math.sin(t * 2.4) * 5;
    s += Q.sea(1075, t, { col: RC.navy, op: .28 }) + Q.stern(540, 960, 1.02, t, { tilt: a, masts: 0, top: k01(lt, .25, .4), low: k01(lt, .7, .4) });
    s += Q.sea(1290, t);
    s += T('무거움', 170, 560, 62, RC.red, { op: k01(lt, .3, .3), stroke: RC.cream, sw: 10 }) + Q.arrow(170, 600, 170, 830, k01(lt, .4, .4), RC.red, 40);
    s += Q.arrow(910, 600, 910, 830, k01(lt, .5, .4), RC.red, 40) + T('대포+성루', 890, 560, 52, RC.red, { op: k01(lt, .45, .3), stroke: RC.cream, sw: 10 });
    s += P.stamp('아래쪽은 너무 작음', 400, 1470, k01(lt, 1.0, .35), -5, RC.cream, 58);
    return s; },
  // 14. 왕은 먼 전쟁터
  king: (lt, t) => { let s = P.paper(RC.red) + P.sunburst(540, 720, t, '#d24a3a', 24, 1) + Q.cloud(180, 560, 1, t, .8) + Q.cloud(900, 480, .8, t, .8);
    s += `<g filter="url(#rRough)"><path d="M0 900 Q260 800 520 880 T1080 840 V1930 H0Z" fill="${RC.brown2}"/><path d="M0 1010 Q300 930 620 1000 T1080 980 V1930 H0Z" fill="${RC.brown}"/>`;
    [[110, 880], [960, 850]].forEach(([x, y]) => s += `<path d="M${x - 110} ${y + 70} L${x} ${y - 80} L${x + 110} ${y + 70}Z" fill="${RC.cream}"/><path d="M${x - 20} ${y + 70} L${x} ${y - 10} L${x + 20} ${y + 70}Z" fill="${RC.ink}"/>` + Q.flag(x, y - 130, 70, t) + `<rect x="${x - 4}" y="${y - 132}" width="8" height="56" fill="${RC.ink}"/>`);
    for (let i = 0; i < 12; i++) s += `<path d="M${300 + i * 44} 1000 L${300 + i * 44 + 10} ${660 + (i * 37) % 60}" stroke="${RC.ink}" stroke-width="8"/><path d="M${300 + i * 44 + 2} ${672 + (i * 37) % 60} l8 -44 l14 44Z" fill="${RC.mustard}"/>`;
    s += `</g>` + Q.bust(540, 890, 1.35, t, 'king');
    const b = k01(t, C.king2 + .2, .5); if (b > 0) for (let i = 0; i < 2; i++) { const ph = (t * .9 + i * .5) % 1; s += `<circle cx="${250 + i * 560}" cy="${700 - i * 40}" r="${20 + ph * 70}" fill="${RC.mustard}" opacity="${(1 - ph) * b * .9}" filter="url(#rRough)"/>`; }
    s += `<g filter="url(#rRough)">${Q.cannon(240, 1460, 1.2, -12)}${Q.cannon(560, 1530, 1.35, -12)}</g>`;
    return s; },
  // 15. 아무도 알리지 않음: 편지 봉투가 빈 채로 + 입 막은 셋
  silent: (lt, t) => { let s = P.paper(RC.navy) + P.sunburst(540, 760, t, '#2b4470', 24, 1);
    const k = k01(lt, .15, .4); s += `<g transform="translate(540 590) scale(${E.back(k)}) rotate(${Math.sin(t * 2) * 3})" filter="url(#rRough)"><rect x="-210" y="-130" width="420" height="260" fill="${RC.cream}" stroke="${RC.ink}" stroke-width="8"/><path d="M-210 -130 L0 40 L210 -130" fill="${RC.paper2}" stroke="${RC.ink}" stroke-width="8"/><circle cx="0" cy="30" r="40" fill="${RC.red}"/></g>` + (k > 0 ? T('왕에게', 0, 0, 1, RC.cream, { op: 0 }) : '');
    s += Q.cross(540, 590, 150, k01(lt, .95, .45));
    [['sailor', 190, RC.ink], ['admiral', 540, RC.brown2], ['sailor', 890, RC.ink]].forEach(([kd, x, col], i) => { s += Q.bust(x, 990, .95, t, kd, { col, mute: k01(lt, .5 + i * .15, .1) > 0 }); });
    s += Q.sea(1180, t, { col: RC.ink, col2: RC.navy });
    s += P.stamp('보고 없음', 400, 1500, k01(lt, 1.1, .35), -7, RC.mustard, 96);
    return s; },
  // 16. 벌 받은 사람 0명 — 저울
  nobody: (lt, t) => { const a = Math.sin(t * 1.8) * 7; let s = P.paper() + P.sunburst(540, 620, t, RC.navy, 24, .22);
    s += `<g filter="url(#rRough)"><rect x="522" y="470" width="36" height="600" fill="${RC.brown}"/><rect x="380" y="1060" width="320" height="50" fill="${RC.brown}"/><circle cx="540" cy="470" r="34" fill="${RC.mustard}"/><g transform="rotate(${a} 540 480)"><rect x="170" y="468" width="740" height="24" rx="10" fill="${RC.mustard}"/></g>`;
    [-1, 1].forEach(d => { const px = 540 + d * 350 * Math.cos(a / 57.3), py = 480 + d * 350 * Math.sin(a / 57.3); s += `<path d="M${px} ${py} L${px - 130} ${py + 260} M${px} ${py} L${px + 130} ${py + 260}" stroke="${RC.ink}" stroke-width="7"/><path d="M${px - 150} ${py + 258} H${px + 150} Q${px} ${py + 370} ${px - 150} ${py + 258}Z" fill="${RC.red}"/>`; });
    s += `</g>`;
    s += P.bigNum('0명', 540, 900, 260, k01(t, C.nobody2 + .05), RC.red);
    s += P.stamp('처벌 없음', 400, 1500, k01(t, C.nobody2 + .5, .35), -7, RC.navy, 92);
    return s; },
  // 17. 결말: 바람 X → "멈추세요"
  outro: (lt, t) => { const k = pr(t, C.outro3, C.outro3 + .4), f = k01(t, C.outro4 + .05, .4);
    let s = P.paper() + P.sunburst(540, 820, t, f > 0 ? RC.red : RC.mustard, 24, .45 + .2 * f);
    s += `<g opacity="${1 - k}">` + Q.wind(620, t, 4, 18, .9, RC.navy) + Q.cross(540, 780, 190, k01(t, C.outro2 + .15, .5)) + `</g>`;
    s += Q.stern(540, 1130, .42, t, { tilt: 16 + Math.sin(t * 2) * 3 }) .replace('<g transform', `<g opacity="${1 - k}" transform`);
    if (k > 0) s += `<g opacity="${k}">${Q.bust(540, 1010, 1.2, t, 'admiral', { mute: f <= 0 })}</g>`;
    if (k > 0 && f <= 0) s += Q.bubble(540, 640, 560, 190, k, '· · ·', 110, { dash: 1, fill: RC.navy });
    if (f > 0) s += Q.bubble(540, 640, 860, 250, f, '“멈추세요”', 160);
    s += Q.sea(1140, t) + P.stamp('범인은 침묵', 400, 1500, k01(t, C.outro4 + .7, .35), -7, RC.mustard, 92);
    return s; },
  // 18. 질문 카드
  ask: (lt, t) => { let s = P.paper(RC.paper2) + P.sunburst(540, 860, t, RC.mustard, 24, .5);
    const a = k01(t, C.ask2, .4), b = k01(t, C.ask3, .4);
    const card = (x, r, col, k, m, label) => k <= 0 ? '' : `<g transform="translate(${x} 840) rotate(${r}) scale(${E.back(k)})"><g filter="url(#rRough)"><rect x="-205" y="-270" width="410" height="500" fill="${col}"/><rect x="-185" y="-250" width="370" height="460" fill="none" stroke="${RC.cream}" stroke-width="5"/></g>${Q.bust(0, -30, .78, t, 'sailor', { col: RC.ink, mute: m })}${m ? '' : Q.bubble(95, -200, 150, 84, k, '!', 72, { tx: -40 })}${T(label, 0, 190, 60, RC.cream)}</g>`;
    s += card(290, -5, RC.navy, a, false, '말한다') + card(790, 5, RC.brown2, b, true, '입 다문다');
    if (b > 0) s += T('VS', 540, 860, 96, RC.mustard, { stroke: RC.ink, sw: 14, op: cl(b) });
    s += T('여러분이라면?', 540, 520, 80, RC.navy, { op: cl(lt * 3) });
    s += Q.sea(1330, t) + Q.vasa(360, 1620, .33, t, { crowd: 0 }) + `<g clip-path="url(#askC)">${Q.sea(1625, t + 1)}</g><clipPath id="askC"><rect x="0" y="1590" width="1080" height="330"/></clipPath>`;
    return s; },
};
