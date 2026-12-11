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
