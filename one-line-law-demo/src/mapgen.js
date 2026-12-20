// 8×8 시드 기반 맵 생성 + 검증 + 폴백 (설계서 §3-2, 부록 B)
import { PyRandom } from './rng.js';

export const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const FALLBACK_ROWS = [
  'TTT...TT',
  '.......T',
  '.HHRRF..',
  '.HHRRF..',
  '.HHRRF..',
  '..FRR...',
  'TT....F.',
  '..T...FT',
];
const FALLBACK_HOUSES = [[1, 2], [2, 2], [1, 3], [2, 3], [1, 4], [2, 4]];

export function inb(x, y, G = 8) {
  return x >= 0 && x < G && y >= 0 && y < G;
}

export function neighbors8(x, y, G = 8) {
  const out = [];
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (inb(nx, ny, G)) out.push([nx, ny]);
    }
  }
  return out;
}

function key(x, y) {
  return x * 100 + y;
}

function cheb(a, b) {
  return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
}

function makeGrid(G, kind = 'grass') {
  const grid = [];
  for (let x = 0; x < G; x++) {
    const col = [];
    for (let y = 0; y < G; y++) col.push({ kind, fertile: false });
    grid.push(col);
  }
  return grid;
}

export function countKinds(grid) {
  const counts = { grass: 0, field: 0, forest: 0, river: 0, house: 0 };
  for (let x = 0; x < grid.length; x++) {
    for (let y = 0; y < grid[x].length; y++) {
      const k = grid[x][y].kind;
      counts[k] = (counts[k] || 0) + 1;
    }
  }
  return counts;
}

function tryGenerate(rng, G, want) {
  // 1) 강 8칸: 2×4 또는 4×2 직사각형, 중앙 4×4(x,y ∈ 2..5) 안에 배치
  const horiz = rng.random() < 0.5;
  const w = horiz ? 4 : 2;
  const h = horiz ? 2 : 4;
  const rx = rng.randint(2, 5 - w + 1);
  const ry = rng.randint(2, 5 - h + 1);
  const river = [];
  for (let x = rx; x < rx + w; x++) for (let y = ry; y < ry + h; y++) river.push([x, y]);
  const riverSet = new Set(river.map((p) => key(p[0], p[1])));
  const isRiver = (x, y) => riverSet.has(key(x, y));
  const adjRiver = (x, y) => neighbors8(x, y, G).some(([nx, ny]) => isRiver(nx, ny));

  // 2) 집 6채: 중앙 4×4의 비-강 칸 중 무작위 1칸에서 시작 → 8방향 인접 확장
  const center = [];
  for (let x = 2; x < 6; x++) for (let y = 2; y < 6; y++) if (!isRiver(x, y)) center.push([x, y]);
  if (!center.length) return null;
  const houses = [rng.choice(center)];
  const hasHouse = (x, y) => houses.some((p) => p[0] === x && p[1] === y);
  let guard = 0;
  while (houses.length < want.house && guard < 500) {
    guard += 1;
    const adj = [];
    for (let x = 0; x < G; x++) {
      for (let y = 0; y < G; y++) {
        if (isRiver(x, y) || hasHouse(x, y)) continue;
        if (houses.some(([hx, hy]) => Math.max(Math.abs(x - hx), Math.abs(y - hy)) === 1)) adj.push([x, y]);
      }
    }
    if (adj.length) houses.push(rng.choice(adj));
    else {
      const rest = [];
      for (let x = 0; x < G; x++) for (let y = 0; y < G; y++) if (!isRiver(x, y) && !hasHouse(x, y)) rest.push([x, y]);
      if (!rest.length) return null;
      houses.push(rng.choice(rest));
    }
  }
  if (houses.length < want.house) return null;

  // 3) 밭 6칸: 강 인접(8방향) 빈 칸 4칸(3칸 미만이면 재시도) + 집에서 가까운 순 2칸
  const occ = new Set(riverSet);
  for (const [x, y] of houses) occ.add(key(x, y));
  const isField = (x, y) => fields.some((p) => p[0] === x && p[1] === y);
  const rcand = [];
  for (let x = 0; x < G; x++) {
    for (let y = 0; y < G; y++) {
      if (occ.has(key(x, y))) continue;
      if (adjRiver(x, y)) rcand.push([x, y]);
    }
  }
  rng.shuffle(rcand);
  if (rcand.length < 3) return null;
  const fields = rcand.slice(0, 4);
  const rest = [];
  for (let x = 0; x < G; x++) {
    for (let y = 0; y < G; y++) {
      if (occ.has(key(x, y)) || isField(x, y)) continue;
      rest.push([x, y]);
    }
  }
  rng.shuffle(rest);
  // 안정 정렬(집까지 최소 Chebyshev 거리) — JS sort 는 안정 정렬(ES2019+)
  rest.sort((a, b) => {
    const da = Math.min(...houses.map((hp) => cheb(a, hp)));
    const db = Math.min(...houses.map((hp) => cheb(b, hp)));
    return da - db;
  });
  for (let i = 0; fields.length < want.field && i < rest.length; i++) fields.push(rest[i]);
  if (fields.length < want.field) return null;

  // 4) 숲 10칸: 모든 집에서 Chebyshev ≥ 2 인 빈 칸 우선 무작위 10칸 (부족분은 아무 빈 칸)
  const occ2 = new Set(occ);
  for (const [x, y] of fields) occ2.add(key(x, y));
  const far = [];
  for (let x = 0; x < G; x++) {
    for (let y = 0; y < G; y++) {
      if (occ2.has(key(x, y))) continue;
      if (houses.every((hp) => cheb([x, y], hp) >= 2)) far.push([x, y]);
    }
  }
  rng.shuffle(far);
  const forest = far.slice(0, want.forest);
  if (forest.length < want.forest) {
    const inForest = (x, y) => forest.some((p) => p[0] === x && p[1] === y);
    const rest2 = [];
    for (let x = 0; x < G; x++) {
      for (let y = 0; y < G; y++) {
        if (occ2.has(key(x, y)) || inForest(x, y)) continue;
        rest2.push([x, y]);
      }
    }
    rng.shuffle(rest2);
    for (let i = 0; forest.length < want.forest && i < rest2.length; i++) forest.push(rest2[i]);
  }

  // 5) 검증
  const grid = makeGrid(G);
  for (const [x, y] of river) grid[x][y].kind = 'river';
  for (const [x, y] of houses) grid[x][y].kind = 'house';
  for (const [x, y] of fields) grid[x][y].kind = 'field';
  for (const [x, y] of forest) grid[x][y].kind = 'forest';
  const counts = countKinds(grid);
  for (const k of Object.keys(want)) if (counts[k] !== want[k]) return null;
  const riverAdjFields = fields.filter(([x, y]) => adjRiver(x, y)).length;
  if (riverAdjFields < 3) return null;
  let housePairs = 0;
  for (let i = 0; i < houses.length; i++) {
    for (let j = i + 1; j < houses.length; j++) if (cheb(houses[i], houses[j]) <= 1) housePairs += 1;
  }
  if (housePairs < 2) return null;
  // 연결성: houses[0]에서 강 제외 4방향 BFS 로 전체 비-강 타일 도달
  const walkable = G * G - counts.river;
  const seen = new Set([key(houses[0][0], houses[0][1])]);
  const q = [houses[0]];
  let head = 0;
  while (head < q.length) {
    const [x, y] = q[head++];
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx;
      const ny = y + dy;
      if (!inb(nx, ny, G)) continue;
      const k = key(nx, ny);
      if (seen.has(k) || grid[nx][ny].kind === 'river') continue;
      seen.add(k);
      q.push([nx, ny]);
    }
  }
  if (seen.size !== walkable) return null;

  return { grid, houses, river, fields, forests: forest, riverAdjFields, housePairs, counts: Object.fromEntries(Object.entries(counts)) };
}

function fallbackMap(G, want) {
  const grid = makeGrid(G);
  const map = { T: 'forest', H: 'house', F: 'field', R: 'river', '.': 'grass' };
  const river = [];
  const fields = [];
  const forest = [];
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const ch = FALLBACK_ROWS[y][x];
      const kind = map[ch];
      grid[x][y].kind = kind;
      if (kind === 'river') river.push([x, y]);
      if (kind === 'field') fields.push([x, y]);
      if (kind === 'forest') forest.push([x, y]);
    }
  }
  const houses = FALLBACK_HOUSES.map((p) => [p[0], p[1]]);
  return { grid, houses, river, fields, forests: forest, fallback: true, counts: countKinds(grid) };
}

export function generateMap(seed, B) {
  const G = B.GRID;
  const want = B.TILES;
  for (let attempt = 0; attempt < 30; attempt++) {
    const rng = new PyRandom(seed + attempt);
    const res = tryGenerate(rng, G, want);
    if (res) {
      res.attempt = attempt;
      res.usedSeed = seed + attempt;
      res.fallback = false;
      return res;
    }
  }
  return fallbackMap(G, want);
}
