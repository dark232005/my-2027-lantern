/* ============================================================
   High-Res 1080×1920 PNG Keepsake Card Generator
   Creates a gorgeous Instagram Story-ready poster with the
   midnight indigo sky, stars, lantern, wishes, promises,
   3 mini polaroids, and golden signature!
   ============================================================ */

import { VIBE_PRESETS } from './data.js';

function loadImg(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy + lineH;
}

export async function downloadKeepsakeCard(data) {
  const W = 1080;
  const H = 1920;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Deep cosmic sky gradient
  const bg = ctx.createRadialGradient(W / 2, H * 0.42, 80, W / 2, H * 0.45, H * 0.72);
  bg.addColorStop(0, '#4f297a');
  bg.addColorStop(0.45, '#281349');
  bg.addColorStop(1, '#0b0417');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Twinkling stars
  for (let i = 0; i < 120; i++) {
    const x = (i * 197 + 83) % W;
    const y = (i * 293 + 57) % H;
    const r = (i % 4) * 1.1 + 1;
    ctx.fillStyle = i % 3 === 0 ? '#ffe8a8' : '#ffffff';
    ctx.globalAlpha = 0.25 + (i % 5) * 0.14;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Header glowing lantern
  ctx.save();
  ctx.translate(W / 2, 230);
  const halo = ctx.createRadialGradient(0, 0, 10, 0, 0, 160);
  halo.addColorStop(0, 'rgba(255, 206, 110, 0.55)');
  halo.addColorStop(1, 'rgba(255, 206, 110, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 160, 0, Math.PI * 2);
  ctx.fill();

  const lg = ctx.createLinearGradient(-56, -75, 56, 75);
  lg.addColorStop(0, '#f6c36c');
  lg.addColorStop(0.5, '#fde4a2');
  lg.addColorStop(1, '#e89545');
  ctx.fillStyle = lg;
  drawRoundedRect(ctx, -56, -76, 112, 142, 22);
  ctx.fill();
  ctx.fillStyle = '#bc613d';
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.bezierCurveTo(-36, -8, -24, -46, 0, -20);
  ctx.bezierCurveTo(24, -46, 36, -8, 0, 18);
  ctx.fill();
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  ctx.ellipse(0, 66, 36, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const preset = VIBE_PRESETS[data.vibe] || VIBE_PRESETS.romantic;
  const to = data.recipient || 'You';
  const from = data.sender || 'Me';

  // From eyebrow
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2cf7e';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText(`FROM ${from.toUpperCase()}`, W / 2, 415);

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 84px system-ui, sans-serif';
  ctx.fillText('Happy New Year,', W / 2, 520);

  // Italic golden name
  ctx.fillStyle = '#f4d587';
  ctx.font = 'italic 600 108px Georgia, serif';
  ctx.fillText(to, W / 2, 640);

  // Subtle divider
  ctx.strokeStyle = 'rgba(244, 213, 135, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, 700);
  ctx.lineTo(W / 2 + 140, 700);
  ctx.stroke();

  // Wishes
  ctx.fillStyle = '#f2cf7e';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText('MY WISHES FOR 2027', W / 2, 770);

  ctx.fillStyle = '#fff6de';
  ctx.font = '600 36px system-ui, sans-serif';
  let y = 835;
  (data.wishes || []).slice(0, 3).forEach((w) => {
    y = wrapText(ctx, `✦  ${w}`, W / 2, y, 860, 52) + 8;
  });

  // Promises
  ctx.fillStyle = '#f2cf7e';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText('MY PROMISES TO YOU', W / 2, y + 48);

  ctx.fillStyle = '#ebd7ff';
  ctx.font = 'italic 500 36px Georgia, serif';
  y += 110;
  (data.promises || []).slice(0, 3).forEach((p) => {
    y = wrapText(ctx, p, W / 2, y, 860, 50) + 12;
  });

  // Polaroids if photos exist
  const photos = (data.photos || []).slice(0, 3);
  if (photos.length > 0) {
    const imgs = await Promise.all(photos.map(loadImg));
    const layouts = {
      1: [{ x: W / 2, angle: -0.04 }],
      2: [{ x: W / 2 - 150, angle: -0.08 }, { x: W / 2 + 150, angle: 0.08 }],
      3: [{ x: W / 2 - 265, angle: -0.1 }, { x: W / 2, angle: 0.03 }, { x: W / 2 + 265, angle: 0.1 }],
    };
    const pts = layouts[photos.length] || layouts[3];
    const py = 1435;
    imgs.forEach((im, idx) => {
      if (!im || !pts[idx]) return;
      ctx.save();
      ctx.translate(pts[idx].x, py);
      ctx.rotate(pts[idx].angle);
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 32;
      ctx.fillStyle = '#fbf6ea';
      drawRoundedRect(ctx, -125, -135, 250, 290, 10);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.drawImage(im, -110, -120, 220, 220);
      ctx.restore();
    });
  }

  // Closing line & signature
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px system-ui, sans-serif';
  ctx.fillText('You are my 2027.', W / 2, 1690);
  ctx.fillStyle = '#f4d587';
  ctx.font = 'italic 600 48px Georgia, serif';
  ctx.fillText(preset.finaleGold, W / 2, 1752);

  ctx.fillStyle = 'rgba(244, 213, 135, 0.9)';
  ctx.font = 'italic 500 42px Georgia, serif';
  ctx.fillText(`— ${from}`, W / 2, 1824);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText('Crafted by Xevora Digital · xevoradigital.online', W / 2, 1882);

  // Trigger download
  const link = document.createElement('a');
  const safeName = to.replace(/[^a-z0-9]/gi, '_').toLowerCase() || '2027';
  link.download = `happy-new-year-2027-${safeName}.png`;
  link.href = c.toDataURL('image/png');
  link.click();
}
