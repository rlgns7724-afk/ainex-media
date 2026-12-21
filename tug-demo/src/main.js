// TUG! 진입점: 캔버스·입력·메인 루프·연출/사운드 이벤트 연결·테스트 훅
import { Game, OPPS, TEAM_DEFS, STAT_DEFS } from './game.js';
import { Fx } from './fx.js';
import { Sfx } from './audio.js';
import { setLang, t } from './i18n.js';
import { computeLayout, draw, regionAt } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

let dpr = 1;
let L = computeLayout(window.innerWidth, window.innerHeight);
const seed = params.get('seed') ? (parseInt(params.get('seed'), 10) >>> 0) : ((Date.now() ^ ((Math.random() * 1e9) | 0)) >>> 0);
const G = new Game(seed);
const fx = new Fx();
const sfx = new Sfx();

let lang = params.get('lang') === 'en' ? 'en' : 'ko';
setLang(lang);
const ui = { lang, muted: false, hoverId: null, toast: null, mx: -1, my: -1 };
let regions = [];
let last = performance.now();
let autoPlay = params.get('autoplay') === '1';

function resize() {
  const W = window.innerWidth, H = window.innerHeight;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  L = computeLayout(W, H);
  fx.W = W; fx.H = H; fx.u = L.u;
}
window.addEventListener('resize', resize);
resize();

// 폰트 미리 불러오기 (렌더 루프는 계속 돌므로 로드되면 자동 반영)
if (document.fonts && document.fonts.load) {
  Promise.resolve(document.fonts.load('16px Galmuri11')).catch(() => {});
  Promise.resolve(document.fonts.load('700 16px Galmuri11')).catch(() => {});
}

// ---------------- 연출/사운드 이벤트 ----------------
function dustBurst(x, y, dir, count = 9) {
  const u = L.u;
  fx.burst(x, y, {
    count, colors: ['#d9b382', '#c79a63', '#efd3a8', '#b98a55'],
    speed: 160 + 40 * u, angle: dir, spread: 1.9, shape: 'dust',
    size: 6.5 * u + 3, life: 0.5, g: 40, drag: 2.6,
  });
}

function ropeMid() {
  const m = G.match;
  const u = L.u;
  const p = Math.max(0, Math.min(1, m.p));
  const px = L.playerX - p * L.shift * 0.22;
  const ox = L.oppX - p * L.shift;
  return { x: (px + ox) / 2 + 20 * u, y: L.groundY - 82 * u, px, ox };
}

function handleEvents(events) {
  const u = L.u, fy = L.groundY;
  for (const { type, data } of events) {
    const m = G.match;
    const mid = ropeMid();
    switch (type) {
      case 'countdown': sfx.play('sfx_click', 0.5); break;
      case 'matchStart': sfx.play('sfx_cue', 0.7); break;

      case 'press': {
        sfx.play('sfx_press', 0.55);
        sfx.creakStart();
        dustBurst(L.playerX - 26 * u, fy, -Math.PI * 0.85, 4);
        break;
      }
      case 'perfect': {
        sfx.creakStop();
        fx.hitstop = 0.055;
        fx.addShake(6);
        fx.flashScreen(0.22, '255,236,140');
        const sz = Math.max(26, 34 * Math.min(L.f, 1.15));
        fx.popup(L.W / 2, L.H * (L.portrait ? 0.42 : 0.34), t('judgePerfect'), { size: sz, color: '#ffe36b', life: 0.85 });
        fx.popup(L.W / 2 + 54 * u, L.H * (L.portrait ? 0.46 : 0.39), t('popSnap'), { size: sz * 0.72, color: '#ffffff', life: 0.6 });
        if (m.combo >= 2) fx.popup(L.W / 2, L.H * (L.portrait ? 0.465 : 0.42), t('popCombo', { n: m.combo }), { size: sz * 0.55, color: '#ffb02e', life: 0.7 });
        dustBurst(mid.px - 28 * u, fy, -Math.PI * 0.72, 10);
        dustBurst(mid.ox - 30 * u, fy, -Math.PI * 0.28, 8);
        fx.burst(mid.x, mid.y, { count: 14, colors: ['#ffe36b', '#fff3b0', '#ffb02e'], speed: 240, shape: 'spark', size: 5 * u + 2.5, life: 0.42, g: 160 });
        fx.ring(mid.x, mid.y, 'rgba(255,232,130,0.9)', 70 * u + 24, 0.34, 5 * u + 2);
        sfx.play('sfx_snap', 0.9);
        sfx.play('sfx_perfect', 0.85, 1.0 + Math.min(0.25, m.combo * 0.025));
        break;
      }
      case 'counter': {
        sfx.creakStop();
        fx.hitstop = 0.07;
        fx.slowmo = 0.24;
        fx.addShake(12, 0.4);
        fx.flashScreen(0.5, '255,240,150');
        const sz = Math.max(27, 37 * Math.min(L.f, 1.15));
        fx.popup(L.W / 2, L.H * (L.portrait ? 0.42 : 0.34), t('judgeCounter'), { size: sz, color: '#fff3a0', life: 1.0 });
        fx.popup(L.W / 2, L.H * (L.portrait ? 0.47 : 0.40), t('popSnap'), { size: sz * 0.95, color: '#ffffff', life: 0.7 });
        dustBurst(mid.px - 28 * u, fy, -Math.PI * 0.72, 14);
        dustBurst(mid.ox - 34 * u, fy, -Math.PI * 0.28, 12);
        fx.burst(mid.x, mid.y, { count: 22, colors: ['#ffe36b', '#fff3b0', '#ffd23f', '#ff8c42'], speed: 300, shape: 'star', size: 7 * u + 3, life: 0.55, g: 180 });
        fx.ring(mid.x, mid.y, 'rgba(255,240,150,0.95)', 110 * u + 40, 0.42, 6 * u + 2);
        fx.ring(mid.x, mid.y, 'rgba(255,255,255,0.9)', 70 * u + 26, 0.32, 4 * u + 1.5);
        sfx.play('sfx_snap', 1.0);
        sfx.play('sfx_counter', 0.95);
        break;
      }
      case 'tired': {
        sfx.play('sfx_tired', 0.8);
        fx.popup(L.oppX + 10 * u, L.groundY - 150 * u, t('bannerTired'), { size: Math.max(18, 22 * Math.min(L.f, 1.15)), color: '#c9f3ff', life: 0.9 });
        break;
      }
      case 'judge_tired': {
        break;
      }
      case 'normal': {
        sfx.creakStop();
        fx.addShake(2.5);
        dustBurst(mid.px - 24 * u, fy, -Math.PI * 0.8, 5);
        fx.popup(L.W / 2, L.H * (L.portrait ? 0.45 : 0.37), t('judgeNormal'), { size: Math.max(15, 18 * Math.min(L.f, 1.1)), color: '#ffffff', life: 0.55 });
        sfx.play('sfx_snap', 0.45, 0.82);
        break;
      }
      case 'late': {
        sfx.creakStop();
        fx.addShake(3.5);
        dustBurst(mid.px - 24 * u, fy, -Math.PI * 0.8, 6);
        fx.popup(L.W / 2, L.H * (L.portrait ? 0.45 : 0.37), t('judgeLate'), { size: Math.max(17, 21 * Math.min(L.f, 1.1)), color: '#ffb37a', life: 0.7 });
        sfx.play('sfx_snap', 0.4, 0.72);
        break;
      }
      case 'slip': {
        sfx.creakStop();
        fx.hitstop = 0.05;
        fx.addShake(10, 0.35);
        fx.flashScreen(0.32, '255,96,70');
        const sz = Math.max(24, 32 * Math.min(L.f, 1.15));
        fx.popup(L.W / 2, L.H * (L.portrait ? 0.44 : 0.36), t('judgeSlip'), { size: sz, color: '#ff7a6a', life: 0.95 });
        fx.burst(mid.px + 10 * u, fy - 110 * u, { count: 12, colors: ['#8fd8ff', '#c9efff', '#5fb8f0'], speed: 200, angle: -Math.PI * 0.5, spread: 2.4, shape: 'sweat', size: 6 * u + 2, life: 0.6, g: 500 });
        dustBurst(mid.px - 20 * u, fy, -Math.PI * 0.5, 10);
        sfx.play('sfx_slip', 0.95);
        break;
      }
      case 'danger': {
        sfx.creakStop();
        fx.hitstop = 0.05;
        fx.addShake(11, 0.35);
        fx.flashScreen(0.36, '255,80,60');
        fx.popup(L.W / 2, L.H * (L.portrait ? 0.44 : 0.36), t('judgeDanger'), { size: Math.max(20, 26 * Math.min(L.f, 1.15)), color: '#ff6a5a', life: 0.95 });
        dustBurst(mid.px - 24 * u, fy, -Math.PI * 0.8, 8);
        sfx.play('sfx_danger', 0.9);
        break;
      }
      case 'win': {
        sfx.creakStop();
        const opp = data.opp;
        const ox = L.oppX - L.shift;
        fx.startFly(opp.key, ox, L.groundY, u);
        fx.coinRain(2.5);
        fx.confettiBurst(L.W / 2, L.groundY - 30 * u, 80, 1.0);
        fx.addShake(11, 0.5);
        fx.flashScreen(0.5, '255,240,160');
        fx.ring(L.W / 2, L.groundY - 80 * u, 'rgba(255,240,150,0.95)', 180 * u + 80, 0.5, 8 * u + 3);
        fx.popup(L.W / 2, L.H * (L.portrait ? 0.32 : 0.26), `+${data.reward}`, { size: Math.max(32, 44 * Math.min(L.f, 1.2)), color: '#ffe36b', life: 1.4 });
        sfx.play('sfx_victory', 0.9);
        sfx.play('sfx_coin', 0.85);
        break;
      }
      case 'heartLost': {
        fx.addShake(9, 0.4);
        fx.flashScreen(0.32, '255,80,80');
        fx.popup(L.W / 2, L.H * (L.portrait ? 0.36 : 0.30), t('heartsLost'), { size: Math.max(22, 28 * Math.min(L.f, 1.15)), color: '#ff7a7a', life: 1.0 });
        sfx.play('sfx_hurt', 0.9);
        break;
      }
      case 'lose': {
        sfx.creakStop();
        fx.addShake(10, 0.4);
        fx.flashScreen(0.3, '255,80,80');
        sfx.play('sfx_hurt', 0.9);
        break;
      }
      case 'relaxCue': sfx.play('sfx_cue', 0.8); break;
      case 'specialWarn': sfx.play('sfx_warn', 0.85); break;
      case 'specialActive': sfx.play('sfx_warn', 0.6, 1.15); break;
      case 'upgrade': sfx.play('sfx_upgrade', 0.8); break;
      case 'teamHire': sfx.play('sfx_enhance_ok', 0.55); break;
      case 'denied': {
        ui.toast = { text: t('shopNotEnough'), life: 1.5 };
        sfx.play('sfx_danger', 0.32, 1.6);
        break;
      }
      case 'enhanceStart': {
        sfx.play('sfx_press', 0.7);
        sfx.play('sfx_cue', 0.5);
        break;
      }
      case 'enhanceOk': sfx.creakStop(); sfx.play('sfx_enhance_ok', 0.9); break;
      case 'enhanceBig': sfx.creakStop(); sfx.play('sfx_enhance_big', 0.95); break;
      case 'enhanceFail': sfx.creakStop(); sfx.play('sfx_enhance_fail', 0.95); break;
      case 'shopEnter': sfx.play('sfx_click', 0.6); break;
      case 'ending': fx.confettiBurst(L.W / 2, L.H * 0.3, 120, 1.1); sfx.play('sfx_victory', 0.85); break;
      default: break;
    }
  }
}

// ---------------- 입력 ----------------
function toggleMute() {
  ui.muted = !ui.muted;
  sfx.unlock();
  sfx.setMuted(ui.muted);
}
function toggleLang() {
  lang = lang === 'ko' ? 'en' : 'ko';
  setLang(lang);
  ui.lang = lang;
  sfx.play('sfx_click', 0.5);
}

function onRegion(id) {
  if (id === 'ui.mute') { toggleMute(); return true; }
  if (id === 'ui.lang') { toggleLang(); return true; }
  switch (G.state) {
    case 'title':
      if (id === 'title.start') { sfx.unlock(); sfx.play('sfx_click', 0.7); G.startLeague(); }
      return true;
    case 'win':
      if (id === 'win.next' && G.winT >= 0.95) G.nextFromWin();
      return true;
    case 'lose':
      if (id === 'lose.retry') G.retryLose();
      return true;
    case 'ending':
      if (id === 'ending.restart') G.startLeague();
      return true;
    case 'shop': {
      if (id === 'shop.enhance') { G.startEnhance(); return true; }
      if (id === 'shop.next') { G.nextOpponent(); return true; }
      if (id === 'enhance.ok') { G.closeEnhance(); return true; }
      if (id.startsWith('shop.stat.')) { G.buyStat(id.slice('shop.stat.'.length)); return true; }
      if (id.startsWith('shop.team.')) { G.buyTeam(id.slice('shop.team.'.length)); return true; }
      return true;
    }
    default:
      return true;
  }
}

function pointerPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

function onDown(x, y) {
  sfx.unlock();
  if (G.state === 'shop' && G.enhance.phase === 'timing') { G.tapEnhance(); return; }
  if (G.state === 'shop' && G.enhance.phase === 'result') { G.closeEnhance(); return; }
  const hit = regionAt(regions, x, y);
  if (hit) {
    if (hit.id === 'enhance.ok' || hit.id === 'shop.enhance' || hit.id === 'shop.next') {
      // 그대로 처리
    }
    onRegion(hit.id);
    return;
  }
  if (G.state === 'shop') {
    if (G.enhance.phase === 'timing') { G.tapEnhance(); return; }
    if (G.enhance.phase === 'result') { G.closeEnhance(); return; }
    return;
  }
  if (G.state === 'match') {
    G.press();
    return;
  }
  if (G.state === 'win' && G.winT >= 0.95) { G.nextFromWin(); return; }
}

function onUp() {
  if (G.state === 'match') G.release();
}

canvas.addEventListener('pointerdown', (e) => {
  if (e.button != null && e.button !== 0) return;
  e.preventDefault();
  const p = pointerPos(e);
  ui.mx = p.x; ui.my = p.y;
  onDown(p.x, p.y);
});
window.addEventListener('pointerup', (e) => { onUp(); });
window.addEventListener('pointercancel', () => { onUp(); });
window.addEventListener('pointermove', (e) => {
  const p = pointerPos(e);
  ui.mx = p.x; ui.my = p.y;
});
window.addEventListener('keydown', (e) => {
  if (e.repeat) { if (e.code === 'Space' || e.code === 'Enter') e.preventDefault(); return; }
  const k = e.code;
  if (k === 'KeyM') { toggleMute(); return; }
  if (k === 'KeyL') { toggleLang(); return; }
  if (k === 'Space') {
    e.preventDefault();
    sfx.unlock();
    if (G.state === 'match') { G.press(); return; }
    if (G.state === 'shop') {
      if (G.enhance.phase === 'timing') G.tapEnhance();
      else if (G.enhance.phase === 'result') G.closeEnhance();
      return;
    }
    if (G.state === 'title') { G.startLeague(); return; }
    if (G.state === 'win' && G.winT >= 0.95) { G.nextFromWin(); return; }
    if (G.state === 'lose') { G.retryLose(); return; }
    if (G.state === 'ending') { G.startLeague(); return; }
  }
  if (k === 'Enter') {
    e.preventDefault();
    sfx.unlock();
    if (G.state === 'title') G.startLeague();
    else if (G.state === 'win' && G.winT >= 0.95) G.nextFromWin();
    else if (G.state === 'lose') G.retryLose();
    else if (G.state === 'ending') G.startLeague();
    else if (G.state === 'shop') {
      if (G.enhance.phase === 'timing') G.tapEnhance();
      else if (G.enhance.phase === 'result') G.closeEnhance();
    }
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    if (G.state === 'match') G.release();
  }
});

// ---------------- 메인 루프 ----------------
function step(realDt) {
  if (ui.toast) { ui.toast.life -= realDt; if (ui.toast.life <= 0) ui.toast = null; }
  let gdt = realDt;
  if (fx.hitstop > 0) {
    fx.hitstop = Math.max(0, fx.hitstop - realDt);
    gdt = 0;
  } else if (fx.slowmo > 0) {
    fx.slowmo = Math.max(0, fx.slowmo - realDt);
    gdt = realDt * 0.26;
  }
  if (gdt > 0) {
    G.update(gdt);
    const ev = G.drainEvents();
    if (ev.length) handleEvents(ev);
  }
  fx.update(gdt > 0 ? gdt : realDt * 0.2);
  if (autoPlay) G.autoInput();

  // 줄 '끼이익' 지속음
  if (G.state === 'match' && G.match.holding) {
    const sp = G.match.oppState === 'special_tele' || G.match.oppState === 'special_active';
    sfx.creakUpdate(G.match.gauge, sp);
  } else if (sfx.creak) {
    sfx.creakStop();
  }
}

function render() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, L.W, L.H);
  regions = draw(ctx, G, L, fx, ui);
  const hit = regionAt(regions, ui.mx, ui.my);
  ui.hoverId = hit ? hit.id : null;
  canvas.style.cursor = ui.hoverId || G.state === 'match' ? 'pointer' : 'default';
}

let firstFrame = true;
function frame(now) {
  const realDt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  step(realDt);
  render();
  if (firstFrame) {
    firstFrame = false;
    const ld = document.getElementById('loading');
    if (ld) ld.remove();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------------- 테스트/검증 훅 ----------------
window.TUG = {
  game: G, fx, sfx, ui,
  state: () => G.snapshot(),
  regions: () => regions.map((r) => ({ ...r })),
  layout: () => JSON.parse(JSON.stringify(L)),
  press: () => G.press(),
  release: () => G.release(),
  setLang: (l) => { lang = l === 'en' ? 'en' : 'ko'; setLang(lang); ui.lang = lang; },
  setMuted: (m) => { ui.muted = !!m; sfx.setMuted(ui.muted); },
  debug: {
    autoPlay(v) { autoPlay = !!v; },
    setSeed(s) { G.seed = s >>> 0; G.rngState = s >>> 0; },
    // 렌더 없이 시뮬레이션만 빠르게 진행 (자동 조작은 실제 press/release/tapEnhance만 사용)
    fastForward(seconds, auto = true) {
      const stepDt = 1 / 120;
      let left = seconds;
      const prevAuto = autoPlay;
      autoPlay = auto;
      while (left > 0 && !['shop', 'win', 'lose', 'ending', 'title'].includes(G.state)) {
        G.update(stepDt);
        const ev = G.drainEvents();
        if (ev.length) handleEvents(ev);
        if (auto) G.autoInput();
        fx.update(stepDt);
        left -= stepDt;
      }
      autoPlay = prevAuto;
      return G.snapshot();
    },
  },
};
