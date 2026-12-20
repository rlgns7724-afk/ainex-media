// 스프라이트 로더 + 상태별 틴트 변형(분노 외곽선 · 쇠약 · 도둑) 사전 계산

const SPRITE_MANIFEST = {
  grass_0: 'assets/sprites/tiles/grass_0.png',
  grass_1: 'assets/sprites/tiles/grass_1.png',
  field: 'assets/sprites/tiles/field.png',
  field_fertile: 'assets/sprites/tiles/field_fertile.png',
  forest: 'assets/sprites/tiles/forest.png',
  river: 'assets/sprites/tiles/river.png',
  house: 'assets/sprites/tiles/house.png',

  citizen_idle: 'assets/sprites/villager/citizen_idle.png',
  citizen_walk1: 'assets/sprites/villager/citizen_walk1.png',
  citizen_walk2: 'assets/sprites/villager/citizen_walk2.png',
  soldier_idle: 'assets/sprites/villager/soldier_idle.png',
  soldier_walk1: 'assets/sprites/villager/soldier_walk1.png',
  soldier_walk2: 'assets/sprites/villager/soldier_walk2.png',

  bub_bread: 'assets/sprites/bubbles/bread.png',
  bub_water: 'assets/sprites/bubbles/water.png',
  bub_anger: 'assets/sprites/bubbles/anger.png',
  bub_thief: 'assets/sprites/bubbles/thief.png',
  bub_door: 'assets/sprites/bubbles/door.png',

  law_coin: 'assets/sprites/icons/law_coin.png',
  law_bread: 'assets/sprites/icons/law_bread.png',
  law_scroll: 'assets/sprites/icons/law_scroll.png',
  law_ribbon: 'assets/sprites/icons/law_ribbon.png',
  law_helmet: 'assets/sprites/icons/law_helmet.png',
  law_lantern: 'assets/sprites/icons/law_lantern.png',
  law_mask: 'assets/sprites/icons/law_mask.png',
  law_heart: 'assets/sprites/icons/law_heart.png',
  law_tree: 'assets/sprites/icons/law_tree.png',
  law_wagon: 'assets/sprites/icons/law_wagon.png',
  law_gate: 'assets/sprites/icons/law_gate.png',
  law_wave: 'assets/sprites/icons/law_wave.png',

  hud_food: 'assets/sprites/icons/hud_food.png',
  hud_treasury: 'assets/sprites/icons/hud_treasury.png',
  hud_happiness: 'assets/sprites/icons/hud_happiness.png',
  hud_discontent: 'assets/sprites/icons/hud_discontent.png',
  hud_pop: 'assets/sprites/icons/hud_pop.png',
  hud_spring: 'assets/sprites/icons/hud_spring.png',
  hud_summer: 'assets/sprites/icons/hud_summer.png',
  hud_autumn: 'assets/sprites/icons/hud_autumn.png',
  hud_winter: 'assets/sprites/icons/hud_winter.png',

  stamp: 'assets/sprites/ui/stamp.png',
};

const VILLAGER_KEYS = ['citizen_idle', 'citizen_walk1', 'citizen_walk2', 'soldier_idle', 'soldier_walk1', 'soldier_walk2'];

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`image load failed: ${src}`));
    img.src = src;
  });
}

function silhouette(img, color) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, 16, 16);
  return c;
}

function makeTinted(img, mode) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = mode === 'steal' ? 'rgba(0,0,0,0.30)' : 'rgba(0,0,0,0.30)';
  x.fillRect(0, 0, 16, 16);
  if (mode === 'steal') {
    x.fillStyle = '#1b1410';
    x.fillRect(5, 4, 6, 1);
  }
  return c;
}

function makeAngry(img) {
  const c = document.createElement('canvas');
  c.width = 18;
  c.height = 18;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  const red = silhouette(img, '#E74C3C');
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      if (dx === 0 && dy === 0) continue;
      x.drawImage(red, 1 + dx, 1 + dy);
    }
  }
  x.drawImage(img, 1, 1);
  return c;
}

export async function loadAssets() {
  const img = {};
  const keys = Object.keys(SPRITE_MANIFEST);
  const loaded = await Promise.all(keys.map((k) => loadImage(SPRITE_MANIFEST[k])));
  keys.forEach((k, i) => {
    img[k] = loaded[i];
  });
  // 상태 변형: angry(18×18 외곽선), weak, steal, angry_weak
  const variant = {};
  for (const k of VILLAGER_KEYS) {
    const base = img[k];
    variant[`${k}|angry`] = makeAngry(base);
    variant[`${k}|weak`] = makeTinted(base, 'weak');
    variant[`${k}|steal`] = makeTinted(base, 'steal');
    variant[`${k}|angry_weak`] = makeAngry(makeTinted(base, 'weak'));
    variant[`${k}|angry_steal`] = makeAngry(makeTinted(base, 'steal'));
  }
  return { img, variant };
}
