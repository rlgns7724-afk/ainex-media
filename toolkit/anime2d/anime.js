// 애니풍 2D 캐릭터 생성기 (SVG, 600x800 좌표)
// opts: {hair, hairStyle, eye, skin, outfit, expr, bg, line, t}
(function () {
  const ID = () => 'i' + Math.random().toString(36).slice(2, 8);
  function shade(hex, k) { // k<0 어둡게, k>0 밝게
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
    return '#' + [f(r), f(g), f(b)].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  }
  function warm(hex, k) { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255]; const f = [0.45, 1.15, 1.05]; return '#' + c.map((v, i) => Math.max(0, Math.min(255, Math.round(v * (1 + k * f[i])))).toString(16).padStart(2, '0')).join(''); }
  const FACE = 'M206 300 C204 226 250 184 300 184 C350 184 396 226 394 300 C394 360 372 404 334 438 Q300 464 266 438 C228 404 206 360 206 300 Z';

  // ---------- 머리카락 ----------
  function hairShapes(style) {
    const S = {};
    if (style === 'bob' || style === 'twin') {
      S.back = 'M188 300 C176 186 238 140 300 140 C362 140 424 186 412 300 C414 350 420 400 418 430 Q392 452 366 428 L360 330 L240 330 L234 428 Q208 452 182 430 C180 400 186 350 188 300 Z';
      S.side = ['M204 236 C188 300 192 380 210 446 Q218 420 222 400 Q226 430 234 440 C228 380 222 310 226 250 Z'];
    }
    if (style === 'long') {
      S.back = 'M186 300 C170 180 236 136 300 136 C364 136 430 180 414 300 C420 420 436 540 452 660 Q420 640 400 672 Q380 640 352 664 L356 360 L244 360 L248 664 Q220 640 200 672 Q180 640 148 660 C164 540 180 420 186 300 Z';
      S.side = ['M204 236 C186 320 188 440 204 580 Q214 548 220 520 Q226 560 236 576 C226 470 220 340 226 252 Z'];
    }
    if (style === 'short') {
      S.back = 'M196 300 L184 240 L204 232 L198 194 L226 194 L234 158 L262 168 L280 134 L304 156 L332 132 L346 164 L376 156 L380 194 L406 198 L400 236 L416 242 L404 300 C406 330 404 360 396 380 L370 360 L230 360 L204 380 C196 360 194 330 196 300 Z';
      S.side = ['M208 250 C198 290 200 330 208 372 Q216 352 220 340 Q224 360 230 368 C224 330 222 290 230 260 Z'];
    }
    if (style === 'short') {
      S.bang = 'M196 322 L186 240 L204 232 L198 194 L226 194 L234 158 L262 168 L280 134 L304 156 L332 132 L346 164 L376 156 L380 194 L406 198 L400 236 L414 242 L406 318 L400 330 L388 272 L380 300 L366 244 L352 296 L336 226 L320 288 L304 222 L290 284 L270 230 L258 292 L240 246 L232 300 L220 262 L210 336 Z';
    } else if (style === 'twin') {
      S.bang = 'M200 320 C194 200 250 158 300 158 C354 158 408 200 400 320 L394 330 Q390 300 382 280 L372 288 L364 274 L350 284 L338 272 L324 282 L312 270 L298 282 L284 270 L270 282 L258 272 L244 284 L234 276 L222 292 Q212 302 208 332 Z';
    } else if (style === 'long') {
      S.bang = 'M200 320 C194 200 250 158 300 158 C354 158 408 200 400 320 L394 332 Q392 280 374 248 L366 302 Q356 258 336 236 L322 290 Q306 252 288 240 L302 346 Q280 300 262 252 L250 300 Q240 270 232 256 Q216 292 208 336 Z';
    } else {
      S.bang = 'M200 320 C194 200 250 158 300 158 C354 158 408 200 400 320 L392 332 Q386 272 366 242 L360 302 Q346 258 330 232 L318 292 Q306 248 292 234 L280 298 Q268 252 254 242 L240 302 Q232 264 228 252 Q212 286 208 332 Z';
    }
    if (style === 'twin') {
      S.tails = ['M206 210 C150 220 118 320 128 450 C134 540 120 600 104 650 Q140 630 150 600 Q150 640 176 660 C168 580 186 480 176 380 C172 320 190 260 222 238 Z'];
    }
    return S;
  }
  function mirror(d) { return d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, x, y) => (600 - parseFloat(x)) + ' ' + y); }

  // ---------- 눈 ----------
  function eyeSVG(cx, o, side, id) {
    // side: -1 왼쪽, 1 오른쪽 (오른쪽은 좌우 반전)
    const e = o.expr.eyes || 'open', L = o.line, iris = o.eye;
    const tf = side === 1 ? `translate(600,0) scale(-1,1)` : '';
    const blink = o.blink || 0; // 0 뜸 ~ 1 감음
    let g = '';
    if (e === 'closed' || blink > 0.85 || (e === 'wink' && side === 1)) {
      // 웃는 눈 ^ 또는 감은 눈
      const up = (e === 'closed' || e === 'wink') ? 'M228 336 Q258 306 288 332' : 'M228 332 Q258 346 288 330';
      g = `<path d="${up}" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`
        + `<path d="M224 334 L214 328" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`;
      return `<g transform="${tf}">${g}</g>`;
    }
    let top = 292, bot = 358, irs = 1;
    if (e === 'half') top = 312;
    if (e === 'wide') { irs = 0.78; top = 286; bot = 362; }
    if (e === 'angry') top = 306;
    if (e === 'sad') top = 300;
    top = top + (bot - 10 - top) * blink;
    const white = `M230 326 Q${e === 'angry' ? 262 : 256} ${top} 288 ${e === 'angry' ? 312 : 318} Q286 ${bot - 8} 262 ${bot} Q236 ${bot - 4} 230 326 Z`;
    const clip = `<clipPath id="${id}c"><path d="${white}"/></clipPath>`;
    const irisR = 21 * irs, irisRy = 27 * irs;
    g += `<defs>${clip}<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1">`
      + `<stop offset="0" stop-color="${shade(iris, -0.7)}"/><stop offset="0.45" stop-color="${iris}"/>`
      + `<stop offset="1" stop-color="${shade(iris, 0.55)}"/></linearGradient></defs>`;
    g += `<path d="${white}" fill="#ffffff"/>`;
    g += `<g clip-path="url(#${id}c)">`
      + `<ellipse cx="${261 + (o.look || 0) * side}" cy="332" rx="${irisR}" ry="${irisRy}" fill="url(#${id}g)" stroke="${shade(iris, -0.6)}" stroke-width="2"/>`
      + `<ellipse cx="${261 + (o.look || 0) * side}" cy="334" rx="${8 * irs}" ry="${12 * irs}" fill="${shade(iris, -0.8)}"/>`
      + [0,1,2,3,4,5,6,7].map(k=>{const a=k/8*Math.PI*2, cx=261+(o.look||0)*side; return `<path d="M${cx+Math.cos(a)*9*irs} ${334+Math.sin(a)*12*irs} L${cx+Math.cos(a)*19*irs} ${334+Math.sin(a)*24*irs}" stroke="${shade(iris,0.35)}" stroke-width="1.2" opacity="0.3"/>`}).join('')
      + `<ellipse cx="${261 + (o.look || 0) * side}" cy="346" rx="${13 * irs}" ry="${6 * irs}" fill="${shade(iris, 0.75)}" opacity="0.55"/>`
      + `<path d="M222 300 Q258 ${top + 4} 296 310 L296 ${top + 22} Q258 ${top + 18} 222 ${top + 26} Z" fill="#9fb3d1" opacity="0.45"/>`
      + `</g>`;
    // 윗속눈썹 (굵은 붓 모양 + 꼬리)
    const lt = top - 2;
    g += `<path d="M222 ${e === 'angry' ? 318 : e === 'sad' ? 338 : 328} Q254 ${lt - 12} 294 ${e === 'angry' ? 304 : e === 'sad' ? 304 : 312} L290 ${e === 'sad' ? 312 : 322} Q258 ${lt + 6} 228 338 Z" fill="${L}"/>`;
    
    g += `<path d="M226 324 L210 314 L226 338 Z" fill="${L}"/>`;
    // 아래 속눈썹
    g += `<path d="M244 ${bot - 2} Q264 ${bot + 3} 282 ${bot - 10}" fill="none" stroke="${L}" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>`;
    return `<g transform="${tf}">${g}</g>`;
  }
  function eyeHighlights(o) {
    const e = o.expr.eyes || 'open';
    if (e === 'closed' || (o.blink || 0) > 0.6) return '';
    const irs = e === 'wide' ? 0.78 : 1, lk = o.look || 0;
    let s = '';
    [[-1, 261], [1, 339]].forEach(([sd, cx]) => {
      if (e === 'wink' && sd === 1) return;
      const x = cx + lk * sd * (sd === 1 ? -1 : 1) * 0 + (sd === 1 ? -lk : lk);
      s += `<ellipse cx="${x - 8 * irs}" cy="${320}" rx="${7 * irs}" ry="${9 * irs}" fill="#fff"/>`
        + `<circle cx="${x + 9 * irs}" cy="${346}" r="${3.5 * irs}" fill="#fff"/>`
        + `<circle cx="${x + 6 * irs}" cy="${318}" r="${2}" fill="#fff" opacity="0.9"/>`;
    });
    return s;
  }
  function brows(o) {
    const L = shade(o.hair, -0.45), e = o.expr.brow || 'normal';
    const P = {
      normal: 'M238 282 Q258 272 280 277',
      angry: 'M234 270 Q258 280 284 292',
      sad: 'M234 288 Q256 274 280 268',
      up: 'M232 268 Q256 256 282 262',
    }[e];
    return `<path d="${P}" fill="none" stroke="${L}" stroke-width="3.5" stroke-linecap="round"/>`
      + `<path d="${mirror(P)}" fill="none" stroke="${L}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  function mouth(o) {
    const m = o.mouthOverride || o.expr.mouth || 'smile', L = o.line;
    const inner = '#9b3a43', tongue = '#e0707a';
    switch (m) {
      case 'smile': return `<path d="M286 398 Q300 408 314 397" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`;
      case 'grin': return `<path d="M282 394 Q300 396 318 393 Q312 418 300 419 Q288 418 282 394 Z" fill="${inner}" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/><path d="M290 412 Q300 404 310 412 Q300 419 290 412 Z" fill="${tongue}"/><path d="M285 395 L315 394 L313 400 L287 401 Z" fill="#fff"/>`;
      case 'open': return `<path d="M290 394 Q300 390 310 394 Q314 412 300 416 Q286 412 290 394 Z" fill="${inner}" stroke="${L}" stroke-width="2.5"/><path d="M292 408 Q300 402 308 408 Q300 414 292 408 Z" fill="${tongue}"/>`;
      case 'o': return `<ellipse cx="300" cy="404" rx="9" ry="12" fill="${inner}" stroke="${L}" stroke-width="2.5"/>`;
      case 'flat': return `<path d="M290 402 L310 401" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`;
      case 'frown': return `<path d="M286 406 Q300 396 314 406" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`;
      case 'smirk': return `<path d="M288 402 Q302 404 316 392" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/><path d="M314 391 L318 388" stroke="${L}" stroke-width="2" stroke-linecap="round"/>`;
      case 'wobble': return `<path d="M284 402 Q289 396 294 402 Q299 408 304 402 Q309 396 314 402" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`;
      case 'shout': return `<path d="M280 392 Q300 386 320 392 Q318 424 300 428 Q282 424 280 392 Z" fill="${inner}" stroke="${L}" stroke-width="2.5"/><path d="M288 418 Q300 410 312 418 Q300 426 288 418 Z" fill="${tongue}"/>`;
    }
    return '';
  }
  function extras(o, id) {
    const x = o.expr, L = o.line; let s = '';
    const bl = x.blush ?? 0.5;
    if (bl > 0) {
      s += `<g filter="url(#${id}blur)" opacity="${bl}"><ellipse cx="240" cy="392" rx="26" ry="11" fill="#ff8a9a"/><ellipse cx="360" cy="392" rx="26" ry="11" fill="#ff8a9a"/></g>`;
      if (bl > 0.6) [232, 244, 256, 340, 352, 364].forEach(hx => s += `<path d="M${hx + (hx>300?2:-4)} 384 L${hx + (hx>300?-4:-10)} 398" stroke="#e0566e" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`);
    }
    if (x.sweat) s += `<path d="M392 250 Q404 274 398 286 Q388 292 382 282 Q380 270 392 250 Z" fill="#bfe6ff" stroke="#5a9bd0" stroke-width="2.5"/><path d="M390 268 Q388 276 392 280" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    if (x.anger) s += `<g transform="translate(376 214)" stroke="#e0333e" stroke-width="5" stroke-linecap="round" fill="none"><path d="M-14 -4 Q-6 -4 -4 -14"/><path d="M4 -14 Q6 -4 14 -4"/><path d="M14 4 Q6 6 4 14"/><path d="M-4 14 Q-6 6 -14 4"/></g>`;
    if (x.tears) s += `<path d="M236 356 Q230 384 238 402 Q246 412 252 400 Q252 380 242 356 Z" fill="#cfeeff" stroke="#6aaedc" stroke-width="2" opacity="0.95"/><path d="M364 356 Q358 384 366 402 Q374 412 380 400 Q380 380 370 356 Z" fill="#cfeeff" stroke="#6aaedc" stroke-width="2" opacity="0.95"/>`;
    if (x.sparkle) s += [[408, 236, 14], [192, 220, 10], [420, 300, 8]].map(([a, b, r]) => `<path d="M${a} ${b - r} Q${a} ${b} ${a + r} ${b} Q${a} ${b} ${a} ${b + r} Q${a} ${b} ${a - r} ${b} Q${a} ${b} ${a} ${b - r} Z" fill="#fff6b0" stroke="#e8b830" stroke-width="1.5"/>`).join('');
    if (x.shadowFace) s += `<path d="M212 250 L388 250 L388 300 Q300 320 212 300 Z" fill="#3a2b5a" opacity="0.35" clip-path="url(#${id}face)"/>`;
    return s;
  }

  // ---------- 옷 ----------
  function outfitSVG(o, id) {
    const L = o.line, kind = o.outfit;
    const torso = 'M150 800 C150 640 170 560 236 532 L274 512 L326 512 L364 532 C430 560 450 640 450 800 Z';
    let s = `<clipPath id="${id}torso"><path d="${torso}"/></clipPath>`;
    const cel = (c) => `<path d="M300 500 L470 500 L470 800 L330 800 Q360 680 300 560 Z" fill="${c}" clip-path="url(#${id}torso)"/>`;
    if (kind === 'sailor') {
      s += `<path d="${torso}" fill="#fbfbff" stroke="${L}" stroke-width="3.5"/>` + cel('#d6dbef');
      s += `<path d="M236 532 L300 640 L364 532 L410 556 Q420 600 400 620 L300 700 L200 620 Q180 600 190 556 Z" fill="#2d3f78" stroke="${L}" stroke-width="3"/>`;
      s += `<path d="M206 572 L300 676 L394 572" fill="none" stroke="#fff" stroke-width="4"/>`;
      s += `<path d="M300 640 L262 676 L274 700 L300 668 L326 700 L338 676 Z" fill="#d93a4a" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="300" cy="656" r="9" fill="#b52a3a" stroke="${L}" stroke-width="2"/>`;
    } else if (kind === 'hoodie') {
      s += `<path d="M196 548 Q300 600 404 548 Q420 520 380 520 L220 520 Q180 520 196 548 Z" fill="#4a4f5c" stroke="${L}" stroke-width="3"/>`;
      s += `<path d="${torso}" fill="#5c6270" stroke="${L}" stroke-width="3.5"/>` + cel('#474c58');
      s += `<path d="M246 540 Q300 580 354 540" fill="none" stroke="${L}" stroke-width="3"/>`;
      s += `<path d="M280 566 L276 650 M320 566 L324 650" stroke="#e8e8ee" stroke-width="4" stroke-linecap="round"/><circle cx="276" cy="654" r="5" fill="#cfd2da"/><circle cx="324" cy="654" r="5" fill="#cfd2da"/>`;
      s += `<path d="M230 720 L370 720 L380 800 L220 800 Z" fill="#545a67" stroke="${L}" stroke-width="2.5"/>`;
    } else if (kind === 'blazer') {
      s += `<path d="${torso}" fill="#22263a" stroke="${L}" stroke-width="3.5"/>` + cel('#181b2a');
      s += `<path d="M262 512 L300 600 L338 512 Z" fill="#f4f4f8" stroke="${L}" stroke-width="2.5"/>`;
      s += `<path d="M292 540 L308 540 L314 620 L300 640 L286 620 Z" fill="#7a2f9a" stroke="${L}" stroke-width="2.5"/>`;
      s += `<path d="M262 512 L236 532 L278 660 L300 600 Z M338 512 L364 532 L322 660 L300 600 Z" fill="#2c3149" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`;
      s += `<path d="M376 610 L420 606" stroke="#c9a640" stroke-width="3"/>`;
    } else if (kind === 'idol') {
      s += `<path d="${torso}" fill="#ff9ec7" stroke="${L}" stroke-width="3.5"/>` + cel('#ee7cad');
      s += `<path d="M236 532 Q300 600 364 532 L380 560 Q300 640 220 560 Z" fill="#fff" stroke="${L}" stroke-width="3"/>`;
      s += `<path d="M300 590 L262 560 L262 620 Z M300 590 L338 560 L338 620 Z" fill="#ffe46b" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="300" cy="590" r="9" fill="#ffd23a" stroke="${L}" stroke-width="2"/>`;
      [220, 260, 300, 340, 380].forEach(x => s += `<circle cx="${x}" cy="740" r="6" fill="#fff" opacity="0.8"/>`);
    }
    return s;
  }

  // ---------- 배경 ----------
  function bgSVG(o, id) {
    const b = o.bg || 'spring', t = o.t || 0;
    const P = {
      spring: ['#ffe9f1', '#bfe3ff', '#ffc4d8'],
      night: ['#1a1f4a', '#3d3a7a', '#8a7bd8'],
      sunset: ['#ffb26b', '#ff6f7d', '#ffd59a'],
      pop: ['#fff2a8', '#ffb3d9', '#a8f0ff'],
    }[b];
    let s = `<defs><linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[0]}"/></linearGradient>`
      + `<filter id="${id}bk" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter></defs>`;
    s += `<rect width="600" height="800" fill="url(#${id}bg)"/>`;
    let seed = { spring: 3, night: 7, sunset: 11, pop: 5 }[b];
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    let bk = '';
    for (let i = 0; i < 14; i++) {
      const x = rnd() * 600, y = rnd() * 800, r = 14 + rnd() * 38;
      bk += `<circle cx="${x}" cy="${y + Math.sin(t * 0.8 + i) * 6}" r="${r}" fill="${P[2]}" opacity="${0.25 + rnd() * 0.35}"/>`;
    }
    s += `<g filter="url(#${id}bk)">${bk}</g>`;
    if (b === 'night') for (let i = 0; i < 40; i++) { const x = rnd() * 600, y = rnd() * 500; s += `<circle cx="${x}" cy="${y}" r="${0.8 + rnd() * 1.8}" fill="#fff" opacity="${0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))}"/>`; }
    if (b === 'spring') for (let i = 0; i < 12; i++) {
      const x = (rnd() * 700 + t * 40 * (0.6 + rnd())) % 700 - 50, y = (rnd() * 900 + t * 60) % 900 - 50, a = rnd() * 360 + t * 90;
      s += `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 -9 Q8 -4 0 9 Q-8 -4 0 -9 Z" fill="#ffb7cf" stroke="#f08aac" stroke-width="1"/>`;
    }
    return s;
  }

  function shards(H) {
    let r = '', c = shade(H, 0.55);
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, x = 232 + u * 136, y = 236 - 30 * Math.sin(Math.PI * u), len = i % 2 ? 16 : 26, w = 4.5;
      const a = (u - 0.5) * 0.9;
      const dx = Math.sin(a) * len, dy = Math.cos(a) * len;
      r += `<path d="M${x - w} ${y} Q${x} ${y - 6} ${x + w} ${y} L${x + dx} ${y + dy} Z" fill="${c}" opacity="0.85"/>`;
    }
    r += `<path d="M240 230 Q300 196 360 230" fill="none" stroke="${shade(H,0.7)}" stroke-width="3" opacity="0.5"/>`;
    return r;
  }
  // ---------- 전체 ----------
  window.charSVG = function (o) {
    o = Object.assign({ hair: '#7a4a32', hairStyle: 'bob', eye: '#3c8fd6', skin: '#ffe6d6', outfit: 'sailor', expr: {}, bg: 'spring', line: '#4a2a2e', t: 0 }, o);
    const id = ID(), L = o.line, H = o.hair, t = o.t;
    const sway = Math.sin(t * 2.2) * (o.swayAmp ?? 2.2), breathe = Math.sin(t * 2.6) * 3;
    const S = hairShapes(o.hairStyle);
    const skinSh = warm(o.skin, -0.12), skinSh2 = warm(o.skin, -0.22);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.viewBox || '0 0 600 800'}" width="${o.w || 600}" height="${o.h || 800}">`;
    s += `<defs><clipPath id="${id}face"><path d="${FACE}"/></clipPath>`
      + `<filter id="${id}blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>`
      + `<linearGradient id="${id}hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(H, 0.12)}"/><stop offset="0.6" stop-color="${H}"/><stop offset="1" stop-color="${shade(H, -0.25)}"/></linearGradient>`
      + `<linearGradient id="${id}rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="0.3" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
    if (o.bg !== 'none') s += bgSVG(o, id);
    // 몸 전체 그룹 (숨쉬기)
    s += `<g transform="translate(0 ${breathe * 0.5})">`;
    // 뒷머리 + 트윈테일 (흔들림)
    s += `<g transform="translate(0 40) rotate(${sway * 0.6} 300 200)">`;
    if (S.tails) S.tails.forEach(d => {
      s += `<g transform="rotate(${sway * 1.6} 210 230)"><path d="${d}" fill="url(#${id}hg)" stroke="${L}" stroke-width="3.5"/><path d="M190 300 C168 380 170 470 160 560" fill="none" stroke="${shade(H, -0.25)}" stroke-width="10" stroke-linecap="round" opacity="0.6"/></g>`;
      s += `<g transform="rotate(${-sway * 1.6} 390 230)"><path d="${mirror(d)}" fill="url(#${id}hg)" stroke="${L}" stroke-width="3.5"/><path d="${mirror('M190 300 C168 380 170 470 160 560')}" fill="none" stroke="${shade(H, -0.25)}" stroke-width="10" stroke-linecap="round" opacity="0.6"/></g>`;
    });
    s += `<path d="${S.back}" fill="${shade(H, -0.22)}" stroke="${L}" stroke-width="3.5" stroke-linejoin="round"/></g>`;
    // 옷
    s += outfitSVG(o, id);
    // 목
    s += `<path d="M274 420 L274 520 Q300 536 326 520 L326 420 Z" fill="${o.skin}" stroke="${L}" stroke-width="3"/>`;
    s += `<path d="M274 420 L326 420 L326 470 Q300 488 274 462 Z" fill="${skinSh2}"/>`;
    // 머리(살짝 기울임)
    s += `<g transform="rotate(${(o.tilt || 0) + sway * 0.25} 300 430) translate(0 ${breathe * 0.3 + 40}) translate(300 470) scale(1.1) translate(-300 -470)">`;
    // 귀
    s += `<path d="M214 300 Q196 296 198 322 Q202 346 220 350 Z" fill="${o.skin}" stroke="${L}" stroke-width="3"/>`;
    s += `<path d="${mirror('M214 300 Q196 296 198 322 Q202 346 220 350 Z')}" fill="${skinSh}" stroke="${L}" stroke-width="3"/>`;
    // 얼굴 + 셀 음영 + 앞머리 그림자
    s += `<path d="${FACE}" fill="${o.skin}"/>`;
    s += `<g clip-path="url(#${id}face)">`
      + `<path d="M340 186 C392 220 392 300 378 360 C366 400 340 430 300 456 L420 456 L420 186 Z" fill="${skinSh}"/>`
      + `<path d="${S.bang}" transform="translate(4 16)" fill="${skinSh}"/>`
      + `<path d="${FACE}" fill="url(#${id}rim)"/></g>`;
    s += `<path d="${FACE}" fill="none" stroke="${L}" stroke-width="3"/>`;
    s += `<path d="M262 430 Q300 462 338 430" fill="none" stroke="${L}" stroke-width="2" opacity="0"/>`;
    // 이목구비
    s += extras(Object.assign({}, o, { expr: Object.assign({}, o.expr, { sweat: 0, anger: 0, sparkle: 0, tears: 0 }) }), id);
    s += `<g transform="translate(300 346) scale(1.16) translate(-300 -330)">` + eyeSVG(261, o, -1, id + 'L') + eyeSVG(339, o, 1, id + 'R') + eyeHighlights(o) + `</g>`;
    s += `<path d="M298 392 Q303 400 297 404" fill="none" stroke="${skinSh2}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<g transform="translate(0 22)">` + mouth(o) + `</g>`;
    if (o.expr.tears) s += extras({ ...o, expr: { tears: 1, blush: 0 } }, id);
    // 옆머리
    S.side.forEach(d => {
      s += `<g transform="rotate(${sway * 1.2} 230 240)"><path d="${d}" fill="url(#${id}hg)" stroke="${L}" stroke-width="3" stroke-linejoin="round"/></g>`;
      s += `<g transform="rotate(${-sway * 1.2} 370 240)"><path d="${mirror(d)}" fill="url(#${id}hg)" stroke="${L}" stroke-width="3" stroke-linejoin="round"/></g>`;
    });
    // 앞머리 + 셀 음영 + 천사링 하이라이트
    s += `<clipPath id="${id}bang"><path d="${S.bang}"/></clipPath>`;
    s += `<path d="${S.bang}" fill="url(#${id}hg)"/>`;
    s += `<g clip-path="url(#${id}bang)">`
      + `<path d="M330 140 C400 170 420 250 410 340 L460 340 L460 140 Z" fill="${shade(H, -0.2)}" opacity="0.8"/>`
      + shards(H)
      + `<path d="M262 170 Q248 200 252 240 M300 166 Q296 200 300 230 M338 172 Q350 200 346 238" fill="none" stroke="${shade(H, -0.3)}" stroke-width="2.5" opacity="0.6"/>`
      + `</g>`;
    s += `<path d="${S.bang}" fill="none" stroke="${L}" stroke-width="3.5" stroke-linejoin="round"/>`;
    s += `<g opacity="0.9" transform="translate(300 346) scale(1.16) translate(-300 -330) translate(0 -6)">` + brows(o) + `</g>`;
    // 아호게(삐친 머리)
    s += `<path d="M300 160 Q${318 + sway * 3} 112 ${340 + sway * 4} 122 Q${316 + sway * 2} 128 306 160" fill="url(#${id}hg)" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`;
    // 땀·분노 마크·반짝이 (머리 위층)
    s += extras(Object.assign({}, o, { expr: { sweat: o.expr.sweat, anger: o.expr.anger, sparkle: o.expr.sparkle, blush: 0 } }), id);
    s += `</g></g></svg>`;
    return s;
  };
})();
