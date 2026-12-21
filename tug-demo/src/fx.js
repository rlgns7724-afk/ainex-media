// TUG! 연출: 파티클·팝업·화면 흔들림·히트스톱·슬로모·동전 폭우·상대 날아가기
import { drawCoin } from './icons.js';

const TAU = Math.PI * 2;

export class Fx {
  constructor() {
    this.reset();
  }

  reset() {
    this.particles = [];
    this.popups = [];
    this.coins = [];
    this.confetti = [];
    this.rings = [];
    this.shake = 0;
    this.shakeT = 0;
    this.flash = 0;
    this.flashColor = '255,232,130';
    this.hitstop = 0;
    this.slowmo = 0;
    this.fly = null;
    this.coinRainT = 0;
    this.coinRainSpawnAcc = 0;
    this.W = 1000;
    this.H = 700;
    this.u = 1;
  }

  burst(x, y, o = {}) {
    const n = o.count || 10;
    for (let i = 0; i < n; i++) {
      const a = o.angle != null ? o.angle + (Math.random() - 0.5) * (o.spread || 1.4) : Math.random() * TAU;
      const sp = (o.speed || 120) * (0.45 + Math.random() * 0.85);
      const life = (o.life || 0.55) * (0.7 + Math.random() * 0.6);
      this.particles.push({
        x: x + (Math.random() - 0.5) * (o.jitter || 8),
        y: y + (Math.random() - 0.5) * (o.jitter || 8),
        vx: Math.cos(a) * sp + (o.vx || 0),
        vy: Math.sin(a) * sp + (o.vy || 0),
        g: o.g != null ? o.g : 420,
        drag: o.drag != null ? o.drag : 1.8,
        life, maxLife: life,
        size: (o.size || 6) * (0.6 + Math.random() * 0.9),
        color: Array.isArray(o.colors) ? o.colors[(Math.random() * o.colors.length) | 0] : (o.color || '#d9a441'),
        shape: o.shape || 'circle',
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 10,
      });
      if (this.particles.length > 520) this.particles.shift();
    }
  }

  popup(x, y, text, o = {}) {
    this.popups.push({
      x, y, text,
      vy: o.vy != null ? o.vy : -70,
      life: o.life || 0.95, maxLife: o.life || 0.95,
      size: o.size || 34,
      color: o.color || '#ffe36b',
      stroke: o.stroke || 'rgba(45,25,20,0.9)',
      pop: 0,
    });
    if (this.popups.length > 24) this.popups.shift();
  }

  ring(x, y, color, maxR, life = 0.4, width = 5) {
    this.rings.push({ x, y, r: maxR * 0.15, maxR, life, maxLife: life, color, width });
  }

  addShake(v, dur = 0.3) {
    this.shake = Math.max(this.shake, v);
    this.shakeT = Math.max(this.shakeT, dur);
  }

  flashScreen(alpha, color = '255,232,130') {
    this.flash = Math.max(this.flash, alpha);
    this.flashColor = color;
  }

  startFly(oppKey, x, y, u = 1) {
    this.fly = { oppKey, x, y, t: 0, dur: 1.35, r0: x, y0: y, rot: 0, u: u || 1 };
  }

  coinRain(duration = 2.2) {
    this.coinRainT = duration;
  }

  confettiBurst(x, y, count = 40, power = 1) {
    const colors = ['#ff5a5a', '#ffd23f', '#4ecdc4', '#ff8c42', '#7b6cf6', '#fff'];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const sp = (220 + Math.random() * 380) * power;
      this.confetti.push({
        x: x + (Math.random() - 0.5) * 40, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        g: 620, drag: 1.1,
        w: 6 + Math.random() * 8, h: 4 + Math.random() * 5,
        rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 14,
        life: 1.1 + Math.random() * 0.8, maxLife: 1.9,
        color: colors[(Math.random() * colors.length) | 0],
      });
      if (this.confetti.length > 260) this.confetti.shift();
    }
  }

  update(dt) {
    this.shake = Math.max(0, this.shake - dt * 26 - this.shake * dt * 6);
    if (this.shake < 0.2) this.shake = 0;
    this.shakeT = Math.max(0, this.shakeT - dt);
    this.flash = Math.max(0, this.flash - dt * 5.5);
    this.hitstop = Math.max(0, this.hitstop - dt);
    this.slowmo = Math.max(0, this.slowmo - dt);

    for (const p of this.particles) {
      p.life -= dt;
      p.vy += p.g * dt;
      p.vx -= p.vx * p.drag * dt;
      p.vy -= p.vy * p.drag * dt * 0.3;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    for (const p of this.popups) {
      p.life -= dt;
      p.y += p.vy * dt;
      p.vy *= 1 - 1.9 * dt;
      p.pop = Math.min(1, p.pop + dt * 12);
    }
    this.popups = this.popups.filter((p) => p.life > 0);

    for (const c of this.coins) {
      c.life -= dt;
      c.vy += 1250 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vr * dt;
    }
    this.coins = this.coins.filter((c) => c.life > 0 && c.y < this.H + 60);

    for (const c of this.confetti) {
      c.life -= dt;
      c.vy += c.g * dt;
      c.vx -= c.vx * c.drag * dt;
      c.x += c.vx * dt + Math.sin(c.life * 9 + c.rot) * 26 * dt;
      c.y += c.vy * dt;
      c.rot += c.vr * dt;
    }
    this.confetti = this.confetti.filter((c) => c.life > 0);

    for (const r of this.rings) {
      r.life -= dt;
      r.r += (r.maxR - r.r) * Math.min(1, dt * 11);
    }
    this.rings = this.rings.filter((r) => r.life > 0);

    if (this.fly) {
      this.fly.t += dt;
      const f = this.fly;
      const k = Math.min(1, f.t / f.dur);
      const fu = f.u || 1;
      // 포물선: 위로 솟았다가 화면 밖으로 날아간다
      f.x = f.r0 - 250 * fu * k;
      f.y = f.y0 - 1750 * fu * k + 520 * fu * k * k;
      f.rot = k * 7.5;
      if (f.t >= f.dur) this.fly = null;
    }

    if (this.coinRainT > 0) {
      this.coinRainT -= dt;
      this.coinRainSpawnAcc += dt * 46;
      while (this.coinRainSpawnAcc >= 1) {
        this.coinRainSpawnAcc -= 1;
        this.coins.push({
          x: Math.random() * this.W,
          y: -30 - Math.random() * 120,
          vx: (Math.random() - 0.5) * 90,
          vy: 120 + Math.random() * 160,
          rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 12,
          life: 2.4, size: this.u * (13 + Math.random() * 8),
        });
      }
    }
  }

  drawParticles(ctx) {
    for (const r of this.rings) {
      const a = Math.max(0, r.life / r.maxLife);
      ctx.globalAlpha = a * 0.9;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.width * a + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = Math.min(1, a * 1.6);
      ctx.fillStyle = p.color;
      if (p.shape === 'dust') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.6 - a * 0.7), 0, TAU);
        ctx.fill();
      } else if (p.shape === 'sweat') {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size * 0.55, p.size, p.rot, 0, TAU);
        ctx.fill();
      } else if (p.shape === 'spark') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        const s = p.size * (0.5 + a);
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.28, -s * 0.28); ctx.lineTo(s, 0); ctx.lineTo(s * 0.28, s * 0.28);
        ctx.lineTo(0, s); ctx.lineTo(-s * 0.28, s * 0.28); ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.28, -s * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (p.shape === 'star') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        drawStar(ctx, 0, 0, p.size * 1.4, p.size * 0.62, 5);
        ctx.fill();
        ctx.restore();
      } else if (p.shape === 'square') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size * 0.6, -p.size * 0.5, p.size * 1.2, p.size);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + a * 0.6), 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  drawConfetti(ctx) {
    for (const c of this.confetti) {
      const a = Math.min(1, c.life / 0.4);
      ctx.globalAlpha = a;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  drawCoins(ctx) {
    for (const c of this.coins) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.scale(Math.cos(c.rot * 1.4) * 0.35 + 0.65, 1);
      drawCoin(ctx, 0, 0, c.size);
      ctx.restore();
    }
  }

  drawPopups(ctx, font) {
    for (const p of this.popups) {
      const a = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.35)));
      const pop = 1 + (1 - p.pop) * 0.55;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.scale(pop, pop);
      ctx.font = `700 ${p.size}px ${font}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(4, p.size * 0.22);
      ctx.strokeStyle = p.stroke;
      ctx.strokeText(p.text, 0, 0);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
    }
  }
}

export function drawStar(ctx, x, y, r1, r2, n) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}
