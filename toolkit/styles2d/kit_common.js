// 2D 그림체 공통 엔진 (SVG 한 장 = 한 프레임, 1080x1920)
// 페이지 구성: kit_common.js + kit_<style>.js + <slug>_tl.js(window.TL) + <slug>_scenes.js  (mkpage2d.py가 합침)
// scenes 파일이 정할 것: STYLE(KIT.flat|KIT.retro), TITLE1, TITLE2, TOPIC, SOURCE, TAGS{장면:태그}, SCN{장면이름:(lt, t, dur)=>svg}
const W = 1080, H = 1920;
const cl = x => Math.max(0, Math.min(1, x)), pr = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const E = { out: x => 1 - Math.pow(1 - x, 3), inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  back: x => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); } };
const pop = (t, t0, d = .35) => E.back(pr(t, t0, t0 + d));
function rng(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const KIT = {};
// 글자 (테두리는 paint-order로 바깥에)
function T(text, x, y, size, fill, o = {}) {
  const st = o.stroke ? `stroke="${o.stroke}" stroke-width="${o.sw || size * 0.12}" stroke-linejoin="round" paint-order="stroke"` : '';
  return `<text x="${x}" y="${y}" font-family="${o.font || STYLE.font}" font-weight="${o.weight || STYLE.weight || 400}" font-size="${size}" fill="${fill}" text-anchor="${o.anchor || 'middle'}" ${o.ls ? `letter-spacing="${o.ls}"` : ''} opacity="${o.op ?? 1}" ${st} ${o.extra || ''}>${o.raw ? text : esc(text)}</text>`;
}
const textW = (s, size) => [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? 0.98 : /[0-9A-Za-z]/.test(ch) ? 0.58 : 0.35) * size, 0);
// 장면 찾기
function sceneAt(t) { const S = TL.scenes; for (let i = S.length - 1; i >= 0; i--) if (t >= S[i].start) return [S[i], i]; return [S[0], 0]; }
// 자막 (대본 덩어리, 강조어는 STYLE.kw 색)
function caption(t) {
  const c = TL.lines.flatMap(l => l.chunks).find(c => t >= c.start && t < c.hold); if (!c) return '';
  const KW = TL.keywords || [], s = c.text, runs = []; let i = 0;
  while (i < s.length) { let hit = null; for (const k of KW) if (s.startsWith(k, i) && (!hit || k.length > hit.length)) hit = k;
    if (hit) { runs.push([hit, true]); i += hit.length; } else { if (runs.length && !runs[runs.length - 1][1]) runs[runs.length - 1][0] += s[i]; else runs.push([s[i], false]); i++; } }
  const size = STYLE.capSize || 78; let w = runs.reduce((a, r) => a + textW(r[0], r[1] ? size * 1.1 : size), 0);
  const sc = w > 980 ? 980 / w : 1;
  const tsp = runs.map(r => `<tspan fill="${r[1] ? STYLE.kw : STYLE.capFill}" font-size="${(r[1] ? size * 1.1 : size)}">${esc(r[0])}</tspan>`).join('');
  return `<g transform="translate(540 1250) scale(${sc})">${STYLE.capBack ? STYLE.capBack(w) : ''}${T(tsp, 0, 0, size, STYLE.capFill, { raw: 1, stroke: STYLE.capStroke, sw: STYLE.capSW || 11 })}</g>`;
}
// 화면 틀: 큰 제목(훅·마지막만), 위쪽 주제 띠, 장면 태그, 자막, 출처
function chrome(t) {
  const S = TL.scenes, first = S[0], last = S[S.length - 1];
  const hookEnd = (TL.cues && TL.cues.titleOff) || first.end;
  const ta = t < hookEnd ? 1 - pr(t, hookEnd - .3, hookEnd) : pr(t, last.start, last.start + .4);
  let s = STYLE.chromeBack ? STYLE.chromeBack(t) : '';
  if (ta > 0) s += STYLE.bigTitle(TITLE1, TITLE2, ta, t);
  else if (TOPIC) s += STYLE.topicBand(TOPIC);
  const [sc] = sceneAt(t); const tag = TAGS && TAGS[sc.name];
  if (tag && ta <= 0) s += STYLE.tag(tag, pop(t, sc.start + .05));
  if (sc.name !== 'but') s += caption(t);
  const mp = (typeof MASCOT !== 'undefined' && MASCOT[sc.name]) || 'idle';
  if (mp !== 'off' && STYLE.mascotPal) s += mascot(t, mp);
  if (SOURCE) s += T(SOURCE, 540, 1700, 28, STYLE.srcFill || '#fff', { stroke: STYLE.srcStroke || '#000', sw: 5, weight: 400 });
  return s;
}
// 한 프레임
function frame(t) {
  const [sc, i] = sceneAt(t); const lt = t - sc.start, dur = sc.end - sc.start;
  let body = (SCN[sc.name] || (() => ''))(lt, t, dur);
  // 장면 전환: 앞 장면 0.25초 겹치기
  if (i > 0 && lt < 0.25) { const prev = TL.scenes[i - 1]; const pb = (SCN[prev.name] || (() => ''))(t - prev.start, t, prev.end - prev.start);
    body = STYLE.transition ? STYLE.transition(pb, body, lt / 0.25) : `<g>${pb}</g><g opacity="${E.out(lt / 0.25)}">${body}</g>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${STYLE.defs}</defs>${body}${STYLE.post ? STYLE.post(t) : ''}${chrome(t)}</svg>`;
}
// 숫자 카운트업 (예: count(lt, 0.2, 1.2, 0, 1600) → '1,600')
function count(lt, a, b, v0, v1, dec = 0) { const v = lerp(v0, v1, E.out(pr(lt, a, b))); return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }

// ---------- 에이넥스 마스코트 '넥스'(부엉이) ----------
// 매 영상 오른쪽 아래에 앉아 장면마다 반응한다. scenes 파일에서 MASCOT = {장면이름: 'idle'|'shock'|'think'|'point'|'off'}
// (정하지 않은 장면은 idle). 그림체 색은 STYLE.mascotPal.
function mascot(t, pose = 'idle', x = 905, y = 1585, sc = 1) {
  const C = STYLE.mascotPal, k = pose === 'shock' ? 1.15 : 1;
  const bob = pose === 'shock' ? -Math.abs(Math.sin(t * 14)) * 6 : Math.sin(t * 2.2) * 4;
  const blink = pose !== 'shock' && (t % 3.3) < 0.12;
  const look = pose === 'think' ? [-4, -6] : pose === 'point' ? [-6, -2] : [Math.sin(t * 0.7) * 2, 0];
  let s = `<g transform="translate(${x} ${y + bob}) scale(${sc})" ${C.filter ? `filter="url(#${C.filter})"` : ''}>`;
  s += `<ellipse cx="0" cy="92" rx="86" ry="12" fill="#000" opacity="0.25"/>`;
  s += `<rect x="-96" y="70" width="192" height="22" rx="8" fill="${C.perch}"/>`;
  // 몸
  s += `<path d="M-62 70 C-80 20 -76 -50 -40 -78 L-30 -104 L-12 -82 Q0 -86 12 -82 L30 -104 L40 -78 C76 -50 80 20 62 70 Z" fill="${C.body}"/>`;
  s += `<path d="M0 -84 Q12 -86 40 -78 C76 -50 80 20 62 70 L20 70 Q46 0 0 -84Z" fill="${C.body2}"/>`;
  s += `<ellipse cx="0" cy="26" rx="40" ry="42" fill="${C.belly}"/>`;
  [[-14, 6], [10, 12], [-6, 30], [14, 38], [-16, 48]].forEach(([a, b]) => s += `<path d="M${a - 7} ${b} q7 7 14 0" fill="none" stroke="${C.body2}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>`);
  // 날개
  const wl = pose === 'shock' ? `M-58 -10 Q-104 -50 -96 -86 Q-74 -50 -50 -30Z` : `M-58 -14 Q-82 20 -66 58 Q-50 30 -46 -6Z`;
  const wr = pose === 'point' ? `M56 -16 Q96 -40 ${120 + Math.sin(t * 5) * 3} -86 Q102 -40 52 6Z` : pose === 'shock' ? `M58 -10 Q104 -50 96 -86 Q74 -50 50 -30Z` : pose === 'think' ? `M56 -14 Q74 -30 34 -42 Q60 -6 48 4Z` : `M58 -14 Q82 20 66 58 Q50 30 46 -6Z`;
  s += `<path d="${wl}" fill="${C.wing}"/><path d="${wr}" fill="${C.wing}"/>`;
  // 얼굴판 + 눈
  s += `<path d="M-50 -46 Q-26 -70 0 -48 Q26 -70 50 -46 Q50 -12 0 -10 Q-50 -12 -50 -46Z" fill="${C.face}"/>`;
  [-24, 24].forEach(ex => {
    s += `<circle cx="${ex}" cy="-40" r="${19 * k}" fill="${C.eyeRing}"/>`;
    s += blink ? `<path d="M${ex - 12} -40 Q${ex} -32 ${ex + 12} -40" fill="none" stroke="${C.pupil}" stroke-width="4" stroke-linecap="round"/>`
      : `<circle cx="${ex}" cy="-40" r="${13 * k}" fill="${C.eye}"/><circle cx="${ex + look[0]}" cy="${-40 + look[1]}" r="${pose === 'shock' ? 4 : 7}" fill="${C.pupil}"/><circle cx="${ex + look[0] - 3}" cy="${-44 + look[1]}" r="2.5" fill="#fff"/>`;
  });
  s += `<path d="M-7 -26 L7 -26 L0 -12Z" fill="${C.beak}"/>`;
  s += `<path d="M-20 70 l-6 10 M-12 70 l0 11 M12 70 l0 11 M20 70 l6 10" stroke="${C.beak}" stroke-width="5" stroke-linecap="round"/>`;
  // 반응 기호
  if (pose === 'shock') s += `<g transform="translate(70 -120)">${T('!', 0, 0, 76, C.mark, { stroke: C.markStroke, sw: 8 })}</g>`;
  if (pose === 'think') { const q = Math.sin(t * 3) * 4; s += `<g transform="translate(-78 ${-118 + q})">${T('?', 0, 0, 68, C.mark, { stroke: C.markStroke, sw: 8 })}</g>`; }
  return s + `</g>`;
}
