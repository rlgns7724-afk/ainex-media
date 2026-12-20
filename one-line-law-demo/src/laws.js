// 법 카테고리 색 · 콤보 표(§3-5-5) · 원장 영향 점수 · 법인 분석(§3-6) · 등급(§3-7)

export const CATEGORY_COLORS = {
  food: '#7DA05A',
  treasury: '#E0A526',
  happiness: '#6FCF97',
  order: '#C0392B',
  population: '#7ED6DF',
};

export const STATS = ['food', 'treasury', 'happiness', 'discontent', 'pop'];

export const STAT_ICON = {
  food: 'hud_food',
  treasury: 'hud_treasury',
  happiness: 'hud_happiness',
  discontent: 'hud_discontent',
  pop: 'hud_pop',
};

export const COMBOS = [
  { id: 'C1', a: 'water_tax', b: 'festival_day', weight: 1.0, harmful: false,
    desc: { ko: '물값의 행복 -2.4를 축제일 +3이 상쇄', en: 'Festival +3 offsets the Water Tax happiness hit' } },
  { id: 'C2', a: 'tithe', b: 'festival_day', weight: 1.0, harmful: false,
    desc: { ko: '수확 10% → 국고 → 축제 재원', en: 'Tithe income funds the festival' } },
  { id: 'C3', a: 'free_meals', b: 'tithe', weight: -2.0, harmful: true,
    desc: { ko: '식량 이중 압박', en: 'Double food pressure' } },
  { id: 'C4', a: 'logging_ban', b: 'migration_act', weight: -1.5, harmful: true,
    desc: { ko: '국고 압박 (벌목 +2 상실 + 이주비 -2)', en: 'Treasury squeeze (no logging income + migration cost)' } },
  { id: 'C5', a: 'law_of_thieves', b: 'impiety', weight: 0,
    desc: { ko: '도둑질 피해자가 추방 1순위', en: 'The theft victim is banished first' } },
  { id: 'C6', a: 'curfew', b: 'law_of_thieves', weight: -1.0, harmful: true,
    desc: { ko: '도둑질 차단 → 굶주림 페널티로 전환', en: 'Theft blocked, turned into hunger penalties' } },
  { id: 'C7', a: 'water_tax', b: 'migration_act', weight: 1.0, harmful: false,
    desc: { ko: '물값 국고로 이주비 충당', en: 'Water Tax revenue covers migration costs' } },
  { id: 'C8', a: 'conscription', b: 'impiety', weight: 0.5, harmful: false,
    desc: { ko: '반란 1회 진압 + 불만 -10/계절', en: 'One rebellion crushed + Discontent -10/season' } },
  { id: 'C9', a: 'flood_prophecy', b: 'tithe', weight: 0.5, harmful: false,
    desc: { ko: '기름진 밭 수확 +1 → 십일조 국고 증가', en: 'Fertile fields feed the tithe' } },
  { id: 'C10', a: 'logging_ban', b: 'tithe', weight: 0.5, harmful: false,
    desc: { ko: '안정적 수확 → 십일조 국고 증가', en: 'Steady harvest feeds the tithe' } },
  { id: 'C11', a: 'free_meals', b: 'festival_day', weight: -2.0, harmful: true,
    desc: { ko: '식량 이중 지출 (계절당 -10)', en: 'Double food spending (-10/season)' } },
  { id: 'C12', a: 'conscription', b: 'festival_day', weight: 0.5, harmful: false,
    desc: { ko: '축제 불만 -5가 징집 불만 +2를 상쇄', en: 'Festival -5 offsets conscription +2' } },
];

export function isComboPair(a, b) {
  return COMBOS.some((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a));
}

export function combosFor(enacted) {
  const set = enacted instanceof Set ? enacted : new Set(enacted);
  return COMBOS.filter((c) => set.has(c.a) && set.has(c.b));
}

export function comboBadge(combo, nameOf, lang) {
  return `${nameOf(combo.a)} + ${nameOf(combo.b)} — ${combo.desc[lang] || combo.desc.ko}`;
}

export function impactOf(ledger, lawId, weights) {
  const d = ledger[lawId] || {};
  let s = 0;
  for (const st of STATS) s += (weights[st] || 0) * (d[st] || 0);
  return s;
}

export function computeGrade(goalsMet, discontent, result) {
  if (result !== 'WIN') return 'R';
  if (goalsMet === 4 && discontent <= 20) return 'S';
  if (goalsMet >= 3 && discontent <= 40) return 'A';
  if (goalsMet >= 2 && discontent <= 60) return 'B';
  return 'C';
}

function argmaxTuple(arr, fn) {
  let best = null;
  let bv = null;
  for (const x of arr) {
    const v = fn(x);
    if (bv === null || v[0] > bv[0] || (v[0] === bv[0] && v[1] > bv[1])) {
      bv = v;
      best = x;
    }
  }
  return best;
}

function argmin(arr, fn) {
  let best = null;
  let bv = Infinity;
  for (const x of arr) {
    const v = fn(x);
    if (v < bv) {
      bv = v;
      best = x;
    }
  }
  return best;
}

// 설계서 §3-6-3 알고리즘
export function blameAnalysis({ ledger, enacted, enactedSeason, result, weights, endedSeason, starvationStreak = 0 }) {
  const impacts = {};
  for (const L of enacted) impacts[L] = impactOf(ledger, L, weights);
  const dl = (L) => ledger[L] || {};
  const out = {
    result,
    enacted: [...enacted],
    impacts,
    combos: combosFor(enacted),
    rows: [],
    top: null,
    co: null,
    endedSeason,
  };

  if (!enacted.length) {
    out.headlineKey = result === 'WIN' ? 'blame_none_win' : 'blame_none_lose';
    return out;
  }

  if (result !== 'WIN') {
    const reason = result === 'LOSE_REBELLION' ? 'REBELLION' : 'STARVATION';
    let gains = 0;
    for (const s of Object.keys(ledger)) {
      const d = ledger[s].discontent || 0;
      if (d > 0) gains += d;
    }
    const hungerDis = dl('hunger').discontent || 0;
    const hungerShare = hungerDis / Math.max(1, gains);
    const root = reason === 'REBELLION' && hungerShare >= 0.5 ? 'hunger' : reason === 'REBELLION' ? 'discontent' : 'food';
    const harm = (L) =>
      root === 'hunger' || root === 'food'
        ? -(dl(L).food || 0)
        : (dl(L).discontent || 0) - 0.5 * (dl(L).happiness || 0);
    const top = argmaxTuple(enacted, (L) => [harm(L), -impacts[L]]);
    const harmTop = harm(top);
    const coCands = enacted.filter(
      (L) => L !== top && (isComboPair(top, L) || (harmTop > 0 && harm(L) >= 0.3 * harmTop))
    );
    const co = coCands.length ? argmaxTuple(coCands, (L) => [harm(L), 0]) : null;
    const foodSum = (dl(top).food || 0) + (co ? dl(co).food || 0 : 0);
    const disSum = (dl(top).discontent || 0) + (co ? dl(co).discontent || 0 : 0);
    const hapSum = (dl(top).happiness || 0) + (co ? dl(co).happiness || 0 : 0);
    Object.assign(out, {
      reason,
      root,
      hungerShare,
      hungerDis,
      hungerStreak: starvationStreak,
      top,
      co,
      harm: Object.fromEntries(enacted.map((L) => [L, harm(L)])),
      headlineKey: root === 'hunger' || reason === 'REBELLION' ? 'blame_rebellion' : 'blame_starvation',
      foodSum,
      disSum,
      hapSum,
      adviceKey: 'advice_lose',
      adviceLaw: top,
    });
  } else {
    const top = argmaxTuple(enacted, (L) => [impacts[L], 0]);
    const coCands = enacted.filter(
      (L) => L !== top && (isComboPair(top, L) || (impacts[top] > 0 && impacts[L] >= 0.5 * impacts[top]))
    );
    const co = coCands.length ? argmaxTuple(coCands, (L) => [impacts[L], 0]) : null;
    // 대표 기여 2개 (top+co 의 stat 별 합산, |delta×weight| 큰 순)
    const statAgg = {};
    for (const L of [top, co].filter(Boolean)) {
      for (const st of STATS) {
        const dv = dl(L)[st] || 0;
        if (Math.abs(dv) > 1e-9) statAgg[st] = (statAgg[st] || 0) + dv;
      }
    }
    const topContribs = Object.entries(statAgg)
      .map(([stat, delta]) => ({ stat, delta, score: Math.abs(delta * (weights[stat] || 0)) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map(({ stat, delta }) => ({ stat, delta }));
    const worst = enacted.length > 1 ? argmin(enacted, (L) => impacts[L]) : null;
    const hasWorst = worst && worst !== top;
    Object.assign(out, {
      reason: 'WIN',
      top,
      co,
      impactSum: impacts[top] + (co ? impacts[co] : 0),
      topContribs,
      worst: hasWorst ? worst : null,
      headlineKey: 'blame_win',
      adviceKey: hasWorst ? 'advice_win' : null,
      adviceLaw: hasWorst ? worst : top,
    });
  }

  out.rows = enacted
    .map((L) => ({ id: L, season: enactedSeason[L] || 1, deltas: { ...dl(L) }, impact: impacts[L] }))
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
  return out;
}
