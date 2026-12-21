// TUG! 상점 · 로프 강화(매듭 타이밍 미니게임) 화면
import { rr } from './characters.js';
import { STAT_DEFS, TEAM_DEFS, MAX_ROPE, KNOT, statCost, OPPS } from './game.js';
import {
  TAU, clamp, txt, measure, wrapLines, button, shadowCard, pill, easeOutBack,
} from './ui.js';
import { drawCoin, drawKnot, drawBolt, drawTrophy } from './icons.js';
import { t as tr } from './i18n.js';

function oppNameKey(key) { return 'opp' + key.charAt(0).toUpperCase() + key.slice(1); }
function trophyKey(key) { return 'tro' + key.charAt(0).toUpperCase() + key.slice(1); }
function frac(x) { return x - Math.floor(x); }

function shopLayout(L) {
  const { W, H, portrait } = L;
  if (portrait) {
    const ky = H / 844;
    const nextBtn = { x: 16, y: H - 74, w: W - 32, h: 58 };
    return {
      rope: { x: 12, y: 84 * ky, w: W - 24, h: 140 * ky },
      stats: { x: 12, y: 232 * ky, w: W - 24, h: 212 * ky, cols: 2, gap: 8, gapY: 8 },
      team: { x: 12, y: 452 * ky, w: W - 24, h: 112 * ky, cols: 2, gap: 8, gapY: 8 },
      next: { x: 12, y: 572 * ky, w: W - 24, h: Math.max(90, nextBtn.y - 8 - 572 * ky) },
      nextBtn,
    };
  }
  const top = 46, bottom = H - 10, pad = 12, gap = 10;
  const col1w = Math.max(200, W * 0.285);
  const col2w = Math.max(190, W * 0.27);
  const col3w = W - pad * 2 - col1w - col2w - gap * 2;
  const colH = bottom - top;
  const col3x = pad + col1w + gap + col2w + gap;
  const teamH = Math.min(120 * Math.min(L.f, 1.32), colH * 0.36);
  const nextBtn = { x: col3x, y: bottom - 54, w: col3w, h: 54 };
  const nextY = top + teamH + 8;
  return {
    rope: { x: pad, y: top, w: col1w, h: colH },
    stats: { x: pad + col1w + gap, y: top, w: col2w, h: colH, cols: 2, gap: 8, gapY: 8 },
    team: { x: col3x, y: top, w: col3w, h: teamH, cols: 2, gap: 8, gapY: 8 },
    next: { x: col3x, y: nextY, w: col3w, h: Math.max(56, nextBtn.y - 8 - nextY) },
    nextBtn,
  };
}

function drawSmallStatIcon(ctx, key, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  if (key === 'power') {
    // 아령
    ctx.strokeStyle = '#e63946'; ctx.lineCap = 'round'; ctx.lineWidth = r * 0.4;
    ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(r * 0.45, 0); ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-r * 0.85, -r * 0.62, r * 0.38, r * 1.24);
    ctx.fillRect(r * 0.47, -r * 0.62, r * 0.38, r * 1.24);
  } else if (key === 'grip') {
    ctx.strokeStyle = '#2f8fe0'; ctx.lineWidth = r * 0.32; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ox = (-0.5 + i * 0.5) * r;
      ctx.beginPath(); ctx.arc(ox, 0, r * 0.42, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    }
  } else if (key === 'lung') {
    // 바람
    ctx.strokeStyle = '#27b04d'; ctx.lineWidth = r * 0.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.9, -r * 0.35); ctx.lineTo(r * 0.45, -r * 0.35); ctx.arc(r * 0.45, -r * 0.1, r * 0.25, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.9, r * 0.2); ctx.lineTo(r * 0.6, r * 0.2); ctx.arc(r * 0.6, r * 0.42, r * 0.22, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  } else if (key === 'brace') {
    // 방패
    ctx.fillStyle = '#7b6cf6';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.95);
    ctx.quadraticCurveTo(r * 0.5, -r * 0.75, r * 0.85, -r * 0.7);
    ctx.quadraticCurveTo(r * 0.85, r * 0.45, 0, r * 1.0);
    ctx.quadraticCurveTo(-r * 0.85, r * 0.45, -r * 0.85, -r * 0.7);
    ctx.quadraticCurveTo(-r * 0.5, -r * 0.75, 0, -r * 0.95);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -r * 0.5); ctx.lineTo(0, r * 0.55); ctx.stroke();
  }
  ctx.restore();
}

function drawSmallTeamIcon(ctx, key, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  if (key === 'grandma') {
    ctx.fillStyle = '#d8d8e0';
    ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.62, r * 0.42, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe0c2';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = r * 0.16;
    ctx.beginPath(); ctx.arc(-r * 0.28, 0, r * 0.28, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(r * 0.32, 0, r * 0.24, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#2b1d12';
    ctx.beginPath(); ctx.arc(-r * 0.28, 0, r * 0.09, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.32, 0, r * 0.09, 0, TAU); ctx.fill();
  } else {
    ctx.fillStyle = '#d63b3b';
    rr(ctx, -r * 0.62, r * 0.05, r * 1.24, r * 0.8, r * 0.25); ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.62, Math.PI, 0); ctx.closePath(); ctx.fill();
    rr(ctx, -r * 0.8, -r * 0.2, r * 1.6, r * 0.24, r * 0.1); ctx.fill();
    rr(ctx, -r * 0.1, -r * 0.85, r * 0.22, r * 0.5, r * 0.08); ctx.fill();
  }
  ctx.restore();
}

function gridCells(g, n) {
  const cols = g.cols || 2;
  const rows = Math.ceil(n / cols);
  const cw = (g.w - (g.gap || 8) * (cols - 1)) / cols;
  const ch = (g.h - (g.gapY != null ? g.gapY : 8) * (rows - 1)) / rows;
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push({
      x: g.x + (i % cols) * (cw + (g.gap || 8)),
      y: g.y + Math.floor(i / cols) * (ch + (g.gapY != null ? g.gapY : 8)),
      w: cw, h: ch,
    });
  }
  return out;
}

function itemCard(ctx, regions, ui, G, L, c, o) {
  const { x, y, w, h } = c;
  const f = Math.min(L.f, 1.32);
  const hover = ui.hoverId === o.id;
  const owned = !!o.owned;
  shadowCard(ctx, x, y, w, h, {
    top: owned ? '#f0fdf2' : (hover ? '#ffffff' : '#fffdf5'),
    bot: owned ? '#d9f7de' : (hover ? '#fff9e8' : '#fff1d8'),
    stroke: hover ? o.accent : '#dcc09a', lw: hover ? 3.5 : 2.5,
    accent: o.accent, r: Math.min(16, Math.min(w, h) * 0.15),
  });
  const pad = Math.max(6, Math.min(10, w * 0.055));
  const wide = w >= 150;
  const ir = Math.max(9, Math.min(14 * f, h * 0.14, w * 0.115));
  const icx = x + pad + ir;
  const icy = y + pad + ir + 4;
  ctx.beginPath(); ctx.arc(icx, icy, ir, 0, TAU);
  ctx.fillStyle = o.accent + '2e'; ctx.fill();
  ctx.strokeStyle = o.accent; ctx.lineWidth = 2; ctx.stroke();
  o.icon(ctx, icx, icy, ir * 0.62);

  const tagSize = Math.max(9.5, 10.5 * f);
  let titleSize = Math.max(11.5, Math.min(15 * f, wide ? 15 * f : 13.5 * f));
  const titleX = x + pad + ir * 2 + 7;
  if (wide) {
    const avail = x + w - pad - titleX - (o.tag ? measure(ctx, o.tag, tagSize, true) + 8 : 0);
    const tw = measure(ctx, o.title, titleSize, true);
    if (tw > avail) titleSize = Math.max(9.5, titleSize * avail / tw);
  }
  const titleY = icy - ir * 0.2;
  txt(ctx, o.title, titleX, titleY, { size: titleSize, bold: true, color: '#4a2f14' });
  if (o.tag) {
    if (wide) txt(ctx, o.tag, x + w - pad, titleY, { size: tagSize, bold: true, align: 'right', color: o.tagColor || o.accent });
    else txt(ctx, o.tag, titleX, icy + ir * 0.8, { size: tagSize, bold: true, color: o.tagColor || o.accent });
  }

  const pillH = Math.max(20, Math.min(26 * f, h * 0.24));
  const pillX = x + pad;
  const pillW = w - pad * 2;
  const pillY = y + h - pad * 0.65 - pillH;
  const descSize = Math.max(9.2, 10.2 * f);
  const lh = descSize * 1.2;
  const descTop = wide ? y + pad + ir * 2 + 10 : y + pad + ir * 2 + 22;
  const lines = wrapLines(ctx, o.desc, w - pad * 2, descSize, false);
  const maxLines = Math.max(1, Math.floor((pillY - 2 - descTop) / lh));
  for (let i = 0; i < Math.min(lines.length, maxLines); i++) {
    txt(ctx, lines[i], x + pad, descTop + i * lh + lh * 0.45, { size: descSize, color: '#7a6650' });
  }

  // 세로로 긴 카드: 레벨 진행 바
  if (o.progress) {
    const space = pillY - (descTop + Math.min(lines.length, maxLines) * lh);
    if (space > 54 * f) {
      const py = descTop + Math.min(lines.length, maxLines) * lh + space * 0.56;
      const bw = w - pad * 2;
      const frac2 = clamp(o.progress.cur / o.progress.max, 0, 1);
      rr(ctx, x + pad, py - 4, bw, 8, 4);
      ctx.fillStyle = '#eadfcb'; ctx.fill();
      if (frac2 > 0) { rr(ctx, x + pad, py - 4, Math.max(8, bw * frac2), 8, 4); ctx.fillStyle = o.accent; ctx.fill(); }
      txt(ctx, `Lv.${o.progress.cur} / ${o.progress.max}`, x + w / 2, py - 17, { size: Math.max(9.5, 10.5 * f), bold: true, align: 'center', color: '#8a6a45' });
    }
  }

  // 하단 버튼/배지
  if (owned) {
    pill(ctx, pillX, pillY, pillW, pillH, '#bfe9c7', '#5aa56c', 2);
    txt(ctx, tr('shopOwned'), pillX + pillW / 2, pillY + pillH / 2 + 1, { size: Math.max(10.5, 12.5 * f), bold: true, align: 'center', color: '#256b3a' });
  } else if (o.maxed) {
    pill(ctx, pillX, pillY, pillW, pillH, '#ffe9a8', '#d9a41f', 2);
    txt(ctx, tr('shopMax'), pillX + pillW / 2, pillY + pillH / 2 + 1, { size: Math.max(10.5, 12.5 * f), bold: true, align: 'center', color: '#7a5200' });
  } else {
    const afford = G.coins >= o.cost;
    if (afford) {
      const gr = ctx.createLinearGradient(0, pillY, 0, pillY + pillH);
      gr.addColorStop(0, '#6ce983'); gr.addColorStop(1, '#27b04d');
      pill(ctx, pillX, pillY, pillW, pillH, gr, '#0f5a24', 2);
    } else {
      pill(ctx, pillX, pillY, pillW, pillH, '#c9c1b6', '#8f867b', 2);
    }
    const cs = Math.max(10.5, 12.5 * f);
    const cStr = String(o.cost);
    const cw = measure(ctx, cStr, cs, true);
    const cr = pillH * 0.33;
    const startX = pillX + pillW / 2 - (cw + cr * 2.2) / 2;
    drawCoin(ctx, startX + cr, pillY + pillH / 2, cr);
    txt(ctx, cStr, startX + cr * 2.2, pillY + pillH / 2 + 1, { size: cs, bold: true, color: afford ? '#fff' : '#f2eee8', stroke: afford ? 'rgba(10,60,25,0.5)' : null, strokeW: 2.5 });
  }
  if (o.id) regions.push({ id: o.id, x, y, w, h });
}

function drawRopeGraphic(ctx, cx, cy, w, ropeLv, t, knotSize) {
  const main = ['#d9a441', '#e8b14a', '#f09d3e', '#f47c3c', '#ffd23f', '#ffe680'][Math.min(ropeLv, 5)];
  const dark = ['#8a5f1e', '#8a5f1e', '#8f5318', '#8f3d18', '#8a5f08', '#a8780a'][Math.min(ropeLv, 5)];
  const sag = knotSize * 0.55;
  ctx.save();
  ctx.lineCap = 'round';
  if (ropeLv >= 4) {
    ctx.strokeStyle = 'rgba(255,215,90,0.35)'; ctx.lineWidth = knotSize * 1.1;
    ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - sag * 0.3); ctx.quadraticCurveTo(cx, cy + sag * 1.2, cx + w / 2, cy - sag * 0.3); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(80,45,15,0.8)'; ctx.lineWidth = knotSize * 0.6;
  ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - sag * 0.3); ctx.quadraticCurveTo(cx, cy + sag * 1.2, cx + w / 2, cy - sag * 0.3); ctx.stroke();
  ctx.strokeStyle = main; ctx.lineWidth = knotSize * 0.38;
  ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - sag * 0.3); ctx.quadraticCurveTo(cx, cy + sag * 1.2, cx + w / 2, cy - sag * 0.3); ctx.stroke();
  ctx.strokeStyle = dark; ctx.globalAlpha = 0.45; ctx.lineWidth = Math.max(1.5, knotSize * 0.12);
  for (let i = 1; i < 9; i++) {
    const s = i / 9;
    const px = cx - w / 2 + w * s;
    const py = cy + (sag * 1.2 * 4 * s * (1 - s)) * 1.0 - sag * 0.3 * (1 - 4 * s * (1 - s)) + sag * 0.3 * 0;
    ctx.beginPath();
    ctx.moveTo(px - knotSize * 0.12, py - knotSize * 0.22);
    ctx.lineTo(px + knotSize * 0.12, py + knotSize * 0.22);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  drawKnot(ctx, cx, cy + sag * 0.32, knotSize * 0.62, main);
  ctx.restore();
}

function drawRopePanel(ctx, regions, ui, G, L, r, t) {
  const f = Math.min(L.f, 1.32);
  const maxed = G.rope >= MAX_ROPE;
  const cost = G.ropeCost();
  shadowCard(ctx, r.x, r.y, r.w, r.h, { accent: '#d9a441', stroke: '#d7a34a', top: '#fffdf4', bot: '#ffefd3', lw: 3, r: 18 });
  const pad = 12;
  const lv = G.rope;
  const pct = maxed ? null : Math.round((G.ropeChance() || 0) * 100);

  if (L.portrait) {
    const gx = r.x + pad + r.w * 0.115;
    const gy = r.y + r.h * 0.34;
    drawRopeGraphic(ctx, gx, gy, r.w * 0.17, lv, t, Math.max(12, 17 * f));
    const tx = r.x + r.w * 0.30;
    txt(ctx, tr('shopRopeLv', { n: lv }), tx, r.y + 20 * f, { size: 18 * f, bold: true, color: '#4a2f14' });
    txt(ctx, maxed ? tr('shopRopeMax') : tr('shopRopeChance', { p: pct }), tx, r.y + 43 * f, { size: 13.5 * f, bold: true, color: maxed ? '#b8860b' : '#1f8a3d' });
    txt(ctx, tr('shopRopeBonus'), tx, r.y + 61 * f, { size: 10.5 * f, color: '#7a6650' });
    txt(ctx, tr('shopRopePower', { p: Math.round(lv * 8) }), tx, r.y + 77 * f, { size: 10.5 * f, color: '#7a6650' });
    // 레벨 핍
    const pr = 4.5 * f;
    for (let i = 0; i < MAX_ROPE; i++) {
      const px = r.x + r.w - pad - (MAX_ROPE - i - 1) * (pr * 2 + 6);
      ctx.beginPath(); ctx.arc(px, r.y + 22 * f, pr, 0, TAU);
      ctx.fillStyle = i < lv ? '#ffb02e' : '#e8dcc8'; ctx.fill();
      ctx.strokeStyle = i < lv ? '#a8620a' : '#c8b89a'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    // 버튼
    const bh = Math.max(36, 40 * f);
    const by = r.y + r.h - bh - 10;
    const bx = r.x + pad, bw = r.w - pad * 2;
    if (maxed) {
      button(ctx, regions, ui, null, bx, by, bw, bh, tr('shopRopeMax'), { style: 'gold', disabled: true, size: 15 * f });
    } else {
      const afford = G.coins >= cost;
      button(ctx, regions, ui, 'shop.enhance', bx, by, bw, bh, `${tr('shopRopeBtn')}  ·  ${cost}`, {
        style: afford ? 'orange' : 'gray', size: 16 * f,
      });
    }
  } else {
    // 세로로 긴 패널 (가로 화면 왼쪽 열)
    const gx = r.x + r.w / 2;
    const gy = r.y + r.h * 0.19;
    drawRopeGraphic(ctx, gx, gy, r.w * 0.66, lv, t, Math.max(16, Math.min(24 * f, r.w * 0.12)));
    const midX = gx;
    let y = r.y + r.h * 0.36;
    txt(ctx, tr('shopRope', undefined), midX, y, { size: 11 * Math.min(f, 1.2), align: 'center', color: '#a07a3a', bold: true });
    y += 22 * Math.min(f, 1.2);
    txt(ctx, tr('shopRopeLv', { n: lv }), midX, y, { size: 22 * Math.min(f, 1.25), bold: true, align: 'center', color: '#4a2f14' });
    y += 26 * Math.min(f, 1.2);
    // 핍
    const pr = Math.max(4, 5 * Math.min(f, 1.2));
    for (let i = 0; i < MAX_ROPE; i++) {
      const px = midX + (i - (MAX_ROPE - 1) / 2) * (pr * 2 + 7);
      ctx.beginPath(); ctx.arc(px, y, pr, 0, TAU);
      ctx.fillStyle = i < lv ? '#ffb02e' : '#e8dcc8'; ctx.fill();
      ctx.strokeStyle = i < lv ? '#a8620a' : '#c8b89a'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    y += 22 * Math.min(f, 1.2);
    txt(ctx, maxed ? tr('shopRopeMax') : tr('shopRopeChance', { p: pct }), midX, y, { size: 15 * Math.min(f, 1.2), bold: true, align: 'center', color: maxed ? '#b8860b' : '#1f8a3d' });
    y += 20 * Math.min(f, 1.15);
    txt(ctx, tr('shopRopeBonus'), midX, y, { size: 10.5 * Math.min(f, 1.15), align: 'center', color: '#7a6650' });
    y += 16 * Math.min(f, 1.15);
    txt(ctx, tr('shopRopePower', { p: Math.round(lv * 8) }), midX, y, { size: 10.5 * Math.min(f, 1.15), align: 'center', color: '#7a6650' });

    const bh = Math.max(34, Math.min(46 * f, r.h * 0.15));
    const by = r.y + r.h - bh - 12;
    const bx = r.x + pad, bw = r.w - pad * 2;
    txt(ctx, tr('ropeWarn'), midX, by - 14 * Math.min(f, 1.15), { size: 10.5 * Math.min(f, 1.15), bold: true, align: 'center', color: '#c0563a' });
    if (maxed) {
      button(ctx, regions, ui, null, bx, by, bw, bh, tr('shopRopeMax'), { style: 'gold', disabled: true, size: Math.min(15 * f, bh * 0.45) });
    } else {
      const afford = G.coins >= cost;
      button(ctx, regions, ui, 'shop.enhance', bx, by, bw, bh, `${tr('shopRopeBtn')} · ${cost}`, { style: afford ? 'orange' : 'gray', size: Math.min(15 * f, bh * 0.44) });
    }
  }
}

function drawNextPreview(ctx, G, L, r, t) {
  const f = Math.min(L.f, 1.32);
  const opp = G.opp;
  shadowCard(ctx, r.x, r.y, r.w, r.h, { accent: opp.accent, stroke: '#d7b98f', top: '#fffdf4', bot: '#fff0d8', lw: 2.5, r: 18 });
  const pad = 12;
  const name = tr(oppNameKey(opp.key));
  if (L.portrait) {
    // 큰 카드 (세로): 무게 배지 + 이름 + 보상
    const cx = r.x + r.w / 2;
    let y = r.y + r.h * 0.2;
    txt(ctx, tr('shopSub'), cx, y, { size: 11.5 * f, bold: true, align: 'center', color: '#a07a3a' });
    y += r.h * 0.22;
    const nameSize = Math.min(18 * f, r.h * 0.17);
    const nameW = measure(ctx, name, nameSize, true);
    const wr = Math.min(30 * f, r.h * 0.16);
    const total = wr * 2 + 10 + nameW;
    const sx = cx - total / 2;
    ctx.beginPath(); ctx.arc(sx + wr, y, wr, 0, TAU);
    ctx.fillStyle = opp.accent + '33'; ctx.fill();
    ctx.strokeStyle = opp.accent; ctx.lineWidth = 3; ctx.stroke();
    txt(ctx, opp.weightText, sx + wr, y + 1, { size: Math.min(wr * 0.74, 14 * f), bold: true, align: 'center', color: '#4a2f14' });
    txt(ctx, name, sx + wr * 2 + 10, y + 1, { size: nameSize, bold: true, color: '#4a2f14' });
    y += r.h * 0.24;
    const rewardTxt = `${tr('winReward')} ${opp.reward}+`;
    const rw = measure(ctx, rewardTxt, 12.5 * f, true);
    drawCoin(ctx, cx - rw / 2 - 12, y, 8 * f);
    txt(ctx, rewardTxt, cx - rw / 2 + 2, y + 1, { size: 12.5 * f, bold: true, color: '#e07a0c' });
  } else {
    const y0 = r.y + r.h * 0.5;
    const wr = Math.min(24 * f, r.h * 0.22);
    const bx = r.x + pad + wr + 4;
    ctx.beginPath(); ctx.arc(bx, y0, wr, 0, TAU);
    ctx.fillStyle = opp.accent + '33'; ctx.fill();
    ctx.strokeStyle = opp.accent; ctx.lineWidth = 2.5; ctx.stroke();
    txt(ctx, opp.weightText, bx, y0 + 1, { size: Math.min(wr * 0.72, 14 * f), bold: true, align: 'center', color: '#4a2f14' });
    const tx = bx + wr + 12;
    txt(ctx, tr('shopSub'), tx, r.y + r.h * 0.26, { size: 10.5 * Math.min(f, 1.2), bold: true, color: '#a07a3a' });
    txt(ctx, name, tx, r.y + r.h * 0.52, { size: Math.min(18 * f, r.h * 0.24), bold: true, color: '#4a2f14' });
    const rewardTxt = `${tr('winReward')} ${opp.reward}+`;
    drawCoin(ctx, tx + 8, r.y + r.h * 0.8, 7 * Math.min(f, 1.15));
    txt(ctx, rewardTxt, tx + 19, r.y + r.h * 0.8 + 1, { size: 11 * Math.min(f, 1.15), bold: true, color: '#e07a0c' });
  }
}

export function drawShop(ctx, G, L, ui, regions, t) {
  const { W, H, portrait } = L;
  const f = Math.min(L.f, 1.32);
  // 배경
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#fff8e8');
  bg.addColorStop(1, '#ffe3b8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,200,120,0.16)';
  ctx.beginPath(); ctx.arc(W * 0.1, H * 0.9, W * 0.35, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(W * 0.95, H * 0.08, W * 0.3, 0, TAU); ctx.fill();

  // 헤더
  const titleSize = Math.max(19, 24 * Math.min(f, 1.25));
  txt(ctx, tr('shopTitle'), 16, portrait ? 26 : 24, { size: titleSize, bold: true, color: '#4a2f14' });
  // 코인
  const cSize = Math.max(13, 15 * Math.min(f, 1.3));
  const cStr = String(G.coins);
  const cw = measure(ctx, cStr, cSize, true) + 44;
  const ch = 30;
  let cx, cy;
  if (portrait) { cx = W - 12 - cw; cy = 42; }
  else { cx = L.btnLang.x - 10 - cw; cy = 9; }
  pill(ctx, cx, cy, cw, ch, 'rgba(60,38,20,0.85)', 'rgba(255,255,255,0.25)', 1.5);
  drawCoin(ctx, cx + 16, cy + ch / 2, 9.5);
  txt(ctx, cStr, cx + 30, cy + ch / 2 + 1, { size: cSize, bold: true, color: '#ffe27a' });

  const SL = shopLayout(L);

  // 로프 패널
  drawRopePanel(ctx, regions, ui, G, L, SL.rope, t);

  // 스탯 카드 4종
  const statColors = { power: '#e63946', grip: '#2f8fe0', lung: '#27b04d', brace: '#7b6cf6' };
  const statCells = gridCells(SL.stats, STAT_DEFS.length);
  STAT_DEFS.forEach((def, i) => {
    const lvl = G.stats[def.key];
    const cost = statCost(def.key, lvl);
    itemCard(ctx, regions, ui, G, L, statCells[i], {
      id: cost != null ? 'shop.stat.' + def.key : null,
      accent: statColors[def.key],
      title: tr('stat' + def.key.charAt(0).toUpperCase() + def.key.slice(1)),
      tag: `Lv.${lvl}`,
      desc: tr('stat' + def.key.charAt(0).toUpperCase() + def.key.slice(1) + 'D'),
      cost, maxed: cost == null,
      progress: { cur: lvl, max: def.max },
      icon: (c, x, y, rr2) => drawSmallStatIcon(c, def.key, x, y, rr2),
    });
  });

  // 팀원 카드 2종
  const teamColors = { grandma: '#e86a92', fireman: '#d63b3b' };
  const teamCells = gridCells(SL.team, TEAM_DEFS.length);
  TEAM_DEFS.forEach((def, i) => {
    const owned = G.team[def.key];
    itemCard(ctx, regions, ui, G, L, teamCells[i], {
      id: 'shop.team.' + def.key,
      accent: teamColors[def.key],
      title: tr('team' + def.key.charAt(0).toUpperCase() + def.key.slice(1)),
      desc: tr('team' + def.key.charAt(0).toUpperCase() + def.key.slice(1) + 'D'),
      cost: owned ? null : def.cost,
      owned,
      icon: (c, x, y, rr2) => drawSmallTeamIcon(c, def.key, x, y, rr2),
    });
  });

  // 다음 상대 미리보기
  drawNextPreview(ctx, G, L, SL.next, t);

  // 다음 상대 버튼
  const nb = SL.nextBtn;
  button(ctx, regions, ui, 'shop.next', nb.x, nb.y, nb.w, nb.h, tr('shopNextFight'), { style: 'green', size: Math.max(16, Math.min(22 * f, nb.h * 0.48)) });

  // 토스트 (코인 부족 등)
  if (ui.toast && ui.toast.life > 0) {
    const a = Math.min(1, ui.toast.life * 3);
    const size = Math.max(12, 14 * f);
    const tw = measure(ctx, ui.toast.text, size, true) + 32;
    const th = size + 18;
    const tx = (W - tw) / 2, ty = SL.next.y - th - 4;
    ctx.save();
    ctx.globalAlpha = a;
    pill(ctx, tx, ty, tw, th, 'rgba(160,30,30,0.92)', 'rgba(255,255,255,0.4)', 2);
    txt(ctx, ui.toast.text, W / 2, ty + th / 2 + 1, { size, bold: true, align: 'center', color: '#fff' });
    ctx.restore();
  }
}

// ============================== 강화(매듭 타이밍) 오버레이 ==============================
export function drawEnhance(ctx, G, L, ui, regions, t, fx) {
  const e = G.enhance;
  if (e.phase === 'idle') return;
  const { W, H, portrait } = L;
  const f = Math.min(L.f, 1.32);
  ctx.fillStyle = 'rgba(22,13,30,0.62)';
  ctx.fillRect(0, 0, W, H);
  const cw = Math.min(500 * Math.min(f, 1.35), W - 24);
  const ch = Math.min(portrait ? 350 : 286, H - 28);
  const cx = (W - cw) / 2, cy = (H - ch) / 2;
  shadowCard(ctx, cx, cy, cw, ch, { accent: e.phase === 'result' && e.result === 'fail' ? '#c0392b' : '#ffb02e', stroke: '#d9a441', lw: 4, r: 22 });
  const midX = cx + cw / 2;

  if (e.phase === 'timing') {
    txt(ctx, tr('enhTitle'), midX, cy + ch * 0.16, { size: 24 * Math.min(f, 1.2), bold: true, align: 'center', color: '#4a2f14' });
    txt(ctx, `${tr('shopRopeLv', { n: e.from })}  →  +${e.from + 1}`, midX, cy + ch * 0.27, { size: 14 * f, bold: true, align: 'center', color: '#a0651a' });
    txt(ctx, tr('enhInstr'), midX, cy + ch * 0.36, { size: 13 * f, align: 'center', color: '#7a5a35' });

    // 타이밍 바
    const bw = cw - 56, bh = Math.max(30, 38 * Math.min(f, 1.15));
    const bx = cx + 28, by = cy + ch * 0.45;
    rr(ctx, bx - 4, by - 4, bw + 8, bh + 8, bh * 0.3);
    ctx.fillStyle = '#3a2a22'; ctx.fill();
    rr(ctx, bx, by, bw, bh, bh * 0.24);
    ctx.fillStyle = '#f5e9d2'; ctx.fill();
    // 매듭 초록 칸
    const zx = bx + bw * KNOT[0], zw = bw * (KNOT[1] - KNOT[0]);
    const inZone = e.needle >= KNOT[0] && e.needle <= KNOT[1];
    const pulse = 0.5 + 0.5 * Math.sin(t * 18);
    const zg = ctx.createLinearGradient(0, by, 0, by + bh);
    zg.addColorStop(0, inZone ? '#8bf59e' : '#5fdc78');
    zg.addColorStop(1, inZone ? '#38c957' : '#2aa94a');
    rr(ctx, zx, by - 3, zw, bh + 6, 8);
    ctx.fillStyle = zg; ctx.fill();
    ctx.strokeStyle = '#1c7a36'; ctx.lineWidth = 2.5; ctx.stroke();
    if (inZone) {
      ctx.save();
      ctx.strokeStyle = `rgba(120,255,150,${0.4 + pulse * 0.5})`;
      ctx.lineWidth = 4;
      rr(ctx, zx - 4, by - 6, zw + 8, bh + 12, 10);
      ctx.stroke();
      ctx.restore();
    }
    drawKnot(ctx, bx + bw * 0.5, by + bh / 2, Math.min(bh * 0.44, 17), '#1c7a36');
    // 바늘
    const nx = bx + bw * clamp(e.needle, 0, 1);
    ctx.fillStyle = '#e63946';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nx, by - 10);
    ctx.lineTo(nx + 8, by - 22);
    ctx.lineTo(nx - 8, by - 22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b1d12';
    ctx.fillRect(nx - 2, by - 2, 4, bh + 4);

    // 지금!
    if (inZone) {
      txt(ctx, tr('enhNow'), midX, by + bh + 30, { size: 30 * Math.min(f, 1.15), bold: true, align: 'center', color: '#22a84a', stroke: '#fff', strokeW: 5 });
    } else {
      txt(ctx, tr('tapToContinue'), midX, by + bh + 30, { size: 12 * f, align: 'center', color: 'rgba(120,95,65,0.7)' });
    }
    txt(ctx, `${tr('shopRopeChance', { p: Math.round((G.ropeChance() || 0) * 100) })}  (+15%)`, midX, cy + ch - 22 * f, { size: 11.5 * f, align: 'center', color: '#8a6a45' });
  } else {
    // 결과
    const res = e.result;
    const pal = res === 'fail' ? { main: '#c0392b', bg: '#ffe3df' } : res === 'big' ? { main: '#e07a0c', bg: '#fff3c4' } : { main: '#1f8a3d', bg: '#e2f8e7' };
    ctx.save();
    ctx.fillStyle = pal.bg;
    rr(ctx, cx + 14, cy + 14, cw - 28, ch - 28, 16); ctx.fill();
    ctx.restore();
    const title = res === 'fail' ? tr('enhFailTitle') : res === 'big' ? tr('enhBigTitle') : tr('enhOkTitle');
    txt(ctx, title, midX, cy + ch * 0.2, { size: 27 * Math.min(f, 1.2), bold: true, align: 'center', color: pal.main, stroke: '#fff', strokeW: 6 });
    const desc = res === 'fail' ? tr('enhFailDesc')
      : res === 'big' ? tr('enhBigDesc', { a: e.from, b: e.from + e.gain })
        : tr('enhOkDesc', { a: e.from, b: e.from + e.gain });
    txt(ctx, desc, midX, cy + ch * 0.34, { size: 15 * f, bold: true, align: 'center', color: '#4a2f14' });

    if (res === 'fail') {
      txt(ctx, tr('enhRefund', { n: e.refund }), midX, cy + ch * 0.44, { size: 14 * f, bold: true, align: 'center', color: '#b0630c' });
    } else {
      // 로프 미리보기
      drawRopeGraphic(ctx, midX, cy + ch * 0.44, cw * 0.4, G.rope, t, 20 * Math.min(f, 1.15));
    }
    const hitTxt = e.hit ? tr('enhHit') : tr('enhMiss');
    txt(ctx, hitTxt, midX, cy + ch * 0.58, { size: 12.5 * f, bold: true, align: 'center', color: e.hit ? '#1f8a3d' : '#8a7a6a' });
    txt(ctx, `${tr('shopRopeChance', { p: Math.round(e.chance * 100) })}  ·  ${tr('shopRopeLv', { n: G.rope })}`, midX, cy + ch * 0.66, { size: 12 * f, align: 'center', color: '#7a5a35' });

    const bh = Math.max(42, 48 * Math.min(f, 1.15));
    const bw = cw - 64;
    button(ctx, regions, ui, 'enhance.ok', cx + 32, cy + ch - bh - 24, bw, bh, tr('enhOk'), { style: res === 'fail' ? 'gray' : 'green', size: 20 * Math.min(f, 1.15) });
  }
}
