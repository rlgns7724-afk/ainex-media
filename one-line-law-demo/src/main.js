// 「한 줄 법 (One-Line Law)」 데모 — 상태 머신 · 입력 · 메인 루프 · 테스트 훅
import { Simulation, simulateScenario } from './sim.js';
import { Renderer, W, H } from './ui.js';
import { Sfx } from './audio.js';
import { loadAssets } from './art.js';
import { computeGrade } from './laws.js';
import { generateMap, countKinds } from './mapgen.js';
import { t } from './i18n.js';

function randomSeed() {
  return Math.floor(Math.random() * 9000) + 1000;
}

function clampSeed(n) {
  n = Math.trunc(Number(n));
  if (!Number.isFinite(n)) return randomSeed();
  return Math.max(1, Math.min(9999, n));
}

class Game {
  constructor(canvas, B, lawsData, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.B = B;
    this.lawsData = lawsData;
    this.assets = assets;
    this.lang = 'ko';
    this.state = 'TITLE';
    this.seed = randomSeed();
    this.runSeed = null;
    this.sim = null;
    this.speedIdx = 0;
    this.paused = false;
    this.accum = 0;
    this.draft = null;
    this.draftSeason = 1;
    this.draftT0 = 0;
    this.settlement = null;
    this.settleT0 = 0;
    this.analysis = null;
    this.grade = null;
    this.modals = { restart: false, log: false };
    this.logScroll = undefined;
    this.seedInput = { focused: false, buf: '' };
    this.mouse = { x: -999, y: -999 };
    this.toast = null;
    this.sfx = new Sfx();
    this.sfx.preload();
    this.renderer = new Renderer(this);
    this.lastNow = 0;
    this.firstInteraction = false;
  }

  now() {
    return performance.now() / 1000;
  }

  // ------------------------------------------------------------ 시작/진행
  startRun(seed) {
    this.seed = seed;
    this.runSeed = seed;
    this.speedIdx = 0;
    this.paused = false;
    this.accum = 0;
    this.modals = { restart: false, log: false };
    this.analysis = null;
    this.grade = null;
    this.settlement = null;
    this.sim = new Simulation(seed, this.B, this.lawsData, { eventSink: (e) => this.renderer.handleEvent(e) });
    this.renderer.resetRunState();
    this.beginDraft();
  }

  beginDraft() {
    this.draftSeason = this.sim.season;
    this.draft = this.sim.makeDraft(this.sim.season);
    this.state = 'DRAFT';
    this.renderer.onEnterDraft();
  }

  chooseDraft(idx) {
    if (this.state !== 'DRAFT') return;
    const law = this.draft[idx];
    if (!law) return;
    this.sfx.play('sfx_law_stamp');
    this.sim.startSeason(law.id);
    this.enterSimulating();
  }

  rejectDraft() {
    if (this.state !== 'DRAFT') return;
    this.sim.startSeason(null);
    this.enterSimulating();
  }

  enterSimulating() {
    this.state = 'SIMULATING';
    this.accum = 0;
    this.paused = false;
    this.renderer.beginSeasonFx();
    this.sfx.play('sfx_season_bell');
  }

  finishSeason() {
    this.settlement = this.sim.settlementData();
    this.settleT0 = this.now();
    this.state = 'SETTLEMENT';
    this.paused = false;
    this.sfx.play('sfx_season_bell');
    this.renderer.onEnterSettlement();
  }

  continueFromSettlement() {
    if (this.state !== 'SETTLEMENT') return;
    if (this.sim.result) {
      this.analysis = this.sim.analyze();
      this.grade = computeGrade(this.sim.goalsMet, this.sim.discontent, this.sim.result);
      this.state = 'RESULT';
      this.renderer.onEnterResult();
    } else {
      this.sim.season += 1;
      this.beginDraft();
    }
  }

  // ------------------------------------------------------------ 조작
  togglePause() {
    if (this.state === 'SIMULATING') this.paused = !this.paused;
  }

  setSpeed(i) {
    if (i < 0 || i > 2) return;
    this.speedIdx = i;
    if (this.state === 'SIMULATING') this.paused = false;
  }

  cycleSpeed() {
    this.setSpeed((this.speedIdx + 1) % 3);
  }

  toggleLang() {
    this.lang = this.lang === 'ko' ? 'en' : 'ko';
    document.documentElement.lang = this.lang;
    document.title = this.lang === 'ko' ? '한 줄 법 · One-Line Law — 무료 데모' : 'One-Line Law · 한 줄 법 — Free Demo';
  }

  toggleMute() {
    this.sfx.muted = !this.sfx.muted;
  }

  doAction(action) {
    if (this.modals.restart && !action.startsWith('restart_')) return;
    if (this.modals.log && !action.startsWith('log_') && action !== 'hud_mute' && action !== 'hud_lang') return;
    if (action === 'title_seed') {
      this.seedInput.focused = true;
      this.seedInput.buf = String(this.seed);
      return;
    }
    if (action === 'title_new_seed') {
      this.seed = randomSeed();
      this.seedInput.focused = false;
      return;
    }
    if (action === 'title_start') {
      this.seedInput.focused = false;
      this.startRun(this.seed);
      return;
    }
    if (action === 'hud_pause' || action === 'pause_toggle') {
      this.togglePause();
      return;
    }
    if (action === 'hud_restart') {
      if (this.state !== 'TITLE') this.modals.restart = true;
      return;
    }
    if (action === 'hud_lang') {
      this.toggleLang();
      return;
    }
    if (action === 'hud_mute') {
      this.toggleMute();
      return;
    }
    if (action.startsWith('speed_')) {
      this.setSpeed(parseInt(action.slice(6), 10));
      return;
    }
    if (action === 'log_open') {
      this.logScroll = undefined;
      this.modals.log = true;
      return;
    }
    if (action === 'log_close') {
      this.modals.log = false;
      return;
    }
    if (action.startsWith('draft_')) {
      const p = action.slice(6);
      if (p === 'reject') this.rejectDraft();
      else this.chooseDraft(parseInt(p, 10));
      return;
    }
    if (action === 'settle_continue') {
      this.continueFromSettlement();
      return;
    }
    if (action === 'restart_same') {
      this.modals.restart = false;
      this.startRun(this.runSeed);
      return;
    }
    if (action === 'restart_new') {
      this.modals.restart = false;
      this.startRun(randomSeed());
      return;
    }
    if (action === 'restart_cancel') {
      this.modals.restart = false;
      return;
    }
    if (action === 'res_same') {
      this.startRun(this.runSeed);
      return;
    }
    if (action === 'res_new') {
      this.startRun(randomSeed());
      return;
    }
    if (action === 'res_end') {
      this.state = 'TITLE';
      this.sim = null;
      this.seed = this.runSeed || this.seed;
      this.renderer.onEnterTitle();
      return;
    }
    if (action === 'res_wishlist') {
      this.toast = { text: t(this.lang, 'toast_wishlist'), until: this.now() + 2.2 };
      return;
    }
  }

  // ------------------------------------------------------------ 좌표
  toLogical(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * W;
    const y = ((clientY - r.top) / r.height) * H;
    if (x < 0 || x > W || y < 0 || y > H) return null;
    return { x, y };
  }

  onPointerMove(e) {
    const p = this.toLogical(e.clientX, e.clientY);
    if (p) {
      this.mouse.x = p.x;
      this.mouse.y = p.y;
    } else {
      this.mouse.x = -999;
      this.mouse.y = -999;
    }
    let overAny = false;
    if (p) {
      for (const h of this.renderer.hot) {
        if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
          overAny = true;
          break;
        }
      }
    }
    this.canvas.style.cursor = overAny ? 'pointer' : 'default';
  }

  onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    this.sfx.unlock();
    const p = this.toLogical(e.clientX, e.clientY);
    if (this.state === 'TITLE' && this.seedInput.focused) {
      const hitSeed = p && p.x >= 444 && p.x <= 594 && p.y >= 430 && p.y <= 476;
      if (!hitSeed) this.seedInput.focused = false;
    }
    if (!p) return;
    if (this.state === 'SETTLEMENT' && !this.modals.restart && !this.modals.log) {
      this.continueFromSettlement();
      return;
    }
    for (let i = this.renderer.hot.length - 1; i >= 0; i--) {
      const h = this.renderer.hot[i];
      if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
        this.doAction(h.id);
        return;
      }
    }
  }

  onWheel(e) {
    if (!this.modals.log || !this.sim) return;
    const total = this.sim.logs.length * 19;
    const listH = 520 - 84;
    const maxScroll = Math.max(0, total - listH);
    if (this.logScroll === undefined) this.logScroll = maxScroll;
    this.logScroll = Math.max(0, Math.min(maxScroll, this.logScroll + e.deltaY));
    e.preventDefault();
  }

  onKeyDown(e) {
    const k = e.key;
    if (this.state === 'TITLE' && this.seedInput.focused) {
      if (/^[0-9]$/.test(k)) {
        if (this.seedInput.buf.length < 4) this.seedInput.buf += k;
        e.preventDefault();
        return;
      }
      if (k === 'Backspace') {
        this.seedInput.buf = this.seedInput.buf.slice(0, -1);
        e.preventDefault();
        return;
      }
      if (k === 'Enter') {
        if (this.seedInput.buf.length === 4) {
          this.seed = clampSeed(parseInt(this.seedInput.buf, 10));
          this.seedInput.focused = false;
          this.startRun(this.seed);
        } else {
          this.seedInput.focused = false;
        }
        e.preventDefault();
        return;
      }
      if (k === 'Escape') {
        this.seedInput.focused = false;
        e.preventDefault();
        return;
      }
    }
    if (k === 'l' || k === 'L') {
      this.toggleLang();
      return;
    }
    if (k === 'm' || k === 'M') {
      this.toggleMute();
      return;
    }
    if (this.modals.restart) {
      if (k === 'Escape') this.modals.restart = false;
      return;
    }
    if (this.modals.log) {
      if (k === 'Escape' || k === 'Enter') this.modals.log = false;
      return;
    }
    if (this.state === 'TITLE') {
      if (k === 'Enter' || k === ' ') {
        this.startRun(this.seed);
        e.preventDefault();
      }
      return;
    }
    if (this.state === 'DRAFT') {
      if (k === '1' || k === '2' || k === '3') {
        this.chooseDraft(parseInt(k, 10) - 1);
        e.preventDefault();
        return;
      }
      if (k === '0' || k === 'Escape') {
        this.rejectDraft();
        e.preventDefault();
        return;
      }
      if (k === 'r' || k === 'R') {
        this.modals.restart = true;
        return;
      }
      return;
    }
    if (this.state === 'SIMULATING') {
      if (k === ' ') {
        this.togglePause();
        e.preventDefault();
        return;
      }
      if (k === 'f' || k === 'F') {
        this.cycleSpeed();
        return;
      }
      if (k === 'r' || k === 'R') {
        this.modals.restart = true;
        return;
      }
      return;
    }
    if (this.state === 'SETTLEMENT') {
      if (k === 'Enter' || k === ' ' || k === 'Escape') {
        this.continueFromSettlement();
        e.preventDefault();
        return;
      }
      if (k === 'r' || k === 'R') {
        this.modals.restart = true;
        return;
      }
      return;
    }
    if (this.state === 'RESULT') {
      if (k === 'Enter') {
        this.doAction('res_same');
        e.preventDefault();
        return;
      }
      if (k === 'r' || k === 'R') {
        this.modals.restart = true;
        return;
      }
    }
  }

  // ------------------------------------------------------------ 메인 루프
  frame(tsMs) {
    const now = tsMs / 1000;
    let dt = this.lastNow ? now - this.lastNow : 0.016;
    if (dt < 0) dt = 0;
    if (dt > 0.1) dt = 0.1;
    this.lastNow = now;

    if (this.state === 'SIMULATING' && !this.paused && !this.modals.restart && !this.modals.log) {
      this.accum += dt * this.B.SPEEDS[this.speedIdx] * this.B.TICK_HZ;
      let guard = 0;
      while (this.accum >= 1 - 1e-9 && guard < 40) {
        this.accum -= 1;
        guard += 1;
        this.sim.stepTick();
        if (this.sim.finished) break;
      }
      if (this.accum > 8) this.accum = 0;
      if (this.sim.finished) this.finishSeason();
    } else if (this.state === 'SETTLEMENT' && !this.modals.restart && !this.modals.log) {
      if (now - this.settleT0 >= 5.0) this.continueFromSettlement();
    }
    this.renderer.render(now, dt);
    requestAnimationFrame((ts) => this.frame(ts));
  }
}

// ------------------------------------------------------------ 부트스트랩
async function boot() {
  const [B, lawsData, assets] = await Promise.all([
    fetch('data/balance.json').then((r) => r.json()),
    fetch('data/laws.json').then((r) => r.json()),
    loadAssets(),
  ]);
  await Promise.all([document.fonts.load('16px Galmuri11'), document.fonts.load('700 16px Galmuri11')]);
  await document.fonts.ready;

  const canvas = document.getElementById('game');
  const fitCanvas = () => {
    const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.style.width = `${Math.floor(W * scale)}px`;
    canvas.style.height = `${Math.floor(H * scale)}px`;
  };
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  const game = new Game(canvas, B, lawsData, assets);

  const qs = new URLSearchParams(location.search);
  if (qs.get('seed')) game.seed = clampSeed(qs.get('seed'));
  if (qs.get('lang') === 'en') game.lang = 'en';
  document.documentElement.lang = game.lang;

  window.addEventListener('pointermove', (e) => game.onPointerMove(e));
  window.addEventListener('pointerdown', (e) => game.onPointerDown(e));
  window.addEventListener('keydown', (e) => game.onKeyDown(e));
  window.addEventListener('wheel', (e) => game.onWheel(e), { passive: false });

  window.OL = {
    game,
    B,
    lawsData,
    Simulation,
    runScenario: (seed, plan) => simulateScenario(seed, plan, B, lawsData),
    mapSummary: (seed) => {
      const m = generateMap(seed, B);
      return { counts: countKinds(m.grid), houses: m.houses, river: m.river, fallback: !!m.fallback, attempt: m.attempt ?? 0 };
    },
    state: () => ({
      state: game.state,
      seed: game.runSeed ?? game.seed,
      season: game.sim ? game.sim.season : null,
      draft: game.draft && game.state === 'DRAFT' ? game.draft.map((l) => l.id) : null,
      laws: game.sim ? [...game.sim.laws] : [],
      result: game.sim ? game.sim.result : null,
      grade: game.grade,
      food: game.sim ? game.sim.food : null,
      treasury: game.sim ? game.sim.treasury : null,
      happiness: game.sim ? game.sim.happiness : null,
      discontent: game.sim ? game.sim.discontent : null,
      pop: game.sim ? game.sim.pop : null,
      t: game.sim ? game.sim.t : null,
      tick: game.sim ? game.sim.tick : null,
      speed: B.SPEEDS[game.speedIdx],
      paused: game.paused,
      lang: game.lang,
      muted: game.sfx.muted,
      modals: { ...game.modals },
      audio: game.sfx.log.slice(-12),
    }),
    layout: () => {
      const bad = [];
      for (const h of game.renderer.hot) {
        if (h.x < 0 || h.y < 0 || h.x + h.w > W + 0.5 || h.y + h.h > H + 0.5) bad.push(h);
      }
      return { hot: game.renderer.hot.map((h) => ({ id: h.id, x: h.x, y: h.y, w: h.w, h: h.h })), violations: bad };
    },
    canvasRect: () => canvas.getBoundingClientRect().toJSON(),
    logCount: () => (game.sim ? game.sim.logs.length : 0),
  };
  window.OL_READY = true;
  document.getElementById('loading').style.display = 'none';
  requestAnimationFrame((ts) => game.frame(ts));
}

boot().catch((err) => {
  console.error(err);
  const el = document.getElementById('loading');
  if (el) el.textContent = '로드 실패: ' + err.message;
});
