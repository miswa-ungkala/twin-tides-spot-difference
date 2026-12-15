// Twin Tides — a spot-the-difference duel against Mira, the rival
// cartographer. Two near-identical pictures, markers on every find, a
// counter of what remains, and a rival who announces where she looks next
// and reads how you play. Six scenes, 45 differences, living twins that
// blink and flap on the copy side only.

import { SCENES, PANEL, TOTAL_DIFFS, diffPoint, diffRadius } from './scenes-data.js';
import { newCampaign, startScene, clickPanel, useHint, tick, remaining } from './game-state.js';
import { rivalIntent, rivalInterval, rivalGrade } from './rival-cartographer.js';
import { paintPanel } from './scene-painter.js';
import { shotCampaign } from './shot-setups.js';

const W = 1280, H = 720;
const LEFT = { x: 20, y: 80 }, RIGHT = { x: 700, y: 80 };
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let campaign, frozenAt = null, paused = false;
if (shot) {
  ({ campaign, frozenAt } = shotCampaign(shot));
} else {
  campaign = newCampaign();
  startScene(campaign, 0);
}
let buttons = [];
let crosshair = null; // keyboard marker, panel space
let audio = null;

function blip(freq, dur = 0.12, type = 'sine') {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* sound is decoration; never break the hunt */ }
}

const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';
function text(str, x, y, size, colour, align = 'left', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function box(x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function button(id, x, y, w, h, label, fill) {
  box(x, y, w, h, fill, 'rgba(255,255,255,.35)');
  text(label, x + w / 2, y + h / 2 + 1, 16, '#fff', 'center');
  buttons.push({ id, x, y, w, h });
}
const clock = (sec) => `${Math.floor(Math.max(0, sec) / 60)}:${String(Math.floor(Math.max(0, sec) % 60)).padStart(2, '0')}`;
// Shrink-to-fit so a long scene name can never collide with the objective.
function fitText(str, x, y, maxWidth, size, colour, weight = 'bold') {
  let s = size;
  ctx.font = `${weight} ${s}px ${FONT}`;
  while (ctx.measureText(str).width > maxWidth && s > 10) {
    s -= 0.5;
    ctx.font = `${weight} ${s}px ${FONT}`;
  }
  text(str, x, y, s, colour, 'left', weight);
}

function drawTopBar(scene, state) {
  box(12, 8, W - 24, 62, '#17233f', '#33477a');
  text('TWIN TIDES', 28, 30, 27, '#ffd166');
  text('spot-the-difference duel', 28, 55, 13, '#9fb4dd', 'left', 'normal');
  fitText(`SCENE ${campaign.level + 1}/6 · ${scene.name.toUpperCase()}`, 248, 28, 296, 18, '#ffffff');
  fitText(`${scene.place} — ${scene.blurb}`, 248, 53, 296, 13, '#9fb4dd', 'normal');
  text(`FIND ${scene.diffs.length} DIFFERENCES`, 662, 28, 17, '#7bf1a8', 'center');
  text(`${state.foundCount} found · ${remaining(campaign)} remain`, 662, 53, 13.5, '#cfe3ff', 'center');
  // timer bar + digits: time pressure you can feel in the frame
  const frac = Math.max(0, state.timeLeft / scene.time);
  box(782, 18, 140, 16, '#0d1526');
  box(784, 20, 136 * frac, 12, frac < 0.25 ? '#e74c3c' : frac < 0.5 ? '#f39c12' : '#2ecc71');
  text(`⏱ ${clock(state.timeLeft)}`, 782, 52, 19, frac < 0.25 ? '#ff8a7a' : '#ffffff');
  text(`SCORE ${campaign.score}`, 1010, 28, 20, '#ffd166', 'center');
  text(state.combo >= 2 ? `COMBO ×${state.combo} 🔥` : `best combo ×${state.bestCombo}`, 1010, 53, 14, state.combo >= 2 ? '#ffb347' : '#9fb4dd', 'center');
  text('♥'.repeat(state.lives) + '♡'.repeat(Math.max(0, 3 - state.lives)), 1128, 28, 22, '#ff6b81', 'center');
  text(`${state.mistakes} mistakes`, 1128, 53, 13, '#9fb4dd', 'center');
  button('hint', 1176, 16, 84, 46, `💡 HINT ×${campaign.hints}`, campaign.hints > 0 ? '#8e44ad' : '#4a4a5e');
}

function drawMarkers(scene, state, origin, t) {
  scene.diffs.forEach((diff, i) => {
    const p = diffPoint(scene, diff);
    if (state.found[i]) {
      const pulse = 1 + Math.sin(t * 4 + i) * 0.04;
      ctx.strokeStyle = '#2ecc71'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(origin.x + p.x, origin.y + p.y, diffRadius(scene, diff) * 0.82 * pulse, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(origin.x + p.x, origin.y + p.y, diffRadius(scene, diff) * 0.82 * pulse + 4, 0, 7); ctx.stroke();
      circleBadge(origin.x + p.x + diffRadius(scene, diff) * 0.62, origin.y + p.y - diffRadius(scene, diff) * 0.62, i + 1, '#27ae60');
    } else if (state.hintIndex === i) {
      const pulse = 1 + Math.sin(t * 7) * 0.16;
      ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 5; ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.arc(origin.x + p.x, origin.y + p.y, diffRadius(scene, diff) * pulse, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
      box(origin.x + p.x - 30, origin.y + p.y - diffRadius(scene, diff) - 30, 60, 24, 'rgba(10,16,32,.88)');
      text('HINT', origin.x + p.x, origin.y + p.y - diffRadius(scene, diff) - 17, 15, '#ffb703', 'center');
    }
  });
  for (const mark of state.marks) {
    if (mark.ok) continue;
    const a = Math.max(0, 1 - mark.age / 1.2);
    ctx.strokeStyle = `rgba(231,76,60,${a})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const r = 16;
    ctx.beginPath();
    ctx.moveTo(origin.x + mark.x - r, origin.y + mark.y - r); ctx.lineTo(origin.x + mark.x + r, origin.y + mark.y + r);
    ctx.moveTo(origin.x + mark.x + r, origin.y + mark.y - r); ctx.lineTo(origin.x + mark.x - r, origin.y + mark.y + r);
    ctx.stroke();
  }
  if (crosshair) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(origin.x + crosshair.x, origin.y + crosshair.y, 20, 0, 7); ctx.stroke();
    line2(origin.x + crosshair.x - 28, origin.y + crosshair.y, origin.x + crosshair.x - 10, origin.y + crosshair.y);
    line2(origin.x + crosshair.x + 10, origin.y + crosshair.y, origin.x + crosshair.x + 28, origin.y + crosshair.y);
    line2(origin.x + crosshair.x, origin.y + crosshair.y - 28, origin.x + crosshair.x, origin.y + crosshair.y - 10);
    line2(origin.x + crosshair.x, origin.y + crosshair.y + 10, origin.x + crosshair.x, origin.y + crosshair.y + 28);
  }
}
function line2(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function circleBadge(x, y, n, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  text(String(n), x, y + 1, 14, '#fff', 'center');
}

function drawPanels(scene, state, t) {
  for (const [origin, side, label] of [[LEFT, 'left', '① ORIGINAL'], [RIGHT, 'right', "② MIRA'S TWIN COPY"]]) {
    box(origin.x - 6, origin.y - 6, PANEL.w + 12, PANEL.h + 12, '#0d1526', side === 'left' ? '#3f6fb5' : '#8e44ad');
    paintPanel(ctx, scene, side, origin.x, origin.y, t);
    drawMarkers(scene, state, origin, t);
    box(origin.x + 10, origin.y + 10, side === 'left' ? 128 : 196, 30, 'rgba(10,16,32,.82)');
    text(label, origin.x + 20, origin.y + 26, 16, side === 'left' ? '#aed6f1' : '#e2b6ff');
  }
  // centre spine: the counter of how many remain, impossible to miss
  box(592, 80, 96, PANEL.h, '#17233f', '#33477a');
  text('REMAIN', 640, 116, 15, '#9fb4dd', 'center');
  text(String(remaining(campaign)), 640, 168, 64, remaining(campaign) === 0 ? '#2ecc71' : '#ffd166', 'center');
  text(`of ${scene.diffs.length}`, 640, 208, 15, '#cfe3ff', 'center');
  scene.diffs.forEach((diff, i) => {
    const y = 244 + i * 30;
    circleBadge(640, y, state.found[i] ? '✓' : i + 1, state.found[i] ? '#27ae60' : '#33477a');
  });
  text('YOU', 616, 516, 13, '#7bf1a8', 'center');
  text(state.foundCount, 616, 538, 20, '#7bf1a8', 'center');
  text('MIRA', 664, 516, 13, '#e2b6ff', 'center');
  text(state.rivalFound, 664, 538, 20, '#e2b6ff', 'center');
}

function drawChecklist(scene, state) {
  box(12, 562, 512, 148, '#17233f', '#33477a');
  text(`CHECKLIST — ${state.foundCount}/${scene.diffs.length} CHARTED`, 26, 580, 15, '#ffd166');
  scene.diffs.forEach((diff, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const x = 24 + col * 99, y = 594 + row * 44;
    box(x, y, 93, 38, state.found[i] ? '#14532d' : '#0d1526', state.found[i] ? '#2ecc71' : '#33477a');
    text(state.found[i] ? `✓ ${i + 1}` : `? ${i + 1} · ${diff.quad}`, x + 8, y + 12, 12.5, state.found[i] ? '#7bf1a8' : '#9fb4dd');
    text(state.found[i] ? diff.label : 'still hiding…', x + 8, y + 27, 11.5, state.found[i] ? '#eafff1' : '#6f84ad', 'left', 'normal');
  });
  text(`▸ ${state.lastEvent}`, 26, 694, 13.5, '#cfe3ff', 'left', 'normal');
}

function drawRival(scene, state) {
  box(536, 562, 392, 148, '#241638', '#8e44ad');
  ctx.fillStyle = '#8e44ad'; ctx.beginPath(); ctx.arc(572, 596, 22, 0, 7); ctx.fill();
  text('M', 572, 597, 22, '#fff', 'center');
  text('MIRA · RIVAL CARTOGRAPHER', 604, 586, 16, '#e2b6ff');
  text(rivalGrade(state.foundCount, state.rivalFound, scene.diffs.length), 604, 608, 13, '#ffd166');
  const intent = state.phase === 'cleared'
    ? { line: 'MIRA CONCEDES this page of the atlas.', read: 'She is already studying the next twin picture.' }
    : state.phase === 'lost'
      ? { line: 'MIRA KEEPS this page — for now.', read: 'Retry: she scans the same quadrants in order.' }
      : rivalIntent(scene, state.rivalFound, state.foundCount, state.combo);
  text(intent.line, 552, 632, 15, '#ffffff');
  text(intent.read, 552, 652, 12.5, '#c9a7eb', 'left', 'normal');
  const every = rivalInterval(scene, state.foundCount, state.rivalFound, state.combo, state.mistakes);
  const nextIn = Math.max(0, Math.ceil(every - state.rivalClock));
  text(state.phase !== 'playing' ? 'Race settled for this scene.' : state.rivalFound >= scene.diffs.length ? 'Mira is done — finish for pride.' : `Her next claim in ~${nextIn}s (every ${every}s)`, 552, 672, 12.5, '#9fb4dd', 'left', 'normal');
  // race bars
  box(552, 684, 250, 9, '#0d1526'); box(552, 684, 250 * state.foundCount / scene.diffs.length, 9, '#2ecc71');
  box(552, 696, 250, 9, '#0d1526'); box(552, 696, 250 * state.rivalFound / scene.diffs.length, 9, '#b366ff');
  text('YOU', 812, 689, 11, '#7bf1a8'); text('MIRA', 812, 701, 11, '#e2b6ff');
}

function drawCampaign() {
  box(940, 562, 328, 148, '#17233f', '#33477a');
  text(`ATLAS — ${campaign.totalFound}/${TOTAL_DIFFS} FOUND`, 954, 580, 15, '#ffd166');
  button('restart', 1156, 566, 98, 28, 'RESTART', '#33477a');
  SCENES.forEach((scene, i) => {
    const x = 972 + i * 50, y = 616;
    const locked = i >= campaign.unlocked;
    ctx.fillStyle = i === campaign.level ? '#f39c12' : locked ? '#26314f' : '#2471a3';
    ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.fill();
    ctx.strokeStyle = i === campaign.level ? '#ffd166' : '#33477a'; ctx.lineWidth = 3; ctx.stroke();
    text(locked ? '🔒' : String(i + 1), x, y + 1, locked ? 13 : 17, '#fff', 'center');
    text('★'.repeat(campaign.stars[i]) + '☆'.repeat(3 - campaign.stars[i]), x, y + 32, 11, '#ffd166', 'center');
    buttons.push({ id: `level-${i}`, x: x - 20, y: y - 20, w: 40, h: 40 });
    if (i < SCENES.length - 1) line2(x + 20, y, x + 30, y);
  });
  text('Click either picture to mark a difference.', 954, 662, 13, '#cfe3ff', 'left', 'normal');
  text('H hint · R restart · P pause · arrows + Enter mark', 954, 682, 12.5, '#9fb4dd', 'left', 'normal');
}

function drawOverlay(scene, state) {
  if (paused && state.phase === 'playing') {
    box(440, 250, 400, 170, 'rgba(13,21,38,.95)', '#ffd166');
    text('⏸ PAUSED', 640, 300, 34, '#ffd166', 'center');
    text('Mira waits. She is sharpening a pencil.', 640, 340, 16, '#cfe3ff', 'center', 'normal');
    button('resume', 540, 362, 200, 44, 'RESUME (P)', '#2471a3');
    return;
  }
  if (state.phase === 'playing') return;
  const cleared = state.phase === 'cleared';
  box(390, 196, 500, 300, 'rgba(13,21,38,.96)', cleared ? '#2ecc71' : '#e74c3c');
  text(campaign.finished && cleared ? '🏆 ATLAS COMPLETE!' : cleared ? '🎉 SCENE CLEARED!' : '🌫 SCENE LOST', 640, 240, 34, cleared ? '#7bf1a8' : '#ff8a7a', 'center');
  text(state.lastEvent, 640, 282, 15, '#eafff1', 'center', 'normal');
  text(`Found ${state.foundCount}/${scene.diffs.length} · Mira ${state.rivalFound}/${scene.diffs.length} · best combo ×${state.bestCombo}`, 640, 314, 16, '#cfe3ff', 'center');
  text(`Score ${campaign.score} · hints ×${campaign.hints} · atlas ${campaign.totalFound}/${TOTAL_DIFFS}`, 640, 342, 16, '#ffd166', 'center');
  if (campaign.finished && cleared) {
    text('★'.repeat(campaign.stars.reduce((a, b) => a + b, 0)) + `  (${campaign.stars.reduce((a, b) => a + b, 0)}/18 stars)`, 640, 372, 18, '#ffd166', 'center');
    button('again', 490, 398, 300, 48, 'PLAY THE ATLAS AGAIN', '#27ae60');
  } else if (cleared) {
    button('next', 490, 398, 300, 48, `NEXT: ${SCENES[campaign.level + 1].name.toUpperCase()} →`, '#27ae60');
  } else {
    button('retry', 490, 398, 300, 48, 'RETRY THIS SCENE (R)', '#c0392b');
  }
}

function draw(t) {
  buttons = [];
  const scene = SCENES[campaign.level];
  const state = campaign.scene;
  ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, W, H);
  drawTopBar(scene, state);
  drawPanels(scene, state, t);
  drawChecklist(scene, state);
  drawRival(scene, state);
  drawCampaign();
  drawOverlay(scene, state);
  const status = document.getElementById('status');
  if (status) status.textContent = `${scene.name}: ${state.foundCount} of ${scene.diffs.length} differences found, ${remaining(campaign)} remain. ${state.lastEvent}`;
}

function act(id) {
  const state = campaign.scene;
  if (id === 'hint') { const r = useHint(campaign); if (r.result === 'hint') blip(880, 0.15, 'triangle'); }
  else if (id === 'restart' || id === 'retry') { startScene(campaign, campaign.level); paused = false; }
  else if (id === 'next') startScene(campaign, campaign.level + 1);
  else if (id === 'again') { campaign = newCampaign(); startScene(campaign, 0); }
  else if (id === 'resume') paused = false;
  else if (id.startsWith('level-')) {
    const i = Number(id.slice(6));
    if (i < campaign.unlocked) { startScene(campaign, i); paused = false; }
  }
  return state;
}

function markAt(x, y) {
  const r = clickPanel(campaign, x, y);
  if (r.result === 'found') { blip(660 + campaign.scene.combo * 90, 0.16, 'triangle'); if (campaign.scene.phase === 'cleared') setTimeout(() => blip(990, 0.3, 'triangle'), 140); }
  else if (r.result === 'wrong') blip(160, 0.22, 'sawtooth');
}

canvas.addEventListener('pointerdown', (event) => {
  if (shot) return;
  const rect = canvas.getBoundingClientRect();
  // object-fit: contain letterboxes the 1280x720 stage inside the element;
  // map through the same scale and offset or clicks land shifted.
  const scale = Math.min(rect.width / W, rect.height / H);
  const x = (event.clientX - rect.left - (rect.width - W * scale) / 2) / scale;
  const y = (event.clientY - rect.top - (rect.height - H * scale) / 2) / scale;
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { act(b.id); return; }
  }
  for (const origin of [LEFT, RIGHT]) {
    const px = x - origin.x, py = y - origin.y;
    if (px >= 0 && px <= PANEL.w && py >= 0 && py <= PANEL.h) { markAt(px, py); return; }
  }
});

window.addEventListener('keydown', (event) => {
  if (shot) return;
  const key = event.key.toLowerCase();
  if (key === 'h') act('hint');
  else if (key === 'r') act('restart');
  else if (key === 'p') paused = !paused;
  else if (key === 'n' && campaign.scene.phase === 'cleared' && !campaign.finished) act('next');
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    crosshair = crosshair || { x: PANEL.w / 2, y: PANEL.h / 2 };
    const step = event.shiftKey ? 6 : 18;
    if (key === 'arrowleft') crosshair.x = Math.max(8, crosshair.x - step);
    if (key === 'arrowright') crosshair.x = Math.min(PANEL.w - 8, crosshair.x + step);
    if (key === 'arrowup') crosshair.y = Math.max(8, crosshair.y - step);
    if (key === 'arrowdown') crosshair.y = Math.min(PANEL.h - 8, crosshair.y + step);
  } else if ((key === 'enter' || key === ' ') && crosshair) {
    event.preventDefault();
    markAt(crosshair.x, crosshair.y);
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot && !paused) tick(campaign, dt);
  draw(frozenAt !== null ? frozenAt : campaign.scene.elapsed);
  requestAnimationFrame(frame);
}
draw(frozenAt !== null ? frozenAt : 0);
requestAnimationFrame(frame);
