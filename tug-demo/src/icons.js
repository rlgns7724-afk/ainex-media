// TUG! 벡터 아이콘 (이모지 폰트 의존 없음)
function drawStar(ctx, x, y, r1, r2, n) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawCoin(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#fff3a8');
  g.addColorStop(0.45, '#ffd23f');
  g.addColorStop(1, '#e8a11c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, r * 0.16);
  ctx.strokeStyle = '#b9740f';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,250,210,0.85)';
  ctx.lineWidth = Math.max(1, r * 0.1);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#c58412';
  drawStar(ctx, x, y, r * 0.42, r * 0.19, 5);
  ctx.fill();
}

export function drawHeart(ctx, x, y, s, filled = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  const k = s / 2;
  ctx.moveTo(0, k * 0.9);
  ctx.bezierCurveTo(-k * 1.45, k * 0.05, -k * 0.95, -k * 1.05, 0, -k * 0.38);
  ctx.bezierCurveTo(k * 0.95, -k * 1.05, k * 1.45, k * 0.05, 0, k * 0.9);
  ctx.closePath();
  if (filled) {
    const g = ctx.createLinearGradient(0, -k, 0, k);
    g.addColorStop(0, '#ff7a7a');
    g.addColorStop(1, '#e0263b');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, s * 0.12);
    ctx.strokeStyle = '#8f1424';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(-k * 0.42, -k * 0.32, k * 0.2, k * 0.13, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(40,30,40,0.35)';
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, s * 0.11);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBolt(ctx, x, y, s, color = '#ffd83a', stroke = '#7a4a05') {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0.18 * s, -1.0 * s);
  ctx.lineTo(-0.62 * s, 0.08 * s);
  ctx.lineTo(-0.08 * s, 0.08 * s);
  ctx.lineTo(-0.28 * s, 1.0 * s);
  ctx.lineTo(0.62 * s, -0.16 * s);
  ctx.lineTo(0.08 * s, -0.16 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = Math.max(2, s * 0.14);
  ctx.strokeStyle = stroke;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

export function drawTrophy(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createLinearGradient(0, -s, 0, s);
  g.addColorStop(0, '#fff0a0');
  g.addColorStop(0.5, '#ffc928');
  g.addColorStop(1, '#d18a0c');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#8a5a08';
  ctx.lineWidth = Math.max(1.5, s * 0.09);
  ctx.lineJoin = 'round';
  // 컵
  ctx.beginPath();
  ctx.moveTo(-0.52 * s, -0.86 * s);
  ctx.lineTo(0.52 * s, -0.86 * s);
  ctx.quadraticCurveTo(0.52 * s, -0.1 * s, 0.16 * s, 0.04 * s);
  ctx.lineTo(-0.16 * s, 0.04 * s);
  ctx.quadraticCurveTo(-0.52 * s, -0.1 * s, -0.52 * s, -0.86 * s);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // 손잡이
  ctx.lineWidth = Math.max(2, s * 0.12);
  ctx.beginPath(); ctx.arc(-0.56 * s, -0.56 * s, 0.24 * s, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(0.56 * s, -0.56 * s, 0.24 * s, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  // 기둥·받침
  ctx.lineWidth = Math.max(1.5, s * 0.09);
  ctx.fillStyle = g;
  ctx.fillRect(-0.1 * s, 0.04 * s, 0.2 * s, 0.34 * s);
  ctx.strokeRect(-0.1 * s, 0.04 * s, 0.2 * s, 0.34 * s);
  ctx.beginPath();
  ctx.roundRect(-0.44 * s, 0.38 * s, 0.88 * s, 0.3 * s, 0.08 * s);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawSpeaker(ctx, x, y, s, muted) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = Math.max(2, s * 0.14);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.55 * s, -0.22 * s);
  ctx.lineTo(-0.2 * s, -0.22 * s);
  ctx.lineTo(0.18 * s, -0.58 * s);
  ctx.lineTo(0.18 * s, 0.58 * s);
  ctx.lineTo(-0.2 * s, 0.22 * s);
  ctx.lineTo(-0.55 * s, 0.22 * s);
  ctx.closePath();
  ctx.fill();
  if (muted) {
    ctx.strokeStyle = '#ff8b8b';
    ctx.lineWidth = Math.max(2, s * 0.16);
    ctx.beginPath();
    ctx.moveTo(0.36 * s, -0.28 * s); ctx.lineTo(0.76 * s, 0.28 * s);
    ctx.moveTo(0.76 * s, -0.28 * s); ctx.lineTo(0.36 * s, 0.28 * s);
    ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(0.2 * s, 0, 0.34 * s, -0.9, 0.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(0.2 * s, 0, 0.58 * s, -0.9, 0.9); ctx.stroke();
  }
  ctx.restore();
}

export function drawHand(ctx, x, y, s, color = '#fff') {
  // 누르는 손가락 아이콘
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(40,25,20,0.7)';
  ctx.lineWidth = Math.max(1.5, s * 0.09);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.roundRect(-0.16 * s, -0.22 * s, 0.34 * s, 0.78 * s, 0.14 * s);
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-0.48 * s, 0.06 * s, 0.75 * s, 0.52 * s, 0.18 * s);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawKnot(ctx, x, y, s, color = '#d9a441') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(60,35,10,0.7)';
  ctx.lineWidth = Math.max(1.5, s * 0.1);
  ctx.beginPath();
  ctx.ellipse(-0.26 * s, 0, 0.3 * s, 0.42 * s, 0.5, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0.26 * s, 0, 0.3 * s, 0.42 * s, -0.5, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 0.17 * s, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawLock(ctx, x, y, s, color = 'rgba(255,255,255,0.55)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.16);
  ctx.beginPath();
  ctx.arc(0, -0.15 * s, 0.3 * s, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-0.42 * s, -0.12 * s, 0.84 * s, 0.66 * s, 0.1 * s);
  ctx.fill();
  ctx.restore();
}
