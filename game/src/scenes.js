// scenes.js — the four hand-painted Twinlight Gallery scenes.
// Each painter draws the same picture twice; when `alt` is true it quietly
// changes exactly the spots listed in that scene's `diffs` (x, y, radius).
// Difference kinds mix colour swaps, missing or extra objects, moves,
// resizes, pattern changes and flips, so no single scanning trick wins.

import {
  PANEL_W, PANEL_H, skyGradient, circle, ellipse, rect, roundRect, poly,
  strokeLine, strokePath, seeded, cloud, gull, pineTree, roundTree,
  lampPost, bunting, windowPane, starField, flowerPatch, catSilhouette,
  vignette, speckle, star,
} from './paint-kit.js';

/* ================= Scene 1: Harbor Dawn (8 differences) ================= */

function paintHarbor(ctx, alt) {
  skyGradient(ctx, [[0, '#7fb6d9'], [0.42, '#cfe3e2'], [0.62, '#f7d9a8'], [1, '#f2b98a']]);
  // Sun: gold and full in the original, smaller and coral in the twin.
  const sunR = alt ? 27 : 39;
  const glow = ctx.createRadialGradient(105, 102, 4, 105, 102, 95);
  glow.addColorStop(0, alt ? 'rgba(255,130,90,.75)' : 'rgba(255,214,120,.8)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(105, 102, 95, 0, Math.PI * 2); ctx.fill();
  circle(ctx, 105, 102, sunR, alt ? '#ff7a59' : '#ffcf5c');
  circle(ctx, 105, 102, sunR * 0.78, alt ? '#ff9671' : '#ffe08a');

  cloud(ctx, 255, 70, 0.9, 'rgba(255,250,238,.92)');
  cloud(ctx, 430, 52, 0.7, 'rgba(255,246,230,.85)');
  cloud(ctx, 150, 168, 0.62, 'rgba(255,244,226,.75)');
  gull(ctx, 292, 118, 1, '#33525f');
  if (!alt) gull(ctx, 340, 78, 1.15, '#33525f'); // one gull vanishes
  gull(ctx, 392, 132, 0.85, '#3d6070');
  gull(ctx, 228, 150, 0.7, '#3d6070');

  // Far headland and sea.
  poly(ctx, [[0, 318], [120, 268], [250, 300], [330, 322], [330, 352], [0, 352]], '#6d93a0');
  poly(ctx, [[380, 330], [470, 292], [590, 318], [590, 356], [380, 356]], '#5d8696');
  const sea = ctx.createLinearGradient(0, 338, 0, 478);
  sea.addColorStop(0, '#3f8ea6'); sea.addColorStop(1, '#1f5f7d');
  ctx.fillStyle = sea; ctx.fillRect(0, 338, PANEL_W, 142);
  const rand = seeded(41);
  for (let i = 0; i < 70; i++) {
    const x = rand() * PANEL_W, y = 348 + rand() * 122, w = 12 + rand() * 30;
    ctx.globalAlpha = 0.16 + rand() * 0.3;
    strokeLine(ctx, x, y, x + w, y, 2.4, rand() > 0.75 ? '#ffd98a' : '#cfeef2');
  }
  ctx.globalAlpha = 1;
  // Sun glitter path.
  for (let i = 0; i < 16; i++) {
    const y = 352 + i * 7.5;
    strokeLine(ctx, 78 + (i % 3) * 14, y, 132 - (i % 4) * 9, y, 3, 'rgba(255,205,110,.55)');
  }

  // Shore houses, left.
  const houses = [
    [18, 258, 62, 84, '#e8e0cc', '#b5503c'], [84, 244, 58, 98, '#f2c96b', '#8a5a34'],
    [146, 262, 66, 80, '#a8c8bc', '#5d7d6a'], [216, 252, 54, 90, '#e5a58c', '#96503e'],
  ];
  for (const [x, y, w, h, wall, roof] of houses) {
    rect(ctx, x, y, w, h, wall);
    poly(ctx, [[x - 5, y], [x + w + 5, y], [x + w / 2, y - 30]], roof);
    windowPane(ctx, x + 9, y + 16, 15, 20, true);
    windowPane(ctx, x + w - 24, y + 16, 15, 20, false);
    roundRect(ctx, x + w / 2 - 9, y + h - 34, 18, 34, 7, '#5d4028');
  }
  // The mint house gets a clean front with one round window: lit, or dark.
  rect(ctx, 146, 262, 66, 80, '#a8c8bc');
  poly(ctx, [[141, 262], [217, 262], [179, 232]], '#5d7d6a');
  circle(ctx, 179, 290, 16, '#4a3626');
  circle(ctx, 179, 290, 12.5, alt ? '#2c4a56' : '#ffd98a');
  strokeLine(ctx, 167, 290, 191, 290, 2.4, '#4a3626');
  strokeLine(ctx, 179, 278, 179, 302, 2.4, '#4a3626');
  roundRect(ctx, 170, 312, 18, 30, 7, '#5d4028');
  flowerPatch(ctx, 12, 148, 330, 60, ['#e87fb0', '#ffffff'], 12);

  // Lighthouse on its rock, right. One band changes colour in the twin.
  poly(ctx, [[452, 356], [560, 356], [538, 322], [476, 322]], '#5a6b72');
  poly(ctx, [[452, 356], [500, 356], [488, 330], [470, 330]], '#6d7f86');
  const bands = ['#e8e0cc', '#c84b3a', '#e8e0cc', '#c84b3a', '#e8e0cc'];
  for (let i = 0; i < 5; i++) {
    const yTop = 150 + i * 36, wTop = 30 + i * 3.4, wBot = 30 + (i + 1) * 3.4;
    const color = alt && i === 1 ? '#2a9d8f' : bands[i];
    poly(ctx, [[506 - wTop / 2, yTop], [506 + wTop / 2, yTop], [506 + wBot / 2, yTop + 36], [506 - wBot / 2, yTop + 36]], color);
  }
  windowPane(ctx, 498, 232, 15, 20, true, '#33525f');
  rect(ctx, 484, 138, 44, 13, '#33525f');
  roundRect(ctx, 490, 112, 32, 27, 4, '#ffd98a');
  strokePath(ctx, [[490, 112], [522, 112], [522, 139], [490, 139]], 3, '#33525f', true);
  poly(ctx, [[484, 112], [528, 112], [506, 88]], '#c84b3a');
  circle(ctx, 506, 84, 5, '#33525f');
  // Light beam sweeping left.
  ctx.globalAlpha = 0.16;
  poly(ctx, [[492, 118], [300, 176], [300, 214], [492, 134]], '#ffe9a8');
  ctx.globalAlpha = 1;

  // Fishing boat centre stage; its mast pennant is missing in the twin.
  ellipse(ctx, 300, 462, 86, 9, 'rgba(10,40,55,.35)');
  poly(ctx, [[232, 424], [372, 424], [348, 458], [256, 458]], '#8a4a34');
  poly(ctx, [[232, 424], [372, 424], [364, 438], [240, 438]], '#c86b4a');
  rect(ctx, 282, 402, 44, 24, '#e8e0cc');
  windowPane(ctx, 292, 407, 14, 14, true, '#33525f');
  strokeLine(ctx, 302, 424, 302, 292, 5, '#5d4028');
  poly(ctx, [[306, 300], [306, 398], [356, 398]], '#f6ecd7');
  poly(ctx, [[298, 312], [298, 398], [258, 398]], '#e8d9b8');
  strokeLine(ctx, 306, 356, 338, 356, 5, '#c84b3a');
  if (!alt) poly(ctx, [[304, 292], [304, 310], [334, 301]], '#e23c2e');
  strokeLine(ctx, 302, 296, 240, 424, 1.8, 'rgba(60,40,20,.6)');
  strokeLine(ctx, 302, 296, 366, 424, 1.8, 'rgba(60,40,20,.6)');
  circle(ctx, 262, 446, 7, '#f6ecd7'); circle(ctx, 262, 446, 3.4, '#33525f');
  circle(ctx, 330, 446, 7, '#f6ecd7'); circle(ctx, 330, 446, 3.4, '#33525f');

  // Small rowboat, left water.
  poly(ctx, [[52, 420], [138, 420], [122, 440], [68, 440]], '#2a7d8f');
  rect(ctx, 52, 414, 86, 7, '#e8e0cc');
  strokeLine(ctx, 96, 414, 128, 392, 4, '#8a5a34');

  // Channel buoy: it has drifted right in the twin.
  const buoyX = alt ? 452 : 414;
  ellipse(ctx, buoyX, 470, 26, 5, 'rgba(10,40,55,.3)');
  poly(ctx, [[buoyX - 15, 468], [buoyX + 15, 468], [buoyX + 8, 438], [buoyX - 8, 438]], '#e23c2e');
  rect(ctx, buoyX - 11, 450, 22, 8, '#f6ecd7');
  circle(ctx, buoyX, 432, 6, '#ffd98a');

  // Dock foreground with planks, crates and lamps.
  rect(ctx, 0, 478, PANEL_W, 62, '#7a5a3c');
  for (let x = 0; x < PANEL_W; x += 46) strokeLine(ctx, x, 480, x - 12, 540, 3, 'rgba(60,38,18,.55)');
  strokeLine(ctx, 0, 478, PANEL_W, 478, 5, '#5d4028');
  lampPost(ctx, 36, 512, 118, false);
  lampPost(ctx, 556, 512, 118, false);
  // Bunting between the left lamp and a dock post; the middle flag swaps colour.
  rect(ctx, 292, 420, 7, 66, '#5d4028');
  bunting(ctx, 40, 402, 294, 426, 26, ['#e23c2e', '#f2c96b', '#2a9d8f', '#f6ecd7'], alt ? 4 : -1, '#7b5ea7');
  // Crates and barrels; an extra barrel appears in the twin.
  const crate = (x, y, s, c) => {
    rect(ctx, x, y, s, s, c);
    strokePath(ctx, [[x, y], [x + s, y], [x + s, y + s], [x, y + s]], 3, 'rgba(60,38,18,.7)', true);
    strokeLine(ctx, x, y, x + s, y + s, 2.4, 'rgba(60,38,18,.5)');
    strokeLine(ctx, x + s, y, x, y + s, 2.4, 'rgba(60,38,18,.5)');
  };
  crate(64, 492, 42, '#b9834f'); crate(108, 500, 34, '#a8743f'); crate(76, 458, 34, '#c4905a');
  const barrel = (x, y) => {
    roundRect(ctx, x, y, 30, 42, 9, '#8a5a34');
    strokeLine(ctx, x + 2, y + 11, x + 28, y + 11, 4, '#4a3626');
    strokeLine(ctx, x + 2, y + 31, x + 28, y + 31, 4, '#4a3626');
  };
  barrel(452, 494); barrel(486, 494);
  if (alt) barrel(150, 496);
  // Coiled rope and a resting gull on a bollard.
  ellipse(ctx, 392, 516, 30, 10, 'none');
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(392, 516, 30, 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(392, 514, 19, 6.5, 0, 0, Math.PI * 2); ctx.stroke();
  rect(ctx, 524, 500, 16, 30, '#33525f');
  ellipse(ctx, 532, 492, 17, 10, '#f6ecd7');
  circle(ctx, 546, 484, 8, '#f6ecd7');
  poly(ctx, [[552, 484], [564, 487], [552, 490]], '#e8a81c');
  circle(ctx, 548, 482, 1.8, '#10222b');
  speckle(ctx, 5, 0, 478, PANEL_W, 60, 90, '#3d2c1c', 0.16);
  vignette(ctx, 0.13);
}

/* ================= Scene 2: Alpine Village (9 differences) ================= */

function paintAlpine(ctx, alt) {
  skyGradient(ctx, [[0, '#8fc7e8'], [0.55, '#cfe8f2'], [1, '#eef6e9']]);
  circle(ctx, 516, 76, 30, '#ffdf7e');
  circle(ctx, 516, 76, 23, '#ffecb0');
  cloud(ctx, 120, 66, 0.85, 'rgba(255,255,255,.95)');
  cloud(ctx, 330, 46, 0.65, 'rgba(255,255,255,.9)');
  cloud(ctx, 452, 128, 0.55, 'rgba(255,255,255,.8)');

  // Peaks. The middle peak loses its snow cap in the twin.
  poly(ctx, [[-20, 300], [110, 110], [240, 300]], '#7d99ad');
  poly(ctx, [[78, 158], [110, 110], [144, 160], [126, 150], [110, 168], [94, 148]], '#ffffff');
  poly(ctx, [[150, 310], [300, 84], [450, 310]], '#68879e');
  if (!alt) poly(ctx, [[252, 158], [300, 84], [350, 160], [326, 146], [302, 172], [278, 144]], '#ffffff');
  else poly(ctx, [[276, 122], [300, 84], [326, 124], [310, 116], [298, 132], [288, 114]], '#e8f2f6');
  poly(ctx, [[380, 300], [492, 140], [610, 300]], '#7d99ad');
  poly(ctx, [[462, 182], [492, 140], [524, 184], [506, 172], [492, 190], [478, 170]], '#ffffff');
  // Cable-car wire across the peaks; the car is red and further along in the twin.
  strokeLine(ctx, 30, 196, 560, 150, 2.4, 'rgba(40,55,65,.75)');
  const carX = alt ? 398 : 356;
  const carY = 196 + (150 - 196) * ((carX - 30) / 530);
  strokeLine(ctx, carX, carY, carX, carY + 16, 3.4, '#33525f');
  roundRect(ctx, carX - 24, carY + 16, 48, 36, 7, alt ? '#c84b3a' : '#2a7d8f');
  rect(ctx, carX - 24, carY + 16, 48, 9, 'rgba(255,255,255,.35)');
  windowPane(ctx, carX - 17, carY + 28, 13, 15, false, '#22414e');
  windowPane(ctx, carX + 4, carY + 28, 13, 15, false, '#22414e');

  // Meadow and river.
  poly(ctx, [[0, 540], [0, 330], [180, 300], [420, 318], [590, 300], [590, 540]], '#7fb069');
  poly(ctx, [[0, 540], [0, 420], [220, 392], [590, 430], [590, 540]], '#679c52');
  poly(ctx, [[330, 540], [392, 452], [430, 420], [486, 540]], '#5db8d6');
  poly(ctx, [[356, 540], [404, 462], [428, 436], [458, 540]], '#8fd4ea');
  const rand = seeded(7);
  for (let i = 0; i < 26; i++) {
    const x = rand() * 560 + 8, y = 400 + rand() * 128;
    if (x > 330 && x < 490 && y > 440) continue;
    circle(ctx, x, y, 2.6, ['#ffffff', '#ffd98a', '#f2a7c3'][i % 3]);
  }

  // Pine forest edges; one tall pine is stunted in the twin.
  pineTree(ctx, 34, 386, 128, '#2e6b4f', '#3c8563');
  pineTree(ctx, 78, 396, alt ? 74 : 146, '#265c43', '#35785a');
  pineTree(ctx, 548, 392, 138, '#2e6b4f', '#3c8563');
  pineTree(ctx, 508, 404, 104, '#265c43', '#35785a');
  pineTree(ctx, 128, 372, 92, '#35785a', '#43916c');

  // Chalets. The middle chalet's shutters change colour; its smoke thins.
  const chalet = (x, y, w, h, wall, roof, shutter) => {
    rect(ctx, x, y, w, h, wall);
    poly(ctx, [[x - 12, y + 4], [x + w + 12, y + 4], [x + w / 2, y - 40]], roof);
    rect(ctx, x + w - 22, y - 34, 13, 26, '#8a7a6a');
    windowPane(ctx, x + 12, y + 18, 17, 22, true);
    rect(ctx, x + 4, y + 18, 7, 22, shutter); rect(ctx, x + 31, y + 18, 7, 22, shutter);
    windowPane(ctx, x + w - 30, y + 18, 17, 22, false);
    rect(ctx, x + w - 38, y + 18, 7, 22, shutter); rect(ctx, x + w - 12, y + 18, 7, 22, shutter);
    roundRect(ctx, x + w / 2 - 11, y + h - 40, 22, 40, 8, '#5d4028');
    rect(ctx, x + 6, y + h - 12, w - 12, 5, 'rgba(90,60,35,.5)');
  };
  chalet(150, 330, 104, 78, '#e8dcc0', '#8a4a34', '#3c7d5a');
  chalet(272, 318, 116, 88, '#f2e4c4', '#96503e', alt ? '#7b5ea7' : '#c84b3a');
  // Chimney smoke rings above the middle chalet: three, or two.
  const smoke = alt ? [[366, 262, 9], [378, 240, 12]] : [[366, 262, 9], [378, 240, 12], [394, 214, 15]];
  for (const [x, y, r] of smoke) {
    ctx.globalAlpha = 0.75;
    circle(ctx, x, y, r, '#ffffff');
    circle(ctx, x + r * 0.7, y + 3, r * 0.7, '#ffffff');
    ctx.globalAlpha = 1;
  }

  // Church with clock tower; the clock tells a different time in the twin.
  rect(ctx, 452, 336, 84, 70, '#f6ecd7');
  poly(ctx, [[444, 338], [544, 338], [494, 302]], '#7a4a3a');
  rect(ctx, 470, 238, 48, 104, '#efe2c8');
  poly(ctx, [[462, 240], [526, 240], [494, 182]], '#2a7d8f');
  circle(ctx, 494, 176, 5, '#d9a441');
  circle(ctx, 494, 272, 20, '#ffffff');
  ctx.strokeStyle = '#33525f'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(494, 272, 20, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    strokeLine(ctx, 494 + Math.cos(a) * 15.5, 272 + Math.sin(a) * 15.5, 494 + Math.cos(a) * 18, 272 + Math.sin(a) * 18, 2, '#33525f');
  }
  const hourA = alt ? -Math.PI / 2 + 2.4 : -Math.PI / 2 + 0.9;
  const minA = alt ? -Math.PI / 2 + 5.2 : -Math.PI / 2 + 3.6;
  strokeLine(ctx, 494, 272, 494 + Math.cos(hourA) * 10, 272 + Math.sin(hourA) * 10, 4, '#22333c');
  strokeLine(ctx, 494, 272, 494 + Math.cos(minA) * 15, 272 + Math.sin(minA) * 15, 3, '#22333c');
  windowPane(ctx, 484, 306, 20, 28, true, '#33525f');

  // Stone bridge over the river; its lantern is dark in the twin.
  poly(ctx, [[352, 470], [478, 470], [478, 492], [352, 492]], '#9a8d7c');
  poly(ctx, [[352, 470], [415, 446], [478, 470], [478, 480], [415, 458], [352, 480]], '#b0a28c');
  for (let x = 360; x < 472; x += 18) strokeLine(ctx, x, 474, x, 490, 2.4, 'rgba(70,58,44,.5)');
  lampPost(ctx, 415, 452, 52, !alt);

  // Sheep in the meadow; one is missing in the twin.
  const sheep = (x, y, s) => {
    ellipse(ctx, x, y, 24 * s, 16 * s, '#f8f4e8');
    circle(ctx, x - 14 * s, y - 8 * s, 11 * s, '#f8f4e8');
    circle(ctx, x + 12 * s, y - 9 * s, 12 * s, '#f8f4e8');
    circle(ctx, x + 2 * s, y - 13 * s, 11 * s, '#fffdf4');
    ellipse(ctx, x + 26 * s, y - 4 * s, 8 * s, 6.5 * s, '#4a4238');
    circle(ctx, x + 28 * s, y - 6 * s, 1.7 * s, '#ffffff');
    strokeLine(ctx, x - 12 * s, y + 13 * s, x - 12 * s, y + 24 * s, 4 * s, '#4a4238');
    strokeLine(ctx, x + 12 * s, y + 13 * s, x + 12 * s, y + 24 * s, 4 * s, '#4a4238');
  };
  sheep(96, 470, 1); sheep(176, 492, 0.85); sheep(258, 462, 0.95);
  if (!alt) sheep(196, 438, 0.7);
  // Signpost whose arrow points the other way in the twin.
  rect(ctx, 306, 448, 7, 56, '#6b4a2c');
  const dir = alt ? -1 : 1;
  poly(ctx, [[309, 448], [309 + dir * 52, 448], [309 + dir * 66, 458], [309 + dir * 52, 468], [309, 468]], '#c4905a');
  circle(ctx, 309, 458, 3.4, '#4a3626');
  flowerPatch(ctx, 99, 30, 512, 240, ['#f2a7c3', '#ffffff', '#ffd98a'], 30);
  flowerPatch(ctx, 55, 470, 508, 105, ['#c3a6e8', '#ffffff', '#f2a7c3'], 20);
  speckle(ctx, 9, 0, 400, PANEL_W, 140, 120, '#2e5c2e', 0.13);
  vignette(ctx, 0.12);
}

/* ================= Scene 3: The Glasshouse (9 differences) ================= */

function paintGlasshouse(ctx, alt) {
  skyGradient(ctx, [[0, '#bfe3d8'], [0.6, '#e6f0d8'], [1, '#f2e8c8']]);
  // Glass dome ribs and panes.
  for (let i = 0; i <= 6; i++) {
    const x = 30 + i * 88;
    ctx.strokeStyle = 'rgba(70,120,110,.4)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, 420);
    ctx.quadraticCurveTo(295 + (x - 295) * 0.55, 40, 295 + (x - 295) * 0.16, -10);
    ctx.stroke();
  }
  for (const y of [90, 180, 270, 360]) {
    ctx.strokeStyle = 'rgba(70,120,110,.3)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y + 26);
    ctx.quadraticCurveTo(295, y - 34, 590, y + 26);
    ctx.stroke();
  }
  circle(ctx, 295, 66, 26, 'rgba(255,236,170,.9)');
  // Tiled floor in perspective.
  poly(ctx, [[0, 540], [0, 428], [590, 428], [590, 540]], '#d8c9a3');
  for (let i = 0; i <= 8; i++) strokeLine(ctx, i * 74, 540, 150 + i * 37, 428, 2.4, 'rgba(140,115,75,.55)');
  for (const y of [452, 480, 512]) strokeLine(ctx, 0, y, 590, y, 2.4, 'rgba(140,115,75,.45)');
  ellipse(ctx, 295, 500, 190, 26, 'rgba(120,95,55,.18)');

  // Hanging lanterns; the right one is unlit in the twin.
  const lantern = (x, y, lit) => {
    strokeLine(ctx, x, y - 78, x, y - 20, 2.4, 'rgba(60,70,60,.7)');
    if (lit) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, 52);
      g.addColorStop(0, 'rgba(255,214,130,.8)'); g.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 52, 0, Math.PI * 2); ctx.fill();
    }
    ellipse(ctx, x, y, 19, 24, lit ? '#ffb84d' : '#9db8ad');
    for (const dx of [-12, -6, 0, 6, 12]) {
      ctx.strokeStyle = 'rgba(150,90,30,.55)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(x, y, Math.abs(dx) + 2, 24, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, x - 8, y - 29, 16, 6, '#7a4a2a');
    strokeLine(ctx, x, y + 24, x, y + 38, 3, '#c84b3a');
    circle(ctx, x, y + 42, 4, '#c84b3a');
  };
  lantern(120, 150, true);
  lantern(295, 118, true);
  lantern(472, 150, !alt);

  // Giant leaves framing the sides; one monstera leaf is gone in the twin.
  const bigLeaf = (x, y, len, angle, color) => {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.55, -len * 0.34, len, 0);
    ctx.quadraticCurveTo(len * 0.55, len * 0.34, 0, 0);
    ctx.fill();
    strokeLine(ctx, 4, 0, len - 6, 0, 2.6, 'rgba(20,70,40,.5)');
    for (let i = 1; i <= 4; i++) {
      const lx = (len / 5) * i;
      strokeLine(ctx, lx, 0, lx + 12, -len * 0.16, 1.8, 'rgba(20,70,40,.4)');
      strokeLine(ctx, lx, 0, lx + 12, len * 0.16, 1.8, 'rgba(20,70,40,.4)');
    }
    ctx.restore();
  };
  bigLeaf(6, 330, 150, -0.5, '#2e7d52');
  bigLeaf(2, 410, 165, -0.12, '#35915f');
  bigLeaf(18, 262, 118, -0.95, '#27704a');
  bigLeaf(584, 330, 150, Math.PI + 0.5, '#2e7d52');
  if (!alt) bigLeaf(588, 408, 168, Math.PI + 0.1, '#35915f');
  bigLeaf(572, 258, 118, Math.PI + 0.95, '#27704a');
  // Pots under the framing plants; the left pot's stripe changes colour.
  const pot = (x, y, w, stripe) => {
    poly(ctx, [[x, y], [x + w, y], [x + w - 12, y + 62], [x + 12, y + 62]], '#b56545');
    rect(ctx, x - 4, y - 10, w + 8, 14, '#c97452');
    rect(ctx, x + 6, y + 24, w - 12, 10, stripe);
  };
  pot(28, 452, 96, alt ? '#2a9d8f' : '#f2c96b');
  pot(466, 452, 96, '#f2c96b');

  // Fountain centre; the top orb changes colour and one arc of water stops.
  ellipse(ctx, 295, 472, 118, 24, '#8fb8ad');
  ellipse(ctx, 295, 464, 118, 24, '#a8cec2');
  ellipse(ctx, 295, 462, 100, 18, '#7fd4e8');
  poly(ctx, [[278, 462], [312, 462], [304, 398], [286, 398]], '#9db8ad');
  ellipse(ctx, 295, 398, 52, 13, '#a8cec2');
  ellipse(ctx, 295, 394, 42, 10, '#7fd4e8');
  rect(ctx, 289, 356, 12, 36, '#9db8ad');
  circle(ctx, 295, 344, 15, alt ? '#7b5ea7' : '#e8a81c');
  circle(ctx, 290, 339, 5, 'rgba(255,255,255,.65)');
  ctx.strokeStyle = 'rgba(90,190,220,.85)';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  const arc = (dir) => {
    ctx.beginPath();
    ctx.moveTo(295, 352);
    ctx.quadraticCurveTo(295 + dir * 52, 368, 295 + dir * 74, 452);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(295, 388);
    ctx.quadraticCurveTo(295 + dir * 38, 402, 295 + dir * 52, 456);
    ctx.stroke();
  };
  arc(-1);
  if (!alt) arc(1);
  for (const [x, y] of [[222, 456], [368, 456], [252, 466], [340, 466]]) {
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(x, y, 13, 4, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // Ferns in small pots along the back wall, behind table and bench.
  for (const x of [168, 238, 356, 424]) {
    pot(x - 20, 424, 40, '#a8cec2');
    for (let i = -2; i <= 2; i++) bigLeaf(x, 422, 48, -Math.PI / 2 + i * 0.42, i % 2 ? '#35915f' : '#2e7d52');
  }

  // Orchid table left; the tall orchid's blooms change colour.
  rect(ctx, 128, 402, 118, 10, '#7a5a3c');
  rect(ctx, 138, 412, 9, 52, '#6b4a2c'); rect(ctx, 228, 412, 9, 52, '#6b4a2c');
  const orchid = (x, y, bloom) => {
    poly(ctx, [[x - 17, y], [x + 17, y], [x + 12, y + 26], [x - 12, y + 26]], '#e8e0cc');
    bigLeaf(x - 4, y - 2, 40, -2.5, '#35915f');
    bigLeaf(x + 4, y - 2, 40, -0.6, '#2e7d52');
    ctx.strokeStyle = '#3c7d5a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.quadraticCurveTo(x + 4, y - 44, x + 16, y - 62); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const bx = x + 8 + i * 9, by = y - 52 - i * 7;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ellipse(ctx, bx + Math.cos(a) * 6, by + Math.sin(a) * 6, 6.5, 4.6, bloom, a);
      }
      circle(ctx, bx, by, 3, '#fff3c4');
    }
  };
  orchid(162, 376, alt ? '#f6f0e6' : '#e87fb0');
  orchid(216, 382, '#b48ce0');
  // Watering can beside the table; it has been moved in the twin.
  const canX = alt ? 128 : 96;
  roundRect(ctx, canX, 478, 44, 34, 8, '#2a9d8f');
  poly(ctx, [[canX + 40, 486], [canX + 68, 468], [canX + 74, 478], [canX + 44, 498]], '#2a9d8f');
  circle(ctx, canX + 72, 472, 8, '#238276');
  ctx.strokeStyle = '#238276'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(canX + 8, 492, 15, Math.PI * 0.5, Math.PI * 1.6); ctx.stroke();

  // Bench right with a sleeping cat; its tail curls the other way in the twin.
  rect(ctx, 392, 428, 128, 11, '#8a5a34');
  rect(ctx, 402, 439, 10, 34, '#6b4a2c'); rect(ctx, 500, 439, 10, 34, '#6b4a2c');
  rect(ctx, 392, 392, 128, 9, '#9a6a3e');
  rect(ctx, 398, 401, 8, 28, '#6b4a2c'); rect(ctx, 506, 401, 8, 28, '#6b4a2c');
  roundRect(ctx, 404, 410, 104, 19, 8, '#c84b3a');
  catSilhouette(ctx, 448, 404, 0.95, '#4a4238', !alt, false);
  // Sign by the bench pointing back toward the fountain (same in both twins).
  rect(ctx, 540, 448, 6, 52, '#6b4a2c');
  poly(ctx, [[543, 448], [503, 448], [491, 457], [503, 466], [543, 466]], '#e8dcc0');
  circle(ctx, 543, 457, 3, '#6b4a2c');

  // Butterflies; the big one changes colour in the twin.
  const butterfly = (x, y, s, color, tilt) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    ellipse(ctx, -13 * s, -8 * s, 14 * s, 9 * s, color, -0.6);
    ellipse(ctx, 13 * s, -8 * s, 14 * s, 9 * s, color, 0.6);
    ellipse(ctx, -11 * s, 8 * s, 11 * s, 7.5 * s, color, 0.55);
    ellipse(ctx, 11 * s, 8 * s, 11 * s, 7.5 * s, color, -0.55);
    circle(ctx, -13 * s, -8 * s, 3.4 * s, 'rgba(255,255,255,.75)');
    circle(ctx, 13 * s, -8 * s, 3.4 * s, 'rgba(255,255,255,.75)');
    ellipse(ctx, 0, 0, 3.4 * s, 13 * s, '#3d2c1c');
    strokeLine(ctx, 0, -11 * s, -8 * s, -20 * s, 1.8 * s, '#3d2c1c');
    strokeLine(ctx, 0, -11 * s, 8 * s, -20 * s, 1.8 * s, '#3d2c1c');
    ctx.restore();
  };
  butterfly(196, 208, 1.25, alt ? '#5b8fe0' : '#f28c3c', -0.18);
  butterfly(402, 252, 0.9, '#e87fb0', 0.22);
  butterfly(330, 176, 0.7, '#b48ce0', 0.1);
  vignette(ctx, 0.1);
}

/* ================= Scene 4: Night Market (10 differences) ================= */

function paintNightMarket(ctx, alt) {
  skyGradient(ctx, [[0, '#141c3d'], [0.55, '#2b2f57'], [1, '#4a3560']]);
  starField(ctx, 1234, 110, 300);
  // Moon: full crescent opening right, or flipped in the twin.
  circle(ctx, 512, 84, 34, '#f6ecd7');
  circle(ctx, 512 + (alt ? -15 : 15), 76, 29, '#1d2447');
  circle(ctx, 498, 96, 4, 'rgba(180,165,130,.5)');
  // Observatory dome behind the stalls; its telescope tilts the other way.
  rect(ctx, 36, 268, 128, 92, '#3d4468');
  ctx.fillStyle = '#565e8a';
  ctx.beginPath(); ctx.arc(100, 268, 64, Math.PI, 0); ctx.fill();
  poly(ctx, [[92, 268], [108, 268], [132, 196], [118, 190]], '#2c3352');
  ctx.save();
  ctx.translate(122, 196);
  ctx.rotate(alt ? 0.5 : -0.62);
  roundRect(ctx, -8, -52, 16, 62, 6, '#d9a441');
  rect(ctx, -11, -58, 22, 12, '#b9832f');
  ctx.restore();
  windowPane(ctx, 56, 296, 20, 26, true, '#232a4a');
  windowPane(ctx, 118, 296, 20, 26, false, '#232a4a');

  // Rooftop silhouettes.
  poly(ctx, [[190, 330], [190, 262], [250, 232], [310, 262], [310, 330]], '#2c3352');
  poly(ctx, [[330, 330], [330, 276], [392, 248], [454, 276], [454, 330]], '#262d4c');
  for (const [x, y, lit] of [[214, 282, 1], [252, 282, 0], [214, 306, 0], [356, 292, 1], [402, 292, 1], [402, 314, 0]]) {
    windowPane(ctx, x, y, 17, 20, !!lit, '#1a2040');
  }

  // String lights across the square; one bulb changes colour in the twin.
  const bulbColors = ['#ffb84d', '#ff6b5e', '#35c4b5', '#f2c96b', '#e87fb0'];
  const strings = [[8, 168, 300, 128, 44], [290, 128, 584, 176, 46]];
  let bulbIndex = 0;
  for (const [x1, y1, x2, y2, sag] of strings) {
    ctx.strokeStyle = 'rgba(10,12,30,.8)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
      const special = bulbIndex === 13;
      const color = special && alt ? '#5b8fe0' : bulbColors[bulbIndex % bulbColors.length];
      const g = ctx.createRadialGradient(x, y + 13, 1, x, y + 13, 24);
      g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.5; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y + 13, 24, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      strokeLine(ctx, x, y, x, y + 6, 2.4, '#141a33');
      ellipse(ctx, x, y + 14, 7.5, 9.5, color);
      bulbIndex++;
    }
  }

  // Ground: cobbles with warm pools of light.
  rect(ctx, 0, 452, PANEL_W, 88, '#33304e');
  const rand = seeded(31);
  for (let i = 0; i < 46; i++) {
    ellipse(ctx, rand() * PANEL_W, 462 + rand() * 70, 16 + rand() * 16, 5 + rand() * 3, 'rgba(255,255,255,.06)');
  }
  ellipse(ctx, 150, 500, 130, 20, 'rgba(255,170,80,.14)');
  ellipse(ctx, 440, 504, 140, 20, 'rgba(255,170,80,.14)');

  // Left stall: fruit. Its awning stripe and the pyramid's top fruit change.
  const stall = (x, w, awningA, awningB, flipStripe) => {
    rect(ctx, x + 8, 356, 9, 108, '#5d4028');
    rect(ctx, x + w - 17, 356, 9, 108, '#5d4028');
    for (let i = 0; i < 7; i++) {
      const sx = x - 8 + i * ((w + 16) / 7);
      const base = i % 2 ? awningB : awningA;
      const color = i === flipStripe ? (i % 2 ? awningA : awningB) : base;
      poly(ctx, [[sx, 356], [sx + (w + 16) / 7, 356], [sx + (w + 16) / 7 - 12, 314], [sx + 12, 314]], color);
      ellipse(ctx, sx + (w + 16) / 14, 358, (w + 16) / 14, 8, color);
    }
    rect(ctx, x, 430, w, 14, '#7a5a3c');
    rect(ctx, x + 4, 444, w - 8, 30, '#5d4028');
  };
  stall(38, 212, '#c84b3a', '#f6ecd7', alt ? 3 : -1);
  // Fruit pyramids and crates.
  const fruitPile = (x, y, color, topColor) => {
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 4 - row; i++) {
        circle(ctx, x + i * 21 + row * 10.5, y - row * 17, 11, row === 2 ? topColor : color);
        circle(ctx, x + i * 21 + row * 10.5 - 3, y - row * 17 - 4, 3, 'rgba(255,255,255,.5)');
      }
    }
  };
  fruitPile(66, 420, '#f28c3c', alt ? '#a8d84d' : '#f28c3c');
  fruitPile(158, 420, '#c84b3a', '#c84b3a');
  circle(ctx, 126, 424, 10, '#f2c96b'); circle(ctx, 146, 424, 10, '#f2c96b');
  // Hanging sign over the fruit stall: a star, or a crescent in the twin.
  strokeLine(ctx, 144, 360, 144, 374, 2.6, '#141a33');
  roundRect(ctx, 118, 374, 52, 40, 7, '#3d2c1c');
  strokePath(ctx, [[118, 374], [170, 374], [170, 414], [118, 414]], 2.6, '#d9a441', true);
  if (!alt) {
    star(ctx, 144, 394, 14, '#f2c96b');
  } else {
    circle(ctx, 144, 394, 13, '#f2c96b');
    circle(ctx, 150, 390, 11, '#3d2c1c');
  }

  // Right stall: noodle cart. Steam curls and a banner differ.
  stall(338, 214, '#2a7d8f', '#f6ecd7', -1);
  circle(ctx, 404, 486, 21, '#4a3626'); circle(ctx, 404, 486, 8, '#d9a441');
  circle(ctx, 508, 486, 21, '#4a3626'); circle(ctx, 508, 486, 8, '#d9a441');
  // Big pot with steam: three curls, or two in the twin.
  roundRect(ctx, 384, 388, 74, 44, 10, '#8fa5ab');
  ellipse(ctx, 421, 390, 37, 9, '#c8d8dc');
  ellipse(ctx, 421, 390, 29, 6.5, '#e8a84d');
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  const curl = (x, h) => {
    ctx.beginPath();
    ctx.moveTo(x, 378);
    ctx.bezierCurveTo(x - 9, 378 - h * 0.35, x + 9, 378 - h * 0.65, x - 2, 378 - h);
    ctx.stroke();
  };
  curl(402, 40); curl(421, 52);
  if (!alt) curl(440, 40);
  // Bowls and jars on the counter.
  for (const x of [482, 512]) {
    poly(ctx, [[x - 15, 418], [x + 15, 418], [x + 9, 432], [x - 9, 432]], '#f6ecd7');
    ellipse(ctx, x, 418, 15, 4.5, '#e8a84d');
  }
  roundRect(ctx, 352, 404, 17, 28, 5, '#c84b3a');
  roundRect(ctx, 352, 404, 17, 9, 4, '#f2c96b');
  // Vertical banner at the cart's edge: present, or gone in the twin.
  if (!alt) {
    rect(ctx, 548, 356, 30, 84, '#c84b3a');
    poly(ctx, [[548, 440], [578, 440], [563, 456]], '#c84b3a');
    circle(ctx, 563, 384, 10, '#f2c96b');
    circle(ctx, 563, 384, 5, '#c84b3a');
    rect(ctx, 556, 404, 14, 4, '#f6ecd7');
    rect(ctx, 556, 414, 14, 4, '#f6ecd7');
  }
  // Paper lantern on the ground between stalls; unlit in the twin.
  const groundLit = !alt;
  if (groundLit) {
    const g = ctx.createRadialGradient(296, 492, 2, 296, 492, 56);
    g.addColorStop(0, 'rgba(255,190,90,.75)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(296, 492, 56, 0, Math.PI * 2); ctx.fill();
  }
  ellipse(ctx, 296, 492, 23, 27, groundLit ? '#ffb84d' : '#7d8496');
  for (const dx of [-15, -7, 0, 7, 15]) {
    ctx.strokeStyle = 'rgba(150,90,30,.5)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(296, 492, Math.abs(dx) + 2, 27, 0, 0, Math.PI * 2); ctx.stroke();
  }
  rect(ctx, 287, 461, 18, 6, '#7a4a2a');
  // Market cat on a crate, eyes open in the twin.
  rect(ctx, 252, 496, 40, 34, '#8a5a34');
  strokePath(ctx, [[252, 496], [292, 496], [292, 530], [252, 530]], 3, 'rgba(50,32,14,.7)', true);
  catSilhouette(ctx, 270, 482, 0.8, '#232038', true, alt);
  // Scattered crates and a drum.
  rect(ctx, 58, 492, 44, 38, '#7a5a3c');
  strokeLine(ctx, 58, 492, 102, 530, 3, 'rgba(50,32,14,.55)');
  strokeLine(ctx, 102, 492, 58, 530, 3, 'rgba(50,32,14,.55)');
  ellipse(ctx, 520, 522, 30, 10, '#c84b3a');
  rect(ctx, 490, 496, 60, 26, '#a83c2e');
  ellipse(ctx, 520, 496, 30, 10, '#f2e2b8');
  vignette(ctx, 0.2);
}

export const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dawn', blurb: 'A fishing port wakes up. The lighthouse is already fibbing.',
    time: 180, paint: paintHarbor,
    diffs: [
      { x: 105, y: 102, r: 46, label: 'The sun shrank and blushed' },
      { x: 340, y: 78, r: 32, label: 'A gull went missing' },
      { x: 179, y: 288, r: 26, label: 'The round window went dark' },
      { x: 506, y: 204, r: 40, label: 'A lighthouse band changed colour' },
      { x: 318, y: 301, r: 30, label: 'The mast pennant is gone' },
      { x: 433, y: 452, r: 52, label: 'The buoy drifted' },
      { x: 167, y: 448, r: 34, label: 'A bunting flag swapped colour' },
      { x: 165, y: 516, r: 34, label: 'An extra barrel appeared' },
    ],
  },
  {
    id: 'alpine', name: 'Alpine Village', blurb: 'Sheep, smoke and a cable car that cannot sit still.',
    time: 170, paint: paintAlpine,
    diffs: [
      { x: 300, y: 126, r: 52, label: 'The peak lost most of its snow' },
      { x: 377, y: 180, r: 54, label: 'The cable car moved and changed colour' },
      { x: 78, y: 318, r: 64, label: 'A pine tree was stunted' },
      { x: 330, y: 348, r: 44, label: 'The shutters changed colour' },
      { x: 392, y: 218, r: 34, label: 'A smoke ring vanished' },
      { x: 494, y: 272, r: 32, label: 'The clock tells another time' },
      { x: 415, y: 398, r: 36, label: 'The bridge lantern went out' },
      { x: 196, y: 442, r: 38, label: 'A sheep is missing' },
      { x: 312, y: 458, r: 60, label: 'The signpost points the other way' },
    ],
  },
  {
    id: 'glasshouse', name: 'The Glasshouse', blurb: 'Orchids, a fountain, and one very unbothered cat.',
    time: 160, paint: paintGlasshouse,
    diffs: [
      { x: 472, y: 150, r: 40, label: 'A hanging lantern went out' },
      { x: 196, y: 208, r: 42, label: 'The big butterfly changed colour' },
      { x: 182, y: 312, r: 44, label: 'The orchid blooms turned white' },
      { x: 76, y: 490, r: 40, label: 'The pot stripe changed colour' },
      { x: 295, y: 344, r: 30, label: 'The fountain orb changed colour' },
      { x: 350, y: 404, r: 54, label: 'One arc of fountain water stopped' },
      { x: 522, y: 400, r: 60, label: 'A monstera leaf is missing' },
      { x: 448, y: 404, r: 48, label: "The cat's tail curls the other way" },
      { x: 128, y: 490, r: 66, label: 'The watering can was moved' },
    ],
  },
  {
    id: 'nightmarket', name: 'Night Market', blurb: 'Lanterns, noodles and an observatory watching it all.',
    time: 150, paint: paintNightMarket,
    diffs: [
      { x: 512, y: 84, r: 46, label: 'The crescent moon flipped' },
      { x: 122, y: 180, r: 52, label: 'The telescope tilted the other way' },
      { x: 437, y: 212, r: 34, label: 'A string-light bulb changed colour' },
      { x: 144, y: 336, r: 42, label: 'An awning stripe swapped' },
      { x: 144, y: 394, r: 34, label: 'The stall sign changed its symbol' },
      { x: 97, y: 386, r: 34, label: 'The top orange turned green' },
      { x: 440, y: 356, r: 36, label: 'A curl of steam vanished' },
      { x: 563, y: 398, r: 48, label: 'The red banner is gone' },
      { x: 296, y: 492, r: 40, label: 'The ground lantern went out' },
      { x: 262, y: 466, r: 36, label: 'The market cat opened its eyes' },
    ],
  },
];
