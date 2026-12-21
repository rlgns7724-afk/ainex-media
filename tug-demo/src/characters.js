// TUG! 캐릭터 드로잉 (모두 벡터, 이모지·외부 이미지 없음)
const TAU = Math.PI * 2;

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill, stroke, lw) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
}

export function ell(ctx, x, y, rx, ry, rot, fill, stroke, lw) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
}

export function capsule(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function limb(ctx, pts, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.stroke();
}

function shoe(ctx, x, y, body, accent) {
  ctx.save();
  ctx.translate(x, y);
  rr(ctx, -12, -9, 34, 12, 6);
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = 'rgba(50,35,30,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = accent;
  ctx.fillRect(-6, -2, 22, 3.5);
  ctx.restore();
}

function sweat(ctx, x, y, t, amount = 1) {
  ctx.fillStyle = 'rgba(120,205,255,0.95)';
  ctx.strokeStyle = 'rgba(40,110,170,0.8)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    const ph = (t * 1.9 + i * 0.33) % 1;
    const dx = -10 + i * 12 - ph * 26;
    const dy = -ph * 24 + ph * ph * 30;
    ctx.globalAlpha = 1 - ph;
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy, 3.2, 5, -0.4, 0, TAU);
    ctx.fill(); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// ---------------- 플레이어 ----------------
export function drawPlayer(ctx, o) {
  const t = o.t;
  ctx.save();
  ctx.translate(o.x, o.groundY);
  ctx.scale(o.u, o.u);

  // 그림자
  ctx.fillStyle = 'rgba(70,40,15,0.24)';
  ell(ctx, 0, 3, 46, 11);

  const holding = o.holding && !(o.stun > 0);
  const tension = holding ? Math.min(1.12, o.gauge) : 0;
  let lean;
  if (o.pose === 'win') lean = -0.32;
  else if (o.stun > 0) lean = 0.34;
  else if (o.pose === 'slip') lean = 0.30;
  else if (holding) lean = -(0.10 + 0.42 * Math.min(1, tension)) - (o.gauge > 1 ? Math.sin(t * 55) * 0.02 : 0);
  else lean = 0.05 + 0.03 * Math.sin(t * 2.2) + (o.pose === 'counter' ? -0.12 : 0);

  const hipY = -58;
  const stride = holding ? 7 : (o.pose === 'win' ? 4 : 0);

  // 먼 쪽 다리 → 가까운 쪽 다리
  limb(ctx, [-6, hipY, -28 - stride, -22, -34 - stride, -5], 13, '#33608f');
  limb(ctx, [8, hipY, 23 + stride, -25, 29 + stride, -5], 13, '#3b6ea5');
  shoe(ctx, -36 - stride, -3, '#f7f7f7', '#e63b3b');
  shoe(ctx, 28 + stride, -3, '#f7f7f7', '#e63b3b');

  // 몸통 (엉덩이 기준 회전)
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(lean);
  rr(ctx, -21, -58, 45, 64, 17);
  ctx.fillStyle = '#ffcf3f'; ctx.fill();
  ctx.strokeStyle = '#b67f0e'; ctx.lineWidth = 2.4; ctx.stroke();
  // 셔츠 줄무늬 (몸통 클립)
  ctx.save();
  rr(ctx, -21, -58, 45, 64, 17); ctx.clip();
  ctx.fillStyle = '#ff8c42';
  ctx.fillRect(-21, -30, 45, 9);
  ctx.fillRect(-21, -14, 45, 5);
  ctx.restore();
  // 목
  ctx.fillStyle = '#f0b384'; ctx.fillRect(-2, -62, 14, 10);
  // 머리 뒤 카라
  circle(ctx, 4, -80, 24, '#3a2618');
  circle(ctx, 6, -78, 21.5, '#ffd7ad');
  // 앞머리
  ctx.fillStyle = '#3a2618';
  ctx.beginPath();
  ctx.arc(6, -79, 23, Math.PI * 1.0, Math.PI * 1.97);
  ctx.quadraticCurveTo(18, -92, 26, -82);
  ctx.quadraticCurveTo(14, -76, -2, -84);
  ctx.closePath();
  ctx.fill();
  // 빨간 머리띠
  ctx.fillStyle = '#e63b3b';
  rr(ctx, -18, -88, 46, 8, 3); ctx.fill();
  // 머리띠 꼬리 (팔랑)
  ctx.beginPath();
  const wob = Math.sin(t * 13) * 4;
  ctx.moveTo(-18, -86);
  ctx.quadraticCurveTo(-40, -92 + wob, -56, -78 + wob * 1.4);
  ctx.lineTo(-48, -70 + wob);
  ctx.quadraticCurveTo(-36, -80, -18, -79);
  ctx.closePath();
  ctx.fill();

  // 표정
  ctx.lineCap = 'round';
  if (holding) {
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(9, -81); ctx.lineTo(15, -77); ctx.lineTo(9, -73); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, -81); ctx.lineTo(16, -77); ctx.lineTo(22, -73); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -66); ctx.lineTo(21, -66); ctx.stroke();
  } else if (o.pose === 'win') {
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(12, -77, 4, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(21, -77, 4, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, -70, 7, 0.1, Math.PI - 0.1); ctx.stroke();
  } else if (o.stun > 0 || o.pose === 'slip') {
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(10, -80); ctx.lineTo(18, -74); ctx.moveTo(18, -80); ctx.lineTo(10, -74); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(21, -80); ctx.lineTo(27, -74); ctx.moveTo(27, -80); ctx.lineTo(21, -74); ctx.stroke();
    ell(ctx, 17, -66, 5, 4, 0, '#7a2b2b');
  } else {
    circle(ctx, 13, -77, 3.2, '#2b1d12');
    circle(ctx, 22, -77, 3.2, '#2b1d12');
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(17, -70, 5.5, 0.15, Math.PI - 0.15); ctx.stroke();
  }
  // 볼터치
  ell(ctx, 6, -70, 4.5, 2.6, 0, 'rgba(255,120,100,0.42)');
  ctx.restore();

  // 팔: 어깨(회전 반영) → 손(고정 지점)
  const cosA = Math.cos(lean), sinA = Math.sin(lean);
  const shDx = 8, shDy = -47;
  const sx = shDx * cosA - shDy * sinA;
  const sy = hipY + shDx * sinA + shDy * cosA;
  const handX = 42 + (holding ? 5 : 0) - (o.pose === 'win' ? 6 : 0);
  const handY = -96 + (o.pose === 'win' ? -22 : 0);
  // 팔 (피부)
  ctx.strokeStyle = '#f2b98a'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo((sx + handX) / 2 + 3, (sy + handY) / 2 + 13 - Math.min(1, tension) * 8, handX, handY);
  ctx.stroke();
  // 소매
  ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx + (handX - sx) * 0.34, sy + (handY - sy) * 0.34);
  ctx.stroke();
  // 주먹
  circle(ctx, handX, handY, 8.5, '#ffd7ad', '#b67a4c', 2.2);

  // 땀방울
  if (holding && tension > 0.45 && o.pose !== 'win') {
    ctx.save();
    sweat(ctx, 18, -104, t, tension);
    ctx.restore();
  }
  ctx.restore();
}

export const PLAYER_HAND = { dx: 42, dy: -96 };

// ---------------- 팀원 (뒤에서 함께 당김) ----------------
export function drawHelper(ctx, kind, o) {
  const t = o.t;
  const pulling = o.pulling;
  ctx.save();
  ctx.translate(o.x, o.groundY);
  ctx.scale(o.u * (kind === 'grandma' ? 0.84 : 1.0), o.u * (kind === 'grandma' ? 0.84 : 1.0));
  ctx.fillStyle = 'rgba(70,40,15,0.2)';
  ell(ctx, 0, 3, 36, 9);

  const bob = pulling ? Math.sin(t * 10 + (kind === 'grandma' ? 0 : 1.3)) * 3 : Math.sin(t * 2) * 1.5;
  const lean = pulling ? -(0.18 + 0.14 * Math.sin(t * 10)) : -0.02;

  if (kind === 'grandma') {
    // 할머니: 분홍 카디건 + 긴 치마 + 흰 머리
    limb(ctx, [-22, -2, -20, -34], 22, '#6b5b95');
    limb(ctx, [12, -2, 12, -34], 22, '#5d4f86');
    rr(ctx, -26, -4, 22, 8, 3); ctx.fillStyle = '#3a2e2a'; ctx.fill();
    rr(ctx, 4, -4, 22, 8, 3); ctx.fill();
    ctx.save();
    ctx.translate(0, -40);
    ctx.rotate(lean);
    rr(ctx, -24, -42, 46, 48, 15);
    ctx.fillStyle = '#ff8fb1'; ctx.fill();
    ctx.strokeStyle = '#c25a7e'; ctx.lineWidth = 2.2; ctx.stroke();
    // 카디건 단추
    circle(ctx, 16, -20, 2.6, '#fff');
    circle(ctx, 16, -8, 2.6, '#fff');
    // 머리 (쪽머리)
    circle(ctx, 2, -58, 21, '#d8d8e0');
    circle(ctx, -2, -68, 11, '#c9c9d4'); // 쪽
    circle(ctx, 5, -56, 18.5, '#ffe0c2');
    // 안경
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(10, -55, 6, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(21, -55, 5, 0, TAU); ctx.stroke();
    // 눈·미소
    circle(ctx, 11, -55, 1.9, '#2b1d12');
    circle(ctx, 21, -55, 1.9, '#2b1d12');
    ctx.beginPath(); ctx.arc(15, -46, 4.5, 0.15, Math.PI - 0.15); ctx.stroke();
    ell(ctx, 4, -48, 4, 2.4, 0, 'rgba(255,120,120,0.4)');
    ctx.restore();
  } else {
    // 소방관: 노란 헬멧 + 빨간 방화복 + 노란 반사띠
    limb(ctx, [-14, -42, -24, -4], 14, '#2f3a4a');
    limb(ctx, [10, -42, 22, -4], 14, '#2f3a4a');
    rr(ctx, -36, -8, 26, 11, 4); ctx.fillStyle = '#222'; ctx.fill();
    rr(ctx, 10, -8, 26, 11, 4); ctx.fill();
    ctx.save();
    ctx.translate(0, -44);
    ctx.rotate(lean);
    rr(ctx, -26, -52, 50, 56, 14);
    ctx.fillStyle = '#d63b3b'; ctx.fill();
    ctx.strokeStyle = '#8a1e1e'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(-26, -26, 50, 8);
    ctx.fillRect(-26, -46, 50, 6);
    // 머리
    circle(ctx, 4, -70, 19, '#ffd7ad');
    // 헬멧
    ctx.beginPath();
    ctx.arc(4, -72, 23, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#ffd23f'; ctx.fill();
    ctx.strokeStyle = '#a8780a'; ctx.lineWidth = 2.2; ctx.stroke();
    rr(ctx, -24, -76, 56, 7, 3.5); ctx.fillStyle = '#ffdf6b'; ctx.fill(); ctx.stroke();
    rr(ctx, 0, -96, 8, 24, 4); ctx.fillStyle = '#ffdf6b'; ctx.fill();
    // 표정
    circle(ctx, 11, -65, 2.6, '#2b1d12');
    circle(ctx, 21, -65, 2.6, '#2b1d12');
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(16, -57, 5, 0.1, Math.PI - 0.1); ctx.stroke();
    ctx.restore();
  }

  // 팔 → 손 (줄 잡는 지점)
  const handX = 34, handY = -84 + bob;
  ctx.strokeStyle = kind === 'grandma' ? '#ff8fb1' : '#d63b3b';
  ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(4, -82); ctx.lineTo(handX, handY); ctx.stroke();
  circle(ctx, handX, handY, 7.5, '#ffd7ad', '#b67a4c', 2);
  ctx.restore();
}
export const HELPER_HAND = { dx: 34, dy: -84 };

// ---------------- 상대 5종 (왼쪽을 향해 있음) ----------------
const OUT = 'rgba(50,30,25,0.65)';

function eyes(ctx, x, y, mode, gap = 9, s = 3.2) {
  ctx.lineCap = 'round';
  if (mode === 'happy') {
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = s;
    ctx.beginPath(); ctx.arc(x, y, 4, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + gap, y, 4, Math.PI, 0); ctx.stroke();
  } else if (mode === 'effort') {
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = s;
    ctx.beginPath(); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 2, y); ctx.lineTo(x + 4, y + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + gap - 4, y - 4); ctx.lineTo(x + gap + 2, y); ctx.lineTo(x + gap - 4, y + 4); ctx.stroke();
  } else if (mode === 'tired') {
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = s;
    ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + gap, y, 4, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 1, y - 1); ctx.lineTo(x + 5, y + 1); ctx.moveTo(x + gap + 1, y - 1); ctx.lineTo(x + gap + 5, y + 1); ctx.stroke();
  } else {
    circle(ctx, x, y, s, '#2b1d12');
    circle(ctx, x + gap, y, s, '#2b1d12');
    circle(ctx, x - 1, y - 1, s * 0.35, 'rgba(255,255,255,0.85)');
    circle(ctx, x + gap - 1, y - 1, s * 0.35, 'rgba(255,255,255,0.85)');
  }
}

function dog(ctx, o) {
  const t = o.t;
  const state = o.oppState;
  const relaxed = state === 'relax';
  const tired = state === 'tired';
  const special = state === 'special_tele' || state === 'special_active';
  const stretch = 1 + 0.24 * Math.max(0, o.p) - 0.1 * Math.max(0, -o.p);
  ctx.save();
  ctx.scale(1.22 * stretch, 1.22 * (1 + (tired ? -0.1 : 0)));
  ctx.fillStyle = 'rgba(70,40,15,0.24)';
  ell(ctx, 4, 3, 48, 11);

  // 꼬리 (흔들)
  const wag = Math.sin(t * (relaxed ? 14 : 6)) * (relaxed ? 14 : 8);
  ctx.strokeStyle = '#f2c98a'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(42, -46); ctx.quadraticCurveTo(62, -62, 58 + wag * 0.4, -86 + Math.abs(wag) * 0.3); ctx.stroke();

  // 다리 4개 (버티기 자세)
  const legSwing = Math.sin(t * 5) * 3;
  limb(ctx, [30, -34, 40, -6], 12, '#e5b878');
  limb(ctx, [-24, -34, -34, -5 + legSwing * 0.2], 12, '#f2c98a');
  limb(ctx, [18, -34, 20, -5], 12, '#d9a968');
  limb(ctx, [-14, -34, -24, -5], 12, '#e9bd7e');

  // 몸통
  ell(ctx, 8, -46, 46, 25, -0.05, '#f7d9a0', OUT, 2.4);
  ell(ctx, 10, -38, 34, 14, 0, '#fff0d2');

  // 목덜미 + 머리
  const headBob = relaxed ? Math.sin(t * 8) * 4 : tired ? 8 : Math.sin(t * 4) * 1.5;
  const hx = -48, hy = -72 + headBob;
  // 귀 (쫑긋/축 처짐)
  ctx.save();
  ctx.translate(hx + 4, hy - 18);
  ctx.rotate(tired || relaxed ? 0.9 : 0.15);
  ctx.beginPath(); ctx.moveTo(-8, 4); ctx.quadraticCurveTo(-6, -22, 10, -20); ctx.quadraticCurveTo(12, -4, 6, 6); ctx.closePath();
  ctx.fillStyle = '#eab26b'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(hx + 20, hy - 16);
  ctx.rotate(tired || relaxed ? 1.0 : 0.35);
  ctx.beginPath(); ctx.moveTo(-8, 4); ctx.quadraticCurveTo(-6, -20, 9, -18); ctx.quadraticCurveTo(11, -4, 5, 5); ctx.closePath();
  ctx.fillStyle = '#e0a65c'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.restore();

  circle(ctx, hx, hy, 24, '#f7d9a0', OUT, 2.4);
  // 주둥이
  ell(ctx, hx - 18, hy + 6, 15, 11, 0.05, '#fff3dc', OUT, 2.2);
  circle(ctx, hx - 30, hy + 3, 5, '#2b1d12');
  // 목줄
  ctx.strokeStyle = '#e63b3b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(hx + 16, hy + 22, 20, -0.5, 0.9); ctx.stroke();
  circle(ctx, hx + 8, hy + 32, 5.5, '#ffd23f', '#8a5a08', 1.8);

  // 표정
  if (relaxed) {
    eyes(ctx, hx - 4, hy - 4, 'happy', 14, 3.2);
    // 혀 빼물고 헐떡
    const tw = Math.sin(t * 9) * 2;
    ctx.fillStyle = '#ff8fa3';
    rr(ctx, hx - 22, hy + 10, 10, 12 + tw, 5); ctx.fill();
    ctx.strokeStyle = '#c25a6e'; ctx.lineWidth = 1.6; ctx.stroke();
  } else if (tired) {
    eyes(ctx, hx - 4, hy - 4, 'tired', 14, 3);
    ell(ctx, hx - 20, hy + 12, 6, 4, 0, '#7a2b2b');
  } else if (special) {
    eyes(ctx, hx - 4, hy - 4, 'effort', 14, 3.4);
    // 이빨
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(hx - 26, hy + 10); ctx.lineTo(hx - 8, hy + 10); ctx.lineTo(hx - 17, hy + 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke();
  } else {
    eyes(ctx, hx - 4, hy - 4, 'normal', 14, 3.2);
    // 코 옆 주름, 진지한 입
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(hx - 26, hy + 12); ctx.lineTo(hx - 12, hy + 11); ctx.stroke();
  }
  ctx.restore();
}
export const DOG_ANCHOR = { dx: -42, dy: -50 };

function chief(ctx, o) {
  const t = o.t;
  const state = o.oppState;
  const relaxed = state === 'relax';
  const tired = state === 'tired';
  const special = state === 'special_tele' || state === 'special_active';
  const stretch = 1 + 0.18 * Math.max(0, o.p) - 0.08 * Math.max(0, -o.p);
  ctx.save();
  ctx.scale(stretch, tired ? 0.93 : 1);
  ctx.fillStyle = 'rgba(70,40,15,0.24)';
  ell(ctx, 0, 3, 46, 11);

  // 다리
  const stride = 6;
  limb(ctx, [14, -52, 30, -6], 17, '#2f3f5a');
  limb(ctx, [-16, -52, -34, -6], 17, '#26344c');
  rr(ctx, 14, -9, 34, 12, 5); ctx.fillStyle = '#33261e'; ctx.fill();
  rr(ctx, -46, -9, 34, 12, 5); ctx.fill();

  // 몸통 (조끼 입은 반장님)
  ctx.save();
  ctx.translate(0, -56);
  ctx.rotate(o.lean * 0.45);
  ell(ctx, 0, -30, 37, 42, 0, '#f4ecd8', OUT, 2.6); // 셔츠 배
  // 초록 조끼
  ctx.save();
  ell(ctx, 0, -30, 37, 42, 0); ctx.clip();
  ctx.fillStyle = '#4a8f68';
  ctx.fillRect(-40, -74, 26, 90);
  ctx.fillRect(16, -74, 26, 90);
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(-40, -26, 82, 6);
  ctx.restore();
  // 벨트
  rr(ctx, -34, 4, 68, 10, 4); ctx.fillStyle = '#5a3a22'; ctx.fill();
  rr(ctx, 26, 3, 14, 12, 3); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke();

  // 머리
  const hx = -4, hy = -94;
  circle(ctx, hx, hy, 25, '#ffd1a1', OUT, 2.4);
  // 귀·머리카락
  circle(ctx, hx + 18, hy + 2, 6, '#ffd1a1', OUT, 2);
  // 반장님 모자 (초록)
  ctx.beginPath();
  ctx.arc(hx, hy - 6, 25, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#3f8f5f'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke();
  rr(ctx, hx - 40, hy - 12, 44, 9, 4.5); ctx.fillStyle = '#2f7350'; ctx.fill(); ctx.stroke();
  rr(ctx, hx - 4, hy - 34, 8, 14, 3); ctx.fillStyle = '#ffd23f'; ctx.fill();
  // 눈썹·수염
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx - 14, hy - 8); ctx.lineTo(hx - 4, hy - 11); ctx.moveTo(hx - 18, hy - 6); ctx.lineTo(hx - 8, hy - 8); ctx.stroke();
  if (relaxed) {
    eyes(ctx, hx - 14, hy - 1, 'happy', 14, 3.2);
    ell(ctx, hx - 12, hy + 16, 10, 3.2, 0, '#4a3a2a');
    // 손수건으로 땀 닦는 팔
    limb(ctx, [hx + 12, hy + 30, hx + 8, hy - 6], 13, '#ffd1a1');
    rr(ctx, hx - 4, hy - 16, 24, 14, 4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke();
  } else if (tired) {
    eyes(ctx, hx - 14, hy - 1, 'tired', 14, 3);
    ell(ctx, hx - 18, hy + 16, 7, 5, 0, '#7a2b2b');
  } else if (special) {
    eyes(ctx, hx - 14, hy - 1, 'effort', 14, 3.4);
    rr(ctx, hx - 28, hy + 12, 24, 8, 3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke();
  } else {
    eyes(ctx, hx - 14, hy - 1, 'normal', 14, 3);
    ctx.beginPath(); ctx.moveTo(hx - 30, hy + 13); ctx.quadraticCurveTo(hx - 14, hy + 10, hx - 2, hy + 14); ctx.stroke();
  }
  // 콧수염
  ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx - 28, hy + 9); ctx.quadraticCurveTo(hx - 18, hy + 4, hx - 8, hy + 9); ctx.stroke();
  ctx.restore();

  // 팔 → 손
  ctx.strokeStyle = '#f4ecd8'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -88); ctx.lineTo(-38, -84); ctx.stroke();
  circle(ctx, -40, -84, 9, '#ffd1a1', OUT, 2.2);
  ctx.restore();
}
export const CHIEF_ANCHOR = { dx: -40, dy: -84 };

function cow(ctx, o) {
  const t = o.t;
  const state = o.oppState;
  const relaxed = state === 'relax';
  const tired = state === 'tired';
  const special = state === 'special_tele' || state === 'special_active';
  const stretch = 1 + 0.16 * Math.max(0, o.p) - 0.08 * Math.max(0, -o.p);
  ctx.save();
  ctx.scale(stretch, tired ? 0.9 : 1);
  ctx.fillStyle = 'rgba(70,40,15,0.24)';
  ell(ctx, 8, 3, 88, 15);

  // 꼬리
  const sw = Math.sin(t * (relaxed ? 10 : 4)) * 16;
  ctx.strokeStyle = '#f7f4ec'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(78, -78); ctx.quadraticCurveTo(104, -70, 100 + sw * 0.5, -36); ctx.stroke();
  ctx.fillStyle = '#2b2b2b'; ell(ctx, 100 + sw * 0.5, -32, 8, 12, 0.3);

  // 다리 4개
  limb(ctx, [52, -58, 62, -6], 20, '#e9e5da');
  limb(ctx, [-40, -58, -52, -6], 20, '#f7f4ec');
  limb(ctx, [30, -58, 34, -6], 20, '#ddd8cc');
  limb(ctx, [-22, -58, -32, -6], 20, '#f0ece2');
  rr(ctx, 52, -12, 26, 12, 4); ctx.fillStyle = '#3a3330'; ctx.fill();
  rr(ctx, -62, -12, 26, 12, 4); ctx.fill();
  rr(ctx, 24, -12, 26, 12, 4); ctx.fill();
  rr(ctx, -42, -12, 26, 12, 4); ctx.fill();

  // 몸통 (흰 소 + 검은 점)
  ctx.save();
  ell(ctx, 10, -86, 80, 52, -0.03);
  ctx.fillStyle = '#fbfaf4'; ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.8; ctx.stroke();
  ctx.clip();
  // 검은 반점
  ell(ctx, 40, -112, 26, 20, 0.3, '#2f2f33');
  ell(ctx, 68, -76, 22, 17, -0.2, '#2f2f33');
  ell(ctx, -6, -62, 20, 13, 0.1, '#2f2f33');
  ell(ctx, 20, -84, 12, 8, 0.4, '#2f2f33');
  // 배 밝게
  ell(ctx, 6, -52, 56, 16, 0, 'rgba(255,225,215,0.55)');
  ctx.restore();

  // 목걸이 방울
  ctx.strokeStyle = '#d63b3b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-46, -68); ctx.quadraticCurveTo(-56, -44, -60, -40); ctx.stroke();
  circle(ctx, -62, -34, 13, '#ffce3a', '#8a5a08', 2.4);
  circle(ctx, -66, -38, 4, '#fff3b0');
  ctx.fillStyle = '#5a3a08'; rr(ctx, -64, -30, 4, 8, 2); ctx.fill();

  // 머리
  const hb = relaxed ? Math.sin(t * 7) * 4 : tired ? 10 : Math.sin(t * 3) * 1.6;
  const hx = -84, hy = -96 + hb;
  // 뿔
  ctx.strokeStyle = '#d9d2bd'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx - 8, hy - 30); ctx.quadraticCurveTo(hx - 20, hy - 46, hx - 4, hy - 48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 14, hy - 28); ctx.quadraticCurveTo(hx + 6, hy - 46, hx + 24, hy - 46); ctx.stroke();
  // 귀
  ctx.save(); ctx.translate(hx + 22, hy - 14); ctx.rotate(relaxed ? 0.7 : 0.15);
  ell(ctx, 6, 0, 18, 9, 0, '#f2b8c0', OUT, 2.2); ctx.restore();
  // 얼굴
  circle(ctx, hx, hy, 36, '#fbfaf4', OUT, 2.8);
  // 검은 점 (눈 주변)
  ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, 36, 0, TAU); ctx.clip();
  ell(ctx, hx + 16, hy - 18, 22, 16, 0.4, '#2f2f33');
  ctx.restore();
  // 주둥이 (분홍)
  ell(ctx, hx - 20, hy + 14, 26, 19, 0.05, '#ffc1cc', OUT, 2.4);
  circle(ctx, hx - 28, hy + 10, 4, '#7a3b46');
  circle(ctx, hx - 14, hy + 10, 4, '#7a3b46');
  if (relaxed) {
    // 풀 씹는 입 + 반짝
    eyes(ctx, hx - 12, hy - 8, 'happy', 18, 3.4);
    const chew = Math.sin(t * 12) * 2.5;
    ell(ctx, hx - 22, hy + 24, 7, 4 + chew * 0.4, 0, '#c25a6e');
    // 풀잎
    ctx.strokeStyle = '#4ba85a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx - 30, hy + 24); ctx.quadraticCurveTo(hx - 46, hy + 20 + chew, hx - 52, hy + 28); ctx.stroke();
  } else if (tired) {
    eyes(ctx, hx - 12, hy - 8, 'tired', 18, 3.2);
    ell(ctx, hx - 22, hy + 26, 10, 8, 0, '#7a2b2b');
    // 혀
    rr(ctx, hx - 26, hy + 28, 12, 20, 6); ctx.fillStyle = '#ff8fa3'; ctx.fill(); ctx.strokeStyle = '#c25a6e'; ctx.lineWidth = 1.8; ctx.stroke();
  } else if (special) {
    eyes(ctx, hx - 12, hy - 8, 'effort', 18, 3.8);
    // 콧김
    for (let i = 0; i < 3; i++) {
      const ph = ((t * 1.6 + i * 0.33) % 1);
      ctx.globalAlpha = (1 - ph) * 0.8;
      circle(ctx, hx - 48 - ph * 34, hy + 6 - ph * 14, 7 + ph * 8, '#ffffff');
    }
    ctx.globalAlpha = 1;
  } else {
    eyes(ctx, hx - 12, hy - 8, 'normal', 18, 3.4);
    ctx.strokeStyle = '#7a3b46'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx - 30, hy + 26); ctx.lineTo(hx - 14, hy + 26); ctx.stroke();
  }
  ctx.restore();
}
export const COW_ANCHOR = { dx: -70, dy: -62 };

function firefighterMini(ctx, ox, oy, s, o, phase) {
  const t = o.t;
  const state = o.oppState;
  const relaxed = state === 'relax';
  const tired = state === 'tired';
  const special = state === 'special_tele' || state === 'special_active';
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  // 다리
  limb(ctx, [-8, -40, -14, -4, -22, -2], 13, '#2f3a4a');
  limb(ctx, [8, -40, 16, -4, 8, -2], 13, '#26303e');
  rr(ctx, -32, -7, 24, 10, 4); ctx.fillStyle = '#1f1f1f'; ctx.fill();
  rr(ctx, 2, -7, 24, 10, 4); ctx.fill();
  // 몸통 (방화복)
  ctx.save();
  ctx.translate(0, -42);
  ctx.rotate(-o.lean * (0.5 + 0.2 * Math.sin(t * 6 + phase)));
  rr(ctx, -22, -46, 44, 52, 12);
  ctx.fillStyle = '#d63b3b'; ctx.fill();
  ctx.strokeStyle = '#8a1e1e'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(-22, -22, 44, 7);
  ctx.fillRect(-22, -40, 44, 5);
  // 머리 + 헬멧
  circle(ctx, 0, -64, 17, '#ffd7ad', OUT, 2);
  ctx.beginPath(); ctx.arc(0, -66, 21, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = '#a8780a'; ctx.lineWidth = 2.2; ctx.stroke();
  rr(ctx, -26, -70, 52, 7, 3.5); ctx.fillStyle = '#ffe27a'; ctx.fill(); ctx.stroke();
  rr(ctx, -4, -90, 8, 22, 4); ctx.fillStyle = '#ffe27a'; ctx.fill();
  // 얼굴
  if (relaxed && phase === 0) {
    eyes(ctx, -8, -60, 'happy', 11, 2.6);
    ell(ctx, -2, -52, 4, 2.4, 0, '#7a2b2b');
  } else if (tired) {
    eyes(ctx, -8, -60, 'tired', 11, 2.4);
    ell(ctx, -2, -52, 5, 4, 0, '#7a2b2b');
  } else if (special) {
    eyes(ctx, -8, -60, 'effort', 11, 2.8);
  } else {
    eyes(ctx, -8, -60, 'normal', 11, 2.5);
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -52); ctx.lineTo(2, -52); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function firemen(ctx, o) {
  const t = o.t;
  const tired = o.oppState === 'tired';
  ctx.save();
  const stretch = 1 + 0.15 * Math.max(0, o.p) - 0.08 * Math.max(0, -o.p);
  ctx.scale(stretch, tired ? 0.94 : 1);
  ctx.fillStyle = 'rgba(70,40,15,0.24)';
  ell(ctx, 6, 3, 72, 14);
  // 뒤 → 앞 순서로 3명
  firefighterMini(ctx, 40, 0, 1.0, o, 2);
  firefighterMini(ctx, -30, 0, 0.98, o, 1);
  firefighterMini(ctx, 6, 0, 1.06, o, 0);
  // 줄 잡는 팔
  ctx.strokeStyle = '#d63b3b'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -80); ctx.lineTo(-42, -84); ctx.stroke();
  circle(ctx, -45, -84, 8.5, '#ffd7ad', OUT, 2.2);
  // 2·3번째 소방관 손
  circle(ctx, 30, -80, 7, '#e8b78a', OUT, 1.8);
  circle(ctx, -24, -80, 7, '#e8b78a', OUT, 1.8);
  ctx.restore();
}
export const FIREMEN_ANCHOR = { dx: -45, dy: -84 };

function truck(ctx, o) {
  const t = o.t;
  const state = o.oppState;
  const relaxed = state === 'relax';
  const tired = state === 'tired';
  const special = state === 'special_tele' || state === 'special_active';
  const stretch = 1 + 0.13 * Math.max(0, o.p) - 0.08 * Math.max(0, -o.p);
  const shake = special ? Math.sin(t * 46) * 2.2 : 0;
  ctx.save();
  ctx.translate(shake, tired ? 6 : 0);
  ctx.scale(stretch, 1);
  ctx.fillStyle = 'rgba(70,40,15,0.26)';
  ell(ctx, 8, 4, 108, 17);

  // 바퀴 3개
  const wheel = (wx, wy, r) => {
    circle(ctx, wx, wy, r, '#26262b', '#111', 3);
    circle(ctx, wx, wy, r * 0.52, '#9aa2ad', '#4a5058', 2.4);
    circle(ctx, wx, wy, r * 0.18, '#4a5058');
    // 회전 표시
    const a = o.roll * 0.6;
    ctx.strokeStyle = '#5c646e'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(a + i * Math.PI / 2) * r * 0.3, wy + Math.sin(a + i * Math.PI / 2) * r * 0.3);
      ctx.lineTo(wx + Math.cos(a + i * Math.PI / 2) * r * 0.48, wy + Math.sin(a + i * Math.PI / 2) * r * 0.48);
      ctx.stroke();
    }
  };

  // 차체
  rr(ctx, -92, -100, 190, 68, 14);
  ctx.fillStyle = '#e63946'; ctx.fill();
  ctx.strokeStyle = '#7d1a22'; ctx.lineWidth = 3; ctx.stroke();
  // 앞부분(캡) — 왼쪽이 앞
  rr(ctx, -104, -78, 44, 46, 12);
  ctx.fillStyle = '#d62f3c'; ctx.fill(); ctx.stroke();
  // 흰 줄
  ctx.fillStyle = '#fff5e6';
  ctx.fillRect(-88, -56, 182, 10);
  // 사다리 (위)
  ctx.strokeStyle = '#c9d0d8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-60, -108); ctx.lineTo(96, -122); ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-60, -98); ctx.lineTo(96, -112); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const x = -50 + i * 23;
    const y1 = -107 - i * 2.2, y2 = -97 - i * 2.2;
    ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x + 2, y2); ctx.stroke();
  }
  // 창고 문 손잡이
  ctx.strokeStyle = 'rgba(90,15,20,0.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-30, -52); ctx.lineTo(-30, -38); ctx.moveTo(30, -52); ctx.lineTo(30, -38); ctx.stroke();

  // 경광등 (점멸)
  const blink = Math.sin(t * (special ? 26 : 6)) > 0;
  rr(ctx, -24, -112, 46, 13, 6);
  ctx.fillStyle = blink ? '#ff4040' : '#4a90d9'; ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  if (blink || relaxed) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    const rg = ctx.createRadialGradient(-2, -106, 4, -2, -106, 60);
    rg.addColorStop(0, blink ? 'rgba(255,70,70,0.9)' : 'rgba(90,160,255,0.8)');
    rg.addColorStop(1, 'rgba(255,70,70,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(-2, -106, 60, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // 앞 유리창 = 얼굴 (눈 달린 소방차)
  rr(ctx, -98, -74, 34, 28, 8);
  ctx.fillStyle = '#bfe6ff'; ctx.fill();
  ctx.strokeStyle = '#5a3a3a'; ctx.lineWidth = 2.6; ctx.stroke();
  const wx = -84, wy = -62;
  if (relaxed) {
    eyes(ctx, wx - 4, wy, 'happy', 12, 3);
    circle(ctx, -88, wy + 10, 5, '#ff8fa3'); // 헐떡 입
  } else if (tired) {
    eyes(ctx, wx - 4, wy, 'tired', 12, 2.8);
    ell(ctx, -82, wy + 10, 5, 4, 0, '#7a2b2b');
  } else if (special) {
    eyes(ctx, wx - 4, wy, 'effort', 12, 3.2);
  } else {
    // 화난 눈썹
    eyes(ctx, wx - 4, wy, 'normal', 12, 3);
    ctx.strokeStyle = '#3a2020'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(wx - 10, wy - 9); ctx.lineTo(wx + 2, wy - 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx + 10, wy - 8); ctx.lineTo(wx + 1, wy - 5); ctx.stroke();
  }

  // 헤드라이트
  circle(ctx, -102, -42, 10, '#fff3a0', '#8a5a08', 2.4);
  if (special || relaxed) {
    ctx.save();
    ctx.globalAlpha = 0.22 + 0.1 * Math.sin(t * 20);
    ctx.fillStyle = '#fff3a0';
    ctx.beginPath();
    ctx.moveTo(-104, -52); ctx.lineTo(-170, -78); ctx.lineTo(-170, -6); ctx.lineTo(-104, -32);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // 전면 범퍼 + 견인 고리
  rr(ctx, -112, -34, 26, 14, 6); ctx.fillStyle = '#8d939c'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  circle(ctx, -106, -26, 6, '#ffd23f', '#8a5a08', 2);

  // 굴뚝 연기
  const smokeOn = state !== 'relax' && !tired ? 1 : 1;
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.9 + i * 0.33) % 1;
    ctx.globalAlpha = (1 - ph) * 0.55 * smokeOn;
    circle(ctx, 70 - ph * 14, -118 - ph * 34, 8 + ph * 10, '#d9dde2');
  }
  ctx.globalAlpha = 1;

  // 바퀴는 차체 앞에
  wheel(-56, -22, 25);
  wheel(34, -22, 25);
  wheel(84, -22, 22);
  ctx.restore();
}
export const TRUCK_ANCHOR = { dx: -106, dy: -26 };

export const OPP_DRAW = { dog, chief, cow, firemen, truck };
export const OPP_ANCHORS = { dog: DOG_ANCHOR, chief: CHIEF_ANCHOR, cow: COW_ANCHOR, firemen: FIREMEN_ANCHOR, truck: TRUCK_ANCHOR };
