// TUG! 공용 UI 드로잉 헬퍼
import { rr } from './characters.js';

export const TAU = Math.PI * 2;
export const FONT_STACK = "Galmuri11, 'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";

export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function easeOutBack(t) {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
export function font(size, bold) { return `${bold ? 700 : 400} ${Math.max(1, size)}px ${FONT_STACK}`; }

export function txt(ctx, s, x, y, o = {}) {
  const size = o.size || 16;
  ctx.save();
  ctx.font = font(size, o.bold);
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.baseline || 'middle';
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.stroke) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = o.strokeW || Math.max(2, size * 0.2);
    ctx.strokeStyle = o.stroke;
    ctx.strokeText(s, x, y);
  }
  ctx.fillStyle = o.color || '#3a2a1a';
  ctx.fillText(s, x, y);
  ctx.restore();
}

export function measure(ctx, s, size, bold) {
  ctx.save();
  ctx.font = font(size, bold);
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}

export function wrapLines(ctx, s, maxW, size, bold) {
  ctx.save();
  ctx.font = font(size, bold);
  const words = String(s).split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width <= maxW || !cur) {
      if (ctx.measureText(test).width <= maxW) { cur = test; continue; }
      // 한 단어가 너무 길면 글자 단위로 자름
      let chunk = '';
      for (const ch of w) {
        if (ctx.measureText(chunk + ch).width > maxW && chunk) { lines.push(chunk); chunk = ch; }
        else chunk += ch;
      }
      cur = chunk;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  ctx.restore();
  return lines;
}

export function pill(ctx, x, y, w, h, fill, stroke, lw = 2) {
  rr(ctx, x, y, w, h, h / 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export const BTN_STYLES = {
  orange: ['#ffc24a', '#ff861f', '#8a4300', '#fff'],
  green: ['#6ce983', '#27b04d', '#0f5a24', '#fff'],
  blue: ['#6fd0ff', '#2f8fe0', '#0f3f70', '#fff'],
  gold: ['#fff08a', '#ffbe1a', '#7a4a00', '#5a3600'],
  red: ['#ff8a7a', '#e03a2e', '#6e120c', '#fff'],
  gray: ['#d2ccc2', '#a39a8e', '#5a534a', '#fff'],
  dark: ['rgba(34,26,32,0.78)', 'rgba(34,26,32,0.78)', 'rgba(255,255,255,0.35)', '#fff'],
};

export function button(ctx, regions, ui, id, x, y, w, h, label, o = {}) {
  const st = BTN_STYLES[o.style || 'orange'];
  const dis = !!o.disabled;
  const hover = ui && ui.hoverId === id && !dis;
  const r = o.r != null ? o.r : h * 0.3;
  // 아래 그림자
  if (!dis) {
    rr(ctx, x, y + Math.max(2, h * 0.1), w, h, r);
    ctx.fillStyle = 'rgba(70,40,10,0.32)';
    ctx.fill();
  }
  if (dis) {
    rr(ctx, x, y, w, h, r);
    ctx.fillStyle = '#c4bcb0'; ctx.fill();
    ctx.strokeStyle = 'rgba(100,90,78,0.6)'; ctx.lineWidth = Math.max(2, h * 0.06); ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, st[0]); g.addColorStop(1, st[1]);
    rr(ctx, x, y, w, h, r); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = st[2]; ctx.lineWidth = Math.max(2, h * 0.065); ctx.stroke();
    ctx.save();
    rr(ctx, x, y, w, h, r); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.30)';
    ctx.fillRect(x, y, w, h * 0.42);
    if (hover) { ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x, y, w, h); }
    ctx.restore();
    if (hover) {
      rr(ctx, x, y, w, h, r);
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
  const size = o.size || Math.max(11, Math.round(h * 0.42));
  txt(ctx, label, x + w / 2, y + h / 2 + 1, {
    size, bold: true, align: 'center',
    color: dis ? '#f0ebe2' : st[3],
    stroke: dis ? null : 'rgba(60,30,0,0.4)', strokeW: Math.max(2, size * 0.16),
  });
  if (!dis && id) regions.push({ id, x, y, w, h });
  return { hover };
}

export function iconButton(ctx, regions, ui, id, rect, drawIcon, o = {}) {
  const hover = ui && ui.hoverId === id;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, Math.min(12, rect.h * 0.3));
  ctx.fillStyle = hover ? 'rgba(60,45,55,0.9)' : 'rgba(34,26,32,0.68)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2; ctx.stroke();
  drawIcon(ctx, rect.x + rect.w / 2, rect.y + rect.h / 2, Math.min(rect.w, rect.h) * 0.3);
  if (id) regions.push({ id, x: rect.x, y: rect.y, w: rect.w, h: rect.h });
}

export function shadowCard(ctx, x, y, w, h, o = {}) {
  const r = o.r != null ? o.r : Math.min(18, Math.min(w, h) * 0.16);
  // 그림자
  rr(ctx, x, y + 5, w, h, r);
  ctx.fillStyle = 'rgba(70,40,15,0.24)';
  ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, o.top || '#fffdf5');
  g.addColorStop(1, o.bot || '#fff3dd');
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = o.stroke || '#d8b98a';
  ctx.lineWidth = o.lw || 3;
  ctx.stroke();
  if (o.accent) {
    ctx.save();
    rr(ctx, x, y, w, h, r); ctx.clip();
    ctx.fillStyle = o.accent;
    ctx.fillRect(x, y, w, Math.min(12, Math.max(4, h * 0.045)));
    ctx.restore();
  }
}

export function ribbon(ctx, x, y, w, h, text, o = {}) {
  // 리본 배너 (양 끝 삼각형)
  ctx.save();
  const fill = o.fill || '#ff5a4a';
  const dark = o.dark || '#b22a20';
  const notch = h * 0.28;
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(x - notch, y + notch * 0.4);
  ctx.lineTo(x, y + notch * 0.4);
  ctx.lineTo(x, y + h + notch * 0.4);
  ctx.lineTo(x - notch, y + h + notch * 0.4);
  ctx.lineTo(x - notch * 0.4, y + h * 0.5 + notch * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w + notch, y + notch * 0.4);
  ctx.lineTo(x + w, y + notch * 0.4);
  ctx.lineTo(x + w, y + h + notch * 0.4);
  ctx.lineTo(x + w + notch, y + h + notch * 0.4);
  ctx.lineTo(x + w + notch * 0.4, y + h * 0.5 + notch * 0.4);
  ctx.closePath(); ctx.fill();
  rr(ctx, x, y, w, h, 4); ctx.fillStyle = fill; ctx.fill();
  txt(ctx, text, x + w / 2, y + h / 2 + 1, { size: o.size || h * 0.55, bold: true, align: 'center', color: o.color || '#fff', stroke: o.stroke || 'rgba(70,10,10,0.5)', strokeW: Math.max(2, (o.size || h * 0.55) * 0.14) });
  ctx.restore();
}
