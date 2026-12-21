// TUG! 화면 렌더러: 배경·캐릭터·줄·게이지·HUD·타이틀·승패 패널
import {
  drawPlayer, drawHelper, OPP_DRAW, OPP_ANCHORS, rr,
} from './characters.js';
import {
  GREEN, OPPS, MAX_ROPE, MAX_HEARTS,
} from './game.js';
import {
  TAU, clamp, font, txt, measure, wrapLines, button, iconButton, shadowCard, ribbon, easeOutBack, pill,
} from './ui.js';
import {
  drawCoin, drawHeart, drawBolt, drawTrophy, drawSpeaker, drawHand, drawKnot,
} from './icons.js';
import { drawStar } from './fx.js';
import { drawShop, drawEnhance } from './shop.js';
import { t as tr } from './i18n.js';

export function oppNameKey(key) { return 'opp' + key.charAt(0).toUpperCase() + key.slice(1); }
export function trophyKey(key) { return 'tro' + key.charAt(0).toUpperCase() + key.slice(1); }

function frac(x) { return x - Math.floor(x); }

export function computeLayout(W, H) {
  const portrait = H > W * 1.08;
  const u = (portrait ? W / 690 : Math.min(W / 1120, H / 660)) * 1.28;
  const groundY = portrait ? H * 0.60 : H * 0.735;
  const playerX = W * (portrait ? 0.27 : 0.285);
  const oppX = W * (portrait ? 0.745 : 0.725);
  const shift = W * (portrait ? 0.15 : 0.155);
  const f = portrait ? clamp(W / 390, 0.88, 1.5) : clamp(H / 390, 0.88, 1.85);
  const gw = portrait ? W * 0.86 : Math.min(W * 0.52, 660);
  const gh = portrait ? clamp(H * 0.042, 26, 40) : clamp(H * 0.058, 20, 32);
  const gy = portrait ? H * 0.795 : H - gh - 62;
  const bw = Math.round(36 * Math.max(0.9, Math.min(f, 1.25)));
  const bh = Math.round(32 * Math.max(0.9, Math.min(f, 1.25)));
  return {
    W, H, portrait, u, groundY, playerX, oppX, shift, f,
    gauge: { x: (W - gw) / 2, y: gy, w: gw, h: gh },
    btnMute: { x: W - 12 - bw, y: 10, w: bw, h: bh },
    btnLang: { x: W - 12 - bw * 2 - 6, y: 10, w: bw, h: bh },
  };
}

export function regionAt(regions, x, y) {
  for (let i = regions.length - 1; i >= 0; i--) {
    const r = regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}

// ============================== 배경 ==============================
const CLOUDS = [
  { x: 0.02, y: 0.10, s: 1.00, sp: 10 },
  { x: 0.27, y: 0.22, s: 0.70, sp: 15 },
  { x: 0.52, y: 0.06, s: 1.20, sp: 7 },
  { x: 0.76, y: 0.24, s: 0.82, sp: 12 },
  { x: 0.93, y: 0.12, s: 0.58, sp: 17 },
];

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.arc(x, y, 26 * s, 0, TAU);
  ctx.arc(x + 30 * s, y - 10 * s, 30 * s, 0, TAU);
  ctx.arc(x + 64 * s, y, 24 * s, 0, TAU);
  ctx.arc(x + 32 * s, y + 10 * s, 28 * s, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(210,238,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(x + 34 * s, y + 14 * s, 36 * s, 10 * s, 0, 0, TAU);
  ctx.fill();
}

function drawCrowd(ctx, L, G, t) {
  const { W, groundY, u } = L;
  const n = Math.max(9, Math.round(W / (88 * u + 40)));
  let excite = 0.22;
  let cheer = 0;
  if (G.state === 'match') {
    excite = 0.18 + Math.min(0.7, G.match.combo * 0.16) + (G.match.oppState === 'special_active' ? 0.35 : 0);
    cheer = G.match.combo >= 2 || G.match.oppState === 'special_active' ? 1 : 0;
  } else if (G.state === 'win') {
    excite = 1;
    cheer = 1;
  } else if (G.state === 'intro') {
    excite = 0.35;
  }
  const palette = ['#4f7186', '#6f8251', '#855f6e', '#5e5e85', '#857051', '#51857b', '#854f4f', '#6a5f8f'];
  for (let i = 0; i < n; i++) {
    const fx = (i + 0.5) / n + Math.sin(i * 9.1) * 0.014;
    const x = fx * W;
    const sc = (0.72 + frac(Math.sin(i * 3.7) * 99) * 0.42) * u * 1.05;
    const bob = Math.sin(t * (2.4 + excite * 4.5) + i * 1.9) * (1.4 + excite * 8) * u;
    const baseY = groundY - 3 * u;
    ctx.globalAlpha = 0.66;
    ctx.fillStyle = palette[i % palette.length];
    rr(ctx, x - 15 * sc, baseY - 50 * sc + bob, 30 * sc, 46 * sc, 12 * sc);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, baseY - 60 * sc + bob, 12 * sc, 0, TAU);
    ctx.fill();
    // 헤어/모자 포인트
    if (i % 4 === 0) {
      ctx.fillRect(x - 13 * sc, baseY - 74 * sc + bob, 26 * sc, 5 * sc);
    }
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 7 * sc;
    ctx.lineCap = 'round';
    if (cheer && i % 3 !== 1) {
      const lift = Math.abs(Math.sin(t * 8 + i * 1.3)) * 16;
      ctx.beginPath();
      ctx.moveTo(x - 12 * sc, baseY - 40 * sc + bob); ctx.lineTo(x - 24 * sc, baseY - (58 + lift) * sc + bob);
      ctx.moveTo(x + 12 * sc, baseY - 40 * sc + bob); ctx.lineTo(x + 24 * sc, baseY - (58 + lift) * sc + bob);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x - 13 * sc, baseY - 42 * sc + bob); ctx.lineTo(x - 17 * sc, baseY - 20 * sc + bob);
      ctx.moveTo(x + 13 * sc, baseY - 42 * sc + bob); ctx.lineTo(x + 17 * sc, baseY - 20 * sc + bob);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function drawCenterFlag(ctx, L, t) {
  const { W, groundY, u } = L;
  const x = W / 2;
  const ph = 168 * u;
  const top = groundY - ph;
  ctx.fillStyle = 'rgba(70,40,15,0.25)';
  ctx.beginPath(); ctx.ellipse(x, groundY + 4 * u, 16 * u, 5 * u, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8a8f98';
  ctx.fillRect(x - 2.6 * u, top, 5.2 * u, ph);
  ctx.fillStyle = '#b9c0c9';
  ctx.fillRect(x - 2.6 * u, top, 2 * u, ph);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.arc(x, top - 2 * u, 5 * u, 0, TAU); ctx.fill();
  // 깃발 (물결)
  const fw = 58 * u, fh = 36 * u;
  ctx.fillStyle = '#e63b3b';
  ctx.beginPath();
  ctx.moveTo(x + 2 * u, top + 3 * u);
  for (let i = 0; i <= 8; i++) {
    const p = i / 8;
    const wave = Math.sin(t * 5 + p * 3.4) * 5 * u;
    ctx.lineTo(x + 2 * u + wave, top + 3 * u + p * fh);
  }
  for (let i = 8; i >= 0; i--) {
    const p = i / 8;
    const wave = Math.sin(t * 5 + p * 3.4) * 5 * u;
    ctx.lineTo(x + 2 * u + fw * (0.92 + 0.08 * Math.sin(p * 3 + 0.4)) + wave, top + 3 * u + p * fh);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,18,18,0.5)';
  ctx.lineWidth = 2 * u;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(x + 30 * u + Math.sin(t * 5 + 1.4) * 3 * u, top + 21 * u, 8.5 * u, 0, TAU);
  ctx.fill();
}

const HOUSES = [
  [0.06, 0.9, '#ffe0a8', '#e0704a'], [0.16, 0.72, '#ffd2c2', '#b35a6a'],
  [0.27, 1.0, '#d9ecff', '#5a7fb0'], [0.41, 0.68, '#fff0b0', '#d98a3a'],
  [0.60, 0.85, '#ffe0a8', '#8a5aa0'], [0.72, 1.05, '#d9ecff', '#e0704a'],
  [0.86, 0.8, '#ffd2c2', '#5a7fb0'], [0.95, 0.66, '#fff0b0', '#d98a3a'],
];

function drawBackground(ctx, L, G, t) {
  const { W, H, groundY, u } = L;
  const sky = ctx.createLinearGradient(0, 0, 0, groundY + 2);
  sky.addColorStop(0, '#5fbdfc');
  sky.addColorStop(0.55, '#b1e5ff');
  sky.addColorStop(1, '#fff0c4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, groundY + 2);

  // 해
  const sx = W * 0.84, sy = groundY * 0.17, sr = Math.max(22, 42 * u);
  const sg = ctx.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 4);
  sg.addColorStop(0, 'rgba(255,248,190,0.95)');
  sg.addColorStop(0.35, 'rgba(255,238,150,0.45)');
  sg.addColorStop(1, 'rgba(255,238,150,0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sx, sy, sr * 4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff4b0';
  ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();

  // 구름
  for (const c of CLOUDS) {
    const span = W + 300 * u;
    const cx = ((c.x * span + t * c.sp * u) % span) - 150 * u;
    drawCloud(ctx, cx, groundY * c.y, c.s * u * 1.12);
  }

  // 먼 언덕
  ctx.fillStyle = '#a9e0a2';
  ctx.beginPath();
  ctx.moveTo(0, groundY + 1);
  ctx.quadraticCurveTo(W * 0.12, groundY - H * 0.15, W * 0.30, groundY + 1);
  ctx.quadraticCurveTo(W * 0.46, groundY - H * 0.10, W * 0.62, groundY + 1);
  ctx.quadraticCurveTo(W * 0.78, groundY - H * 0.17, W * 1.0, groundY + 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#93d594';
  ctx.beginPath();
  ctx.moveTo(0, groundY + 1);
  ctx.quadraticCurveTo(W * 0.2, groundY - H * 0.07, W * 0.42, groundY + 1);
  ctx.quadraticCurveTo(W * 0.64, groundY - H * 0.08, W * 0.86, groundY + 1);
  ctx.quadraticCurveTo(W * 0.94, groundY - H * 0.05, W * 1.0, groundY + 1);
  ctx.closePath();
  ctx.fill();

  // 동네 집들
  for (const [fx, fh, wall, roof] of HOUSES) {
    const hw = 54 * u * (0.8 + fh * 0.4);
    const hh = 46 * u * fh;
    const hx = fx * W - hw / 2;
    const base = groundY + 2;
    ctx.fillStyle = wall;
    ctx.fillRect(hx, base - hh, hw, hh);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(hx - 6 * u, base - hh);
    ctx.lineTo(hx + hw / 2, base - hh - 25 * u * fh);
    ctx.lineTo(hx + hw + 6 * u, base - hh);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(110,85,70,0.32)';
    ctx.fillRect(hx + hw * 0.18, base - hh * 0.72, hw * 0.22, hh * 0.26);
    ctx.fillRect(hx + hw * 0.6, base - hh * 0.72, hw * 0.22, hh * 0.26);
  }

  // 관중
  drawCrowd(ctx, L, G, t);

  // 흙 운동장
  const gg = ctx.createLinearGradient(0, groundY, 0, H);
  gg.addColorStop(0, '#ecc07a');
  gg.addColorStop(0.35, '#dba660');
  gg.addColorStop(1, '#bb8045');
  ctx.fillStyle = gg;
  ctx.fillRect(0, groundY, W, H - groundY);

  // 잔디 경계
  ctx.fillStyle = '#7fcb6a';
  ctx.fillRect(0, groundY - 3 * u, W, Math.max(4, 7 * u));
  ctx.fillStyle = '#5fae52';
  ctx.fillRect(0, groundY + Math.max(3, 4 * u), W, Math.max(2, 2.4 * u));

  // 흙 알갱이
  for (let i = 0; i < 80; i++) {
    const rx = frac(Math.sin(i * 12.9898) * 43758.5453);
    const ry = frac(Math.sin(i * 78.233) * 12543.123);
    const px = rx * W;
    const py = groundY + (20 + ry * (H - groundY - 26)) * 1.0;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(115,75,35,0.22)' : 'rgba(255,232,185,0.28)';
    ctx.beginPath();
    ctx.ellipse(px, py, (2 + rx * 4) * (u + 0.35), (1 + ry * 2) * (u + 0.35), 0, 0, TAU);
    ctx.fill();
  }

  // 트랙 라인
  ctx.strokeStyle = 'rgba(255,246,228,0.42)';
  ctx.lineWidth = Math.max(2, 3 * u);
  ctx.beginPath();
  ctx.moveTo(0, groundY + (H - groundY) * 0.5);
  ctx.lineTo(W, groundY + (H - groundY) * 0.5);
  ctx.stroke();

  // 중앙 레드 라인
  const cx = W / 2;
  const lw = Math.max(6, 10 * u);
  ctx.fillStyle = '#e63b3b';
  ctx.beginPath();
  ctx.moveTo(cx - lw / 2, groundY - 4 * u);
  ctx.lineTo(cx + lw / 2, groundY - 4 * u);
  ctx.lineTo(cx + lw * 1.35, groundY + 32 * u);
  ctx.lineTo(cx - lw * 1.35, groundY + 32 * u);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = Math.max(2, 2.6 * u);
  ctx.stroke();

  drawCenterFlag(ctx, L, t);
}

// ============================== 줄 ==============================
function quadPoint(p0, c, p1, s) {
  const a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, d = s * s;
  return { x: a * p0.x + b * c.x + d * p1.x, y: a * p0.y + b * c.y + d * p1.y };
}

const ROPE_COLORS = ['#d9a441', '#e8b14a', '#f09d3e', '#f47c3c', '#ffd23f', '#ffe680'];
const ROPE_DARKS = ['#8a5f1e', '#8a5f1e', '#8f5318', '#8f3d18', '#8a5f08', '#a8780a'];

function drawRope(ctx, helperPts, p0, p1, tension, t, u, ropeLv, brace) {
  const main = ROPE_COLORS[Math.min(ropeLv, 5)];
  const dark = ROPE_DARKS[Math.min(ropeLv, 5)];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 팀원으로 이어지는 줄 꼬리
  for (const hp of helperPts) {
    const mx = (hp.x + p0.x) / 2;
    const my = (hp.y + p0.y) / 2 + 26 * u + Math.sin(t * 4 + hp.x * 0.01) * 4 * u;
    ctx.strokeStyle = 'rgba(80,45,15,0.8)';
    ctx.lineWidth = Math.max(5, 8.5 * u);
    ctx.beginPath(); ctx.moveTo(hp.x, hp.y); ctx.quadraticCurveTo(mx, my, p0.x, p0.y); ctx.stroke();
    ctx.strokeStyle = main;
    ctx.lineWidth = Math.max(3.5, 5.5 * u);
    ctx.beginPath(); ctx.moveTo(hp.x, hp.y); ctx.quadraticCurveTo(mx, my, p0.x, p0.y); ctx.stroke();
  }

  const mx = (p0.x + p1.x) / 2;
  const my = (p0.y + p1.y) / 2;
  const slack = clamp(1 - tension, 0, 1);
  const wave = Math.sin(t * 3.1) * slack * 12 * u;
  const taut = tension >= 1 ? Math.sin(t * 72) * 2.4 * u : 0;
  const braceShake = brace ? Math.sin(t * 58) * 2.6 * u : 0;
  const cx = mx + wave * 0.3;
  const cy = my + slack * 44 * u + Math.sin(t * 5.3) * slack * 5 * u + taut + braceShake;

  // 레벨별 오라
  if (ropeLv >= 4) {
    ctx.strokeStyle = ropeLv >= 5 ? 'rgba(255,236,130,0.45)' : 'rgba(255,190,80,0.32)';
    ctx.lineWidth = Math.max(10, 16 * u);
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.quadraticCurveTo(cx, cy, p1.x, p1.y); ctx.stroke();
  }
  // 외곽선
  ctx.strokeStyle = 'rgba(75,42,14,0.82)';
  ctx.lineWidth = Math.max(6, (ropeLv >= 3 ? 10.5 : 9) * u);
  ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.quadraticCurveTo(cx, cy, p1.x, p1.y); ctx.stroke();
  // 본체
  ctx.strokeStyle = main;
  ctx.lineWidth = Math.max(4, (ropeLv >= 3 ? 7 : 5.8) * u);
  ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.quadraticCurveTo(cx, cy, p1.x, p1.y); ctx.stroke();
  // 하이라이트
  ctx.strokeStyle = 'rgba(255,242,200,0.55)';
  ctx.lineWidth = Math.max(1.5, 1.8 * u);
  ctx.beginPath(); ctx.moveTo(p0.x, p0.y - 1.6 * u); ctx.quadraticCurveTo(cx, cy - 1.8 * u, p1.x, p1.y - 1.6 * u); ctx.stroke();

  // 꼬임 표시
  ctx.strokeStyle = dark;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = Math.max(1.5, 2.2 * u);
  for (let i = 1; i < 14; i++) {
    const s = i / 14;
    const q = quadPoint(p0, { x: cx, y: cy }, p1, s);
    const q2 = quadPoint(p0, { x: cx, y: cy }, p1, Math.min(1, s + 0.012));
    const ang = Math.atan2(q2.y - q.y, q2.x - q.x) + Math.PI / 2.6;
    const L2 = 5 * u;
    ctx.beginPath();
    ctx.moveTo(q.x - Math.cos(ang) * L2, q.y - Math.sin(ang) * L2);
    ctx.lineTo(q.x + Math.cos(ang) * L2, q.y + Math.sin(ang) * L2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // 줄 가운데 리본 (중앙선과의 거리 = 진척도)
  const mid = quadPoint(p0, { x: cx, y: cy }, p1, 0.5);
  ctx.save();
  ctx.translate(mid.x, mid.y);
  ctx.fillStyle = '#e63b3b';
  ctx.strokeStyle = 'rgba(90,15,15,0.8)';
  ctx.lineWidth = Math.max(1.5, 2 * u);
  ctx.beginPath();
  ctx.moveTo(-6 * u, 0);
  ctx.lineTo(6 * u, 0);
  ctx.lineTo(9 * u + Math.sin(t * 9) * 3 * u, 20 * u);
  ctx.lineTo(0, 15 * u);
  ctx.lineTo(-9 * u + Math.sin(t * 9 + 1) * 3 * u, 20 * u);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ============================== 장면 ==============================
const ICON_POS = {
  dog: { x: -46, y: -122 },
  chief: { x: -4, y: -138 },
  cow: { x: -86, y: -168 },
  firemen: { x: -8, y: -144 },
  truck: { x: -8, y: -158 },
};

function drawStateIcon(ctx, oppX, groundY, u, opp, G, t) {
  if (G.state === 'title') return;
  const m = G.match;
  const st = m.oppState;
  if (st === 'pull') return;
  const pos = ICON_POS[opp.key];
  const R = Math.max(15, 21 * u);
  const x = oppX + pos.x * u;
  const y = groundY + pos.y * u + Math.sin(t * 5) * 2 * u;

  ctx.save();
  if (st === 'relax') {
    const pop = 1 + Math.max(0, 0.2 - m.oppT) * 2;
    // 바깥 파동
    const pr = ((t * 1.6) % 1);
    ctx.strokeStyle = `rgba(255,220,70,${0.8 * (1 - pr)})`;
    ctx.lineWidth = Math.max(2, 3 * u);
    ctx.beginPath(); ctx.arc(x, y, R * (1.1 + pr * 0.9), 0, TAU); ctx.stroke();
    ctx.translate(x, y); ctx.scale(pop, pop);
    // 꼬리
    ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#8a5a08'; ctx.lineWidth = Math.max(2, 2.4 * u);
    ctx.beginPath();
    ctx.moveTo(-6 * u, R * 0.85); ctx.lineTo(6 * u, R * 0.85); ctx.lineTo(0, R * 1.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.stroke();
    drawBolt(ctx, 0, 0, R * 0.68, '#ffb400', '#7a4a05');
  } else if (st === 'special_tele') {
    const prog = clamp(m.oppT / opp.tele, 0, 1);
    const pop = 1 + Math.max(0, 0.22 - m.oppT) * 1.8;
    ctx.translate(x, y); ctx.scale(pop, pop);
    const pulse = Math.sin(t * 24) * 0.5 + 0.5;
    ctx.fillStyle = `rgba(255,60,60,${0.25 + pulse * 0.3})`;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.9, 0, TAU); ctx.fill();
    // 링
    ctx.strokeStyle = 'rgba(60,10,10,0.8)'; ctx.lineWidth = Math.max(3, 4.5 * u);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = Math.max(3, 4.5 * u); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * prog); ctx.stroke();
    // 가운데 !
    txt(ctx, '!', 0, 1, { size: R * 1.5, bold: true, align: 'center', color: '#ff3b3b', stroke: '#fff', strokeW: Math.max(2, R * 0.16) });
  } else if (st === 'special_active') {
    const pulse = Math.sin(t * 26) * 0.5 + 0.5;
    ctx.translate(x, y);
    ctx.scale(1 + pulse * 0.12, 1 + pulse * 0.12);
    ctx.fillStyle = `rgba(255,60,60,${0.3 + pulse * 0.35})`;
    ctx.beginPath(); ctx.arc(0, 0, R * 2.1, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff3b3b'; ctx.strokeStyle = '#6e0c0c'; ctx.lineWidth = Math.max(2, 3 * u);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.stroke();
    txt(ctx, '!', 0, 1, { size: R * 1.5, bold: true, align: 'center', color: '#fff', stroke: '#6e0c0c', strokeW: Math.max(2, R * 0.16) });
  } else if (st === 'tired') {
    ctx.translate(x, y + Math.sin(t * 3) * 2 * u);
    ctx.fillStyle = 'rgba(200,238,255,0.95)'; ctx.strokeStyle = '#3a7a9a'; ctx.lineWidth = Math.max(2, 2.6 * u);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.stroke();
    const fs = R * 0.8;
    txt(ctx, 'z', -R * 0.3, R * 0.15, { size: fs * 0.7, bold: true, align: 'center', color: '#2a6a8a' });
    txt(ctx, 'Z', R * 0.12, -R * 0.08, { size: fs * 0.95, bold: true, align: 'center', color: '#2a6a8a' });
    txt(ctx, 'Z', R * 0.48, -R * 0.45, { size: fs * 1.15, bold: true, align: 'center', color: '#2a6a8a' });
  }
  ctx.restore();
}

function drawScene(ctx, L, G, fx, t) {
  const { u, groundY } = L;
  const m = G.match;
  const opp = G.opp;
  const key = opp.key;
  const title = G.state === 'title';
  const p = title ? 0 : m.p;
  const inSpecial = m.oppState === 'special_tele' || m.oppState === 'special_active';
  const playing = G.state === 'match';
  const holding = playing && m.holding && m.stun <= 0;

  const oppX = L.oppX - p * L.shift + (title ? 6 * u : 0);
  const playerX = L.playerX - p * L.shift * 0.22;

  // 팀원
  const helperPts = [];
  if (!title) {
    const pulling = holding && !inSpecial;
    if (G.team.grandma) {
      const gx = playerX - 66 * u;
      drawHelper(ctx, 'grandma', { x: gx, groundY, u, t, pulling });
      helperPts.push({ x: gx + 34 * 0.84 * u, y: groundY - 84 * 0.84 * u });
    }
    if (G.team.fireman) {
      const fxx = playerX - 122 * u;
      drawHelper(ctx, 'fireman', { x: fxx, groundY, u, t, pulling });
      helperPts.push({ x: fxx + 34 * u, y: groundY - 84 * u });
    }
  }

  // 플레이어
  let pPose = null;
  if (G.state === 'win') pPose = 'win';
  else if (playing && m.stun > 0 && m.lastJudge === 'slip') pPose = 'slip';
  else if (playing && m.lastJudge === 'counter' && m.judgeT < 0.22) pPose = 'counter';
  drawPlayer(ctx, {
    x: playerX, groundY, u, t,
    holding, gauge: m.gauge, stun: playing ? m.stun : 0, pose: pPose,
  });

  // 상대
  const flying = G.state === 'win' && fx.fly;
  const stretchK = { dog: 0.24, chief: 0.18, cow: 0.16, firemen: 0.15, truck: 0.13 }[key];
  const anchor = OPP_ANCHORS[key];
  const oppOpts = {
    x: oppX, groundY, u, t,
    p: title ? 0 : Math.max(-0.45, p),
    oppState: title ? 'pull' : m.oppState,
    lean: 0.16 + Math.sin(t * (4.6 * opp.tempo)) * 0.07,
    roll: t * (title || m.oppState === 'pull' || m.oppState === 'special_active' ? 7 : 1.2),
  };
  if (!flying) {
    ctx.save();
    ctx.translate(oppX, groundY);
    ctx.scale(u, u);
    OPP_DRAW[key](ctx, oppOpts);
    ctx.restore();
  } else {
    const f = fx.fly;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.scale(u, u);
    OPP_DRAW[key](ctx, { ...oppOpts, x: 0, groundY: 0, p: 0 });
    ctx.restore();
  }

  // 줄
  const winPose = G.state === 'win';
  const pHand = {
    x: playerX + (42 + (holding ? 5 : 0) - (winPose ? 6 : 0)) * u,
    y: groundY + (-96 + (winPose ? -22 : 0)) * u,
  };
  const stretch = 1 + stretchK * Math.max(0, p);
  const oHand = { x: oppX + anchor.dx * u * stretch, y: groundY + anchor.dy * u };
  if (!flying) {
    const tension = holding ? Math.min(1.15, m.gauge) : 0;
    drawRope(ctx, helperPts, pHand, oHand, tension, t, u, G.rope, inSpecial && holding && playing);
  } else {
    drawRope(ctx, [], pHand, { x: pHand.x + 90 * u, y: groundY - 6 * u }, 0, t, u, G.rope, false);
  }

  if (!title && !flying) drawStateIcon(ctx, oppX, groundY, u, opp, G, t);

  return { oppX, playerX, pHand, oHand };
}

// ============================== HUD / 게이지 ==============================
function drawUiButtons(ctx, L, ui, regions) {
  iconButton(ctx, regions, ui, 'ui.mute', L.btnMute, (c, x, y, s) => drawSpeaker(c, x, y, s * 1.15, ui.muted));
  iconButton(ctx, regions, ui, 'ui.lang', L.btnLang, (c, x, y, s) => {
    txt(c, ui.lang === 'ko' ? 'KO' : 'EN', x, y + 1, { size: Math.min(L.btnLang.w * 0.42, 14 * Math.max(0.9, L.f)), bold: true, align: 'center', color: '#fff' });
  });
}

function drawHud(ctx, L, G, ui, regions, t) {
  const { W, H, f, portrait } = L;
  const pop = G.state === 'match' ? G.match.oppState : 'pull';

  // 하트
  const hs = Math.max(20, 24 * Math.min(f, 1.25));
  const hx0 = portrait ? 16 : 18;
  const hy0 = portrait ? 26 : 24;
  for (let i = 0; i < MAX_HEARTS; i++) {
    const filled = i < G.hearts;
    const beat = (G.state === 'match' && G.hearts === 1 && filled) ? 1 + Math.sin(t * 10) * 0.08 : 1;
    ctx.save();
    ctx.translate(hx0 + i * hs * 1.08 + hs / 2, hy0);
    ctx.scale(beat, beat);
    drawHeart(ctx, 0, 0, hs, filled);
    ctx.restore();
  }

  // 상대 배지
  const opp = G.opp;
  const key = opp.key;
  const name = tr(oppNameKey(key));
  const bSize = Math.max(12, 14 * Math.min(f, 1.3));
  const nameW = measure(ctx, name, bSize, true);
  const weightTxt = opp.weightText;
  const wW = measure(ctx, weightTxt, bSize * 0.9, true) + 14;
  const badgeW = nameW + wW + 40;
  const badgeH = Math.max(28, 32 * Math.min(f, 1.2));
  let bx, by;
  if (portrait) { bx = 14; by = 46; }
  else { bx = hx0 + MAX_HEARTS * hs * 1.08 + 12; by = Math.round(hy0 - badgeH / 2); }
  pill(ctx, bx, by, badgeW, badgeH, 'rgba(28,20,26,0.62)', 'rgba(255,255,255,0.25)', 2);
  ctx.beginPath();
  ctx.arc(bx + 16, by + badgeH / 2, badgeH * 0.22, 0, TAU);
  ctx.fillStyle = opp.accent; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
  txt(ctx, name, bx + 28, by + badgeH / 2 + 1, { size: bSize, bold: true, color: '#fff' });
  const wx = bx + 30 + nameW;
  pill(ctx, wx, by + badgeH / 2 - badgeH * 0.29, wW, badgeH * 0.58, 'rgba(255,255,255,0.16)', null);
  txt(ctx, weightTxt, wx + wW / 2, by + badgeH / 2, { size: bSize * 0.9, bold: true, align: 'center', color: '#ffe27a' });

  // 코인
  const cSize = Math.max(12, 15 * Math.min(f, 1.3));
  const cTxt = String(G.coins);
  const cW = measure(ctx, cTxt, cSize, true);
  const coinH = Math.max(28, 32 * Math.min(f, 1.2));
  const coinW = cW + coinH + 18;
  let coinX, coinY;
  if (portrait) { coinX = W - 12 - coinW; coinY = 46; }
  else { coinX = L.btnLang.x - 10 - coinW; coinY = Math.round(hy0 - coinH / 2); }
  pill(ctx, coinX, coinY, coinW, coinH, 'rgba(28,20,26,0.62)', 'rgba(255,255,255,0.25)', 2);
  drawCoin(ctx, coinX + coinH * 0.52, coinY + coinH / 2, coinH * 0.36);
  txt(ctx, cTxt, coinX + coinH * 0.9, coinY + coinH / 2 + 1, { size: cSize, bold: true, color: '#ffe27a' });

  // 트로피 개수 (작게, 상대 배지 옆)
  if (!portrait && G.trophies.length > 0) {
    const tx = bx + badgeW + 8;
    const ty = by;
    const tw = 58;
    pill(ctx, tx, ty, tw, badgeH, 'rgba(28,20,26,0.5)', 'rgba(255,255,255,0.2)', 1.5);
    drawTrophy(ctx, tx + 15, ty + badgeH / 2 + 1, badgeH * 0.3);
    txt(ctx, String(G.trophies.length), tx + 28, ty + badgeH / 2 + 1, { size: bSize * 0.9, bold: true, color: '#ffe27a' });
  }

  // 콤보
  if (G.state === 'match' && G.match.combo >= 2) {
    const m = G.match;
    const pulse = 1 + Math.max(0, 0.2 - m.judgeT) * 1.8;
    const cs = Math.max(14, 17 * f);
    const label = `${tr('combo')} x${m.combo}`;
    const lw = measure(ctx, label, cs, true) + 28;
    const lh = cs + 14;
    const lx = L.gauge.x;
    const ly = L.gauge.y - lh - 8;
    ctx.save();
    ctx.translate(lx + lw / 2, ly + lh / 2);
    ctx.scale(pulse, pulse);
    const g = ctx.createLinearGradient(-lw / 2, 0, lw / 2, 0);
    g.addColorStop(0, '#ff8a1f'); g.addColorStop(1, '#ffcf3f');
    pill(ctx, -lw / 2, -lh / 2, lw, lh, g, '#7a3a00', 2.5);
    txt(ctx, label, 0, 1, { size: cs, bold: true, align: 'center', color: '#fff', stroke: 'rgba(90,40,0,0.6)', strokeW: 3 });
    ctx.restore();
  }
}

function drawGauge(ctx, L, G, t) {
  const m = G.match;
  const g = Math.max(0, m.gauge);
  const { x, y, w, h } = L.gauge;
  const f = L.f;
  const r = h / 2;
  const danger = g > 1;

  // 백드롭
  rr(ctx, x - 7, y - 7, w + 14, h + 14, r + 7);
  ctx.fillStyle = 'rgba(26,18,24,0.8)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.stroke();

  // 트랙
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = '#2b2f3a'; ctx.fill();

  // 초록 구간
  const gx = x + w * GREEN[0];
  const gw = w * (GREEN[1] - GREEN[0]);
  const inGreen = g >= GREEN[0] && g <= GREEN[1];
  const pulse = 0.5 + 0.5 * Math.sin(t * 10);
  rr(ctx, gx, y - 2, gw, h + 4, Math.min(8, h * 0.25));
  ctx.fillStyle = inGreen ? `rgba(86,240,120,${0.75 + pulse * 0.25})` : 'rgba(70,215,105,0.55)';
  ctx.fill();
  ctx.strokeStyle = '#2ba94c'; ctx.lineWidth = 2.5; ctx.stroke();
  if (inGreen) {
    ctx.save();
    ctx.shadowColor = '#7dff9a'; ctx.shadowBlur = 16;
    rr(ctx, gx, y - 2, gw, h + 4, 6);
    ctx.fillStyle = 'rgba(160,255,180,0.28)'; ctx.fill();
    ctx.restore();
  }
  // PERFECT 라벨
  txt(ctx, 'PERFECT', gx + gw / 2, y - Math.max(15, h * 0.82), {
    size: Math.max(9.5, 11 * Math.min(f, 1.25)), bold: true, align: 'center',
    color: inGreen ? '#b6ffc6' : '#8fe3a2',
    stroke: 'rgba(15,40,20,0.85)', strokeW: 3,
  });

  // 채우기
  const fillW = clamp(g, 0, 1) * w;
  if (fillW > 0.5) {
    ctx.save();
    rr(ctx, x, y, w, h, r); ctx.clip();
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#ffe066');
    grad.addColorStop(GREEN[0] * 0.96, '#ffad33');
    grad.addColorStop(GREEN[0], '#53e06c');
    grad.addColorStop(GREEN[1], '#53e06c');
    grad.addColorStop(GREEN[1] + 0.01, '#ff8a5c');
    grad.addColorStop(1, '#ff4a4a');
    if (danger) {
      ctx.fillStyle = pulse > 0.5 ? '#ff3b3b' : '#ffd0d0';
    } else {
      ctx.fillStyle = grad;
    }
    rr(ctx, x, y, fillW, h, r);
    ctx.fill();
    // 윗 광택
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x, y, fillW, h * 0.4);
    ctx.restore();
  }

  // 바늘
  const nx = x + fillW;
  if (g > 0.01) {
    ctx.fillStyle = danger ? '#fff' : '#ffffff';
    ctx.strokeStyle = danger ? '#ff2a2a' : 'rgba(30,20,20,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nx, y - 6);
    ctx.lineTo(nx + 6, y - 14);
    ctx.lineTo(nx - 6, y - 14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // 과충전(위험) 표시
  if (danger) {
    const sh = Math.sin(t * 60) * 2;
    txt(ctx, '!', x + w + 22 + sh, y + h / 2, { size: h * 1.35, bold: true, align: 'center', color: '#ff3b3b', stroke: '#fff', strokeW: 3 });
    // 과충전 잔량
    const ow = 60 * Math.min(f, 1.2);
    const ox = x + w - ow - 8, oy = y - h * 1.05;
    rr(ctx, ox, oy, ow, 6, 3); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
    rr(ctx, ox, oy, ow * (1 - m.overheat), 6, 3); ctx.fillStyle = '#ff4a4a'; ctx.fill();
  }
}

function gaugeHintKey(G) {
  const m = G.match;
  if (G.state === 'intro') return 'hintIdle';
  if (m.stun > 0) return 'hintStun';
  if (m.oppState === 'relax') return 'hintRelax';
  if (m.oppState === 'special_tele' || m.oppState === 'special_active') return 'hintSpecial';
  if (m.oppState === 'tired') return 'hintTired';
  if (m.holding) {
    if (m.gauge > 1) return 'hintOver';
    if (m.gauge >= GREEN[0] && m.gauge <= GREEN[1]) return 'hintGreen';
    return 'hintHold';
  }
  return 'hintIdle';
}

function drawHint(ctx, L, G, t) {
  const key = gaugeHintKey(G);
  let text = tr(key);
  let color = '#fff';
  let bg = 'rgba(26,18,24,0.62)';
  if (key === 'hintGreen') { color = '#b6ffc6'; bg = 'rgba(16,70,30,0.82)'; }
  else if (key === 'hintOver') { color = '#fff'; bg = 'rgba(190,30,30,0.9)'; }
  else if (key === 'hintRelax') { color = '#ffe27a'; bg = 'rgba(60,42,0,0.82)'; }
  else if (key === 'hintSpecial') { color = '#fff'; bg = 'rgba(180,26,26,0.9)'; }
  else if (key === 'hintTired') { color = '#c9f3ff'; bg = 'rgba(14,70,96,0.85)'; }
  const size = Math.max(12.5, 15 * L.f);
  const w = measure(ctx, text, size, true) + 28;
  const h = size + 14;
  const x = (L.W - w) / 2;
  const y = L.gauge.y + L.gauge.h + (L.portrait ? 18 : 16);
  const pulse = (key === 'hintGreen' || key === 'hintOver') ? 1 + Math.sin(t * 18) * 0.035 : 1;
  ctx.save();
  ctx.translate(L.W / 2, y + h / 2);
  ctx.scale(pulse, pulse);
  pill(ctx, -w / 2, -h / 2, w, h, bg, 'rgba(255,255,255,0.2)', 1.5);
  txt(ctx, text, 0, 1, { size, bold: true, align: 'center', color });
  ctx.restore();
}

function drawBanner(ctx, L, G, t) {
  if (G.state !== 'match') return;
  const m = G.match;
  const st = m.oppState;
  let key = null, bg = null, fg = '#fff', icon = null;
  if (st === 'relax') { key = 'bannerRelax'; bg = '#ffd93b'; fg = '#5a3a00'; icon = 'bolt'; }
  else if (st === 'special_tele' || st === 'special_active') { key = 'bannerSpecial'; bg = '#ff3b3b'; fg = '#fff'; icon = 'ring'; }
  else if (st === 'tired') { key = 'bannerTired'; bg = '#3fb8e8'; fg = '#fff'; icon = 'z'; }
  if (!key) return;
  const f = L.f;
  const size = Math.max(13.5, (L.portrait ? 15 : 15.5) * Math.min(f, 1.3));
  let text = tr(key);
  if (st === 'special_active') text = tr('bannerSpecialActive');
  const tw = measure(ctx, text, size, true);
  const w = tw + 56;
  const h = size + 22;
  const cx = L.W / 2;
  const cy = L.H * (L.portrait ? 0.135 : 0.175);
  const pop = 1 + Math.max(0, 0.2 - m.oppT) * 1.8;
  const flashing = st === 'special_tele' || st === 'special_active';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);
  if (flashing) {
    const a = 0.35 + 0.3 * Math.sin(t * 22);
    ctx.fillStyle = `rgba(255,60,60,${a})`;
    pill(ctx, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, ctx.fillStyle, null);
  }
  pill(ctx, -w / 2, -h / 2, w, h, bg, 'rgba(0,0,0,0.35)', 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5;
  pill(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, null, 'rgba(255,255,255,0.35)', 1.2);
  const ix = -w / 2 + 26;
  if (icon === 'bolt') drawBolt(ctx, ix, 0, h * 0.4, '#ffb400', '#7a4a05');
  else if (icon === 'z') txt(ctx, 'Zz', ix, 0, { size: h * 0.52, bold: true, align: 'center', color: '#fff', stroke: 'rgba(10,50,80,0.7)', strokeW: 3 });
  else {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ix, 0, h * 0.26, 0, TAU); ctx.stroke();
    txt(ctx, '!', ix, 1, { size: h * 0.56, bold: true, align: 'center', color: '#fff' });
  }
  txt(ctx, text, 14, 1, { size, bold: true, align: 'center', color: fg, stroke: flashing ? 'rgba(110,10,10,0.55)' : 'rgba(60,40,0,0.25)', strokeW: 3 });
  ctx.restore();
}

// ============================== 오버레이 ==============================
function drawHowto(ctx, L, x, y, w, h) {
  const f = Math.min(L.f, 1.5);
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = 'rgba(26,18,32,0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.stroke();
  const pad = 12 * f;
  const rowH = (h - pad * 2) / 4;
  const fs = 13 * Math.min(L.f, 1.5);
  const rows = [
    { icon: 'hand', text: tr('how1'), col: '#ffb02e' },
    { icon: 'gauge', text: tr('how2'), col: '#34c759' },
    { icon: 'bolt', text: tr('how3'), col: '#ffd93b' },
    { icon: 'warn', text: tr('how4'), col: '#ff5a5a' },
  ];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const cy = y + pad + rowH * (i + 0.5);
    const ix = x + pad + 15 * f;
    ctx.beginPath(); ctx.arc(ix, cy, 15 * f, 0, TAU);
    ctx.fillStyle = r.col + '33'; ctx.fill();
    ctx.strokeStyle = r.col; ctx.lineWidth = 2; ctx.stroke();
    if (r.icon === 'hand') drawHand(ctx, ix, cy - 2 * f, 15 * f, '#fff');
    else if (r.icon === 'bolt') drawBolt(ctx, ix, cy, 11 * f, '#ffd93b', '#7a4a05');
    else if (r.icon === 'warn') {
      ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ix, cy, 8 * f, 0, TAU); ctx.stroke();
      txt(ctx, '!', ix, cy + 1, { size: 14 * f, bold: true, align: 'center', color: '#ff5a5a' });
    } else {
      // 미니 게이지
      const gw = 22 * f, gh = 6 * f;
      rr(ctx, ix - gw / 2, cy - gh / 2, gw, gh, gh / 2); ctx.fillStyle = '#2b2f3a'; ctx.fill();
      rr(ctx, ix - gw / 2 + gw * 0.55, cy - gh / 2, gw * 0.3, gh, gh / 2); ctx.fillStyle = '#53e06c'; ctx.fill();
    }
    const lines = wrapLines(ctx, r.text, w - pad * 2 - 42 * f, fs, false);
    const lh = fs * 1.22;
    const startY = cy - ((lines.length - 1) * lh) / 2 + 1;
    for (let j = 0; j < lines.length; j++) {
      txt(ctx, lines[j], x + pad + 38 * f, startY + j * lh, { size: fs, color: '#fff9ec' });
    }
  }
}

function drawLogo(ctx, L, cx, cy, size, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.075 + Math.sin(t * 1.4) * 0.012);
  const s = 1 + Math.sin(t * 2.2) * 0.02;
  ctx.scale(s, s);
  // 그림자
  ctx.font = font(size, true);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(40,20,10,0.35)';
  ctx.fillText('TUG!', 0, size * 0.08);
  const g = ctx.createLinearGradient(0, -size * 0.55, 0, size * 0.55);
  g.addColorStop(0, '#fff8a8');
  g.addColorStop(0.45, '#ffd23f');
  g.addColorStop(1, '#ff7a1a');
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#5a2a0a';
  ctx.lineWidth = size * 0.16;
  ctx.strokeText('TUG!', 0, 0);
  ctx.strokeStyle = '#fffbe8';
  ctx.lineWidth = size * 0.045;
  ctx.strokeText('TUG!', 0, 0);
  ctx.fillStyle = g;
  ctx.fillText('TUG!', 0, 0);
  // 로고 밑 장식 줄
  const rw = size * 1.55;
  ctx.strokeStyle = '#5a2a0a'; ctx.lineWidth = size * 0.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-rw, size * 0.56); ctx.quadraticCurveTo(0, size * 0.76, rw, size * 0.56); ctx.stroke();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = size * 0.058;
  ctx.beginPath(); ctx.moveTo(-rw, size * 0.56); ctx.quadraticCurveTo(0, size * 0.76, rw, size * 0.56); ctx.stroke();
  drawKnot(ctx, 0, size * 0.655, size * 0.17, '#e8b14a');
  ctx.restore();
}

function drawTitle(ctx, L, G, ui, regions, t) {
  const { W, H, f, portrait } = L;
  // 부드러운 흰 안개(배경 위에 밝게)
  const glow = ctx.createRadialGradient(W * (portrait ? 0.5 : 0.27), H * 0.3, 20, W * (portrait ? 0.5 : 0.27), H * 0.3, Math.max(W, H) * 0.55);
  glow.addColorStop(0, 'rgba(255,252,235,0.30)');
  glow.addColorStop(0.55, 'rgba(255,246,215,0.12)');
  glow.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(255,255,255,0.10)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(40,25,10,0.28)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

  if (portrait) {
    const logoSize = Math.min(W * 0.34, 150);
    drawLogo(ctx, L, W / 2, H * 0.17, logoSize, t);
    txt(ctx, tr('subtitle'), W / 2, H * 0.292, {
      size: 19 * Math.min(f, 1.15), bold: true, align: 'center', color: '#fffaf0',
      stroke: 'rgba(50,25,10,0.85)', strokeW: 5,
    });
    // 시작 버튼
    const bw = Math.min(300, W * 0.74);
    const bh = 62 * Math.min(f, 1.2);
    const bx = (W - bw) / 2;
    const by = H * 0.36;
    const s = 1 + Math.sin(t * 3.2) * 0.03;
    ctx.save();
    ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(s, s); ctx.translate(-(bx + bw / 2), -(by + bh / 2));
    button(ctx, regions, ui, 'title.start', bx, by, bw, bh, tr('titleStart'), { style: 'orange', size: 24 * Math.min(f, 1.15), r: bh * 0.32 });
    ctx.restore();
    drawHowto(ctx, L, 16, H * 0.475, W - 32, H * 0.415);
    txt(ctx, tr('titleTag'), W / 2, H - 22, { size: 12 * Math.min(f, 1.1), align: 'center', color: 'rgba(255,250,240,0.8)', stroke: 'rgba(40,20,10,0.6)', strokeW: 3 });
  } else {
    const leftCx = W * 0.27;
    const logoSize = Math.min(W * 0.23, H * 0.4, 160);
    drawLogo(ctx, L, leftCx, H * 0.27, logoSize, t);
    txt(ctx, tr('subtitle'), leftCx, H * 0.475, {
      size: 19 * Math.min(f, 1.2), bold: true, align: 'center', color: '#fffaf0',
      stroke: 'rgba(50,25,10,0.85)', strokeW: 5,
    });
    const bw = Math.min(280, W * 0.34);
    const bh = 60 * Math.min(f, 1.15);
    const bx = leftCx - bw / 2;
    const by = H * 0.56;
    const s = 1 + Math.sin(t * 3.2) * 0.03;
    ctx.save();
    ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(s, s); ctx.translate(-(bx + bw / 2), -(by + bh / 2));
    button(ctx, regions, ui, 'title.start', bx, by, bw, bh, tr('titleStart'), { style: 'orange', size: 23 * Math.min(f, 1.15), r: bh * 0.32 });
    ctx.restore();
    txt(ctx, tr('titleTag'), leftCx, H - 16, { size: 12 * Math.min(f, 1.1), align: 'center', color: 'rgba(255,250,240,0.8)', stroke: 'rgba(40,20,10,0.6)', strokeW: 3 });
    drawHowto(ctx, L, W * 0.535, H * 0.16, W * 0.425, H * 0.68);
  }
}

function drawIntroOverlay(ctx, L, G, ui, regions, t) {
  const { W, H, f, portrait } = L;
  const opp = G.opp;
  const key = opp.key;
  const name = tr(oppNameKey(key));
  const size = Math.max(15, 18 * Math.min(f, 1.25));
  const label = `VS  ${name}  ·  ${opp.weightText}`;
  const tw = measure(ctx, label, size, true);
  const w = tw + 44, h = size + 22;
  const y = portrait ? 94 : 62;
  pill(ctx, (W - w) / 2, y - h / 2, w, h, 'rgba(28,18,24,0.78)', 'rgba(255,255,255,0.3)', 2);
  txt(ctx, label, W / 2, y + 1, { size, bold: true, align: 'center', color: '#fff' });

  // 카운트다운
  const tt = G.introT;
  const phase = Math.floor(tt / 0.32);
  const fr = (tt % 0.32) / 0.32;
  let text;
  if (phase < 3) text = String(3 - phase);
  else text = tr('go');
  const big = Math.min(W * 0.34, H * 0.34, 170);
  const scale = text === tr('go') ? 1.25 - fr * 0.25 : 1.5 - fr * 0.45;
  const cy = portrait ? H * 0.30 : H * 0.36;
  ctx.save();
  ctx.globalAlpha = Math.min(1, 1.6 - fr);
  ctx.translate(W / 2, cy);
  ctx.scale(scale, scale);
  txt(ctx, text, 0, 0, {
    size: big, bold: true, align: 'center',
    color: text === tr('go') ? '#ffe066' : '#ffffff',
    stroke: 'rgba(60,25,10,0.9)', strokeW: big * 0.16,
  });
  ctx.restore();
}

function drawWinPanel(ctx, L, G, ui, regions, t) {
  if (G.winT < 0.95) return;
  const { W, H, f, portrait } = L;
  const ff = Math.min(f, 1.3);
  const rw = G.lastReward || { base: 0, mult: 1, reward: 0, maxCombo: 0, oppKey: G.opp.key, weightText: G.opp.weightText };
  ctx.fillStyle = 'rgba(18,12,28,0.45)';
  ctx.fillRect(0, 0, W, H);
  const cw = Math.min(520 * Math.min(f, 1.4), W - 24);
  const ch = Math.min(portrait ? 390 : 340, H - 40);
  const cx = (W - cw) / 2, cy = (H - ch) / 2 + (portrait ? 6 : 2);
  const ap = clamp((G.winT - 0.95) / 0.26, 0, 1);
  const sc = 0.78 + 0.22 * easeOutBack(ap);
  ctx.save();
  ctx.translate(cx + cw / 2, cy + ch / 2);
  ctx.scale(sc, sc);
  ctx.globalAlpha = Math.min(1, ap * 2);
  ctx.translate(-(cx + cw / 2), -(cy + ch / 2));

  shadowCard(ctx, cx, cy, cw, ch, { accent: '#ffb02e', stroke: '#c98a2a', lw: 4, r: 22 });
  // 리본
  const ribW = Math.min(210 * ff, cw * 0.6);
  const ribH = Math.max(38, 46 * ff);
  ribbon(ctx, cx + cw / 2 - ribW / 2, cy - ribH * 0.5, ribW, ribH, tr('win'), { fill: '#ff9f1c', dark: '#c96a05', color: '#fff', stroke: 'rgba(120,50,0,0.55)' });

  const midX = cx + cw / 2;
  const oppName = tr(oppNameKey(rw.oppKey));
  txt(ctx, `${oppName} · ${rw.weightText}`, midX, cy + ch * 0.165, { size: Math.max(12.5, 14.5 * ff), bold: true, align: 'center', color: '#8a6a45' });

  // 보상
  const rs = Math.max(26, 40 * ff);
  const rtxt = `+${rw.reward}`;
  const rTxt = measure(ctx, rtxt, rs, true);
  const labelW = measure(ctx, tr('winReward'), Math.max(11.5, 13.5 * ff), true);
  const totalW = rs * 0.9 + 8 + rTxt + 10 + labelW;
  const sx = midX - totalW / 2;
  drawCoin(ctx, sx + rs * 0.45, cy + ch * 0.30, rs * 0.45);
  txt(ctx, rtxt, sx + rs * 0.95 + 4, cy + ch * 0.30 + 2, { size: rs, bold: true, color: '#ff9a1a', stroke: 'rgba(90,40,0,0.55)', strokeW: 4 });
  txt(ctx, tr('winReward'), sx + rs * 0.95 + 10 + rTxt, cy + ch * 0.30 + rs * 0.1, { size: Math.max(11.5, 13.5 * ff), bold: true, color: '#6b4a22' });

  txt(ctx, `${tr('winFormula', { w: rw.weightText, m: rw.mult.toFixed(1) })}   ·   ${tr('winCombo')} x${rw.maxCombo}`, midX, cy + ch * 0.415, { size: Math.max(11, 12.5 * ff), align: 'center', color: '#7a5a35' });

  // 트로피
  const troS = Math.max(15, 19 * ff);
  const tLabel = `${tr('winTrophy')} : ${tr(trophyKey(rw.oppKey))}`;
  const tlw = measure(ctx, tLabel, Math.max(12, 14 * ff), true);
  const rowW = tlw + troS * 2 + 12;
  const ty = cy + ch * 0.545;
  drawTrophy(ctx, midX - rowW / 2 + troS * 0.55, ty, troS);
  txt(ctx, tLabel, midX - rowW / 2 + troS * 1.25, ty + 1, { size: Math.max(12, 14 * ff), bold: true, color: '#5a3a12' });

  // 버튼
  const bh = Math.max(40, 48 * ff);
  const bw = cw - 48;
  const bx = cx + 24;
  const by = cy + ch - bh - 34;
  const last = G.oppIndex >= OPPS.length - 1;
  button(ctx, regions, ui, 'win.next', bx, by, bw, bh, last ? tr('winEnding') : tr('winNext'), { style: last ? 'gold' : 'green', size: 19 * Math.min(f, 1.2) });
  txt(ctx, tr('tapToContinue'), midX, by + bh + 16, { size: 11 * ff, align: 'center', color: 'rgba(110,85,55,0.8)' });
  ctx.restore();
}

function drawLosePanel(ctx, L, G, ui, regions, t) {
  const { W, H, f, portrait } = L;
  ctx.fillStyle = 'rgba(18,12,28,0.48)';
  ctx.fillRect(0, 0, W, H);
  const cw = Math.min(460 * Math.min(f, 1.4), W - 24);
  const ch = Math.min(portrait ? 340 : 280, H - 40);
  const cx = (W - cw) / 2, cy = (H - ch) / 2;
  shadowCard(ctx, cx, cy, cw, ch, { accent: '#8a8a99', stroke: '#9a8f88', lw: 4, r: 22 });
  const midX = cx + cw / 2;
  ribbon(ctx, midX - 110, cy - 24, 220, 46, tr('lose'), { fill: '#7a8496', dark: '#4a5262', size: 26 });
  let y = cy + ch * 0.34;
  // 빈 하트들
  for (let i = 0; i < MAX_HEARTS; i++) {
    drawHeart(ctx, midX + (i - 1) * 46 * Math.min(f, 1.2), y, 34 * Math.min(f, 1.2), false);
  }
  y += ch * 0.16;
  txt(ctx, tr('loseDesc'), midX, y, { size: Math.max(13, 15 * f), bold: true, align: 'center', color: '#6b4a35' });
  const bh = Math.max(44, 52 * Math.min(f, 1.15));
  const bw = cw - 48;
  button(ctx, regions, ui, 'lose.retry', cx + 24, cy + ch - bh - 26, bw, bh, tr('loseRetry'), { style: 'orange', size: 20 * Math.min(f, 1.15) });
}

function drawEnding(ctx, L, G, ui, regions, t) {
  const { W, H, f, portrait } = L;
  const ff = Math.min(f, 1.3);
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, 'rgba(20,10,40,0.86)');
  grd.addColorStop(1, 'rgba(60,20,60,0.9)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, W, H);
  // 별 반짝임
  for (let i = 0; i < 44; i++) {
    const sx = frac(Math.sin(i * 12.1) * 43758.5) * W;
    const sy = frac(Math.sin(i * 45.7) * 12543.1) * H;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(G.time * 2 + i));
    ctx.fillStyle = `rgba(255,245,190,${a})`;
    drawStar(ctx, sx, sy, 4 + (i % 3) * 2, 1.6 + (i % 2), 4);
    ctx.fill();
  }
  const cw = Math.min(560 * Math.min(f, 1.4), W - 24);
  const ch = Math.min(portrait ? 560 : 400, H - 30);
  const cx = (W - cw) / 2, cy = (H - ch) / 2;
  shadowCard(ctx, cx, cy, cw, ch, { accent: '#ffd23f', stroke: '#e0a92a', lw: 4, r: 24, top: '#fffdf0', bot: '#ffefd0' });
  const midX = cx + cw / 2;
  ribbon(ctx, midX - Math.min(150 * ff, cw * 0.45), cy - 26, Math.min(300 * ff, cw * 0.9), Math.max(44, 50 * ff), tr('endingTitle'), { fill: '#ff9f1c', dark: '#c96a05', size: Math.max(20, 26 * ff) });

  // 설명
  const ds = Math.max(12, 14 * ff);
  const descLines = wrapLines(ctx, tr('endingDesc'), cw - 56, ds, true);
  let y = cy + ch * 0.175 - (descLines.length - 1) * ds * 0.6;
  for (const line of descLines) { txt(ctx, line, midX, y, { size: ds, bold: true, align: 'center', color: '#5a3a12' }); y += ds * 1.25; }

  // 트로피 5개
  const troS = Math.max(17, 22 * ff);
  const gap = (cw - 64) / OPPS.length;
  const ty = cy + ch * 0.385;
  for (let i = 0; i < OPPS.length; i++) {
    const tx = cx + 32 + gap * (i + 0.5);
    ctx.beginPath(); ctx.arc(tx, ty, troS * 1.3, 0, TAU);
    ctx.fillStyle = 'rgba(255,190,60,0.22)'; ctx.fill();
    ctx.strokeStyle = '#e0a92a'; ctx.lineWidth = 2; ctx.stroke();
    drawTrophy(ctx, tx, ty + 1, troS);
    txt(ctx, OPPS[i].weightText, tx, ty + troS * 1.85, { size: Math.max(9.5, 10.5 * ff), bold: true, align: 'center', color: '#7a5a35' });
  }

  // 모은 코인
  const cs = Math.max(14, 17 * ff);
  const ct = `${tr('endingCoins')}  ${G.totalCoins}`;
  const ctw = measure(ctx, ct, cs, true);
  const cyCoin = cy + ch * 0.60;
  drawCoin(ctx, midX - ctw / 2 - 16, cyCoin, cs * 0.52);
  txt(ctx, ct, midX - ctw / 2 + 2, cyCoin + 1, { size: cs, bold: true, color: '#e07a0c' });

  // 다음 편 예고
  const ns = Math.max(11, 12.5 * ff);
  const nLines = wrapLines(ctx, tr('endingNext'), cw - 60, ns, false);
  let ny = cy + ch * 0.695;
  for (const line of nLines) { txt(ctx, line, midX, ny, { size: ns, align: 'center', color: '#6b4a22' }); ny += ns * 1.35; }

  const bh = Math.max(40, 46 * ff);
  const bw = cw - 48;
  button(ctx, regions, ui, 'ending.restart', cx + 24, cy + ch - bh - 18, bw, bh, tr('endingRestart'), { style: 'gold', size: 19 * Math.min(f, 1.2) });
}

// ============================== 메인 드로우 ==============================
export function draw(ctx, G, L, fx, ui) {
  const regions = [];
  const t = G.time;
  const W = L.W, H = L.H;
  ctx.save();
  if (fx.shake > 0.25) {
    ctx.translate((Math.random() - 0.5) * 2 * fx.shake, (Math.random() - 0.5) * 2 * fx.shake);
  }

  if (G.state === 'shop') {
    const shopRegions = [];
    drawShop(ctx, G, L, ui, shopRegions, t);
    if (G.enhance.phase === 'idle') {
      for (const r of shopRegions) regions.push(r);
      drawUiButtons(ctx, L, ui, regions);
    } else {
      drawEnhance(ctx, G, L, ui, regions, t, fx);
    }
  } else {
    drawBackground(ctx, L, G, t);
    if (G.state !== 'title') {
      drawScene(ctx, L, G, fx, t);
      fx.drawParticles(ctx);
    }
    fx.drawCoins(ctx);
    fx.drawConfetti(ctx);
    fx.drawPopups(ctx, 'Galmuri11, sans-serif');

    if (G.state === 'title') {
      drawTitle(ctx, L, G, ui, regions, t);
      drawUiButtons(ctx, L, ui, regions);
    } else {
      drawHud(ctx, L, G, ui, regions, t);
      if (G.state === 'match' || G.state === 'intro') {
        drawGauge(ctx, L, G, t);
        drawHint(ctx, L, G, t);
      }
      if (G.state === 'intro') drawIntroOverlay(ctx, L, G, ui, regions, t);
      if (G.state === 'match') drawBanner(ctx, L, G, t);
      if (G.state === 'win') drawWinPanel(ctx, L, G, ui, regions, t);
      if (G.state === 'lose') drawLosePanel(ctx, L, G, ui, regions, t);
      if (G.state === 'ending') drawEnding(ctx, L, G, ui, regions, t);
      drawUiButtons(ctx, L, ui, regions);
    }
  }

  // 전체 섬광
  if (fx.flash > 0.01) {
    ctx.fillStyle = `rgba(${fx.flashColor},${Math.min(0.7, fx.flash)})`;
    ctx.fillRect(-30, -30, W + 60, H + 60);
  }
  if (fx.slowmo > 0) {
    ctx.fillStyle = `rgba(255,240,180,${Math.min(0.12, fx.slowmo * 0.5)})`;
    ctx.fillRect(-30, -30, W + 60, H + 60);
  }
  ctx.restore();
  return regions;
}
