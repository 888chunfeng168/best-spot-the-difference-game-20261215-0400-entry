// main.js — game flow for Second Look: title gallery, scene play, scoring,
// hints, magnifier, keyboard crosshair, pause, win/lose and saved progress.
// Scene art lives in scenes.js; brushes in paint-kit.js; sound in audio.js.

import { SCENES } from './scenes.js';
import { PANEL_W, PANEL_H } from './paint-kit.js';
import { sfx, startAmbience, stopAmbience, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const els = {
  hud: $('hud'), stage: $('stage'), footer: $('play-footer'), title: $('title-screen'),
  foundStrip: $('found-strip'),
  sceneName: $('scene-name'), sceneSub: $('scene-sub'),
  leftNum: $('left-num'), leftCounter: $('left-counter'),
  timer: $('timer'), timerFill: $('timer-fill'),
  score: $('score'), combo: $('combo'), hintCount: $('hint-count'),
  toast: $('toast'), overlay: $('overlay'),
  ovTitle: $('overlay-title'), ovStars: $('overlay-stars'), ovBody: $('overlay-body'),
  ovStats: $('overlay-stats'), ovPrimary: $('ov-primary'),
  ovSecondary: $('ov-secondary'), ovMenu: $('ov-menu'),
  btnHint: $('btn-hint'), btnMag: $('btn-mag'), btnPause: $('btn-pause'),
  btnRestart: $('btn-restart'), btnMenu: $('btn-menu'),
  canvases: [$('canvas-a'), $('canvas-b')],
  panels: [$('panel-a'), $('panel-b')],
};
const ctxs = els.canvases.map((c) => c.getContext('2d'));

// Off-screen pristine renders of each twin; markers and effects draw over them.
const pristine = [document.createElement('canvas'), document.createElement('canvas')];
for (const c of pristine) { c.width = PANEL_W; c.height = PANEL_H; }

const SAVE_KEY = 'second-look-twinlight-v1';
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* private mode: play without saving */ }
  return { unlocked: 1, best: {} };
}
function storeSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
}
const save = loadSave();

const state = {
  screen: 'title', // title | playing | paused | won | lost
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  clicks: 0,
  wrong: 0,
  hintsLeft: 3,
  timeLeft: 0,
  timeTotal: 0,
  startedAt: 0,
  magnifier: false,
  pointer: null, // {x, y, panel} in panel coordinates
  crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  effects: [], // rings, ripples, particles, floating labels
  hintPulse: null, // {x, y, until}
  lastTickSecond: -1,
  toastUntil: 0,
};

function scene() { return SCENES[state.sceneIndex]; }
function remaining() { return scene().diffs.length - state.found.size; }

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function showToast(text, ms = 1900) {
  els.toast.textContent = text;
  els.toast.classList.remove('hidden');
  state.toastUntil = performance.now() + ms;
}

/* ---------------- Title gallery ---------------- */

function buildTitleCards() {
  const wrap = $('scene-cards');
  wrap.innerHTML = '';
  SCENES.forEach((sc, i) => {
    const locked = i >= save.unlocked;
    const card = document.createElement('button');
    card.className = 'scene-card' + (locked ? ' locked' : '');
    card.disabled = locked;
    const thumb = document.createElement('canvas');
    thumb.width = PANEL_W; thumb.height = PANEL_H;
    sc.paint(thumb.getContext('2d'), false);
    const best = save.best[sc.id];
    card.innerHTML = '';
    card.appendChild(thumb);
    const name = document.createElement('div');
    name.className = 'card-name';
    name.textContent = locked ? '???' : `${i + 1}. ${sc.name}`;
    const meta = document.createElement('div');
    meta.className = 'card-meta';
    meta.textContent = locked
      ? 'Finish the previous painting to unlock this one.'
      : `${sc.blurb} ${sc.diffs.length} differences · ${formatTime(sc.time)} on the clock.`;
    const bestLine = document.createElement('div');
    bestLine.className = 'card-best';
    bestLine.textContent = best
      ? `${'★'.repeat(best.stars)}${'☆'.repeat(3 - best.stars)}  Best score ${best.score}`
      : (locked ? 'Locked' : 'Not yet solved');
    card.append(name, meta, bestLine);
    card.addEventListener('click', () => { sfx.unlock(); sfx.click(); startScene(i); });
    wrap.appendChild(card);
  });
}

function showTitle() {
  state.screen = 'title';
  stopAmbience();
  els.title.classList.remove('hidden');
  els.hud.classList.add('hidden');
  els.stage.classList.add('hidden');
  els.footer.classList.add('hidden');
  els.foundStrip.classList.add('hidden');
  els.overlay.classList.add('hidden');
  buildTitleCards();
}

/* ---------------- Scene lifecycle ---------------- */

function startScene(index) {
  state.sceneIndex = index;
  const sc = scene();
  state.screen = 'playing';
  state.found = new Set();
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.clicks = 0;
  state.wrong = 0;
  state.hintsLeft = 3;
  state.timeLeft = sc.time;
  state.timeTotal = sc.time;
  state.effects = [];
  state.hintPulse = null;
  state.magnifier = false;
  state.lastTickSecond = -1;
  state.crosshair.visible = false;
  sc.paint(pristine[0].getContext('2d'), false);
  sc.paint(pristine[1].getContext('2d'), true);
  els.title.classList.add('hidden');
  els.overlay.classList.add('hidden');
  els.hud.classList.remove('hidden');
  els.stage.classList.remove('hidden');
  els.footer.classList.remove('hidden');
  els.foundStrip.classList.remove('hidden');
  renderFoundStrip();
  els.sceneName.textContent = sc.name;
  els.sceneSub.textContent = `Scene ${index + 1} of ${SCENES.length} — find ${sc.diffs.length} differences`;
  els.btnMag.classList.remove('on');
  updateHud();
  showToast(`Find ${sc.diffs.length} differences!`, 1600);
  startAmbience();
}

// Chips naming each lie already caught, so progress reads at a glance.
function renderFoundStrip() {
  const labels = [...state.found].sort((a, b) => a - b).map((i) => scene().diffs[i].label);
  els.foundStrip.innerHTML = labels.length
    ? labels.map((label) => `<span class="chip">${label}</span>`).join('')
    : '<span class="empty">No lies caught yet — compare the twins, corner by corner.</span>';
}

function updateHud() {
  els.leftNum.textContent = remaining();
  els.score.textContent = state.score;
  els.combo.textContent = state.combo >= 2 ? `Combo ×${state.combo}` : '';
  els.hintCount.textContent = state.hintsLeft;
  els.btnHint.disabled = state.hintsLeft <= 0 || state.screen !== 'playing';
  els.timer.textContent = formatTime(state.timeLeft);
  const frac = Math.max(0, state.timeLeft / state.timeTotal);
  els.timerFill.style.width = `${frac * 100}%`;
  const danger = state.timeLeft <= 30 && state.screen === 'playing';
  els.timer.classList.toggle('danger', danger);
  els.timerFill.classList.toggle('danger', danger);
}

function pauseGame() {
  if (state.screen !== 'playing') return;
  state.screen = 'paused';
  stopAmbience();
  showOverlay({
    title: 'Paused',
    body: 'The twins wait. They are very good at waiting.',
    primary: 'Resume', onPrimary: resumeGame,
    secondary: 'Restart scene', onSecondary: () => startScene(state.sceneIndex),
  });
  updateHud();
}

function resumeGame() {
  if (state.screen !== 'paused') return;
  state.screen = 'playing';
  els.overlay.classList.add('hidden');
  startAmbience();
  updateHud();
}

function starsFor() {
  const accuracy = state.clicks ? (state.clicks - state.wrong) / state.clicks : 1;
  const timeFrac = state.timeLeft / state.timeTotal;
  if (accuracy >= 0.85 && timeFrac >= 0.35) return 3;
  if (accuracy >= 0.65 || timeFrac >= 0.25) return 2;
  return 1;
}

function winScene() {
  state.screen = 'won';
  stopAmbience();
  const sc = scene();
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  const stars = starsFor();
  const prev = save.best[sc.id];
  if (!prev || state.score > prev.score) save.best[sc.id] = { score: state.score, stars };
  const wasLocked = state.sceneIndex + 1 >= save.unlocked && state.sceneIndex + 1 < SCENES.length;
  save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, state.sceneIndex + 2));
  storeSave();
  sfx.win();
  if (wasLocked) setTimeout(() => sfx.unlockScene(), 650);
  const accuracy = state.clicks ? Math.round(((state.clicks - state.wrong) / state.clicks) * 100) : 100;
  const last = state.sceneIndex === SCENES.length - 1;
  showOverlay({
    title: last ? 'Gallery Complete!' : 'Every Lie Found!',
    stars,
    body: last
      ? 'All four twins have been caught. The Twinlight Gallery is honest again — until tomorrow night.'
      : `“${sc.name}” is solved.${wasLocked ? ' A new painting has been unlocked.' : ''}`,
    stats: [
      [formatTime(state.timeTotal - state.timeLeft), 'TIME'],
      [`${accuracy}%`, 'ACCURACY'],
      [`×${Math.max(1, state.bestCombo)}`, 'BEST COMBO'],
      [state.score, 'SCORE'],
    ],
    primary: last ? 'Back to Gallery' : 'Next Painting',
    onPrimary: () => (last ? showTitle() : startScene(state.sceneIndex + 1)),
    secondary: 'Replay scene',
    onSecondary: () => startScene(state.sceneIndex),
  });
  updateHud();
}

function loseScene() {
  state.screen = 'lost';
  stopAmbience();
  sfx.lose();
  const left = remaining();
  showOverlay({
    title: 'Lights Out',
    body: `The gallery lights went out with ${left} difference${left === 1 ? '' : 's'} still hiding in “${scene().name}”. The twins win this round.`,
    stats: [
      [`${state.found.size}/${scene().diffs.length}`, 'FOUND'],
      [state.score, 'SCORE'],
    ],
    primary: 'Try Again',
    onPrimary: () => startScene(state.sceneIndex),
    secondary: 'Gallery',
    onSecondary: showTitle,
  });
  updateHud();
}

let overlayActions = {};
function showOverlay({ title, body, stars = 0, stats = [], primary, onPrimary, secondary, onSecondary }) {
  els.ovTitle.textContent = title;
  els.ovBody.textContent = body;
  els.ovStars.innerHTML = stars
    ? '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`
    : '';
  els.ovStats.innerHTML = stats
    .map(([v, label]) => `<div><b>${v}</b><span>${label}</span></div>`)
    .join('');
  els.ovPrimary.textContent = primary;
  els.ovSecondary.textContent = secondary;
  overlayActions = { onPrimary, onSecondary };
  els.overlay.classList.remove('hidden');
}
els.ovPrimary.addEventListener('click', () => { sfx.click(); overlayActions.onPrimary?.(); });
els.ovSecondary.addEventListener('click', () => { sfx.click(); overlayActions.onSecondary?.(); });
els.ovMenu.addEventListener('click', () => { sfx.click(); showTitle(); });

/* ---------------- Marking differences ---------------- */

function spawnRing(x, y, r, color) {
  state.effects.push({ kind: 'ring', x, y, r, color, born: performance.now(), life: 620 });
}
function spawnParticles(x, y) {
  const colors = ['#ff6b5e', '#f2c96b', '#35c4b5', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 55 + Math.random() * 95;
    state.effects.push({
      kind: 'particle', x, y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 34,
      color: colors[i % colors.length], born: performance.now(), life: 680,
    });
  }
}
function spawnLabel(x, y, text, color) {
  state.effects.push({ kind: 'label', x, y, text, color, born: performance.now(), life: 1150 });
}

function markAt(x, y, panelIndex) {
  if (state.screen !== 'playing') return;
  // Re-clicking a lie already caught is never punished.
  for (const i of state.found) {
    const d = scene().diffs[i];
    if (Math.hypot(x - d.x, y - d.y) <= d.r + 12) {
      showToast('Already caught that one', 1000);
      return;
    }
  }
  state.clicks++;
  const diffs = scene().diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 12 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    const d = diffs[best];
    state.found.add(best);
    state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    sfx.found(state.combo - 1);
    spawnRing(d.x, d.y, d.r, '#ff5a4e');
    spawnParticles(d.x, d.y);
    spawnLabel(d.x, d.y - d.r - 12, `+${gained}`, '#ffe9a8');
    renderFoundStrip();
    els.leftCounter.classList.remove('bump');
    void els.leftCounter.offsetWidth;
    els.leftCounter.classList.add('bump');
    if (remaining() === 0) {
      updateHud();
      setTimeout(winScene, 750);
    } else if (remaining() <= 3) {
      showToast(`${remaining()} left — nearly there!`, 1400);
    } else if (state.combo >= 3) {
      showToast(`Combo ×${state.combo}!`, 1100);
    }
  } else {
    state.wrong++;
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 40);
    sfx.wrong();
    state.effects.push({ kind: 'miss', x, y, born: performance.now(), life: 560 });
    spawnLabel(x, y - 26, '−5s', '#ff8a7a');
    const panel = els.panels[panelIndex];
    panel.classList.remove('shake');
    void panel.offsetWidth;
    panel.classList.add('shake');
    if (state.timeLeft <= 0) { updateHud(); loseScene(); return; }
  }
  updateHud();
}

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = scene().diffs.filter((_, i) => !state.found.has(i));
  if (!unfound.length) return;
  const d = unfound[Math.floor(Math.random() * unfound.length)];
  // Pulse a generous neighbourhood, offset so it never gives the spot away.
  const angle = Math.random() * Math.PI * 2;
  const offset = 34 + Math.random() * 30;
  state.hintPulse = {
    x: Math.min(PANEL_W - 60, Math.max(60, d.x + Math.cos(angle) * offset)),
    y: Math.min(PANEL_H - 60, Math.max(60, d.y + Math.sin(angle) * offset)),
    until: performance.now() + 2800,
  };
  state.hintsLeft--;
  state.combo = 0;
  state.score = Math.max(0, state.score - 60);
  sfx.hint();
  showToast('Something hides near the pulse…', 1600);
  updateHud();
}

function toggleMagnifier() {
  state.magnifier = !state.magnifier;
  els.btnMag.classList.toggle('on', state.magnifier);
  sfx.click();
  if (state.magnifier) showToast('Magnifier on — hover either twin', 1300);
}

/* ---------------- Rendering the twins ---------------- */

function drawFoundMarker(ctx, d, now) {
  const pulse = 1 + Math.sin(now / 420 + d.x) * 0.035;
  ctx.save();
  ctx.strokeStyle = '#ff5a4e';
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(d.x, d.y, d.r * pulse + 4.5, 0, Math.PI * 2);
  ctx.stroke();
  // A small gilt check badge riding the top of the ring.
  const bx = d.x + d.r * pulse * 0.72;
  const by = d.y - d.r * pulse * 0.72;
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff8e6';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 5.5, by + 0.5);
  ctx.lineTo(bx - 1.5, by + 4.5);
  ctx.lineTo(bx + 6, by - 4.5);
  ctx.stroke();
  ctx.restore();
}

function drawEffects(ctx, now) {
  for (const e of state.effects) {
    const t = (now - e.born) / e.life;
    if (t < 0 || t > 1) continue;
    if (e.kind === 'ring') {
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 7 * (1 - t) + 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * (0.55 + 0.75 * t), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (e.kind === 'particle') {
      const dt = (now - e.born) / 1000;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(e.x + e.vx * dt, e.y + e.vy * dt + 130 * dt * dt, 4.2 * (1 - t) + 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.kind === 'miss') {
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = '#ff3b30';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      const s = 17;
      ctx.beginPath();
      ctx.moveTo(e.x - s, e.y - s); ctx.lineTo(e.x + s, e.y + s);
      ctx.moveTo(e.x + s, e.y - s); ctx.lineTo(e.x - s, e.y + s);
      ctx.stroke();
      ctx.restore();
    } else if (e.kind === 'label') {
      ctx.save();
      ctx.globalAlpha = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
      ctx.font = 'bold 27px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(10,25,32,.85)';
      const y = e.y - t * 42;
      ctx.strokeText(e.text, e.x, y);
      ctx.fillStyle = e.color;
      ctx.fillText(e.text, e.x, y);
      ctx.restore();
    }
  }
}

function drawHintPulse(ctx, now) {
  const hp = state.hintPulse;
  if (!hp || now > hp.until) return;
  const left = (hp.until - now) / 2800;
  for (let i = 0; i < 3; i++) {
    const phase = ((now / 700) + i / 3) % 1;
    ctx.save();
    ctx.globalAlpha = (1 - phase) * 0.85 * Math.min(1, left * 3);
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(hp.x, hp.y, 26 + phase * 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.fillStyle = '#ffd23e';
  ctx.shadowColor = 'rgba(0,0,0,.6)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(hp.x, hp.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMagnifier(ctx, panelIndex) {
  if (!state.magnifier || !state.pointer || state.screen !== 'playing') return;
  const { x, y } = state.pointer;
  const R = 96;
  const zoom = 2.1;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    pristine[panelIndex],
    x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
    x - R, y - R, R * 2, R * 2,
  );
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 6;
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,90,78,.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y);
  ctx.moveTo(x, y - 13); ctx.lineTo(x, y + 13);
  ctx.stroke();
  ctx.restore();
}

function drawCrosshair(ctx) {
  if (!state.crosshair.visible || state.screen !== 'playing') return;
  const { x, y } = state.crosshair;
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(0,0,0,.7)';
  ctx.shadowBlur = 4;
  ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ff5a4e';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 30, y); ctx.lineTo(x - 12, y);
  ctx.moveTo(x + 12, y); ctx.lineTo(x + 30, y);
  ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 12);
  ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 30);
  ctx.stroke();
  ctx.restore();
}

function drawHoverRing(ctx, panelIndex) {
  if (!state.pointer || state.pointer.panel !== panelIndex || state.magnifier) return;
  if (state.screen !== 'playing') return;
  const { x, y } = state.pointer;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function render(now) {
  if (state.screen !== 'title') {
    for (let p = 0; p < 2; p++) {
      const ctx = ctxs[p];
      ctx.clearRect(0, 0, PANEL_W, PANEL_H);
      ctx.drawImage(pristine[p], 0, 0);
      if (state.screen === 'paused') {
        ctx.fillStyle = 'rgba(10,25,32,.55)';
        ctx.fillRect(0, 0, PANEL_W, PANEL_H);
      }
      for (const i of state.found) drawFoundMarker(ctx, scene().diffs[i], now);
      drawHintPulse(ctx, now);
      drawEffects(ctx, now);
      drawHoverRing(ctx, p);
      drawCrosshair(ctx);
      drawMagnifier(ctx, p);
    }
  }
  state.effects = state.effects.filter((e) => now - e.born < e.life);
  if (state.toastUntil && now > state.toastUntil) {
    els.toast.classList.add('hidden');
    state.toastUntil = 0;
  }
}

/* ---------------- Clock ---------------- */

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.screen === 'playing') {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (state.timeLeft <= 30.5 && whole !== state.lastTickSecond && state.timeLeft > 0) {
      state.lastTickSecond = whole;
      sfx.tick();
      if (whole % 2 === 0) sfx.heartbeat();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHud();
      loseScene();
    } else {
      updateHud();
    }
  }
  render(now);
  requestAnimationFrame(frame);
}

/* ---------------- Input: mouse and keyboard ---------------- */

function panelCoords(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

els.canvases.forEach((canvas, panelIndex) => {
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = panelCoords(event, canvas);
    state.pointer = { x, y, panel: panelIndex };
    state.crosshair.visible = false;
  });
  canvas.addEventListener('pointerleave', () => {
    if (state.pointer?.panel === panelIndex) state.pointer = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    sfx.unlock();
    const { x, y } = panelCoords(event, canvas);
    state.pointer = { x, y, panel: panelIndex };
    markAt(x, y, panelIndex);
  });
});

els.btnHint.addEventListener('click', () => { sfx.unlock(); useHint(); });
els.btnMag.addEventListener('click', () => { sfx.unlock(); toggleMagnifier(); });
els.btnPause.addEventListener('click', () => { sfx.click(); pauseGame(); });
els.btnRestart.addEventListener('click', () => { sfx.click(); startScene(state.sceneIndex); });
els.btnMenu.addEventListener('click', () => { sfx.click(); showTitle(); });

const KEY_STEP = 16;
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === '0') {
    const nowMuted = setMuted(!isMuted());
    if (state.screen === 'playing') showToast(nowMuted ? 'Sound off' : 'Sound on', 1100);
    return;
  }
  if (state.screen === 'title') return;
  if (key === 'p' || key === 'escape') {
    if (state.screen === 'playing') pauseGame();
    else if (state.screen === 'paused') resumeGame();
    return;
  }
  if (state.screen !== 'playing') return;
  const move = {
    arrowleft: [-KEY_STEP, 0], arrowright: [KEY_STEP, 0],
    arrowup: [0, -KEY_STEP], arrowdown: [0, KEY_STEP],
    a: [-KEY_STEP, 0], d: [KEY_STEP, 0], w: [0, -KEY_STEP], s: [0, KEY_STEP],
  }[key];
  if (move) {
    event.preventDefault();
    sfx.unlock();
    state.crosshair.visible = true;
    state.pointer = null;
    const step = event.shiftKey ? KEY_STEP * 3 : KEY_STEP;
    state.crosshair.x = Math.min(PANEL_W - 8, Math.max(8, state.crosshair.x + Math.sign(move[0]) * step));
    state.crosshair.y = Math.min(PANEL_H - 8, Math.max(8, state.crosshair.y + Math.sign(move[1]) * step));
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    sfx.unlock();
    state.crosshair.visible = true;
    markAt(state.crosshair.x, state.crosshair.y, 0);
  } else if (key === 'h') {
    useHint();
  } else if (key === 'm') {
    toggleMagnifier();
    if (state.magnifier && !state.pointer) {
      state.pointer = { x: state.crosshair.x, y: state.crosshair.y, panel: 0 };
    }
  }
});

// Never let the clock run while the tab is hidden.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.screen === 'playing') pauseGame();
});

// A tiny read-only handle so automated play-tests can click real spots.
window.__secondLook = {
  get screen() { return state.screen; },
  get remaining() { return state.screen === 'title' ? null : remaining(); },
  get sceneIndex() { return state.sceneIndex; },
  diffs() { return scene().diffs.map((d) => ({ x: d.x, y: d.y, r: d.r })); },
  foundCount() { return state.found.size; },
};

showTitle();
requestAnimationFrame(frame);
