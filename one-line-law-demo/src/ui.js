// 「한 줄 법」 화면 렌더러 — 단일 1280×720 Canvas 2D (DOM UI 없음)
// 레이아웃 수치는 설계서 §2-2 / §4 기준.
import { t, fmtNum, fmtSigned, fmtClock, hasKey } from './i18n.js';
import { CATEGORY_COLORS, STATS, STAT_ICON, COMBOS, combosFor, impactOf, comboBadge } from './laws.js';

export const W = 1280;
export const H = 720;
const MAP_X0 = 176;
const MAP_Y0 = 96;
const TILE0 = 64;
const FONT = 'Galmuri11, "Noto Sans CJK KR", sans-serif';

const C = {
  appBg: '#1E2A38',
  appBg2: '#16202B',
  parchment: '#F2E6C9',
  parchmentDark: '#E2D2AE',
  parchmentHi: '#FBF4E2',
  parchmentEdge: '#D8C49B',
  ink: '#2B2118',
  inkSoft: '#5B4636',
  leather: '#4A3426',
  leatherEdge: '#6B4E36',
  leatherSoft: '#A08568',
  danger: '#C0392B',
  dangerHi: '#E74C3C',
  ok: '#3E8E5A',
  okHi: '#6FCF97',
  gold: '#E0A526',
  goldHi: '#FFD700',
  info: '#3D7EA6',
  night: 'rgba(14,26,43,',
  gray: '#8A8F98',
  hudText: '#F2E6C9',
  hudSub: '#8FA3B8',
  btnDark: '#33475B',
};

const LOG_COLORS = {
  'food+': '#F2C14E',
  'food-': '#E74C3C',
  'treasury+': '#FFD700',
  'treasury-': '#E0A526',
  'happiness+': '#6FCF97',
  'happiness-': '#EB5757',
  'discontent+': '#E67E22',
  'discontent-': '#56CCF2',
  'pop+': '#7ED6DF',
  danger: '#E74C3C',
  info: '#E2D2AE',
};

const FLOAT_COLORS = {
  food: { pos: '#F2C14E', neg: '#E74C3C' },
  treasury: { pos: '#FFD700', neg: '#E0A526' },
  happiness: { pos: '#6FCF97', neg: '#EB5757' },
  discontent: { pos: '#E67E22', neg: '#56CCF2' },
  pop: { pos: '#7ED6DF', neg: '#7ED6DF' },
  health: { pos: '#6FCF97', neg: '#C0392B' },
  anger: { pos: '#E74C3C', neg: '#56CCF2' },
};

const CAT_ICON = {
  water_tax: 'law_coin',
  free_meals: 'law_bread',
  tithe: 'law_scroll',
  festival_day: 'law_ribbon',
  conscription: 'law_helmet',
  curfew: 'law_lantern',
  law_of_thieves: 'law_mask',
  love_thy_neighbor: 'law_heart',
  logging_ban: 'law_tree',
  migration_act: 'law_wagon',
  impiety: 'law_gate',
  flood_prophecy: 'law_wave',
};

const SEASON_ICON = ['hud_spring', 'hud_summer', 'hud_autumn', 'hud_winter'];
const SEASON_KEY = ['season_spring', 'season_summer', 'season_autumn', 'season_winter'];

function inside(mx, my, x, y, w, h) {
  return mx >= x && mx <= x + w && my >= y && my <= y + h;
}

function easeOut(p) {
  return 1 - (1 - p) * (1 - p);
}

export class Renderer {
  constructor(game) {
    this.game = game;
    this.ctx = game.ctx;
    this.assets = game.assets;
    this.hot = [];
    this.wrapCache = new Map();
    this.measureCache = new Map();
    this.resetRunState();
    this.resetFloats();
  }

  // ------------------------------------------------------------ 상태 초기화
  resetFloats() {
    this.floats = [];
    this.bubbles = new Map(); // vid -> {kind, t0, until}
    this.bubbleNext = new Map(); // vid -> {kind: nextTime}
    this.particles = [];
    this.fades = []; // {vid, key, x, y, t0, kind}
    this.tooltip = null;
  }

  resetRunState() {
    this.vpos = new Map();
    this.nightStarted = false;
    this.nightAlpha = 0;
    this.stampFx = null;
    this.shakeT0 = -10;
    this.shakeDur = 0;
    this.riotT0 = -10;
    this.wipeT0 = -10;
    this.floodFx = [];
    this.popFx = [];
    this.fadeFx = [];
    this.prevVals = { food: null, treasury: null, happiness: null, discontent: null, pop: null };
    this.valPop = {};
    this.logLineTimes = [];
    this.lastLogCount = 0;
    this.seedHover = false;
    this.resetFloats();
  }

  onEnterTitle() {
    this.resetFloats();
  }

  onEnterDraft() {
    const now = this.game.now();
    this.wipeT0 = now;
    this.floats = [];
    this.particles = [];
    this.stampFx = null;
    this.nightStarted = false;
    this.game.draftT0 = now;
  }

  beginSeasonFx() {
    this.floats = [];
    this.particles = [];
    this.nightStarted = false;
    this.nightAlpha = 0;
    this.floodFx = [];
    this.popFx = [];
  }

  onEnterSettlement() {
    // nothing special; modal draws from game.settlement
  }

  onEnterResult() {
    this.floats = [];
  }

  // ------------------------------------------------------------ 시뮬레이션 이벤트
  villagerPixel(vid) {
    const sim = this.game.sim;
    const v = sim.villagers.find((x) => x.id === vid);
    const p = this.vpos.get(vid);
    if (p) return { x: p.x, y: p.y };
    if (v) return { x: MAP_X0 + (v.x + 0.5) * TILE0, y: MAP_Y0 + (v.y + 0.5) * TILE0 };
    return { x: MAP_X0 + 256, y: MAP_Y0 + 256 };
  }

  handleEvent(e) {
    const g = this.game;
    const now = g.now();
    if (e.t === 'float') {
      let x;
      let y;
      if (e.v !== undefined) {
        const p = this.villagerPixel(e.v);
        x = p.x;
        y = p.y - 30;
      } else {
        x = MAP_X0 + (e.tx + 0.5) * TILE0;
        y = MAP_Y0 + (e.ty + 0.5) * TILE0 - 14;
      }
      y -= e.dy || 0;
      this.addFloat(e.stat, e.delta, x, y, e.v !== undefined ? `v${e.v}` : `t${e.tx},${e.ty}`, now);
    } else if (e.t === 'sfx') {
      g.sfx.play(e.name);
    } else if (e.t === 'bubble') {
      this.bubbles.set(e.v, { kind: e.kind, t0: now, until: now + (e.dur || 1.2) });
    } else if (e.t === 'riot') {
      this.riotT0 = now;
      this.shakeT0 = now;
      this.shakeDur = 0.4;
    } else if (e.t === 'stamp') {
      this.stampFx = { lawId: e.lawId, t0: now };
      this.shakeT0 = now;
      this.shakeDur = 0.1;
    } else if (e.t === 'night') {
      this.nightStarted = true;
    } else if (e.t === 'harvest') {
      this.popFx.push({ tx: e.tx, ty: e.ty, t0: now });
    } else if (e.t === 'flood') {
      this.floodFx.push({ tx: e.tx, ty: e.ty, river: e.river, t0: now });
    } else if (e.t === 'banish' || e.t === 'death') {
      const v = g.sim.villagers.find((x) => x.id === e.v);
      if (v) {
        const p = this.villagerPixel(e.v);
        this.fades.push({
          vid: e.v,
          x: p.x,
          y: p.y,
          t0: now,
          key: this.spriteKeyFor(v),
          face: this.vpos.get(v.id)?.face || 1,
          kind: e.t,
        });
        if (e.t === 'banish') this.popFx.push({ tx: v.x, ty: v.y, t0: now, kind: 'door' });
      }
    } else if (e.t === 'drink') {
      const p = this.villagerPixel(e.v);
      for (let i = 0; i < 2; i++) {
        this.particles.push({ x: p.x + (i ? 8 : -8), y: p.y - 14, vx: (i ? 14 : -14), vy: -30, t0: now, life: 0.5, color: '#6FB3D1', size: 4 });
      }
    }
  }

  addFloat(stat, delta, x, y, vkey, now) {
    const key = `${vkey}|${stat}|${delta >= 0 ? '+' : '-'}`;
    const recent = this.floats.find((f) => f.vkey === key && now - f.t0 < 0.5);
    if (recent) {
      recent.delta += delta;
      recent.t0 = now;
      return;
    }
    this.floats.push({ stat, delta, x, y, vkey, t0: now, dur: 0.8 });
    while (this.floats.length > 12) this.floats.shift();
  }

  spriteKeyFor(v) {
    const kind = v.role === 'soldier' ? 'soldier' : 'citizen';
    // 이동 중이면 걷기 프레임 — 렌더 시점에 다시 결정
    return `${kind}_idle`;
  }

  // ------------------------------------------------------------ 텍스트 유틸
  font(size, bold) {
    return `${bold ? '700 ' : ''}${size}px ${FONT}`;
  }

  measure(str, size, bold = false) {
    const k = `${size}|${bold ? 1 : 0}|${str}`;
    if (this.measureCache.has(k)) return this.measureCache.get(k);
    const ctx = this.ctx;
    ctx.save();
    ctx.font = this.font(size, bold);
    const w = ctx.measureText(str).width;
    ctx.restore();
    if (this.measureCache.size > 4000) this.measureCache.clear();
    this.measureCache.set(k, w);
    return w;
  }

  wrap(str, maxWidth, size, bold = false) {
    const k = `${size}|${bold ? 1 : 0}|${maxWidth}|${str}`;
    if (this.wrapCache.has(k)) return this.wrapCache.get(k);
    const ctx = this.ctx;
    ctx.save();
    ctx.font = this.font(size, bold);
    const lines = [];
    if (ctx.measureText(str).width <= maxWidth) {
      lines.push(str);
    } else {
      let line = '';
      for (const ch of str) {
        const test = line + ch;
        if (ctx.measureText(test).width > maxWidth && line.length) {
          const sp = line.lastIndexOf(' ');
          if (sp > 0) {
            lines.push(line.slice(0, sp).trimEnd());
            line = (line.slice(sp + 1) + ch).trimStart();
          } else {
            lines.push(line);
            line = ch === ' ' ? '' : ch;
          }
        } else {
          line = test;
        }
      }
      if (line.trim().length) lines.push(line.trimEnd());
    }
    ctx.restore();
    if (this.wrapCache.size > 2000) this.wrapCache.clear();
    this.wrapCache.set(k, lines);
    return lines;
  }

  fitLines(str, maxWidth, maxLines, sizes, bold = false) {
    for (const s of sizes) {
      const lines = this.wrap(str, maxWidth, s, bold);
      if (lines.length <= maxLines) return { size: s, lines };
    }
    const s = sizes[sizes.length - 1];
    return { size: s, lines: this.wrap(str, maxWidth, s, bold).slice(0, maxLines) };
  }

  fitOne(str, maxWidth, sizes, bold = false) {
    for (const s of sizes) {
      if (this.measure(str, s, bold) <= maxWidth) return s;
    }
    return sizes[sizes.length - 1];
  }

  text(str, x, y, o = {}) {
    const ctx = this.ctx;
    const size = o.size || 13;
    const bold = !!o.bold;
    ctx.save();
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    ctx.font = this.font(size, bold);
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'alphabetic';
    if (o.outline) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = o.outlineW || 3.5;
      ctx.strokeStyle = o.outline;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = o.color || C.ink;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  // ------------------------------------------------------------ 도형 유틸
  rr(x, y, w, h, r, fill, stroke, lw = 2) {
    const ctx = this.ctx;
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  panel(x, y, w, h, o = {}) {
    const ctx = this.ctx;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.25)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    this.rr(x, y, w, h, o.r ?? 6, o.fill || C.parchment, null);
    ctx.restore();
    if (o.stroke !== null) this.rr(x, y, w, h, o.r ?? 6, null, o.stroke || C.inkSoft, o.lw ?? 2);
    if (o.hi) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      this.rr(x + 2, y + 2, w - 4, h - 4, Math.max(0, (o.r ?? 6) - 2), null, C.parchmentHi, 1);
      ctx.restore();
    }
  }

  sprite(key, x, y, w, h, alpha = 1) {
    const im = this.assets.img[key];
    if (!im) return;
    const ctx = this.ctx;
    ctx.save();
    if (alpha !== 1) ctx.globalAlpha *= alpha;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, x, y, w, h);
    ctx.restore();
  }

  variant(key, mode, x, y, scale = 4) {
    const c = this.assets.variant[`${key}|${mode}`];
    const ctx = this.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (c) ctx.drawImage(c, x, y, c.width * scale, c.height * scale);
    else {
      const im = this.assets.img[key];
      if (im) ctx.drawImage(im, x, y, 64, 64);
    }
    ctx.restore();
  }

  nameOf(id) {
    const g = this.game;
    const l = g.sim && g.sim.lawById[id];
    return l ? l.name[g.lang] : id;
  }

  logText(entry) {
    const g = this.game;
    const params = { ...entry.params };
    if (params.lawId) params.law = this.nameOf(params.lawId);
    return t(g.lang, entry.key, params);
  }

  sourceName(src) {
    const g = this.game;
    if (g.sim && g.sim.lawById[src]) return this.nameOf(src);
    const k = `src_${src}`;
    return hasKey(g.lang, k) ? t(g.lang, k) : src;
  }

  // ------------------------------------------------------------ 프레임 진입
  render(now, dt) {
    const g = this.game;
    this.hot = [];
    this.tooltip = null;
    this.update(now, dt);
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;

    if (g.state === 'TITLE') {
      this.drawTitle(now);
      this.drawToast(now);
      return;
    }

    // 화면 흔들림
    ctx.save();
    if (now - this.shakeT0 < this.shakeDur) {
      const p = 1 - (now - this.shakeT0) / this.shakeDur;
      const amp = (this.shakeDur <= 0.15 ? 2 : 3) * p;
      ctx.translate(Math.sin(now * 90) * amp, Math.cos(now * 77) * amp);
    }

    ctx.fillStyle = C.appBg;
    ctx.fillRect(-8, -8, W + 16, H + 16);

    this.drawHud(now);
    this.drawLeftPanel(now);
    this.drawMap(now, dt);
    this.drawLawWall(now);
    this.drawBottomBar(now);

    // 일시정지 배지 (패널 위)
    if (g.state === 'SIMULATING' && g.paused) {
      const label = '❚❚  ' + t(g.lang, 'hud_paused');
      const bw = this.measure(label, 14, true) + 36;
      this.rr(W / 2 - bw / 2, 72, bw, 30, 6, 'rgba(15,20,28,0.88)', C.gold, 2);
      this.text(label, W / 2, 93, { size: 14, bold: true, align: 'center', color: C.gold });
    }

    if (g.state === 'DRAFT') this.drawDraft(now);
    if (g.state === 'SETTLEMENT') this.drawSettlement(now);
    if (g.state === 'RESULT') this.drawResult(now);
    if (this.tooltip) this.drawTooltip(this.tooltip, now);

    ctx.restore();

    if (g.modals.restart) this.drawRestartModal(now);
    if (g.modals.log) this.drawLogModal(now);
    if (now - this.wipeT0 < 0.3) {
      const p = 1 - (now - this.wipeT0) / 0.3;
      ctx.save();
      ctx.globalAlpha = Math.min(1, p * 0.9);
      ctx.fillStyle = C.parchment;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    this.drawToast(now);
  }

  // ------------------------------------------------------------ 업데이트(애니메이션 상태)
  update(now, dt) {
    const g = this.game;
    const sim = g.sim;
    if (!sim) return;
    const B = g.B;
    const mx = g.mouse.x;
    const my = g.mouse.y;

    // 밤 오버레이 알파
    const targetNight = this.nightStarted ? 0.35 : 0;
    const rate = 0.35 / 0.4;
    if (this.nightAlpha < targetNight) this.nightAlpha = Math.min(targetNight, this.nightAlpha + rate * dt);
    else if (this.nightAlpha > targetNight) this.nightAlpha = Math.max(targetNight, this.nightAlpha - rate * dt);

    // 주민 렌더 좌표 보간
    const running = g.state === 'SIMULATING' && !g.paused && !g.modals.restart && !g.modals.log;
    const speedMult = B.SPEEDS[g.speedIdx];
    for (const v of sim.villagers) {
      const tx = MAP_X0 + (v.x + 0.5) * TILE0;
      const ty = MAP_Y0 + (v.y + 0.5) * TILE0;
      let p = this.vpos.get(v.id);
      if (!p) {
        p = { x: tx, y: ty, face: 1, tx: v.x, ty: v.y };
        this.vpos.set(v.id, p);
        continue;
      }
      if (p.tx !== v.x || p.ty !== v.y) {
        if (tx < p.x - 2) p.face = -1;
        else if (tx > p.x + 2) p.face = 1;
        p.tx = v.x;
        p.ty = v.y;
      }
      const dx = tx - p.x;
      const dy = ty - p.y;
      const dist = Math.hypot(dx, dy);
      if (g.state !== 'SIMULATING') {
        p.x = tx;
        p.y = ty;
      } else if (running && dist > 0.01) {
        const tileTime = B.MOVE_SEC_PER_TILE * (v.health < B.WEAK_HEALTH_THRESHOLD ? B.WEAK_MULTIPLIER : 1);
        const step = (TILE0 / tileTime) * speedMult * dt;
        if (dist <= step) {
          p.x = tx;
          p.y = ty;
        } else {
          p.x += (dx / dist) * step;
          p.y += (dy / dist) * step;
        }
      }
    }

    // 말풍선 (조건 기반)
    if (g.state === 'SIMULATING' && running) {
      for (const v of sim.villagers) {
        if (!v.alive) continue;
        let cond = null;
        let dur = 1.2;
        if (v.hunger >= B.EAT_THRESHOLD && sim.food === 0) {
          cond = 'bread';
          dur = 1.5;
        } else if (v.thirst >= B.DRINK_THRESHOLD) {
          cond = 'water';
          dur = 1.2;
        } else if (v.anger >= 70) {
          cond = 'anger';
          dur = 1.2;
        } else if (v.state === 'STEAL') {
          cond = 'thief';
          dur = 1.0;
        }
        if (!cond) continue;
        const cur = this.bubbles.get(v.id);
        if (cur && cur.until > now) continue;
        let nextMap = this.bubbleNext.get(v.id);
        if (!nextMap) {
          nextMap = {};
          this.bubbleNext.set(v.id, nextMap);
        }
        if (now >= (nextMap[cond] || 0)) {
          this.bubbles.set(v.id, { kind: cond, t0: now, until: now + dur });
          nextMap[cond] = now + 2.0;
        }
      }
    }
    // 만료 정리
    for (const [vid, b] of this.bubbles) if (b.until <= now) this.bubbles.delete(vid);
    this.floats = this.floats.filter((f) => now - f.t0 < f.dur);
    this.particles = this.particles.filter((p) => now - p.t0 < p.life + 0.05);
    this.fades = this.fades.filter((f) => now - f.t0 < 0.5);
    this.floodFx = this.floodFx.filter((f) => now - f.t0 < 0.6);
    this.popFx = this.popFx.filter((f) => now - f.t0 < 0.2);

    // HUD 값 변경 팝(0.2초 scale 1.15→1)
    const cur = { food: Math.round(sim.food * 10) / 10, treasury: Math.round(sim.treasury * 10) / 10, happiness: Math.round(sim.happiness), discontent: Math.round(sim.discontent), pop: sim.pop };
    for (const k of Object.keys(cur)) {
      if (this.prevVals[k] !== null && this.prevVals[k] !== cur[k]) this.valPop[k] = now;
      this.prevVals[k] = cur[k];
    }
  }

  // ------------------------------------------------------------ 타이틀 화면
  drawTitle(now) {
    const g = this.game;
    const ctx = this.ctx;
    const mx = g.mouse.x;
    const my = g.mouse.y;
    ctx.fillStyle = C.appBg;
    ctx.fillRect(0, 0, W, H);
    // subtle pattern: faded grass row at bottom
    ctx.save();
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 20; i++) this.sprite(i % 2 ? 'grass_1' : 'grass_0', i * 64, 656, 64, 64);
    ctx.restore();
    // vignette
    const grd = ctx.createRadialGradient(640, 380, 200, 640, 380, 760);
    grd.addColorStop(0, 'rgba(0,0,0,0)');
    grd.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    // main parchment panel
    this.panel(170, 70, 940, 560, { fill: C.parchment, stroke: C.inkSoft, lw: 3, r: 10, hi: true });
    // decorative top strip: tiny law icons
    const deco = ['law_coin', 'law_bread', 'law_ribbon', 'law_scroll', 'law_tree', 'law_heart', 'law_mask', 'law_helmet'];
    deco.forEach((k, i) => this.sprite(k, 190 + i * 34 + 300, 88, 32, 32));
    // title
    this.text(t(g.lang, 'game_title'), 640, 196, { size: 64, bold: true, align: 'center', color: C.ink });
    this.text(t(g.lang, 'game_sub'), 640, 236, { size: 22, bold: true, align: 'center', color: C.inkSoft });
    // divider
    ctx.fillStyle = C.parchmentEdge;
    ctx.fillRect(360, 258, 560, 2);
    this.text(t(g.lang, 'tagline'), 640, 296, { size: 19, bold: true, align: 'center', color: C.ink });
    this.text(t(g.lang, 'title_desc1'), 640, 332, { size: 15, align: 'center', color: C.inkSoft });
    this.text(t(g.lang, 'title_desc2'), 640, 356, { size: 15, align: 'center', color: C.inkSoft });
    this.text(t(g.lang, 'title_howto'), 640, 390, { size: 12, align: 'center', color: C.inkSoft, alpha: 0.9 });

    // seed row
    const sy = 430;
    this.text(t(g.lang, 'title_seed'), 330, sy + 28, { size: 14, bold: true, color: C.inkSoft });
    const boxX = 444;
    const boxY = sy;
    const boxW = 150;
    const boxH = 46;
    const focus = g.seedInput.focused;
    this.rr(boxX, boxY, boxW, boxH, 6, focus ? C.parchmentHi : C.parchmentDark, focus ? C.gold : C.inkSoft, focus ? 3 : 2);
    const seedStr = focus ? g.seedInput.buf : `#${String(g.seed).padStart(4, '0')}`;
    this.text(seedStr + (focus && Math.floor(now * 2) % 2 === 0 ? '▌' : ''), boxX + boxW / 2, boxY + 31, { size: 20, bold: true, align: 'center', color: C.ink });
    this.hot.push({ x: boxX, y: boxY, w: boxW, h: boxH, id: 'title_seed' });

    // new seed button
    const nb = { x: 610, y: sy + 4, w: 130, h: 40 };
    const nbh = inside(mx, my, nb.x, nb.y, nb.w, nb.h);
    this.rr(nb.x, nb.y, nb.w, nb.h, 6, nbh ? C.parchmentHi : C.parchmentDark, nbh ? C.gold : C.inkSoft, 2);
    this.text(t(g.lang, 'title_new_seed'), nb.x + nb.w / 2, nb.y + 26, { size: 14, bold: true, align: 'center' });
    this.hot.push({ ...nb, id: 'title_new_seed' });

    // start button
    const sb = { x: 460, y: sy + 62, w: 360, h: 52 };
    const sbh = inside(mx, my, sb.x, sb.y, sb.w, sb.h);
    this.rr(sb.x, sb.y, sb.w, sb.h, 8, sbh ? C.goldHi : C.gold, C.inkSoft, 2);
    const startLabel = t(g.lang, 'title_start');
    this.text(startLabel, sb.x + sb.w / 2, sb.y + 34, { size: this.fitOne(startLabel, sb.w - 28, [20, 18, 16, 15], true), bold: true, align: 'center', color: C.ink });
    this.hot.push({ ...sb, id: 'title_start' });

    this.text(t(g.lang, 'title_seed_hint'), 640, 574, { size: 11, align: 'center', color: C.inkSoft, alpha: 0.9 });
    this.text(t(g.lang, 'title_hint'), 640, 664, { size: 13, align: 'center', color: C.hudSub });

    // top-right lang/mute
    this.drawHudButton(1270 - 36, 14, 'lang', now);
    this.drawHudButton(1270 - 36 - 40, 14, 'mute', now);
  }

  drawHudButton(x, y, kind, now) {
    const g = this.game;
    const ctx = this.ctx;
    const hov = inside(g.mouse.x, g.mouse.y, x, y, 36, 36);
    const active = kind === 'pause' && g.paused;
    this.rr(x, y, 36, 36, 6, active ? C.gold : hov ? C.parchmentHi : C.parchmentDark, C.inkSoft, 2);
    const cx = x + 18;
    const cy = y + 18;
    ctx.save();
    ctx.fillStyle = C.ink;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.5;
    if (kind === 'pause') {
      if (g.paused) {
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy - 8);
        ctx.lineTo(cx + 8, cy);
        ctx.lineTo(cx - 5, cy + 8);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(cx - 7, cy - 8, 5, 16);
        ctx.fillRect(cx + 2, cy - 8, 5, 16);
      }
    } else if (kind === 'restart') {
      ctx.beginPath();
      ctx.arc(cx, cy, 8, Math.PI * 0.25, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 8, cy - 9);
      ctx.lineTo(cx + 10, cy - 1);
      ctx.lineTo(cx + 2, cy - 3);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'lang') {
      ctx.restore();
      this.text(g.lang === 'ko' ? 'KR' : 'EN', cx, cy + 4, { size: 12, bold: true, align: 'center', color: C.ink });
      ctx.save();
    } else if (kind === 'mute') {
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy - 4);
      ctx.lineTo(cx - 4, cy - 4);
      ctx.lineTo(cx + 2, cy - 9);
      ctx.lineTo(cx + 2, cy + 9);
      ctx.lineTo(cx - 4, cy + 4);
      ctx.lineTo(cx - 9, cy + 4);
      ctx.closePath();
      ctx.fill();
      if (g.muted) {
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx + 5, cy - 5);
        ctx.lineTo(cx + 12, cy + 5);
        ctx.moveTo(cx + 12, cy - 5);
        ctx.lineTo(cx + 5, cy + 5);
        ctx.stroke();
      } else {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx + 3, cy, 6, -0.9, 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 3, cy, 11, -0.9, 0.9);
        ctx.stroke();
      }
    }
    ctx.restore();
    this.hot.push({ x, y, w: 36, h: 36, id: `hud_${kind}` });
  }

  // ------------------------------------------------------------ 상단 HUD
  drawHud(now) {
    const g = this.game;
    const sim = g.sim;
    const B = g.B;
    const ctx = this.ctx;
    ctx.fillStyle = C.appBg;
    ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = '#0F1720';
    ctx.fillRect(0, 63, W, 1);

    // 계절 박스 + 진행 바
    const seasonIdx = Math.max(0, Math.min(3, (g.state === 'DRAFT' ? g.draftSeason || sim.season : sim.season) - 1));
    this.sprite(SEASON_ICON[seasonIdx], 18, 14, 32, 32);
    this.text(t(g.lang, 'season_num', { name: t(g.lang, SEASON_KEY[seasonIdx]), n: seasonIdx + 1 }), 56, 32, { size: 18, bold: true, color: C.hudText });
    const bx = 16;
    const by = 44;
    const bw = 168;
    const bh = 8;
    this.rr(bx, by, bw, bh, 4, C.btnDark);
    // night zone (75%~100%)
    ctx.save();
    ctx.beginPath();
    ctx.rect(bx, by, bw, bh);
    ctx.clip();
    ctx.fillStyle = '#3D5A80';
    ctx.fillRect(bx + bw * 0.75, by, bw * 0.25, bh);
    let frac = 0;
    if (g.state === 'SIMULATING') frac = Math.max(0, Math.min(1, sim.t / B.SEASON_SECONDS));
    else if (g.state === 'SETTLEMENT' || g.state === 'RESULT') frac = 1;
    ctx.fillStyle = C.gold;
    ctx.fillRect(bx, by, bw * frac, bh);
    // 밤 경계 눈금
    ctx.fillStyle = C.parchment;
    ctx.fillRect(bx + bw * 0.75 - 1, by - 1, 2, bh + 2);
    // 현재 위치 커서
    if (g.state === 'SIMULATING') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx + bw * frac - 1, by - 2, 2, bh + 4);
    }
    ctx.restore();

    // 자원 칩 5개
    const chips = [
      { stat: 'food', x: 208, icon: 'hud_food', label: 'hud_food' },
      { stat: 'treasury', x: 336, icon: 'hud_treasury', label: 'hud_treasury' },
      { stat: 'happiness', x: 464, icon: 'hud_happiness', label: 'hud_happiness', gauge: true },
      { stat: 'discontent', x: 592, icon: 'hud_discontent', label: 'hud_discontent', gauge: true },
      { stat: 'pop', x: 720, icon: 'hud_pop', label: 'hud_pop', pop: true },
    ];
    const pop = sim.pop;
    const vals = {
      food: sim.food,
      treasury: sim.treasury,
      happiness: sim.happiness,
      discontent: sim.discontent,
      pop,
    };
    const target = B.POP_TARGETS[String(g.state === 'DRAFT' ? (g.draftSeason || sim.season) : sim.season)];
    for (const ch of chips) {
      const cx = ch.x;
      const cy = 8;
      const cw = 120;
      const chh = 48;
      let border = C.inkSoft;
      if (ch.stat === 'discontent' && sim.discontent >= 80 && Math.floor(now * 2) % 2 === 0) border = C.dangerHi;
      this.rr(cx, cy, cw, chh, 6, C.parchment, border, ch.stat === 'discontent' && border === C.dangerHi ? 3 : 2);
      this.sprite(ch.icon, cx + 8, cy + 11, 24, 24);
      // 라벨(우상단)
      let label = t(g.lang, ch.label);
      if (ch.pop && target !== undefined) label = t(g.lang, 'hud_goal', { n: target });
      this.text(label, cx + cw - 7, cy + 17, { size: 10, align: 'right', color: C.inkSoft });
      // 값
      let valStr;
      if (ch.pop) valStr = `${pop}/${sim.capacity()}`;
      else if (ch.stat === 'food' || ch.stat === 'treasury') valStr = fmtNum(vals[ch.stat]);
      else valStr = String(Math.round(vals[ch.stat]));
      let color = C.ink;
      if (ch.stat === 'food' && sim.food <= 0) color = C.dangerHi;
      const popAge = now - (this.valPop[ch.stat] ?? -10);
      const scale = popAge < 0.2 ? 1.15 - 0.15 * (popAge / 0.2) : 1;
      const vs = ch.pop ? 18 : 20;
      ctx.save();
      ctx.translate(cx + 37, cy + 36);
      ctx.scale(scale, scale);
      this.text(valStr, 0, 0, { size: vs, bold: true, color });
      ctx.restore();
      // 게이지
      if (ch.gauge) {
        const gv = Math.max(0, Math.min(100, ch.stat === 'happiness' ? sim.happiness : sim.discontent));
        let gcol = '#E67E22';
        if (ch.stat === 'happiness') gcol = gv >= 40 ? '#3E8E5A' : gv >= 20 ? '#E0A526' : '#C0392B';
        else if (gv >= 80 && Math.floor(now * 2) % 2 === 0) gcol = '#FF6B5A';
        this.rr(cx + 8, cy + 41, 104, 4, 2, C.btnDark);
        if (gv > 0) this.rr(cx + 8, cy + 41, Math.max(3, (104 * gv) / 100), 4, 2, gcol);
      }
    }

    // 우측 버튼 4개
    this.drawHudButton(1116, 14, 'pause', now);
    this.drawHudButton(1156, 14, 'restart', now);
    this.drawHudButton(1196, 14, 'lang', now);
    this.drawHudButton(1236, 14, 'mute', now);
  }

  // ------------------------------------------------------------ 좌측 패널
  drawLeftPanel(now) {
    const g = this.game;
    const sim = g.sim;
    const B = g.B;
    const x = 16;
    const y = 80;
    const w = 144;
    const h = 544;
    this.panel(x, y, w, h, { fill: C.parchment, stroke: C.inkSoft, lw: 2, r: 6, hi: true });

    const season = g.state === 'DRAFT' ? g.draftSeason || sim.season : sim.season;
    const target = B.POP_TARGETS[String(season)] ?? 8;
    const pop = sim.pop;
    const ok = pop >= target;

    this.text(t(g.lang, 'lp_goal'), 28, 104, { size: 13, bold: true, color: C.inkSoft });
    const gfit = this.fitLines(t(g.lang, 'lp_goal_line', { target }), 122, 1, [20, 18, 17, 16, 15, 14], true);
    this.text(gfit.lines[0] || '', 28, 134, { size: gfit.size, bold: true, color: C.ink });
    this.text(`${t(g.lang, 'hud_pop')} ${pop}`, 28, 160, { size: 14, bold: true, color: C.ink });
    // ✓ / ✗
    const sx = 144;
    const sy = 152;
    const ctx = this.ctx;
    ctx.save();
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ok ? C.ok : C.danger;
    if (ok) {
      ctx.beginPath();
      ctx.moveTo(sx - 12, sy);
      ctx.lineTo(sx - 4, sy + 8);
      ctx.lineTo(sx + 8, sy - 8);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(sx - 8, sy - 8);
      ctx.lineTo(sx + 8, sy + 8);
      ctx.moveTo(sx + 8, sy - 8);
      ctx.lineTo(sx - 8, sy + 8);
      ctx.stroke();
    }
    ctx.restore();
    for (const [i, ln] of this.wrap(t(g.lang, 'lp_goal_miss'), 122, 10).slice(0, 2).entries()) {
      this.text(ln, 28, 182 + i * 13, { size: 10, color: C.inkSoft });
    }

    ctx.fillStyle = C.parchmentEdge;
    ctx.fillRect(26, 214, 124, 1);

    this.text(t(g.lang, 'lp_seed'), 28, 238, { size: 11, color: C.inkSoft });
    this.text(`#${String(g.runSeed ?? g.seed).padStart(4, '0')}`, 28, 262, { size: 16, bold: true, color: C.ink });

    this.text(t(g.lang, 'lp_starv'), 28, 298, { size: 11, color: C.inkSoft });
    this.text(`${sim.starvationStreak} / ${B.STARVATION_LIMIT}`, 28, 322, { size: 16, bold: true, color: sim.starvationStreak >= 1 ? C.danger : C.ink });
    if (sim.starvationStreak >= 1 && Math.floor(now * 2) % 2 === 0) {
      ctx.beginPath();
      ctx.arc(138, 318, 5, 0, Math.PI * 2);
      ctx.fillStyle = C.dangerHi;
      ctx.fill();
    }

    this.text(t(g.lang, 'lp_laws'), 28, 358, { size: 11, color: C.inkSoft });
    this.text(`${sim.laws.length} / 4`, 28, 382, { size: 16, bold: true, color: C.ink });

    ctx.fillStyle = C.parchmentEdge;
    ctx.fillRect(26, 400, 124, 1);

    this.text(t(g.lang, 'lp_keys'), 28, 420, { size: 11, bold: true, color: C.inkSoft });
    const keys = ['hk_pause', 'hk_speed', 'hk_pick', 'hk_reject', 'hk_restart', 'hk_mute'];
    keys.forEach((k, i) => {
      const parts = this.fitLines(t(g.lang, k), 122, 1, [10, 9, 8.5]);
      this.text(parts.lines[0] || '', 28, 442 + i * 17, { size: parts.size, color: C.inkSoft });
    });
  }

  // ------------------------------------------------------------ 중앙 마을 맵
  drawMap(now, dt) {
    const g = this.game;
    const sim = g.sim;
    const B = g.B;
    const ctx = this.ctx;
    const ox = MAP_X0;
    const oy = MAP_Y0;
    const TS = TILE0;
    const G = B.GRID;

    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, TS * G, TS * G);
    ctx.clip();
    // 바탕(혹시 남는 틈)
    ctx.fillStyle = '#6B8F4E';
    ctx.fillRect(ox, oy, TS * G, TS * G);

    // 타일
    for (let x = 0; x < G; x++) {
      for (let y = 0; y < G; y++) {
        const tile = sim.grid[x][y];
        const px = ox + x * TS;
        const py = oy + y * TS;
        let key = tile.kind;
        if (key === 'grass') key = (x * 7 + y * 13) % 3 === 0 ? 'grass_1' : 'grass_0';
        if (key === 'field' && tile.fertile) key = 'field_fertile';
        // 수확 팝
        const pop = this.popFx.find((f) => f.tx === x && f.ty === y && f.kind !== 'door');
        if (pop && now - pop.t0 < 0.15) {
          this.sprite(key, px - 2, py - 2, TS + 4, TS + 4);
        } else {
          this.sprite(key, px, py, TS, TS);
        }
        // 강둑
        if (tile.kind === 'river') {
          ctx.fillStyle = '#C9B58C';
          const isLand = (nx, ny) => nx >= 0 && nx < G && ny >= 0 && ny < G && sim.grid[nx][ny].kind !== 'river';
          if (isLand(x - 1, y)) ctx.fillRect(px, py, 4, TS);
          if (isLand(x + 1, y)) ctx.fillRect(px + TS - 4, py, 4, TS);
          if (isLand(x, y - 1)) ctx.fillRect(px, py, TS, 4);
          if (isLand(x, y + 1)) ctx.fillRect(px, py + TS - 4, TS, 4);
        }
      }
    }
    // 맵 테두리
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(ox + 1, oy + 1, TS * G - 2, TS * G - 2);

    // 밤 오버레이
    if (this.nightAlpha > 0.001) {
      ctx.fillStyle = `${C.night}${this.nightAlpha.toFixed(3)})`;
      ctx.fillRect(ox, oy, TS * G, TS * G);
      // 집 창문 불빛
      for (let x = 0; x < G; x++) {
        for (let y = 0; y < G; y++) {
          if (sim.grid[x][y].kind !== 'house') continue;
          const px = ox + x * TS;
          const py = oy + y * TS;
          ctx.save();
          ctx.globalAlpha = this.nightAlpha / 0.35;
          ctx.fillStyle = 'rgba(255,224,138,0.55)';
          ctx.fillRect(px + 12, py + 32, 16, 16);
          ctx.fillRect(px + 36, py + 32, 16, 16);
          ctx.fillStyle = '#FFE9A8';
          ctx.fillRect(px + 16, py + 36, 8, 8);
          ctx.fillRect(px + 40, py + 36, 8, 8);
          ctx.restore();
        }
      }
    }

    // 밭/숲 점유 표시(작업 중인 칸에 작은 점)
    // (생략 — 스프라이트 흔들림으로 표현)

    // 주민들
    const riotShake = sim.result === 'LOSE_REBELLION' && (g.state === 'SIMULATING' || g.state === 'SETTLEMENT') && now - this.riotT0 < 3.0;
    for (const v of sim.villagers) {
      if (!v.alive) continue;
      const p = this.vpos.get(v.id);
      if (!p) continue;
      const moving = Math.hypot(v.x - p.tx, v.y - p.ty) > 0 || v.state === 'MOVE';
      let frameKey = 'idle';
      if (v.state === 'MOVE' || (v.state !== 'SLEEP' && moving && Math.hypot((MAP_X0 + (v.x + 0.5) * TS) - p.x, (MAP_Y0 + (v.y + 0.5) * TS) - p.y) > 3)) {
        frameKey = Math.floor(now / 0.2 + v.id * 0.37) % 2 === 0 ? 'walk1' : 'walk2';
      } else if (v.state === 'EAT') {
        frameKey = Math.floor(now / 0.2) % 2 === 0 ? 'idle' : 'walk1';
      }
      // 작업 중 흔들림
      let offX = 0;
      let offY = 0;
      if (v.state === 'HARVEST') offX = Math.sin(now * (Math.PI * 2) / 0.3 + v.id) * 2;
      if (v.state === 'STEAL') offY = -Math.abs(Math.sin(now * Math.PI * 8 + v.id)) * 2;
      if (v.state === 'DRINK') offY = Math.sin(now * 9 + v.id) * 1.5;
      if (riotShake) offX += Math.sin(now * 30 + v.id * 2) * 2.5;
      // 걷기 바운스
      let bounce = 0;
      if (frameKey === 'walk2') bounce = -3;
      if (v.state === 'SLEEP') bounce = 0;

      const kind = v.role === 'soldier' ? 'soldier' : 'citizen';
      const baseKey = `${kind}_${frameKey}`;
      const weak = v.health < B.WEAK_HEALTH_THRESHOLD;
      const angry = v.anger >= 70;
      const steal = v.state === 'STEAL';
      let vk = null;
      if (steal && angry) vk = `${baseKey}|angry_steal`;
      else if (steal) vk = `${baseKey}|steal`;
      else if (angry && weak) vk = `${baseKey}|angry_weak`;
      else if (angry) vk = `${baseKey}|angry`;
      else if (weak) vk = `${baseKey}|weak`;
      ctx.save();
      ctx.translate(p.x + offX, p.y - 6 + offY + bounce);
      ctx.scale(p.face, 1);
      ctx.imageSmoothingEnabled = false;
      if (!vk) {
        const im = this.assets.img[baseKey];
        if (im) ctx.drawImage(im, -32, -36, 64, 64);
      } else {
        const cv = this.assets.variant[vk];
        if (cv && cv.width === 18) ctx.drawImage(cv, -36, -40, 72, 72);
        else if (cv) ctx.drawImage(cv, -32, -36, 64, 64);
        else {
          const im = this.assets.img[baseKey];
          if (im) ctx.drawImage(im, -32, -36, 64, 64);
        }
      }
      ctx.restore();

      // 잠자는 표시
      if (v.state === 'SLEEP') {
        ctx.save();
        ctx.globalAlpha = 0.85;
        this.text('z', p.x + 15, p.y - 30 + Math.sin(now * 2 + v.id) * 2, { size: 12, bold: true, color: '#B7D8EA', outline: C.ink, outlineW: 2.5 });
        this.text('z', p.x + 22, p.y - 40 + Math.sin(now * 2 + 0.5 + v.id) * 2, { size: 9, bold: true, color: '#B7D8EA', outline: C.ink, outlineW: 2 });
        ctx.restore();
      }
    }

    // 추방/사망 페이드
    for (const f of this.fades) {
      const p = Math.min(1, (now - f.t0) / 0.5);
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.translate(f.x, f.y - 6 - p * 6);
      ctx.scale(f.face, 1);
      ctx.imageSmoothingEnabled = false;
      const im = this.assets.img[f.key];
      if (im) {
        if (p < 0.25) ctx.filter = 'brightness(2.4)';
        ctx.drawImage(im, -32, -36, 64, 64);
        ctx.filter = 'none';
      }
      ctx.restore();
    }

    // 대홍수 물결 링
    for (const f of this.floodFx) {
      const p = (now - f.t0) / 0.5;
      if (p > 1) continue;
      const cx = ox + (f.tx + 0.5) * TS;
      const cy = oy + (f.ty + 0.5) * TS;
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.9;
      ctx.strokeStyle = '#6FB3D1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 12 + p * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 말풍선
    for (const [vid, b] of this.bubbles) {
      const v = sim.villagers.find((x) => x.id === vid);
      if (!v) continue;
      const p = this.vpos.get(vid);
      if (!p) continue;
      const tprog = (now - b.t0) / Math.max(0.05, b.until - b.t0);
      const alpha = tprog > 0.8 ? Math.max(0, (1 - tprog) / 0.2) : 1;
      const bounce = Math.sin((now * Math.PI * 2) / 0.6) * 2;
      const bxx = p.x - 20;
      const byy = p.y - 86 + bounce;
      ctx.save();
      ctx.globalAlpha = alpha;
      this.rr(bxx, byy, 40, 36, 8, C.parchmentHi, C.inkSoft, 2);
      // 꼬리
      ctx.beginPath();
      ctx.moveTo(p.x - 6, byy + 35);
      ctx.lineTo(p.x, byy + 45);
      ctx.lineTo(p.x + 6, byy + 35);
      ctx.closePath();
      ctx.fillStyle = C.parchmentHi;
      ctx.fill();
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x - 6, byy + 36);
      ctx.lineTo(p.x, byy + 45);
      ctx.lineTo(p.x + 6, byy + 36);
      ctx.stroke();
      this.sprite(`bub_${b.kind}`, bxx + 4, byy + 2, 32, 32);
      ctx.restore();
    }

    // 플로팅 텍스트
    for (const f of this.floats) {
      const p = Math.min(1, (now - f.t0) / f.dur);
      const rise = easeOut(p) * 24;
      const alpha = p > 0.625 ? Math.max(0, 1 - (p - 0.625) / 0.375) : 1;
      const sign = f.delta >= 0 ? 'pos' : 'neg';
      const col = (FLOAT_COLORS[f.stat] || FLOAT_COLORS.food)[sign];
      const labelKey = `float_${f.stat}`;
      const label = hasKey(g.lang, labelKey) ? t(g.lang, labelKey) : f.stat;
      const str = `${fmtSigned(f.delta)} ${label}`;
      ctx.save();
      ctx.globalAlpha = alpha;
      this.text(str, f.x, f.y - rise, { size: 14, bold: true, align: 'center', color: col, outline: C.ink, outlineW: 3.5 });
      ctx.restore();
    }

    // 파티클
    for (const pt of this.particles) {
      const age = now - pt.t0;
      if (age > pt.life) continue;
      const px = pt.x + pt.vx * age;
      const py = pt.y + pt.vy * age + 60 * age * age;
      ctx.save();
      ctx.globalAlpha = 1 - age / pt.life;
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(px), Math.round(py), pt.size, pt.size);
      ctx.restore();
    }

    ctx.restore();
  }

  // ------------------------------------------------------------ 우측 법의 벽
  drawLawWall(now) {
    const g = this.game;
    const sim = g.sim;
    const ctx = this.ctx;
    const px = 704;
    const py = 80;
    const pw = 560;
    const ph = 544;
    // 가죽 패널
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    this.rr(px, py, pw, ph, 6, C.leather, null);
    ctx.restore();
    this.rr(px, py, pw, ph, 6, null, C.leatherEdge, 3);
    // 헤더
    this.text(t(g.lang, 'wall_title'), px + 16, py + 32, { size: 20, bold: true, color: C.parchment });
    this.text(t(g.lang, 'wall_count', { n: sim.laws.length }), px + pw - 16, py + 30, { size: 13, align: 'right', color: C.parchmentDark });
    ctx.fillStyle = C.leatherEdge;
    ctx.fillRect(px + 8, py + 44, pw - 16, 2);

    const laws = sim.laws;
    const mx = g.mouse.x;
    const my = g.mouse.y;
    let hoverSlot = -1;
    for (let i = 0; i < 8; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const sx = 712 + col * 276;
      const sy = 132 + row * 124;
      const sw = 264;
      const sh = 116;
      if (i < laws.length) {
        const id = laws[i];
        const law = sim.lawById[id];
        const hov = inside(mx, my, sx, sy, sw, sh);
        if (hov) hoverSlot = i;
        // 카드
        this.rr(sx, sy, sw, sh, 6, hov ? C.parchmentHi : C.parchment, hov ? C.gold : C.inkSoft, hov ? 3 : 2);
        // 좌측 카테고리 띠
        ctx.save();
        ctx.beginPath();
        this.rr(sx, sy, sw, sh, 6, null, null);
        ctx.clip();
        ctx.fillStyle = CATEGORY_COLORS[law.category] || C.gold;
        ctx.fillRect(sx, sy, 5, sh);
        ctx.restore();
        // 번호 배지
        ctx.beginPath();
        ctx.arc(sx + 20, sy + 19, 11, 0, Math.PI * 2);
        ctx.fillStyle = C.gold;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = C.inkSoft;
        ctx.stroke();
        this.text(String(i + 1), sx + 20, sy + 24, { size: 12, bold: true, align: 'center', color: C.ink });
        // 이름
        const other = g.lang === 'ko' ? 'en' : 'ko';
        this.text(law.name[g.lang], sx + 36, sy + 25, { size: 16, bold: true, color: C.ink });
        this.text(law.name[other], sx + 36, sy + 41, { size: 10, color: C.inkSoft });
        // 규칙 문구 (최대 2줄, 자동 축소)
        const fit = this.fitLines(law.rule[g.lang], sw - 24, 2, [12, 11, 10, 9]);
        fit.lines.forEach((ln, li) => {
          this.text(ln, sx + 12, sy + 61 + li * (fit.size + 2), { size: fit.size, color: C.ink });
        });
        // 법 반포 도장 이펙트
        if (this.stampFx && this.stampFx.lawId === id) {
          const age = now - this.stampFx.t0;
          if (age >= 0 && age < 0.7) {
            const sc = age < 0.15 ? 1.4 - 0.4 * (age / 0.15) : 1.0;
            const alpha = age < 0.35 ? 1 : Math.max(0, 1 - (age - 0.35) / 0.35);
            const size = 96 * sc;
            this.sprite('stamp', sx + sw / 2 - size / 2, sy + sh / 2 - size / 2, size, size, alpha);
          }
        }
        // 누적 기여
        const d = sim.ledger[id] || {};
        const parts = [];
        for (const st of STATS) {
          const dv = d[st] || 0;
          if (Math.abs(dv) > 1e-9) parts.push({ st, dv });
        }
        let recStr;
        if (!parts.length) recStr = t(g.lang, 'wall_no_record');
        else {
          const full = parts.map((p) => `${t(g.lang, 'stat_' + p.st)} ${fmtSigned(p.dv)}`).join(' · ');
          if (this.measure(full, 11) <= sw - 26) recStr = full;
          else recStr = parts.map((p) => `${t(g.lang, 'compact_' + p.st)} ${fmtSigned(p.dv)}`).join(' · ');
        }
        this.text(recStr, sx + 12, sy + 104, { size: 11, color: C.inkSoft });
        this.hot.push({ x: sx, y: sy, w: sw, h: sh, id: `slot${i}` });
      } else {
        // 빈 슬롯 (점선)
        ctx.save();
        ctx.setLineDash([5, 4]);
        this.rr(sx, sy, sw, sh, 6, 'rgba(0,0,0,0.14)', C.leatherEdge, 2);
        ctx.restore();
        this.text(t(g.lang, 'wall_empty'), sx + sw / 2, sy + sh / 2 + 4, { size: 11, align: 'center', color: C.leatherSoft });
      }
    }

    // 콤보 표시 줄
    const combos = combosFor(sim.lawSet);
    const cx0 = 712;
    const cy0 = 580;
    if (!combos.length) {
      this.text(t(g.lang, 'wall_no_combo'), cx0, cy0 + 24, { size: 13, color: C.leatherSoft });
    } else {
      let str = t(g.lang, 'wall_combo_prefix');
      const shown = combos.slice(0, 2).map((c) => `${this.nameOf(c.a)}+${this.nameOf(c.b)} ✔`);
      str += shown.join('   ');
      if (combos.length > 2) str += ' ' + t(g.lang, 'wall_more', { n: combos.length - 2 });
      this.text(str, cx0, cy0 + 24, { size: 13, bold: true, color: combos[0].harmful ? '#FF9B8A' : C.goldHi });
    }

    // 툴팁 대상
    if (hoverSlot >= 0 && g.state === 'SIMULATING' && !g.modals.restart && !g.modals.log) {
      this.tooltip = { slot: hoverSlot, lawId: laws[hoverSlot] };
    }
  }

  drawTooltip(tip, now) {
    const g = this.game;
    const sim = g.sim;
    const law = sim.lawById[tip.lawId];
    const ctx = this.ctx;
    const w = 300;
    const pad = 12;
    const ruleLines = this.wrap(law.rule[g.lang], w - pad * 2, 12);
    const other = g.lang === 'ko' ? 'en' : 'ko';
    const d = sim.ledger[tip.lawId] || {};
    const parts = [];
    for (const st of STATS) {
      const dv = d[st] || 0;
      if (Math.abs(dv) > 1e-9) parts.push(`${t(g.lang, 'stat_' + st)} ${fmtSigned(dv)}`);
    }
    const rec = parts.length ? parts.join(' · ') : t(g.lang, 'wall_no_record');
    const imp = impactOf(sim.ledger, tip.lawId, g.B.IMPACT_WEIGHTS);
    const recLines = this.wrap(t(g.lang, 'wall_tip_record', { record: rec }), w - pad * 2, 11);
    const h = pad + 18 + 18 + ruleLines.length * 15 + 8 + recLines.length * 14 + 16 + pad;
    const slotCol = tip.slot % 2;
    const slotRow = Math.floor(tip.slot / 2);
    const slotY = 132 + slotRow * 124;
    let x = 704 - w - 10;
    let y = Math.max(84, Math.min(640 - h, slotY - 4));
    if (slotCol === 1) x = 396 - 40; // stay left of the panel
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 8;
    this.rr(x, y, w, h, 6, 'rgba(15,20,28,0.92)', C.gold, 2);
    ctx.restore();
    let cy = y + pad + 14;
    this.text(law.name[g.lang], x + pad, cy, { size: 15, bold: true, color: C.goldHi });
    this.text(law.name[other], x + pad + this.measure(law.name[g.lang], 15, true) + 8, cy, { size: 10, color: '#C9D6E3' });
    cy += 20;
    for (const ln of ruleLines) {
      this.text(ln, x + pad, cy, { size: 12, color: '#FFFFFF' });
      cy += 15;
    }
    cy += 6;
    for (const ln of recLines) {
      this.text(ln, x + pad, cy, { size: 11, color: '#C9D6E3' });
      cy += 14;
    }
    cy += 14;
    this.text(t(g.lang, 'wall_tip_impact', { v: fmtSigned(imp) }), x + pad, cy, { size: 13, bold: true, color: imp >= 0 ? C.okHi : '#FF9B8A' });
  }

  // ------------------------------------------------------------ 하단 바
  drawBottomBar(now) {
    const g = this.game;
    const sim = g.sim;
    const ctx = this.ctx;
    ctx.fillStyle = C.appBg;
    ctx.fillRect(0, 640, W, 80);
    ctx.fillStyle = '#0F1720';
    ctx.fillRect(0, 640, W, 1);

    // 배속 버튼 1x / 2x / 4x
    const speeds = ['1x', '2x', '4x'];
    for (let i = 0; i < 3; i++) {
      const bx = 16 + i * 64;
      const by = 652;
      const active = g.speedIdx === i;
      const hov = inside(g.mouse.x, g.mouse.y, bx, by, 56, 40);
      this.rr(bx, by, 56, 40, 6, active ? C.gold : hov ? '#42596F' : C.btnDark, active ? C.inkSoft : '#223347', 2);
      this.text(speeds[i], bx + 28, by + 26, { size: 14, bold: true, align: 'center', color: active ? C.ink : C.hudText });
      this.hot.push({ x: bx, y: by, w: 56, h: 40, id: `speed_${i}` });
    }
    // 일시정지 버튼
    {
      const bx = 208;
      const by = 652;
      const hov = inside(g.mouse.x, g.mouse.y, bx, by, 56, 40);
      const active = g.paused;
      this.rr(bx, by, 56, 40, 6, active ? C.gold : hov ? '#42596F' : C.btnDark, '#223347', 2);
      ctx.save();
      ctx.fillStyle = active ? C.ink : C.hudText;
      if (g.paused) {
        ctx.beginPath();
        ctx.moveTo(bx + 23, by + 12);
        ctx.lineTo(bx + 37, by + 20);
        ctx.lineTo(bx + 23, by + 28);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(bx + 21, by + 12, 5, 16);
        ctx.fillRect(bx + 30, by + 12, 5, 16);
      }
      ctx.restore();
      this.hot.push({ x: bx, y: by, w: 56, h: 40, id: 'pause_toggle' });
    }

    // 실시간 로그 3줄
    this.text(t(g.lang, 'log_title'), 280, 658, { size: 9, color: C.hudSub });
    const logs = sim.logs;
    const last3 = logs.slice(-3);
    last3.forEach((entry, i) => {
      const str = `${fmtClock(entry.t)} ${this.logText(entry)}`;
      let fitted = str;
      if (this.measure(fitted, 13) > 916) {
        while (fitted.length > 4 && this.measure(fitted, 13) > 916) fitted = fitted.slice(0, -2);
        fitted += '…';
      }
      const alpha = last3.length === 3 && i === 0 ? 0.6 : 1;
      const y = 673 + i * 18;
      this.text(fitted, 280, y, { size: 13, color: LOG_COLORS[entry.kind] || C.hudText, alpha });
    });

    // 로그 기록 버튼
    {
      const bx = 1212;
      const by = 652;
      const hov = inside(g.mouse.x, g.mouse.y, bx, by, 44, 40);
      this.rr(bx, by, 44, 40, 6, hov ? '#42596F' : C.btnDark, '#223347', 2);
      this.text(t(g.lang, 'log_btn'), bx + 22, by + 25, { size: 11, bold: true, align: 'center', color: C.hudText });
      this.hot.push({ x: bx, y: by, w: 44, h: 40, id: 'log_open' });
    }
  }

  // ------------------------------------------------------------ 드래프트 팝업
  drawDraft(now) {
    const g = this.game;
    const ctx = this.ctx;
    const mx = g.mouse.x;
    const my = g.mouse.y;
    ctx.fillStyle = 'rgba(15,20,28,0.80)';
    ctx.fillRect(0, 0, W, H);

    const season = g.draftSeason || 1;
    const seasonKey = SEASON_KEY[Math.max(0, Math.min(3, season - 1))];
    this.text(t(g.lang, 'draft_title', { n: season, season: t(g.lang, seasonKey) }), 640, 104, { size: 28, bold: true, align: 'center', color: C.hudText });

    let hoverIdx = -1;
    for (let i = 0; i < g.draft.length; i++) {
      const law = g.draft[i];
      const bx = 150 + i * 350;
      const byBase = 150;
      const cw = 280;
      const ch = 400;
      const hovered = inside(mx, my, bx, byBase - 8, cw, ch + 16);
      if (hovered) hoverIdx = i;
      const by = byBase - (hovered ? 8 : 0);
      const catCol = CATEGORY_COLORS[law.category] || C.gold;
      // shadow + card
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 6;
      this.rr(bx, by, cw, ch, 8, hovered ? C.parchmentHi : C.parchment, null);
      ctx.restore();
      this.rr(bx, by, cw, ch, 8, null, hovered ? C.gold : C.inkSoft, hovered ? 3 : 2);
      // 상단 밴드
      ctx.save();
      ctx.beginPath();
      this.rr(bx, by, cw, ch, 8, null, null);
      ctx.clip();
      ctx.fillStyle = catCol;
      ctx.fillRect(bx, by, cw, 48);
      ctx.restore();
      const bandText = t(g.lang, `cat_${law.category}`);
      const bandColor = law.category === 'order' ? C.parchmentHi : C.ink;
      this.text(bandText, bx + cw / 2, by + 31, { size: 14, bold: true, align: 'center', color: bandColor });
      // 아이콘 48×48
      this.sprite(CAT_ICON[law.id] || 'law_coin', bx + cw / 2 - 24, by + 58, 48, 48);
      // 이름
      this.text(law.name[g.lang], bx + cw / 2, by + 142, { size: 22, bold: true, align: 'center', color: C.ink });
      const other = g.lang === 'ko' ? 'en' : 'ko';
      this.text(law.name[other], bx + cw / 2, by + 162, { size: 12, align: 'center', color: C.inkSoft });
      ctx.fillStyle = C.parchmentEdge;
      ctx.fillRect(bx + 22, by + 176, cw - 44, 1);
      // 규칙 문구
      let fit = this.fitLines(law.rule[g.lang], cw - 44, 6, [16, 15, 14, 13]);
      let ly = by + 204;
      for (const ln of fit.lines) {
        this.text(ln, bx + 22, ly, { size: fit.size, color: C.ink });
        ly += fit.size + 8;
      }
      // 선택 버튼
      const btn = { x: bx + 20, y: by + 346, w: 240, h: 36 };
      const bh = inside(mx, my, btn.x, btn.y, btn.w, btn.h);
      this.rr(btn.x, btn.y, btn.w, btn.h, 6, bh ? C.gold : C.parchmentDark, C.inkSoft, 2);
      this.text(t(g.lang, 'draft_pick', { n: i + 1 }), btn.x + btn.w / 2, btn.y + 24, { size: 14, bold: true, align: 'center', color: C.ink });

      // 예상 수치 (호버 시)
      if (hovered) {
        const estKey = `est_${law.id}`;
        let est = t(g.lang, estKey, { pop: g.sim.pop, hap: fmtNum(g.sim.pop * 0.3), fed: Math.floor(Math.min(g.sim.food, g.sim.pop)) });
        const efit = this.fitLines(est, 470, 1, [12, 11.5, 11, 10.5, 10]);
        this.text(efit.lines[0] || '', bx + cw / 2, byBase + ch + 22, { size: efit.size, align: 'center', color: C.goldHi });
      }
      this.hot.push({ x: bx, y: byBase - 8, w: cw, h: ch + 16, id: `draft_${i}` });
    }

    // 거부 버튼 (문구 길이에 따라 가로 확장 — KO 240, EN 은 더 넓게)
    {
      const rlabel = t(g.lang, 'draft_reject');
      const rsize = this.fitOne(rlabel, 500, [14, 13, 12, 11], true);
      const rw = Math.max(240, this.measure(rlabel, rsize, true) + 36);
      const rb = { x: 640 - rw / 2, y: 590, w: rw, h: 44 };
      const hov = inside(mx, my, rb.x, rb.y, rb.w, rb.h);
      this.rr(rb.x, rb.y, rb.w, rb.h, 6, hov ? C.parchmentHi : C.parchmentDark, hov ? C.danger : C.inkSoft, 2);
      this.text(rlabel, rb.x + rb.w / 2, rb.y + 28, { size: rsize, bold: true, align: 'center', color: C.ink });
      this.hot.push({ ...rb, id: 'draft_reject' });
    }
    this.text(t(g.lang, 'draft_hover_hint'), 640, 664, { size: 12, align: 'center', color: C.hudSub });
  }

  // ------------------------------------------------------------ 계절 결산 모달
  drawSettlement(now) {
    const g = this.game;
    const ctx = this.ctx;
    const data = g.settlement;
    if (!data) return;
    ctx.fillStyle = 'rgba(15,20,28,0.65)';
    ctx.fillRect(0, 0, W, H);
    const mx0 = 320;
    const my0 = 160;
    const mw = 640;
    const mh = 400;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
    this.rr(mx0, my0, mw, mh, 8, C.parchment, null);
    ctx.restore();
    this.rr(mx0, my0, mw, mh, 8, null, C.inkSoft, 2);
    this.rr(mx0 + 3, my0 + 3, mw - 6, mh - 6, 6, null, C.parchmentHi, 1);

    const seasonKey = SEASON_KEY[Math.max(0, Math.min(3, data.season - 1))];
    this.text(t(g.lang, 'settle_title', { n: data.season, season: t(g.lang, seasonKey) }), mx0 + 32, my0 + 46, { size: 24, bold: true, color: C.ink });

    const rowH = 44;
    data.rows.forEach((row, i) => {
      const ry = my0 + 62 + i * rowH;
      this.sprite(STAT_ICON[row.stat], mx0 + 34, ry + 8, 24, 24);
      this.text(t(g.lang, 'stat_' + row.stat), mx0 + 68, ry + 29, { size: 16, bold: true, color: C.ink });
      const dv = row.delta;
      const dstr = Math.abs(dv) < 1e-9 ? '0' : fmtSigned(dv);
      const dcol = Math.abs(dv) < 1e-9 ? C.inkSoft : dv > 0 ? C.ok : C.danger;
      this.text(dstr, mx0 + 300, ry + 30, { size: 18, bold: true, align: 'right', color: dcol });
      // 원인
      let causeStr;
      if (row.causes.length) {
        const parts = row.causes.map((c) => t(g.lang, 'cause_part', { name: this.sourceName(c.source), v: fmtSigned(c.delta) }));
        causeStr = t(g.lang, 'cause_arrow', { parts: parts.join(' · ') });
      } else {
        causeStr = t(g.lang, 'cause_none');
      }
      const fit = this.fitLines(causeStr, 316, 1, [13, 12, 11]);
      this.text(fit.lines[0] || '', mx0 + 316, ry + 29, { size: fit.size, color: C.inkSoft });
      ctx.fillStyle = C.parchmentEdge;
      ctx.fillRect(mx0 + 24, ry + rowH - 1, mw - 48, 1);
    });

    // 계속 버튼
    const btn = { x: mx0 + mw - 176, y: my0 + 296, w: 160, h: 40 };
    const hov = inside(g.mouse.x, g.mouse.y, btn.x, btn.y, btn.w, btn.h);
    this.rr(btn.x, btn.y, btn.w, btn.h, 6, hov ? C.parchmentHi : C.parchmentDark, C.inkSoft, 2);
    this.text(t(g.lang, 'settle_continue'), btn.x + btn.w / 2, btn.y + 26, { size: 14, bold: true, align: 'center', color: C.ink });
    this.hot.push({ ...btn, id: 'settle_continue' });

    const remain = Math.max(0, 5.0 - (now - g.settleT0));
    this.text(t(g.lang, 'settle_auto', { s: fmtNum(Math.ceil(remain * 10) / 10) }), mx0 + 32, my0 + 322, { size: 11, color: C.inkSoft });
    // 카운트다운 바
    const barX = mx0 + 32;
    const barY = my0 + 356;
    const barW = mw - 64;
    this.rr(barX, barY, barW, 4, 2, C.parchmentEdge);
    if (remain > 0) this.rr(barX, barY, Math.max(3, (barW * remain) / 5.0), 4, 2, C.gold);
  }

  // ------------------------------------------------------------ 결과 화면 (법인 분석)
  buildBlameLines() {
    const g = this.game;
    const a = g.analysis;
    const lang = g.lang;
    if (!a) return { headline: '', cause: '', advice: '', worst: '' };
    const nameOf = (id) => this.nameOf(id);
    let headline;
    if (!a.top) headline = t(lang, a.headlineKey, {});
    else {
      headline = t(lang, a.headlineKey, { top: nameOf(a.top) });
      if (a.co) headline += t(lang, 'blame_co', { co: nameOf(a.co) });
    }
    const from = a.top && a.rows.length ? a.rows.find((r) => r.id === a.top)?.season ?? 1 : 1;
    const to = a.endedSeason;
    let cause = '';
    if (a.top) {
      if (a.headlineKey === 'blame_rebellion') {
        if (a.root === 'hunger') cause = t(lang, 'cause_hunger', { food: fmtSigned(a.foodSum), hunger: fmtNum(a.hungerDis), from, to });
        else cause = t(lang, 'cause_rebellion', { dis: fmtSigned(a.disSum), hap: fmtSigned(a.hapSum), from, to });
      } else if (a.headlineKey === 'blame_starvation') {
        cause = t(lang, 'cause_starvation', { food: fmtSigned(a.foodSum), streak: a.hungerStreak, from, to });
      } else if (a.headlineKey === 'blame_win') {
        const parts = (a.topContribs || []).map((c) => `${t(lang, 'stat_' + c.stat)} ${fmtSigned(c.delta)}`).join(' · ');
        cause = t(lang, 'cause_win', { sum: fmtNum(a.impactSum), parts });
      }
    }
    let advice = '';
    if (a.adviceKey) advice = t(lang, a.adviceKey, { law: nameOf(a.adviceLaw) });
    let worst = '';
    if (a.headlineKey === 'blame_win' && a.worst) {
      const wImpact = a.impacts[a.worst];
      worst = t(lang, wImpact < 0 ? 'blame_worst' : 'blame_least', { name: nameOf(a.worst), impact: fmtSigned(wImpact) });
    }
    return { headline, cause, advice, worst };
  }

  drawResult(now) {
    const g = this.game;
    const sim = g.sim;
    const ctx = this.ctx;
    const a = g.analysis;
    const lang = g.lang;
    const mx = g.mouse.x;
    const my = g.mouse.y;

    // 양피지 전체
    ctx.fillStyle = C.parchment;
    ctx.fillRect(0, 0, W, H);
    // 미세한 질감 점
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = C.parchmentDark;
    for (let i = 0; i < 60; i++) {
      const px = (i * 197 + 31) % W;
      const py = (i * 113 + 57) % H;
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.restore();
    // 반란 붉은 비네트 20%
    if (sim.result === 'LOSE_REBELLION') {
      const grd = ctx.createRadialGradient(640, 360, 220, 640, 360, 820);
      grd.addColorStop(0, 'rgba(192,57,43,0)');
      grd.addColorStop(1, 'rgba(192,57,43,0.30)');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    }
    // 상단 띠
    ctx.fillStyle = C.leather;
    ctx.fillRect(0, 0, W, 44);
    this.text(t(lang, 'res_band'), 24, 29, { size: 16, bold: true, color: C.parchment });
    this.text(`Seed #${String(g.runSeed).padStart(4, '0')}`, 1256, 29, { size: 14, align: 'right', color: C.parchmentDark });

    // 헤드라인
    const headKey = sim.result === 'WIN' ? 'res_win' : sim.result === 'LOSE_REBELLION' ? 'res_rebellion' : 'res_starvation';
    this.text(t(lang, headKey), 64, 100, { size: 36, bold: true, color: sim.result === 'WIN' ? C.ink : C.danger });

    // 등급 배지
    const badgeCol = { S: '#E0A526', A: '#3E8E5A', B: '#3D7EA6', C: '#8A8F98', R: '#C0392B' }[g.grade] || C.gray;
    const bcx = 1176;
    const bcy = 92;
    ctx.beginPath();
    ctx.arc(bcx, bcy, 40, 0, Math.PI * 2);
    ctx.fillStyle = badgeCol;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.parchmentHi;
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = C.inkSoft;
    ctx.beginPath();
    ctx.arc(bcx, bcy, 40, 0, Math.PI * 2);
    ctx.stroke();
    this.text(g.grade, bcx, bcy + 15, { size: 44, bold: true, align: 'center', color: g.grade === 'S' ? C.ink : '#FFFFFF' });
    this.text(t(lang, 'grade_caption'), bcx, 152, { size: 11, align: 'center', color: C.inkSoft });

    // 법인 분석 블록
    if (!a) return;
    const lines = this.buildBlameLines();
    const bx = 96;
    const bw = 1088;
    this.text(t(lang, 'blame_title'), bx, 172, { size: 14, bold: true, color: C.inkSoft });
    // 대표 1줄
    const hfit = this.fitLines(lines.headline, bw, 1, [28, 26, 24, 22, 20], true);
    this.text(hfit.lines[0] || '', bx, 208, { size: hfit.size, bold: true, color: C.ink });
    // 원인 숫자 1줄
    const cfit = this.fitLines(lines.cause, bw, 1, [18, 17, 16, 15]);
    this.text(cfit.lines[0] || '', bx, 238, { size: cfit.size, color: C.inkSoft });

    // 법안별 표
    let ty = 260;
    // 헤더
    this.text(t(lang, 'col_law'), bx + 20, ty + 14, { size: 11, bold: true, color: C.inkSoft });
    this.text(t(lang, 'col_season'), bx + 300, ty + 14, { size: 11, bold: true, color: C.inkSoft });
    this.text(t(lang, 'col_delta'), bx + 400, ty + 14, { size: 11, bold: true, color: C.inkSoft });
    this.text(t(lang, 'col_impact'), bx + bw, ty + 14, { size: 11, bold: true, align: 'right', color: C.inkSoft });
    ctx.fillStyle = C.parchmentEdge;
    ctx.fillRect(bx, ty + 22, bw, 2);
    ty += 26;
    const rows = a.rows.slice(0, 4);
    const rowH = 34;
    for (const row of rows) {
      const law = sim.lawById[row.id];
      // 카테고리 점
      ctx.fillStyle = CATEGORY_COLORS[law.category] || C.gold;
      ctx.fillRect(bx, ty + 8, 10, 10);
      this.text(law.name[lang], bx + 20, ty + 23, { size: 16, bold: true, color: C.ink });
      this.text(t(lang, 'season_nth', { n: row.season }), bx + 300, ty + 23, { size: 14, color: C.inkSoft });
      const parts = [];
      for (const st of STATS) {
        const dv = row.deltas[st] || 0;
        if (Math.abs(dv) > 1e-9) parts.push(`${t(lang, 'stat_' + st)} ${fmtSigned(dv)}`);
      }
      const dstr = parts.length ? parts.join(' · ') : '—';
      const dfit = this.fitLines(dstr, 560, 1, [13, 12, 11]);
      this.text(dfit.lines[0] || '', bx + 400, ty + 23, { size: dfit.size, color: C.ink });
      this.text(fmtSigned(row.impact), bx + bw, ty + 23, { size: 16, bold: true, align: 'right', color: row.impact >= 0 ? C.ok : C.danger });
      ctx.fillStyle = C.parchmentEdge;
      ctx.fillRect(bx, ty + rowH - 1, bw, 1);
      ty += rowH;
    }

    // 콤보 배지 (최대 3개 + 나머지 개수)
    ty += 6;
    if (a.combos.length) {
      const shown = a.combos.slice(0, 3);
      for (const cb of shown) {
        const str = t(lang, 'wall_combo_prefix') + comboBadge(cb, (id) => this.nameOf(id), lang);
        const cw = Math.min(bw, this.measure(str, 12, true) + 24);
        this.rr(bx, ty, cw, 22, 11, cb.harmful ? '#F5D4CF' : C.parchmentDark, cb.harmful ? C.danger : C.inkSoft, 1.5);
        this.text(str, bx + 12, ty + 16, { size: 12, bold: true, color: cb.harmful ? C.danger : C.ink });
        ty += 26;
      }
      if (a.combos.length > 3) {
        this.text(t(lang, 'wall_more', { n: a.combos.length - 3 }), bx + 12, ty + 16, { size: 12, bold: true, color: C.inkSoft });
        ty += 22;
      }
    }

    // 제안 / 최악
    ty += 8;
    if (lines.worst) {
      this.text(lines.worst, bx, ty + 10, { size: 14, color: C.inkSoft });
      ty += 22;
    }
    if (lines.advice) {
      const afit = this.fitLines(lines.advice, bw, 1, [17, 16, 15], true);
      this.text(afit.lines[0] || '', bx, ty + 22, { size: afit.size, bold: true, color: C.ink });
    }

    // 요약 통계
    const summary = t(lang, 'res_summary', {
      food: fmtNum(sim.food),
      treasury: fmtNum(sim.treasury),
      happiness: fmtNum(Math.round(sim.happiness * 10) / 10),
      discontent: fmtNum(Math.round(sim.discontent * 10) / 10),
      pop: sim.pop,
      season: sim.season,
    });
    this.text(summary, bx, 606, { size: 14, color: C.inkSoft });

    // 버튼들
    const mkBtn = (id, label, x, y, w, h, primary) => {
      const hov = inside(mx, my, x, y, w, h);
      this.rr(x, y, w, h, 6, primary ? (hov ? C.goldHi : C.gold) : hov ? C.parchmentHi : C.parchmentDark, C.inkSoft, 2);
      this.text(label, x + w / 2, y + h / 2 + 5, { size: this.fitOne(label, w - 14, [14, 13, 12, 11, 10], true), bold: true, align: 'center', color: C.ink });
      this.hot.push({ x, y, w, h, id });
    };
    mkBtn('res_same', t(lang, 'btn_same_seed'), 96, 632, 200, 44, true);
    mkBtn('res_new', t(lang, 'btn_new_seed'), 308, 632, 200, 44, false);
    mkBtn('res_end', t(lang, 'btn_end'), 520, 632, 140, 44, false);
    // 스팀 찜하기 (준비 중)
    {
      const x = 996;
      const y = 632;
      const w = 260;
      const h = 44;
      const hov = inside(mx, my, x, y, w, h);
      ctx.save();
      ctx.setLineDash([6, 4]);
      this.rr(x, y, w, h, 6, hov ? '#2A3B52' : '#1B2838', '#66C0F4', 2);
      ctx.restore();
      this.text(t(lang, 'btn_wishlist'), x + w / 2, y + h / 2 + 5, { size: this.fitOne(t(lang, 'btn_wishlist'), w - 16, [13, 12, 11, 10], true), bold: true, align: 'center', color: '#9FD4F5' });
      this.hot.push({ x, y, w, h, id: 'res_wishlist' });
    }
  }

  // ------------------------------------------------------------ 재시작 확인 모달
  drawRestartModal(now) {
    const g = this.game;
    const ctx = this.ctx;
    const mx = g.mouse.x;
    const my = g.mouse.y;
    ctx.fillStyle = 'rgba(15,20,28,0.62)';
    ctx.fillRect(0, 0, W, H);
    const px = 430;
    const py = 236;
    const pw = 420;
    const ph = 250;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
    this.rr(px, py, pw, ph, 8, C.parchment, null);
    ctx.restore();
    this.rr(px, py, pw, ph, 8, null, C.inkSoft, 2);
    this.text(t(g.lang, 'restart_title'), px + pw / 2, py + 46, { size: 24, bold: true, align: 'center', color: C.ink });
    this.text(t(g.lang, 'restart_desc'), px + pw / 2, py + 74, { size: 13, align: 'center', color: C.inkSoft });

    const mk = (id, label, x, y, w, h, col) => {
      const hov = inside(mx, my, x, y, w, h);
      this.rr(x, y, w, h, 6, hov ? C.parchmentHi : col || C.parchmentDark, C.inkSoft, 2);
      this.text(label, x + w / 2, y + h / 2 + 5, { size: 14, bold: true, align: 'center', color: C.ink });
      this.hot.push({ x, y, w, h, id });
    };
    mk('restart_same', t(g.lang, 'restart_same'), px + 20, py + 100, 185, 42, C.gold);
    mk('restart_new', t(g.lang, 'restart_new'), px + 215, py + 100, 185, 42);
    mk('restart_cancel', t(g.lang, 'restart_cancel'), px + 20, py + 156, 380, 38);
  }

  // ------------------------------------------------------------ 로그 전체 보기 모달
  drawLogModal(now) {
    const g = this.game;
    const sim = g.sim;
    const ctx = this.ctx;
    const mx = g.mouse.x;
    const my = g.mouse.y;
    ctx.fillStyle = 'rgba(15,20,28,0.72)';
    ctx.fillRect(0, 0, W, H);
    const px = 240;
    const py = 100;
    const pw = 800;
    const ph = 520;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
    this.rr(px, py, pw, ph, 8, C.parchment, null);
    ctx.restore();
    this.rr(px, py, pw, ph, 8, null, C.inkSoft, 2);
    this.text(t(g.lang, 'log_modal_title'), px + 24, py + 38, { size: 20, bold: true, color: C.ink });
    // 닫기 버튼
    {
      const b = { x: px + pw - 104, y: py + 16, w: 84, h: 30 };
      const hov = inside(mx, my, b.x, b.y, b.w, b.h);
      this.rr(b.x, b.y, b.w, b.h, 5, hov ? C.parchmentHi : C.parchmentDark, C.inkSoft, 2);
      this.text(t(g.lang, 'log_close'), b.x + b.w / 2, b.y + 20, { size: 11, bold: true, align: 'center', color: C.ink });
      this.hot.push({ ...b, id: 'log_close' });
    }
    ctx.fillStyle = C.parchmentEdge;
    ctx.fillRect(px + 20, py + 56, pw - 40, 1);

    const listX = px + 24;
    const listY = py + 64;
    const listW = pw - 48;
    const listH = ph - 84;
    ctx.save();
    ctx.beginPath();
    ctx.rect(listX, listY, listW, listH);
    ctx.clip();
    const lineH = 19;
    const logs = sim.logs;
    if (!logs.length) {
      this.text(t(g.lang, 'log_empty'), px + pw / 2, py + 240, { size: 14, align: 'center', color: C.inkSoft });
    } else {
      const total = logs.length * lineH;
      const maxScroll = Math.max(0, total - listH);
      if (g.logScroll === undefined) g.logScroll = maxScroll;
      g.logScroll = Math.max(0, Math.min(maxScroll, g.logScroll));
      let y = listY + 14 - g.logScroll;
      for (const entry of logs) {
        if (y > listY - lineH && y < listY + listH + lineH) {
          const clock = fmtClock(entry.t);
          this.text(`${clock}`, listX + 4, y, { size: 12, color: C.inkSoft });
          this.text(`[${t(g.lang, 'season_nth', { n: entry.season })}]`, listX + 46, y, { size: 11, color: C.inkSoft });
          const msg = this.logText(entry);
          const fit = this.fitLines(msg, listW - 130, 1, [13, 12, 11]);
          ctx.save();
          ctx.fillStyle = LOG_COLORS[entry.kind] === '#E2D2AE' || LOG_COLORS[entry.kind] === '#FFD700' || LOG_COLORS[entry.kind] === '#F2C14E' ? C.ink : LOG_COLORS[entry.kind] || C.ink;
          ctx.font = this.font(fit.size, false);
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(fit.lines[0] || '', listX + 106, y);
          ctx.restore();
        }
        y += lineH;
      }
      // 스크롤바
      if (maxScroll > 0) {
        const trackH = listH;
        const thumbH = Math.max(24, (listH / total) * listH);
        const thumbY = listY + (g.logScroll / maxScroll) * (trackH - thumbH);
        this.rr(listX + listW + 2, listY, 5, trackH, 2, 'rgba(91,70,54,0.2)');
        this.rr(listX + listW + 2, thumbY, 5, thumbH, 2, C.inkSoft);
      }
    }
    ctx.restore();
  }

  drawToast(now) {
    const g = this.game;
    if (!g.toast || now > g.toast.until) return;
    const ctx = this.ctx;
    const a = Math.min(1, (g.toast.until - now) / 0.3);
    ctx.save();
    ctx.globalAlpha = a;
    const tw = this.measure(g.toast.text, 14, true) + 48;
    this.rr(640 - tw / 2, 676, tw, 34, 17, 'rgba(15,20,28,0.92)', C.gold, 2);
    this.text(g.toast.text, 640, 699, { size: 14, bold: true, align: 'center', color: C.hudText });
    ctx.restore();
  }
}
