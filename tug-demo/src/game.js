// TUG! 핵심 게임 로직 (렌더링·입력과 분리)
export const GREEN = [0.66, 0.86];      // PERFECT 구간 (장력 0~1 기준)
export const KNOT = [0.40, 0.60];       // 매듭 타이밍 초록 칸
export const MAX_ROPE = 5;
export const MAX_HEARTS = 3;

export const OPPS = [
  {
    key: 'dog', weight: 8, weightText: '8kg', reward: 40,
    pull: 0.040, specialDrag: 0.42, tele: 0.74, specialDur: 0.80, relaxDur: 0.92, tiredDur: 1.55,
    relaxEvery: [2.0, 2.9], specialChance: 0.36, firstEvent: 1.5, tempo: 1.35, accent: '#f2b56b',
  },
  {
    key: 'chief', weight: 80, weightText: '80kg', reward: 110,
    pull: 0.058, specialDrag: 0.50, tele: 0.70, specialDur: 0.90, relaxDur: 0.86, tiredDur: 1.45,
    relaxEvery: [2.2, 3.1], specialChance: 0.42, firstEvent: 1.6, tempo: 1.1, accent: '#5cb27c',
  },
  {
    key: 'cow', weight: 600, weightText: '600kg', reward: 240,
    pull: 0.078, specialDrag: 0.60, tele: 0.80, specialDur: 1.10, relaxDur: 1.00, tiredDur: 1.50,
    relaxEvery: [2.7, 3.7], specialChance: 0.44, firstEvent: 1.7, tempo: 0.8, accent: '#9fd0ff',
  },
  {
    key: 'firemen', weight: 2000, weightText: '2t', reward: 480,
    pull: 0.096, specialDrag: 0.72, tele: 0.60, specialDur: 1.00, relaxDur: 0.84, tiredDur: 1.50,
    relaxEvery: [2.4, 3.3], specialChance: 0.50, firstEvent: 1.7, tempo: 1.25, accent: '#ff8a5c',
  },
  {
    key: 'truck', weight: 12000, weightText: '12t', reward: 900,
    pull: 0.116, specialDrag: 0.86, tele: 0.54, specialDur: 1.20, relaxDur: 0.92, tiredDur: 1.60,
    relaxEvery: [2.9, 3.9], specialChance: 0.52, firstEvent: 1.8, tempo: 0.9, accent: '#ff5a5a',
  },
];

export const STAT_DEFS = [
  { key: 'power', base: 40, growth: 1.55, max: 15 },
  { key: 'grip', base: 35, growth: 1.50, max: 15 },
  { key: 'lung', base: 45, growth: 1.55, max: 15 },
  { key: 'brace', base: 45, growth: 1.50, max: 15 },
];

export const TEAM_DEFS = [
  { key: 'grandma', cost: 120 },
  { key: 'fireman', cost: 320 },
];

export const ROPE_COSTS = [60, 140, 280, 520, 900];
export const ROPE_RATE = [0.90, 0.80, 0.70, 0.60, 0.50];
export const ROPE_POWER_PER_LV = 0.08;

export function statCost(key, lvl) {
  const def = STAT_DEFS.find((d) => d.key === key);
  if (!def || lvl >= def.max) return null;
  return Math.round((def.base * Math.pow(def.growth, lvl)) / 5) * 5;
}

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

export class Game {
  constructor(seed) {
    this.seed = (seed >>> 0) || 123456789;
    this.rngState = this.seed;
    this.events = [];
    this.resetAll();
  }

  // mulberry32
  rand() {
    let t = (this.rngState = (this.rngState + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  randRange(a, b) { return a + (b - a) * this.rand(); }
  emit(type, data) { this.events.push({ type, data: data || {} }); }
  drainEvents() { const e = this.events; this.events = []; return e; }

  resetAll() {
    this.rngState = this.seed;
    this.oppIndex = 0;
    this.coins = 0;
    this.hearts = MAX_HEARTS;
    this.stats = { power: 0, grip: 0, lung: 0, brace: 0 };
    this.team = { grandma: false, fireman: false };
    this.rope = 0;
    this.trophies = [];
    this.totalCoins = 0;
    this.state = 'title';
    this.time = 0;
    this.introT = 0;
    this.winT = 0;
    this.lostT = 0;
    this.lastReward = null;
    this.match = this.newMatch();
    this.enhance = { phase: 'idle', t: 0, needle: 0, cost: 0, hit: false, result: null, gain: 0, refund: 0, chance: 0, from: 0, roll: 0 };
    this.events = [];
  }

  newMatch() {
    const o = OPPS[this.oppIndex];
    return {
      p: 0, gauge: 0, holding: false, overheat: 0, stun: 0,
      combo: 0, maxCombo: 0,
      oppState: 'pull', oppT: 0, oppEventIn: o.firstEvent, holdSpecialSpan: 0,
      judgeT: 9, lastJudge: null, lastImpulse: 0, heartsThisMatch: MAX_HEARTS,
      holds: 0, perfects: 0,
    };
  }

  get opp() { return OPPS[this.oppIndex]; }

  // ---------- 흐름 ----------
  startLeague() {
    const seed = this.seed;
    this.resetAll();
    this.seed = seed;
    this.rngState = seed;
    this.state = 'intro';
    this.introT = 0;
    this.match = this.newMatch();
    this.emit('countdown');
  }

  // 상점에서 '대결 시작!' → 이미 선택된 다음 상대(oppIndex)와 대결
  nextOpponent() {
    this.hearts = MAX_HEARTS;
    this.enhance.phase = 'idle';
    this.enhance.result = null;
    this.introT = 0;
    this.state = 'intro';
    this.match = this.newMatch();
    this.emit('countdown');
  }

  retryLose() {
    this.hearts = MAX_HEARTS;
    this.introT = 0;
    this.state = 'intro';
    this.match = this.newMatch();
    this.emit('countdown');
  }

  // ---------- 입력 ----------
  press() {
    if (this.state !== 'match') return false;
    const m = this.match;
    if (m.holding || m.stun > 0) return false;
    m.holding = true;
    m.gauge = 0;
    m.overheat = 0;
    m.holds += 1;
    this.emit('press');
    return true;
  }

  release() {
    if (this.state !== 'match') return false;
    const m = this.match;
    if (!m.holding) return false;
    const o = this.opp;
    const st = this.stats;

    // 필살 중 놓으면 위험!
    if (m.oppState === 'special_tele' || m.oppState === 'special_active') {
      m.holding = false; m.gauge = 0; m.overheat = 0; m.combo = 0; m.stun = 0.35;
      m.p -= 0.12 * (1 - Math.min(0.4, 0.05 * st.brace));
      m.judgeT = 0; m.lastJudge = 'danger'; m.lastImpulse = 0;
      this.setOppState('pull');
      this.emit('danger');
      if (m.p <= -1) this.loseRound();
      return true;
    }

    const g = m.gauge;
    m.holding = false; m.gauge = 0; m.overheat = 0; m.judgeT = 0;
    const base = 0.105 * (1 + 0.12 * st.power) * (1 + ROPE_POWER_PER_LV * this.rope);
    const cm = 1 + 0.04 * Math.min(m.combo, 10);
    const inGreen = g >= GREEN[0] && g <= GREEN[1];
    let judge, impulse;

    if (inGreen) {
      if (m.oppState === 'relax') {
        judge = 'counter'; impulse = base * 2.5 * cm; m.combo += 2;
      } else if (m.oppState === 'tired') {
        judge = 'tired'; impulse = base * 1.8 * cm; m.combo += 2;
      } else {
        judge = 'perfect'; impulse = base * cm; m.combo += 1;
      }
      m.perfects += 1;
      m.maxCombo = Math.max(m.maxCombo, m.combo);
    } else {
      if (g > 1) { judge = 'late'; impulse = base * 0.15; }
      else if (g > GREEN[1]) { judge = 'late'; impulse = base * 0.55; }
      else { judge = 'normal'; impulse = base * (0.20 + 0.35 * Math.max(0, g) / GREEN[0]); }
      m.combo = 0;
    }
    m.p = clamp(m.p + impulse, -1, 1);
    m.lastJudge = judge; m.lastImpulse = impulse;
    this.emit(judge, { impulse, combo: m.combo, gauge: g });
    if (m.p >= 1) this.winMatch();
    return true;
  }

  slip() {
    const m = this.match;
    const o = this.opp;
    m.holding = false; m.gauge = 0; m.overheat = 0; m.combo = 0; m.stun = 0.75;
    m.p = clamp(m.p - 0.14, -1, 1);
    m.judgeT = 0; m.lastJudge = 'slip'; m.lastImpulse = 0;
    this.emit('slip');
    if (m.p <= -1) this.loseRound();
  }

  // ---------- 대결 업데이트 ----------
  setOppState(s) {
    const m = this.match;
    m.oppState = s;
    m.oppT = 0;
    if (s === 'pull') m.oppEventIn = this.randRange(this.opp.relaxEvery[0], this.opp.relaxEvery[1]);
    if (s === 'special_tele') { m.holdSpecialSpan = 0; this.emit('specialWarn'); }
    if (s === 'relax') this.emit('relaxCue');
    if (s === 'special_active') this.emit('specialActive');
  }

  startOppEvent() {
    const o = this.opp;
    if (this.rand() < o.specialChance) this.setOppState('special_tele');
    else this.setOppState('relax');
  }

  updateMatch(dt) {
    const m = this.match;
    const o = this.opp;
    const st = this.stats;
    const tm = this.team;

    if (m.stun > 0) m.stun = Math.max(0, m.stun - dt);
    if (m.judgeT < 9) m.judgeT += dt;
    if (m.p > 0.98) m.p = 0.98; // 승리는 release 핸들러에서만

    const inSpecial = m.oppState === 'special_tele' || m.oppState === 'special_active';

    // 장력 게이지
    if (m.holding && m.stun <= 0) {
      if (inSpecial) {
        // 필살 버티기: 게이지가 오르지 않고 천천히 힘을 뺀다 (미끄러짐 없음)
        m.gauge = Math.max(0, m.gauge - 0.9 * dt);
        m.overheat = 0;
        m.holdSpecialSpan += dt;
      } else {
        const fillRate = (1 / 0.95) * (1 + 0.07 * st.lung);
        m.gauge += fillRate * dt;
        if (m.gauge >= 1) {
          const overTime = 0.30 + 0.06 * st.grip;
          m.overheat += dt / overTime;
          if (m.overheat >= 1) { this.slip(); if (this.state !== 'match') return; }
        }
      }
    }

    // 상대 상태머신
    m.oppT += dt;
    switch (m.oppState) {
      case 'pull':
        if (m.oppT >= m.oppEventIn) this.startOppEvent();
        break;
      case 'relax':
        if (m.oppT >= o.relaxDur) this.setOppState('pull');
        break;
      case 'special_tele':
        if (m.oppT >= o.tele) this.setOppState('special_active');
        break;
      case 'special_active':
        if (m.oppT >= o.specialDur) {
          const braced = m.holding && m.holdSpecialSpan >= 0.30;
          if (braced) { this.setOppState('tired'); this.emit('tired'); }
          else this.setOppState('pull');
        }
        break;
      case 'tired':
        if (m.oppT >= o.tiredDur) this.setOppState('pull');
        break;
      default:
        this.setOppState('pull');
    }

    // 연속 당김
    if (m.stun > 0) {
      m.p -= o.pull * 1.5 * dt;
    } else {
      let drag = 0;
      switch (m.oppState) {
        case 'pull': drag = o.pull * (m.holding ? 0.35 : 1); break;
        case 'relax': drag = 0; break;
        case 'tired': drag = 0; break;
        case 'special_tele': drag = o.pull * (m.holding ? 0.20 : 1); break;
        case 'special_active': {
          let bm = Math.max(0.25, 1 - 0.09 * st.brace);
          if (tm.fireman) bm *= 0.7;
          drag = o.specialDrag * (m.holding ? bm : 1);
          break;
        }
        default: drag = 0;
      }
      let auto = 0;
      if (tm.grandma) auto += 0.014;
      if (tm.fireman) auto += 0.022;
      if (m.oppState === 'special_active') auto *= 0.4;
      m.p += (auto - drag) * dt;
    }

    m.p = clamp(m.p, -1, 1);
    if (m.p >= 1) { this.winMatch(); return; }
    if (m.p <= -1) { this.loseRound(); return; }
  }

  winMatch() {
    const m = this.match;
    const o = this.opp;
    m.p = 1;
    m.holding = false; m.gauge = 0; m.overheat = 0;
    const mult = 1 + 0.10 * Math.min(m.maxCombo, 10);
    const reward = Math.round(o.reward * mult);
    this.coins += reward;
    this.totalCoins += reward;
    this.trophies.push(o.key);
    this.lastReward = {
      base: o.reward, mult, reward, maxCombo: m.maxCombo,
      weightText: o.weightText, oppKey: o.key,
    };
    this.winT = 0;
    this.state = 'win';
    this.emit('win', { opp: o, reward, mult, maxCombo: m.maxCombo });
  }

  nextFromWin() {
    const last = this.oppIndex >= OPPS.length - 1;
    if (last) {
      this.state = 'ending';
      this.emit('ending');
    } else {
      this.oppIndex += 1;
      this.hearts = MAX_HEARTS;
      this.enhance.phase = 'idle';
      this.enhance.result = null;
      this.state = 'shop';
      this.emit('shopEnter');
    }
  }

  loseRound() {
    this.hearts = Math.max(0, this.hearts - 1);
    this.match.holding = false; this.match.gauge = 0; this.match.overheat = 0;
    this.lostT = 0;
    if (this.hearts <= 0) {
      this.state = 'lose';
      this.emit('lose');
    } else {
      this.state = 'loseRound';
      this.emit('heartLost', { hearts: this.hearts });
    }
  }

  // ---------- 상점 ----------
  ropeCost() { return this.rope >= MAX_ROPE ? null : ROPE_COSTS[this.rope]; }
  ropeChance() { return this.rope >= MAX_ROPE ? null : ROPE_RATE[this.rope]; }

  buyStat(key) {
    if (this.state !== 'shop') return false;
    const cost = statCost(key, this.stats[key]);
    if (cost == null) { return false; }
    if (this.coins < cost) { this.emit('denied'); return false; }
    this.coins -= cost;
    this.stats[key] += 1;
    this.emit('upgrade', { key });
    return true;
  }

  buyTeam(key) {
    if (this.state !== 'shop') return false;
    const def = TEAM_DEFS.find((d) => d.key === key);
    if (!def || this.team[key]) return false;
    if (this.coins < def.cost) { this.emit('denied'); return false; }
    this.coins -= def.cost;
    this.team[key] = true;
    this.emit('teamHire', { key });
    return true;
  }

  startEnhance() {
    if (this.state !== 'shop' || this.enhance.phase !== 'idle') return false;
    const cost = this.ropeCost();
    if (cost == null) return false;
    if (this.coins < cost) { this.emit('denied'); return false; }
    this.coins -= cost;
    this.enhance = {
      phase: 'timing', t: 0, needle: 0, cost, hit: false,
      result: null, gain: 0, refund: 0, chance: 0, from: this.rope, roll: 0,
    };
    this.emit('enhanceStart', { cost });
    return true;
  }

  tapEnhance() {
    const e = this.enhance;
    if (e.phase !== 'timing') return false;
    const hit = e.needle >= KNOT[0] && e.needle <= KNOT[1];
    this.finishEnhance(hit);
    return true;
  }

  finishEnhance(hit) {
    const e = this.enhance;
    if (e.phase !== 'timing') return;
    e.hit = hit;
    const base = ROPE_RATE[this.rope];
    const chance = Math.min(0.98, base + (hit ? 0.15 : 0));
    e.chance = chance;
    const r = this.rand();
    e.roll = r;
    if (r >= chance) {
      e.result = 'fail';
      e.refund = Math.round(e.cost * 0.35 / 5) * 5;
      this.coins += e.refund;
      this.rope = 0;
      e.gain = 0;
      this.emit('enhanceFail', { refund: e.refund });
    } else if (r < chance * 0.22) {
      e.result = 'big';
      e.gain = Math.min(2, MAX_ROPE - this.rope);
      this.rope += e.gain;
      this.emit('enhanceBig', { gain: e.gain });
    } else {
      e.result = 'ok';
      e.gain = 1;
      this.rope += 1;
      this.emit('enhanceOk', { gain: 1 });
    }
    e.phase = 'result';
  }

  closeEnhance() {
    if (this.enhance.phase === 'result') {
      this.enhance.phase = 'idle';
      this.emit('enhanceClose');
    }
  }

  // ---------- 프레임 ----------
  update(dt) {
    this.time += dt;
    if (this.state === 'intro') {
      this.introT += dt;
      if (this.introT >= 1.25) {
        this.state = 'match';
        this.match.judgeT = 9;
        this.emit('matchStart');
      }
    } else if (this.state === 'match') {
      this.updateMatch(dt);
    } else if (this.state === 'win') {
      this.winT += dt;
    } else if (this.state === 'loseRound') {
      this.lostT += dt;
      if (this.lostT >= 1.15) {
        this.introT = 0;
        this.state = 'intro';
        this.match = this.newMatch();
        this.emit('countdown');
      }
    } else if (this.state === 'lose') {
      this.lostT += dt;
    } else if (this.state === 'shop') {
      const e = this.enhance;
      if (e.phase === 'timing') {
        e.t += dt;
        // 0.8초 동안 왕복하는 바늘
        const u = Math.min(1, e.t / 0.8);
        e.needle = 1 - Math.abs(((u * 2) % 2) - 1);
        if (e.t >= 0.8) this.finishEnhance(false);
      }
    }
  }

  // ---------- 테스트/자동플레이용 ----------
  autoInput() {
    // 최적에 가까운 자동 조작: 실제 press()/release()/tapEnhance()만 사용
    if (this.state === 'shop' && this.enhance.phase === 'timing') {
      const n = this.enhance.needle;
      if (n >= KNOT[0] + 0.02 && n <= KNOT[1] - 0.02) this.tapEnhance();
      return;
    }
    if (this.state !== 'match') return;
    const m = this.match;
    const inSpecial = m.oppState === 'special_tele' || m.oppState === 'special_active';
    if (inSpecial) { if (!m.holding && m.stun <= 0) this.press(); return; }
    if (m.holding) {
      const g = m.gauge;
      if (g >= GREEN[0] + 0.04 && g <= GREEN[1] - 0.02) this.release();
      else if (g > GREEN[1] + 0.02) this.release();
    } else if (m.stun <= 0) {
      this.press();
    }
  }

  snapshot() {
    const m = this.match;
    const e = this.enhance;
    return {
      state: this.state,
      oppIndex: this.oppIndex, oppKey: this.opp.key, oppName: this.opp.key,
      weight: this.opp.weightText, hearts: this.hearts, coins: this.coins,
      stats: { ...this.stats }, team: { ...this.team }, rope: this.rope,
      trophies: [...this.trophies], totalCoins: this.totalCoins,
      introT: this.introT, winT: this.winT, lostT: this.lostT,
      p: m.p, gauge: m.gauge, holding: m.holding, overheat: m.overheat, stun: m.stun,
      combo: m.combo, maxCombo: m.maxCombo, oppState: m.oppState, oppT: m.oppT,
      lastJudge: m.lastJudge, judgeT: m.judgeT,
      enhance: { ...e }, lastReward: this.lastReward,
      ropeCost: this.ropeCost(), ropeChance: this.ropeChance(),
    };
  }
}
