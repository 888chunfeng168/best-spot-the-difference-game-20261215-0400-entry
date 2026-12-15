// paint-kit.js — small canvas brushes shared by every scene painter.
// All art in Second Look is drawn with these primitives; there are no image files.

export const PANEL_W = 590;
export const PANEL_H = 540;

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function strokePath(ctx, points, width, color, close = false) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  if (close) ctx.closePath();
  ctx.stroke();
}

// A deterministic pseudo-random stream so both twins (and every repaint) agree.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function cloud(ctx, x, y, scale, color) {
  ellipse(ctx, x, y, 46 * scale, 17 * scale, color);
  ellipse(ctx, x - 30 * scale, y + 5 * scale, 30 * scale, 13 * scale, color);
  ellipse(ctx, x + 32 * scale, y + 5 * scale, 32 * scale, 14 * scale, color);
  ellipse(ctx, x + 2 * scale, y - 12 * scale, 28 * scale, 15 * scale, color);
}

export function gull(ctx, x, y, scale, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.4 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 11 * scale, y, 11 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 11 * scale, y, 11 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
}

export function pineTree(ctx, x, y, h, dark, light) {
  rect(ctx, x - 4, y - h * 0.16, 8, h * 0.16, '#5d4028');
  const tiers = 3;
  for (let i = 0; i < tiers; i++) {
    const w = h * (0.52 - i * 0.11);
    const baseY = y - h * 0.1 - i * h * 0.27;
    poly(ctx, [[x - w / 2, baseY], [x + w / 2, baseY], [x, baseY - h * 0.42]], i % 2 ? light : dark);
  }
}

export function roundTree(ctx, x, y, r, trunkH, greens) {
  rect(ctx, x - 5, y - trunkH, 10, trunkH, '#6b4a2c');
  strokeLine(ctx, x, y - trunkH + 8, x - r * 0.55, y - trunkH - r * 0.4, 6, '#6b4a2c');
  strokeLine(ctx, x, y - trunkH + 4, x + r * 0.5, y - trunkH - r * 0.45, 6, '#6b4a2c');
  circle(ctx, x, y - trunkH - r * 0.55, r, greens[0]);
  circle(ctx, x - r * 0.62, y - trunkH - r * 0.25, r * 0.66, greens[1]);
  circle(ctx, x + r * 0.62, y - trunkH - r * 0.28, r * 0.7, greens[2]);
  circle(ctx, x - r * 0.25, y - trunkH - r * 0.85, r * 0.55, greens[1]);
}

export function lampPost(ctx, x, y, h, lit, glowColor = '#ffd98a') {
  rect(ctx, x - 3, y - h, 6, h, '#2c3e46');
  rect(ctx, x - 11, y - 4, 22, 5, '#2c3e46');
  if (lit) {
    const g = ctx.createRadialGradient(x, y - h - 12, 2, x, y - h - 12, 44);
    g.addColorStop(0, 'rgba(255,217,138,.85)');
    g.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - h - 12, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  poly(ctx, [[x - 13, y - h - 22], [x + 13, y - h - 22], [x, y - h - 36]], '#2c3e46');
  roundRect(ctx, x - 10, y - h - 23, 20, 24, 4, lit ? glowColor : '#8fa5ab');
  strokePath(ctx, [[x - 10, y - h - 23], [x + 10, y - h - 23], [x + 10, y - h + 1], [x - 10, y - h + 1]], 2.5, '#2c3e46', true);
}

export function bunting(ctx, x1, y1, x2, y2, sag, colors, flipIndex = -1, flipColor = null) {
  const n = 9;
  ctx.strokeStyle = 'rgba(40,30,20,.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    const color = i === flipIndex && flipColor ? flipColor : colors[i % colors.length];
    poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], color);
  }
}

export function windowPane(ctx, x, y, w, h, lit, frame = '#4a3626') {
  rect(ctx, x - 2, y - 2, w + 4, h + 4, frame);
  rect(ctx, x, y, w, h, lit ? '#ffd98a' : '#33525f');
  strokeLine(ctx, x + w / 2, y, x + w / 2, y + h, 2, frame);
  strokeLine(ctx, x, y + h / 2, x + w, y + h / 2, 2, frame);
  if (lit) {
    ctx.fillStyle = 'rgba(255,190,90,.35)';
    ctx.fillRect(x, y, w, h * 0.45);
  }
}

export function starField(ctx, seed, count, maxY, color = '#ffffff') {
  const rand = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * maxY;
    const r = 0.8 + rand() * 1.9;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    circle(ctx, x, y, r, color);
    if (r > 2.2) {
      strokeLine(ctx, x - r * 3, y, x + r * 3, y, 1, color);
      strokeLine(ctx, x, y - r * 3, x, y + r * 3, 1, color);
    }
  }
  ctx.globalAlpha = 1;
}

// A five-pointed star centred at (x, y), for signs and badges.
export function star(ctx, x, y, outerR, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? outerR * 0.46 : outerR;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function flowerPatch(ctx, seed, x, y, w, colors, count = 26) {
  const rand = seeded(seed);
  for (let i = 0; i < count; i++) {
    const fx = x + rand() * w;
    const fy = y + rand() * 16;
    strokeLine(ctx, fx, fy + 8, fx, fy, 1.6, '#3e7d3a');
    circle(ctx, fx, fy - 2, 3.4, colors[Math.floor(rand() * colors.length)]);
    circle(ctx, fx, fy - 2, 1.3, '#fff3c4');
  }
}

// A soft darkened edge so each painting sits in its gilt frame like a print.
export function vignette(ctx, strength = 0.16) {
  const g = ctx.createRadialGradient(
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42,
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.86,
  );
  g.addColorStop(0, 'rgba(10,20,28,0)');
  g.addColorStop(1, `rgba(10,20,28,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// Deterministic paper-grain speckle over a region, same on both twins.
export function speckle(ctx, seed, x, y, w, h, count, color, alpha = 0.14) {
  const rand = seeded(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    circle(ctx, x + rand() * w, y + rand() * h, 0.8 + rand() * 1.7, color);
  }
  ctx.restore();
}

export function catSilhouette(ctx, x, y, scale, color, tailUp = true, eyesOpen = false) {
  // A sitting cat, drawn from ellipses; tail direction is a classic hiding place.
  ellipse(ctx, x, y, 26 * scale, 20 * scale, color);
  circle(ctx, x - 14 * scale, y - 24 * scale, 15 * scale, color);
  poly(ctx, [[x - 26 * scale, y - 32 * scale], [x - 22 * scale, y - 48 * scale], [x - 12 * scale, y - 36 * scale]], color);
  poly(ctx, [[x - 10 * scale, y - 37 * scale], [x - 2 * scale, y - 50 * scale], [x + 1 * scale, y - 34 * scale]], color);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (tailUp) {
    ctx.moveTo(x + 22 * scale, y + 8 * scale);
    ctx.quadraticCurveTo(x + 44 * scale, y + 2 * scale, x + 40 * scale, y - 30 * scale);
  } else {
    ctx.moveTo(x + 22 * scale, y + 10 * scale);
    ctx.quadraticCurveTo(x + 46 * scale, y + 16 * scale, x + 52 * scale, y + 2 * scale);
  }
  ctx.stroke();
  if (eyesOpen) {
    circle(ctx, x - 19 * scale, y - 25 * scale, 2.2 * scale, '#ffe9a8');
    circle(ctx, x - 8 * scale, y - 25 * scale, 2.2 * scale, '#ffe9a8');
  } else {
    strokeLine(ctx, x - 22 * scale, y - 25 * scale, x - 15 * scale, y - 25 * scale, 1.8 * scale, 'rgba(0,0,0,.45)');
    strokeLine(ctx, x - 11 * scale, y - 25 * scale, x - 4 * scale, y - 25 * scale, 1.8 * scale, 'rgba(0,0,0,.45)');
  }
}
