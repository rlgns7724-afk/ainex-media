// 「한 줄 법」 시뮬레이션 엔진 — 설계서 §3 수치/순서를 reference-sim.py 와 동일하게 구현
import { PyRandom } from './rng.js';
import { generateMap, DIRS4, inb, neighbors8 } from './mapgen.js';
import { blameAnalysis, computeGrade, combosFor } from './laws.js';

const cloneArr = (arr) => (Array.isArray(arr) ? arr.slice() : []);

export class Simulation {
  constructor(seed, B, lawsData, opts = {}) {
    this.B = B;
    this.lawsData = lawsData;
    this.lawById = Object.fromEntries(lawsData.map((l) => [l.id, l]));
    this.seed = seed;
    this.maxSeason = 4;
    this.eventSink = opts.eventSink || null;
    this.DT = 1 / B.TICK_HZ;
    this.TICKS = Math.round(B.SEASON_SECONDS * B.TICK_HZ);
    this.NIGHT_TICK = Math.round(B.DAY_END_SECONDS * B.TICK_HZ);

    const m = generateMap(seed, B);
    this.mapInfo = m;
    this.grid = m.grid;
    this.houses = m.houses.map((p) => [p[0], p[1]]);
    this.riverTiles = m.river.map((p) => [p[0], p[1]]);
    const riverSet = new Set(this.riverTiles.map((p) => p[0] * 100 + p[1]));
    this.drinkTiles = [];
    const G = B.GRID;
    for (let x = 0; x < G; x++) {
      for (let y = 0; y < G; y++) {
        if (this.grid[x][y].kind === 'river') continue;
        if (neighbors8(x, y, G).some(([nx, ny]) => riverSet.has(nx * 100 + ny))) this.drinkTiles.push([x, y]);
      }
    }

    // 자원
    this.food = B.START_FOOD;
    this.treasury = B.START_TREASURY;
    this.happiness = B.START_HAPPINESS;
    this.discontent = B.START_DISCONTENT;
    this.season = 1;
    this.t = 0;
    this.tick = 0;
    this.villagers = [];
    this.nextId = 0;
    this.titheAcc = 0;
    this.starvationStreak = 0;
    this.soldierSuppressUsed = false;
    this.laws = [];
    this.lawSet = new Set();
    this.enactedSeason = {};
    this.ledger = {};
    this.seasonLedger = {};
    this.seasonSnap = null;
    this.goalsMet = 0;
    this.result = null;
    this.finished = false;
    this.logs = [];
    this.eventRng = new PyRandom(seed * 31 + 1 * 17 + 7);
    this._spawnInitialPop();
  }

  // ------------------------------------------------------------ 기본 유틸
  emit(e) {
    if (this.eventSink) this.eventSink(e);
  }

  lawP(id) {
    const l = this.lawById[id];
    return l ? l.params : null;
  }

  add(source, stat, delta) {
    if (!delta) {
      // 원장에 0 도 기록하지 않음 (reference 와 동일하게 add 호출 자체는 delta 0 이어도 무해)
    }
    const L = this.ledger[source] || (this.ledger[source] = {});
    L[stat] = (L[stat] || 0) + delta;
    const S = this.seasonLedger[source] || (this.seasonLedger[source] = {});
    S[stat] = (S[stat] || 0) + delta;
    if (stat === 'food') this.food = Math.max(0, this.food + delta);
    else if (stat === 'treasury') this.treasury = Math.max(0, this.treasury + delta);
    else if (stat === 'happiness') this.happiness = Math.min(100, Math.max(0, this.happiness + delta));
    else if (stat === 'discontent') this.discontent = Math.min(100, Math.max(0, this.discontent + delta));
    // 'pop' 은 원장 전용 (인구는 living 수로 계산)
  }

  log(key, params = {}, kind = 'info') {
    this.logs.push({ season: this.season, t: this.t, key, params, kind });
    if (this.logs.length > 4000) this.logs.splice(0, 1000);
  }

  float(stat, delta, where) {
    this.emit({ t: 'float', stat, delta, ...where });
  }

  sfx(name) {
    this.emit({ t: 'sfx', name });
  }

  // ------------------------------------------------------------ 스폰
  _spawnInitialPop() {
    const layout = [0, 1, 2, 3, 4, 5, 0, 1];
    for (const hi of layout) {
      const [hx, hy] = this.houses[hi];
      const v = this.makeVillager(hx, hy);
      this.villagers.push(v);
    }
  }

  makeVillager(hx, hy) {
    const B = this.B;
    const v = {
      id: this.nextId++,
      x: hx,
      y: hy,
      homeX: hx,
      homeY: hy,
      state: 'IDLE',
      path: [],
      moveAcc: 0,
      timer: 0,
      intent: null,
      hunger: B.HUNGER_START,
      thirst: B.THIRST_START,
      health: B.HEALTH_START,
      anger: 0,
      carried: 0,
      role: 'villager',
      alive: true,
      claim: null,
      targetHome: null,
      stealVictim: null,
    };
    return v;
  }

  living() {
    return this.villagers.filter((v) => v.alive);
  }

  get pop() {
    let n = 0;
    for (const v of this.villagers) if (v.alive) n += 1;
    return n;
  }

  capacity() {
    return this.houses.length * this.B.HOUSE_CAP;
  }

  // ------------------------------------------------------------ 경로 탐색
  bfs(sx, sy, tx, ty) {
    if (sx === tx && sy === ty) return [];
    const G = this.B.GRID;
    const prev = new Map();
    prev.set(sx * 100 + sy, null);
    const q = [[sx, sy]];
    let head = 0;
    while (head < q.length) {
      const [x, y] = q[head++];
      for (const [dx, dy] of DIRS4) {
        const nx = x + dx;
        const ny = y + dy;
        const k = nx * 100 + ny;
        if (!inb(nx, ny, G) || prev.has(k) || this.grid[nx][ny].kind === 'river') continue;
        prev.set(k, [x, y]);
        q.push([nx, ny]);
        if (nx === tx && ny === ty) {
          const path = [];
          let cur = [tx, ty];
          while (cur[0] !== sx || cur[1] !== sy) {
            path.push(cur);
            cur = prev.get(cur[0] * 100 + cur[1]);
          }
          return path.reverse();
        }
      }
    }
    return [];
  }

  claimed(x, y) {
    for (const v of this.villagers) {
      if (v.alive && v.claim && v.claim[0] === x && v.claim[1] === y) return true;
    }
    return false;
  }

  nearestDrinkTile(v) {
    let best = null;
    let blen = Infinity;
    for (const [tx, ty] of this.drinkTiles) {
      const p = this.bfs(v.x, v.y, tx, ty);
      if (p.length < blen) {
        blen = p.length;
        best = [tx, ty];
      }
    }
    return best;
  }

  dur(v, base) {
    return base * (v.health < this.B.WEAK_HEALTH_THRESHOLD ? this.B.WEAK_MULTIPLIER : 1);
  }

  atHome(v) {
    return v.x === v.homeX && v.y === v.homeY;
  }

  deposit(v) {
    if (v.carried > 0) {
      const n = v.carried;
      this.add('base_harvest', 'food', n);
      v.carried = 0;
      this.log('log_deposit', { n }, 'food+');
      this.float('food', n, { v: v.id });
      this.emit({ t: 'deposit', v: v.id });
    }
  }

  // ------------------------------------------------------------ 주민 AI
  setMove(v, tx, ty, intent) {
    const path = this.bfs(v.x, v.y, tx, ty);
    if (!path.length) {
      v.x = tx;
      v.y = ty;
      this.arrive(v, intent);
      return;
    }
    v.path = path;
    v.moveAcc = 0;
    v.intent = intent;
    v.state = 'MOVE';
  }

  arrive(v, intent) {
    if (this.atHome(v)) this.deposit(v);
    const B = this.B;
    if (intent === 'DRINK') {
      v.state = 'DRINK';
      v.timer = this.dur(v, B.DRINK_SECONDS);
    } else if (intent === 'HARVEST') {
      v.state = 'HARVEST';
      v.timer = this.dur(v, B.HARVEST_SECONDS);
    } else if (intent === 'EAT') {
      v.state = 'EAT';
      v.timer = this.dur(v, B.EAT_SECONDS);
    } else if (intent === 'STEAL') {
      v.state = 'STEAL';
      v.timer = this.dur(v, B.STEAL_SECONDS);
    } else {
      v.state = 'IDLE';
    }
  }

  canSteal(v) {
    return this.lawSet.has('law_of_thieves') && !this.lawSet.has('curfew') && this.pop >= 2;
  }

  startSteal(v) {
    const others = this.living().filter((o) => o.id !== v.id);
    if (!others.length) {
      this.starve(v);
      return;
    }
    const carriers = others.filter((o) => o.carried >= 1);
    const victim = this.eventRng.choice(carriers.length ? carriers : others);
    v.targetHome = [victim.homeX, victim.homeY];
    v.stealVictim = victim;
    this.emit({ t: 'bubble', v: victim.id, kind: 'anger', dur: 1.2 });
    if (v.x === victim.homeX && v.y === victim.homeY) {
      v.state = 'STEAL';
      v.timer = this.dur(v, this.B.STEAL_SECONDS);
    } else {
      this.setMove(v, victim.homeX, victim.homeY, 'STEAL');
    }
  }

  starve(v) {
    const B = this.B;
    v.hunger = B.MISSED_MEAL_HUNGER;
    v.anger = Math.min(100, v.anger + B.HUNGRY_ANGER);
    v.health = Math.max(0, v.health + B.HUNGRY_HEALTH);
    this.add('hunger', 'discontent', B.HUNGRY_DISCONTENT);
    this.add('hunger', 'happiness', B.HUNGRY_HAPPINESS);
    this.log('log_starve', {}, 'discontent+');
    this.float('discontent', B.HUNGRY_DISCONTENT, { v: v.id });
    this.float('happiness', B.HUNGRY_HAPPINESS, { v: v.id, dy: 14 });
    this.float('health', B.HUNGRY_HEALTH, { v: v.id, dy: 28 });
    this.emit({ t: 'bubble', v: v.id, kind: 'bread', dur: 1.5 });
  }

  decide(v) {
    const B = this.B;
    const night = this.t >= B.DAY_END_SECONDS;
    if (night) {
      if (this.atHome(v)) {
        this.deposit(v);
        if (v.hunger >= B.EAT_THRESHOLD) {
          if (this.food >= 1) {
            v.state = 'EAT';
            v.timer = this.dur(v, B.EAT_SECONDS);
            return;
          } else if (this.canSteal(v)) {
            this.startSteal(v);
            return;
          }
        }
        v.state = 'SLEEP';
      } else {
        this.setMove(v, v.homeX, v.homeY, 'HOME');
      }
      return;
    }
    // 낮
    if (this.atHome(v)) this.deposit(v);
    if (v.hunger >= B.EAT_THRESHOLD) {
      if (this.food >= 1) {
        if (this.atHome(v)) {
          v.state = 'EAT';
          v.timer = this.dur(v, B.EAT_SECONDS);
        } else {
          this.setMove(v, v.homeX, v.homeY, 'EAT');
        }
        return;
      } else if (this.canSteal(v)) {
        this.startSteal(v);
        return;
      } else {
        this.starve(v);
        return;
      }
    }
    if (v.thirst >= B.DRINK_THRESHOLD) {
      const tgt = this.nearestDrinkTile(v);
      if (tgt) {
        if (v.x === tgt[0] && v.y === tgt[1]) {
          v.state = 'DRINK';
          v.timer = this.dur(v, B.DRINK_SECONDS);
        } else {
          this.setMove(v, tgt[0], tgt[1], 'DRINK');
        }
      }
      return;
    }
    if (v.role === 'soldier') return;
    if (v.carried >= B.CARRY_CAP) {
      if (!this.atHome(v)) this.setMove(v, v.homeX, v.homeY, 'HOME');
      return;
    }
    let best = null;
    let bscore = Infinity;
    const G = B.GRID;
    for (let x = 0; x < G; x++) {
      for (let y = 0; y < G; y++) {
        const k = this.grid[x][y].kind;
        if ((k === 'field' || k === 'forest') && !this.claimed(x, y)) {
          const p = this.bfs(v.x, v.y, x, y);
          const score = p.length * 10 + (k === 'field' ? 0 : 1);
          if (score < bscore) {
            bscore = score;
            best = [x, y];
          }
        }
      }
    }
    if (!best) return;
    v.claim = best;
    if (v.x === best[0] && v.y === best[1]) {
      v.state = 'HARVEST';
      v.timer = this.dur(v, B.HARVEST_SECONDS);
    } else {
      this.setMove(v, best[0], best[1], 'HARVEST');
    }
  }

  completeAction(v) {
    const B = this.B;
    if (v.state === 'DRINK') {
      v.thirst = Math.max(0, v.thirst - B.THIRST_AFTER_DRINK);
      if (this.lawSet.has('water_tax')) {
        const p = this.lawP('water_tax');
        this.add('water_tax', 'treasury', p.treasury);
        this.add('water_tax', 'happiness', p.happiness);
        this.log('log_water_tax', {}, 'treasury+');
        this.float('treasury', p.treasury, { v: v.id });
        this.float('happiness', p.happiness, { v: v.id, dy: 14 });
        this.sfx('sfx_coin');
      } else {
        this.sfx('sfx_munch');
      }
      this.emit({ t: 'drink', v: v.id });
      v.state = 'IDLE';
    } else if (v.state === 'EAT') {
      this.add('base_eat', 'food', -1);
      this.log('log_eat', {}, 'food-');
      v.hunger = Math.max(0, v.hunger - B.HUNGER_AFTER_EAT);
      this.float('food', -1, { v: v.id });
      this.sfx('sfx_munch');
      this.emit({ t: 'eat', v: v.id });
      v.state = 'IDLE';
    } else if (v.state === 'HARVEST') {
      const tile = this.grid[v.x][v.y];
      let yieldN = 1;
      if (tile.kind === 'field' && tile.fertile) yieldN += 1;
      if (this.lawSet.has('tithe')) {
        const p = this.lawP('tithe');
        this.titheAcc += yieldN * p.rate;
        while (this.titheAcc >= 1.0 - 1e-9) {
          this.titheAcc -= 1.0;
          this.add('tithe', 'treasury', 1);
          this.log('log_tithe', {}, 'treasury+');
          this.float('treasury', 1, { tx: v.x, ty: v.y, dy: 14 });
        }
      }
      const space = B.CARRY_CAP - v.carried;
      const put = Math.min(space, yieldN);
      v.carried += put;
      if (yieldN - put > 0) this.add('base_harvest', 'food', yieldN - put);
      v.claim = null;
      v.state = 'IDLE';
      this.log('log_harvest', { n: yieldN }, 'food+');
      this.float('food', yieldN, { tx: v.x, ty: v.y });
      this.sfx('sfx_coin');
      this.emit({ t: 'harvest', v: v.id, tx: v.x, ty: v.y, yield: yieldN });
    } else if (v.state === 'STEAL') {
      const victim = v.stealVictim;
      if (victim && victim.alive) {
        const p = this.lawP('law_of_thieves');
        victim.anger = Math.min(100, victim.anger + p.victim_anger);
        if (victim.carried >= 1) victim.carried -= p.victim_carried_loss;
        this.emit({ t: 'bubble', v: victim.id, kind: 'anger', dur: 1.2 });
        this.float('anger', p.victim_anger, { v: victim.id, dy: 14 });
      }
      v.hunger = B.MISSED_MEAL_HUNGER;
      const p = this.lawP('law_of_thieves');
      this.add('law_of_thieves', 'discontent', p.discontent);
      this.add('law_of_thieves', 'happiness', p.happiness);
      this.log('log_theft', {}, 'discontent+');
      this.float('discontent', p.discontent, { v: v.id });
      this.float('happiness', p.happiness, { v: v.id, dy: 14 });
      v.state = 'IDLE';
    }
  }

  // ------------------------------------------------------------ 계절 시작
  makeDraft(season) {
    const rng = new PyRandom(this.seed * 7919 + season * 104729);
    const cands = this.lawsData.filter((l) => !this.lawSet.has(l.id)).map((l) => l.id);
    rng.shuffle(cands);
    return cands.slice(0, 3).map((id) => this.lawById[id]);
  }

  // 드래프트 결정(법 id 또는 null=거부) → 계절 시작 처리(S-0~S-3)
  startSeason(lawChoice) {
    const B = this.B;
    this.seasonLedger = {};
    this.seasonSnap = {
      food: this.food,
      treasury: this.treasury,
      happiness: this.happiness,
      discontent: this.discontent,
      pop: this.pop,
    };
    this.eventRng = new PyRandom(this.seed * 31 + this.season * 17 + 7);
    if (lawChoice) {
      this.lawSet.add(lawChoice);
      if (!this.laws.includes(lawChoice)) this.laws.push(lawChoice);
      this.enactedSeason[lawChoice] = this.season;
      this.log('log_enact', { lawId: lawChoice }, 'info');
      this.emit({ t: 'stamp', lawId: lawChoice });
    } else {
      this.add('skip', 'discontent', B.SKIP_DISCONTENT);
      this.add('skip', 'happiness', B.SKIP_HAPPINESS);
      this.log('log_skip', {}, 'discontent+');
    }
    this.seasonStart();
    this.tick = 0;
    this.t = 0;
    this.finished = false;
  }

  seasonStart() {
    const B = this.B;
    // S-0
    this.t = 0;
    for (const v of this.villagers) {
      if (!v.alive) continue;
      v.state = 'IDLE';
      v.path = [];
      v.timer = 0;
      v.moveAcc = 0;
      v.claim = null;
    }
    // S-2 무상 급식
    if (this.lawSet.has('free_meals')) {
      const p = this.lawP('free_meals');
      const pop = this.pop;
      const fed = Math.floor(Math.min(this.food, pop));
      const unfed = pop - fed;
      if (fed > 0) {
        this.add('free_meals', 'food', p.food_per * fed);
        this.add('free_meals', 'happiness', p.happiness_per * fed);
        this.log('log_free_meals', { fed, hap: p.happiness_per * fed }, 'food-');
      }
      const living = this.living();
      for (let i = 0; i < unfed && i < living.length; i++) {
        const v = living[i];
        v.anger = Math.min(100, v.anger + p.unfed_anger);
      }
      if (unfed > 0) {
        this.add('free_meals', 'discontent', unfed * p.unfed_discontent);
        this.log('log_free_meals_unfed', { n: unfed, d: unfed * p.unfed_discontent }, 'discontent+');
      }
    }
    // S-3 징집령
    if (this.lawSet.has('conscription')) {
      const p = this.lawP('conscription');
      this.add('conscription', 'food', p.food);
      this.add('conscription', 'discontent', p.discontent);
      const civ = this.living()
        .filter((v) => v.role !== 'soldier')
        .sort((a, b) => (a.anger !== b.anger ? a.anger - b.anger : a.id - b.id));
      let soldiers = this.living().filter((v) => v.role === 'soldier').length;
      let converted = 0;
      while (soldiers < p.soldiers && civ.length) {
        const v = civ.shift();
        if (v.claim) v.claim = null;
        v.role = 'soldier';
        v.state = 'IDLE';
        soldiers += 1;
        converted += 1;
      }
      this.log('log_conscription', { n: converted }, 'food-');
    }
  }

  // ------------------------------------------------------------ 반란
  checkRebellion() {
    if (this.discontent >= 100) {
      const soldiers = this.living().filter((v) => v.role === 'soldier');
      if (this.lawSet.has('conscription') && soldiers.length && !this.soldierSuppressUsed) {
        const p = this.lawP('conscription');
        this.soldierSuppressUsed = true;
        const s = soldiers[0];
        s.alive = false;
        if (s.claim) s.claim = null;
        this.discontent = p.suppress_discontent;
        this.log('log_suppress', {}, 'danger');
        this.emit({ t: 'bubble', v: s.id, kind: 'door', dur: 1.5 });
        this.emit({ t: 'death', v: s.id, silent: true });
        this.float('discontent', p.suppress_discontent - 100, { v: s.id });
        this.sfx('sfx_riot');
        this.emit({ t: 'riot' });
        return false;
      }
      this.result = 'LOSE_REBELLION';
      this.log('log_rebellion', {}, 'danger');
      this.sfx('sfx_riot');
      this.emit({ t: 'riot' });
      return true;
    }
    return false;
  }

  // ------------------------------------------------------------ 계절 결산 E-1 ~ E-15
  seasonEnd() {
    const B = this.B;
    const G = B.GRID;
    const rng = this.eventRng;

    // E-1 대홍수 예언
    if (this.lawSet.has('flood_prophecy')) {
      const p = this.lawP('flood_prophecy');
      const river = cloneArr(this.riverTiles);
      rng.shuffle(river);
      let hit = null;
      let riverTile = null;
      for (const [rx, ry] of river) {
        const fieldsAdj = neighbors8(rx, ry, G).filter(([nx, ny]) => this.grid[nx][ny].kind === 'field');
        if (fieldsAdj.length) {
          hit = rng.choice(fieldsAdj);
          riverTile = [rx, ry];
          break;
        }
      }
      if (hit) {
        this.grid[hit[0]][hit[1]].fertile = true;
        this.add('flood_prophecy', 'food', p.food);
        this.log('log_flood', {}, 'food-');
        this.float('food', p.food, { tx: hit[0], ty: hit[1] });
        this.emit({ t: 'flood', tx: hit[0], ty: hit[1], river: riverTile });
        this.sfx('sfx_season_bell');
      } else {
        this.log('log_flood_miss', {}, 'info');
      }
    }

    // E-2 벌목 / 벌목 금지
    const forests = [];
    for (let x = 0; x < G; x++) for (let y = 0; y < G; y++) if (this.grid[x][y].kind === 'forest') forests.push([x, y]);
    if (this.lawSet.has('logging_ban')) {
      const p = this.lawP('logging_ban');
      const bonus = Math.min(p.max_food, Math.floor(forests.length / 2) * p.food_per_2_forests);
      if (bonus) {
        this.add('logging_ban', 'food', bonus);
        this.log('log_logging_ban', { n: forests.length, b: bonus }, 'food+');
        this.float('food', bonus, { tx: 3.5, ty: 0.2 });
      }
    } else if (forests.length) {
      const [fx, fy] = rng.choice(forests);
      this.grid[fx][fy].kind = 'grass';
      this.add('base_logging', 'treasury', 2);
      this.log('log_logging', {}, 'treasury+');
      this.float('treasury', 2, { tx: fx, ty: fy });
      this.emit({ t: 'logtree', tx: fx, ty: fy });
    }

    // E-3 축제일
    if (this.lawSet.has('festival_day')) {
      const p = this.lawP('festival_day');
      if (this.food >= p.cost_food) {
        this.add('festival_day', 'food', -p.cost_food);
        this.add('festival_day', 'happiness', p.happiness);
        this.add('festival_day', 'discontent', p.discontent);
        this.log('log_festival', {}, 'discontent-');
        this.float('happiness', p.happiness, { tx: 3.5, ty: 3.5 });
        this.float('discontent', p.discontent, { tx: 3.5, ty: 3.5, dy: 14 });
      } else {
        this.add('festival_day', 'happiness', p.cancel_happiness);
        this.add('festival_day', 'discontent', p.cancel_discontent);
        this.log('log_festival_cancel', {}, 'happiness-');
      }
    }

    // E-4 십일조
    if (this.lawSet.has('tithe')) {
      const p = this.lawP('tithe');
      this.add('tithe', 'happiness', p.season_happiness);
    }

    // E-5 야간 통행금지
    if (this.lawSet.has('curfew')) {
      const p = this.lawP('curfew');
      this.add('curfew', 'food', p.food);
      this.add('curfew', 'discontent', p.discontent);
      this.log('log_curfew', {}, 'food-');
    }

    // E-6 불경죄
    if (this.lawSet.has('impiety') && this.pop >= 2) {
      const p = this.lawP('impiety');
      const living = this.living();
      let target = living[0];
      for (const v of living) {
        if (v.anger > target.anger || (v.anger === target.anger && v.id < target.id)) target = v;
      }
      target.alive = false;
      if (target.claim) target.claim = null;
      this.add('impiety', 'discontent', p.discontent);
      this.add('impiety', 'pop', p.pop);
      this.log('log_impiety', { id: target.id }, 'discontent-');
      this.emit({ t: 'bubble', v: target.id, kind: 'door', dur: 1.5 });
      this.emit({ t: 'banish', v: target.id });
      this.float('discontent', p.discontent, { v: target.id });
    }

    // E-7 이웃사랑
    if (this.lawSet.has('love_thy_neighbor')) {
      const p = this.lawP('love_thy_neighbor');
      const set = new Map();
      for (const v of this.living()) set.set(v.homeX * 100 + v.homeY, [v.homeX, v.homeY]);
      const occ = [...set.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      let pairs = 0;
      for (let i = 0; i < occ.length; i++) {
        for (let j = i + 1; j < occ.length; j++) {
          if (Math.max(Math.abs(occ[i][0] - occ[j][0]), Math.abs(occ[i][1] - occ[j][1])) <= 1) pairs += 1;
        }
      }
      if (pairs) {
        const bonus = Math.min(p.max, p.per_pair * pairs);
        this.add('love_thy_neighbor', 'happiness', bonus);
        this.log('log_love', { pairs, bonus }, 'happiness+');
      }
    }

    // E-8 이주 장려
    if (this.lawSet.has('migration_act')) {
      const p = this.lawP('migration_act');
      const cost = -p.treasury;
      if (this.treasury >= cost && this.pop < this.capacity()) {
        this.add('migration_act', 'treasury', p.treasury);
        const counts = new Map();
        for (const v of this.living()) counts.set(v.homeX * 100 + v.homeY, (counts.get(v.homeX * 100 + v.homeY) || 0) + 1);
        const free = this.houses.filter((h) => (counts.get(h[0] * 100 + h[1]) || 0) < B.HOUSE_CAP);
        const [hx, hy] = free[0];
        const nv = this.makeVillager(hx, hy);
        this.villagers.push(nv);
        this.add('migration_act', 'pop', p.pop);
        this.log('log_migration', {}, 'pop+');
        this.emit({ t: 'migrate', v: nv.id, tx: hx, ty: hy });
        this.float('pop', 1, { tx: hx, ty: hy });
        this.sfx('sfx_coin');
      } else if (this.treasury < cost) {
        this.log('log_migration_no_treasury', {}, 'info');
      } else {
        this.log('log_migration_full', {}, 'info');
      }
    }

    // E-9 체력 회복 & 사망
    for (const v of this.living()) {
      if (v.hunger < B.HEALTH_REGEN_HUNGER_BELOW && v.thirst < B.HEALTH_REGEN_THIRST_BELOW) {
        const before = v.health;
        v.health = Math.min(100, v.health + B.HEALTH_REGEN);
        if (v.health > before) this.float('health', v.health - before, { v: v.id });
      }
      if (v.health <= 0) {
        v.alive = false;
        if (v.claim) v.claim = null;
        this.add('death', 'discontent', B.DEATH_DISCONTENT);
        this.add('death', 'happiness', B.DEATH_HAPPINESS);
        this.log('log_death', { id: v.id }, 'danger');
        this.emit({ t: 'bubble', v: v.id, kind: 'door', dur: 1.5 });
        this.emit({ t: 'death', v: v.id });
        this.float('discontent', B.DEATH_DISCONTENT, { v: v.id });
      }
    }

    // E-10 기본 정산
    this.add('base', 'discontent', B.BASE_SEASON_DISCONTENT);
    this.add('base', 'happiness', B.BASE_SEASON_HAPPINESS);
    if (this.happiness < 40) this.add('base', 'discontent', B.LOW_HAPPINESS_40_DISCONTENT);
    if (this.happiness < 20) this.add('base', 'discontent', B.LOW_HAPPINESS_20_DISCONTENT);

    // E-11 인구 목표 판정
    const target = B.POP_TARGETS[String(this.season)];
    if (target !== undefined) {
      if (this.pop < target) {
        this.add('goal', 'discontent', B.TARGET_MISS_DISCONTENT);
        this.add('goal', 'happiness', B.TARGET_MISS_HAPPINESS);
        this.log('log_goal_miss', { pop: this.pop, target }, 'discontent+');
        this.float('discontent', B.TARGET_MISS_DISCONTENT, { tx: 3.5, ty: 3.5 });
        this.float('happiness', B.TARGET_MISS_HAPPINESS, { tx: 3.5, ty: 3.5, dy: 14 });
      } else {
        this.goalsMet += 1;
      }
    }

    // E-12 클램프 (add() 에서 상시 처리)
    this.food = Math.max(0, this.food);
    this.treasury = Math.max(0, this.treasury);
    this.happiness = Math.min(100, Math.max(0, this.happiness));
    this.discontent = Math.min(100, Math.max(0, this.discontent));

    // E-13 반란 판정
    if (this.checkRebellion()) return;

    // E-14 기아 판정
    if (this.food <= 0) {
      this.starvationStreak += 1;
      if (this.starvationStreak >= B.STARVATION_LIMIT) {
        this.result = 'LOSE_STARVATION';
        this.log('log_starvation', {}, 'danger');
        return;
      }
    } else {
      this.starvationStreak = 0;
    }

    // E-15 승리
    if (this.season >= this.maxSeason) {
      this.result = 'WIN';
    }
  }

  // ------------------------------------------------------------ 틱
  stepTick() {
    const B = this.B;
    const DT = this.DT;
    const i = this.tick;
    this.t = i * DT;
    if (i === this.NIGHT_TICK) {
      for (const v of this.villagers) {
        if (!v.alive) continue;
        if (v.claim) v.claim = null;
        if (
          (v.state === 'HARVEST' || v.state === 'DRINK' || v.state === 'EAT' || v.state === 'STEAL' || v.state === 'MOVE') &&
          !this.atHome(v)
        ) {
          v.state = 'IDLE';
        } else if (v.state === 'HARVEST' || v.state === 'DRINK' || v.state === 'EAT' || v.state === 'STEAL') {
          v.state = 'IDLE';
        }
      }
      this.emit({ t: 'night' });
    }
    for (const v of this.villagers) {
      if (!v.alive) continue;
      if (this.t < B.DAY_END_SECONDS) {
        v.hunger = Math.min(100, v.hunger + B.HUNGER_PER_SEC * DT);
        v.thirst = Math.min(100, v.thirst + B.THIRST_PER_SEC * DT);
        if (v.thirst >= 100) v.health = Math.max(0, v.health - B.THIRST_FULL_DAMAGE_PER_SEC * DT);
      }
      if (v.state === 'MOVE') {
        v.moveAcc += DT;
        while (v.moveAcc >= this.dur(v, B.MOVE_SEC_PER_TILE) && v.path.length) {
          v.moveAcc -= this.dur(v, B.MOVE_SEC_PER_TILE);
          const n = v.path.shift();
          v.x = n[0];
          v.y = n[1];
          if (!v.path.length) {
            this.arrive(v, v.intent);
            break;
          }
        }
      } else if (v.state === 'DRINK' || v.state === 'HARVEST' || v.state === 'EAT' || v.state === 'STEAL') {
        v.timer -= DT;
        if (v.timer <= 0) this.completeAction(v);
      } else if (v.state === 'IDLE') {
        this.decide(v);
      }
    }
    this.tick += 1;
    if (this.checkRebellion()) {
      this.finished = true;
      return;
    }
    if (this.tick >= this.TICKS) {
      this.seasonEnd();
      this.finished = true;
    }
  }

  // ------------------------------------------------------------ 결과 요약
  settlementData() {
    const snap = this.seasonSnap || { food: this.food, treasury: this.treasury, happiness: this.happiness, discontent: this.discontent, pop: this.pop };
    const now = { food: this.food, treasury: this.treasury, happiness: this.happiness, discontent: this.discontent, pop: this.pop };
    const stats = ['food', 'treasury', 'happiness', 'discontent', 'pop'];
    const rows = stats.map((stat) => {
      const delta = now[stat] - snap[stat];
      const contrib = [];
      for (const src of Object.keys(this.seasonLedger)) {
        const dv = this.seasonLedger[src][stat] || 0;
        if (Math.abs(dv) > 1e-9) contrib.push({ source: src, delta: dv });
      }
      contrib.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
      return { stat, delta, causes: contrib.slice(0, 2) };
    });
    return { season: this.season, rows, snap, now };
  }

  summary() {
    const grade = computeGrade(this.goalsMet, this.discontent, this.result);
    return {
      seed: this.seed,
      result: this.result,
      grade,
      season: this.season,
      food: this.food,
      treasury: this.treasury,
      happiness: this.happiness,
      discontent: this.discontent,
      pop: this.pop,
      goalsMet: this.goalsMet,
      starvationStreak: this.starvationStreak,
      laws: [...this.laws],
    };
  }

  analyze() {
    return blameAnalysis({
      ledger: this.ledger,
      enacted: this.laws,
      enactedSeason: this.enactedSeason,
      result: this.result,
      weights: this.B.IMPACT_WEIGHTS,
      endedSeason: this.season,
      starvationStreak: this.starvationStreak,
    });
  }
}

// 시나리오 실행기 (단위 검증·reference-sim.py 대조용): lawPlan = [s1, s2, s3, s4] (null = 거부)
export function simulateScenario(seed, lawPlan, B, lawsData) {
  const sim = new Simulation(seed, B, lawsData, { eventSink: null });
  const trace = [];
  for (let s = 1; s <= sim.maxSeason; s++) {
    const law = lawPlan[s - 1] !== undefined ? lawPlan[s - 1] : null;
    sim.season = s;
    sim.startSeason(law);
    let guard = 0;
    while (!sim.finished && guard++ < 1000) sim.stepTick();
    trace.push({
      season: s,
      law,
      food: sim.food,
      treasury: sim.treasury,
      happiness: sim.happiness,
      discontent: sim.discontent,
      pop: sim.pop,
      result: sim.result,
    });
    if (sim.result) break;
  }
  const sum = sim.summary();
  const blame = sim.analyze();
  const counts = sim.mapInfo.counts;
  return {
    ...sum,
    logKeySet: [...new Set(sim.logs.map((l) => l.key))],
    logCount: sim.logs.length,
    soldierSuppressUsed: sim.soldierSuppressUsed,
    titheAcc: sim.titheAcc,
    map: {
      counts,
      housePairs: sim.mapInfo.housePairs,
      riverAdjFields: sim.mapInfo.riverAdjFields,
      fallback: !!sim.mapInfo.fallback,
      attempt: sim.mapInfo.attempt ?? 0,
      houses: sim.houses,
      river: sim.riverTiles,
    },
    ledger: sim.ledger,
    trace,
    blame: {
      headlineKey: blame.headlineKey,
      top: blame.top,
      co: blame.co,
      root: blame.root,
      reason: blame.reason,
      impacts: blame.impacts,
      rows: blame.rows,
      combos: blame.combos.map((c) => c.id),
      foodSum: blame.foodSum,
      disSum: blame.disSum,
      hapSum: blame.hapSum,
      hungerDis: blame.hungerDis,
      hungerShare: blame.hungerShare,
      impactSum: blame.impactSum,
      topContribs: blame.topContribs,
      worst: blame.worst,
      adviceKey: blame.adviceKey,
      adviceLaw: blame.adviceLaw,
    },
  };
}
