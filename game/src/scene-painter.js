// Draws one twin panel: backdrop, every object, then the declared mutations
// on the right-hand copy. Living differences (how: 'awake') blink, flap or
// glow on the twin side only, animated from the scene clock the caller
// passes in — never from the wall clock, so screenshots are reproducible.

import { PANEL } from './scenes-data.js';

function seededDots(ctx, seed, count, colour, yMax, rMax) {
  let s = seed * 2654435761 % 4294967296;
  const next = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  ctx.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    const x = next() * PANEL.w, y = next() * yMax, r = 1 + next() * rMax;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
}

export function paintBackdrop(ctx, scene, side) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  g.addColorStop(0, scene.sky[0]); g.addColorStop(0.55, scene.sky[1]); g.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  const horizon = scene.backdrop === 'cafe' ? 300 : 330;
  ctx.fillStyle = scene.ground; ctx.fillRect(0, horizon, PANEL.w, PANEL.h - horizon);
  ctx.fillStyle = scene.ground2; ctx.fillRect(0, horizon, PANEL.w, 10);
  if (scene.backdrop === 'harbor') {
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3;
    for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.arc(40 + i * 78 + (r % 2) * 30, 356 + r * 30, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, 306, PANEL.w, 26);
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    for (let i = 0; i < 14; i++) ctx.fillRect(i * 42, 306, 4, 26);
  } else if (scene.backdrop === 'cafe') {
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    for (let i = 0; i < 8; i++) ctx.fillRect(i * 72, 0, 34, 300);
    ctx.strokeStyle = 'rgba(93,64,55,.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 330 + i * 26); ctx.lineTo(PANEL.w, 330 + i * 26); ctx.stroke(); }
  } else if (scene.backdrop === 'market' || scene.backdrop === 'observatory') {
    seededDots(ctx, scene.id.length * 7 + 3, 90, 'rgba(255,249,196,.8)', 300, 1.8);
    ctx.strokeStyle = 'rgba(255,209,102,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 118);
    for (let i = 1; i <= 7; i++) ctx.quadraticCurveTo(i * 80 - 40, 148, i * 80, 118);
    ctx.stroke();
  } else if (scene.backdrop === 'snow') {
    seededDots(ctx, 41, 130, 'rgba(255,255,255,.9)', PANEL.h, 2.6);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.ellipse(120, 348, 190, 34, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(460, 360, 200, 38, 0, 0, 7); ctx.fill();
  } else if (scene.backdrop === 'jungle') {
    seededDots(ctx, 97, 70, 'rgba(255,255,200,.35)', 320, 3);
    ctx.fillStyle = 'rgba(20,70,35,.55)';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.ellipse(i * 70 + 10, 26, 52, 30, 0.4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(i * 70 + 40, PANEL.h - 8, 56, 26, -0.3, 0, 7); ctx.fill();
    }
  }
  if (side === 'right') { // twin copy gets a faint violet wash: same picture, other hand
    ctx.fillStyle = 'rgba(110,80,200,.07)'; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  }
}

const TAU = Math.PI * 2;
function circle(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function tri(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(x, y - h / 2); ctx.lineTo(x - w / 2, y + h / 2); ctx.lineTo(x + w / 2, y + h / 2);
  ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, colour, w) {
  ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// One object, centred on (0,0), roughly `size` px tall. `t` animates living
// differences; `awake` is true only on the twin side of an awake diff.
export function paintObject(ctx, obj, colour, t, awake) {
  const s = obj.size;
  ctx.save();
  const bob = awake ? Math.sin(t * 5) * 3 : 0;
  ctx.translate(0, bob);
  switch (obj.kind) {
    case 'sun': {
      ctx.strokeStyle = colour; ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + (awake ? t * 0.6 : 0);
        line(ctx, Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72, Math.cos(a) * s, Math.sin(a) * s, colour, 5);
      }
      circle(ctx, 0, 0, s * 0.62, colour); circle(ctx, -s * 0.2, -s * 0.08, 3, '#7a5b00'); circle(ctx, s * 0.2, -s * 0.08, 3, '#7a5b00');
      break;
    }
    case 'moon': { // crescent as a single path, so it never erases the backdrop
      ctx.fillStyle = colour; ctx.beginPath();
      ctx.arc(0, 0, s * 0.82, Math.PI * 0.3, Math.PI * 1.7);
      ctx.arc(s * 0.42, 0, s * 0.68, Math.PI * 1.55, Math.PI * 0.45, true);
      ctx.closePath(); ctx.fill();
      circle(ctx, -s * 0.42, -s * 0.3, 4, 'rgba(180,150,60,.55)');
      circle(ctx, -s * 0.55, s * 0.28, 3, 'rgba(180,150,60,.55)');
      break;
    }
    case 'cloud':
      circle(ctx, -s * 0.5, s * 0.12, s * 0.42, colour); circle(ctx, 0, -s * 0.12, s * 0.55, colour);
      circle(ctx, s * 0.52, s * 0.14, s * 0.4, colour); rect(ctx, -s * 0.85, s * 0.05, s * 1.7, s * 0.4, colour); break;
    case 'star': {
      ctx.fillStyle = colour; ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? s * 0.45 : s, a = i * TAU / 10 - Math.PI / 2;
        ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); break;
    }
    case 'bird': {
      const flap = awake ? Math.sin(t * 10) * s * 0.35 : s * 0.18;
      ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-s, flap); ctx.quadraticCurveTo(-s * 0.4, -s * 0.5, 0, 0);
      ctx.quadraticCurveTo(s * 0.4, -s * 0.5, s, flap); ctx.stroke();
      circle(ctx, 0, s * 0.12, s * 0.24, colour); break;
    }
    case 'tree': rect(ctx, -4, s * 0.1, 8, s * 0.8, '#6d4c41');
      circle(ctx, 0, -s * 0.35, s * 0.62, colour); circle(ctx, -s * 0.45, -s * 0.05, s * 0.42, colour);
      circle(ctx, s * 0.45, -s * 0.05, s * 0.42, colour);
      circle(ctx, -s * 0.25, -s * 0.4, 4, '#e74c3c'); circle(ctx, s * 0.3, -s * 0.2, 4, '#e74c3c'); break;
    case 'pine': rect(ctx, -4, s * 0.45, 8, s * 0.4, '#6d4c41');
      tri(ctx, 0, -s * 0.55, s * 0.95, s * 0.95, colour); tri(ctx, 0, -s * 0.05, s * 1.3, s * 1.05, colour);
      tri(ctx, 0, s * 0.42, s * 1.6, s * 1.0, colour);
      circle(ctx, -s * 0.3, s * 0.3, 4, '#e74c3c'); circle(ctx, s * 0.34, s * 0.05, 4, '#f1c40f'); break;
    case 'house':
      rect(ctx, -s * 0.75, -s * 0.15, s * 1.5, s * 1.05, colour);
      tri(ctx, 0, -s * 0.62, s * 1.85, s * 0.95, '#8e3b2f');
      rect(ctx, -s * 0.18, s * 0.28, s * 0.36, s * 0.62, '#5d4037');
      rect(ctx, -s * 0.58, s * 0.02, s * 0.3, s * 0.3, '#ffd166');
      rect(ctx, s * 0.3, s * 0.02, s * 0.3, s * 0.3, '#ffd166'); break;
    case 'lighthouse':
      ctx.fillStyle = '#f4f1ea'; ctx.beginPath();
      ctx.moveTo(-s * 0.34, s); ctx.lineTo(-s * 0.2, -s * 0.75); ctx.lineTo(s * 0.2, -s * 0.75); ctx.lineTo(s * 0.34, s);
      ctx.closePath(); ctx.fill();
      rect(ctx, -s * 0.27, -s * 0.3, s * 0.54, s * 0.34, colour);
      rect(ctx, -s * 0.31, s * 0.32, s * 0.62, s * 0.34, colour);
      rect(ctx, -s * 0.26, -s * 1.02, s * 0.52, s * 0.3, '#ffd166');
      tri(ctx, 0, -s * 1.18, s * 0.72, s * 0.4, '#33566b');
      if (awake) { ctx.fillStyle = 'rgba(255,230,130,.4)'; tri(ctx, -s * 1.5, -s * 0.85, s * 2.4, s * 0.7, 'rgba(255,230,130,.35)'); }
      break;
    case 'boat':
      ctx.fillStyle = colour; ctx.beginPath();
      ctx.moveTo(-s, s * 0.25); ctx.lineTo(s, s * 0.25); ctx.lineTo(s * 0.62, s * 0.78); ctx.lineTo(-s * 0.62, s * 0.78);
      ctx.closePath(); ctx.fill();
      line(ctx, 0, s * 0.25, 0, -s * 0.95, '#6d4c41', 5);
      tri(ctx, s * 0.34, -s * 0.42, s * 0.68, s * 1.05, '#fff8ec');
      tri(ctx, -s * 0.3, -s * 0.3, s * 0.55, s * 0.8, '#ffe3c2'); break;
    case 'fish':
      ctx.fillStyle = colour; ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.52, 0, 0, TAU); ctx.fill();
      tri(ctx, -s * 1.05, 0, s * 0.7, s * 0.95, colour);
      circle(ctx, s * 0.5, -s * 0.12, 3.4, '#123'); break;
    case 'shell': ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(0, s * 0.3, s * 0.8, Math.PI, TAU); ctx.fill();
      line(ctx, 0, s * 0.3, -s * 0.6, -s * 0.35, 'rgba(160,60,80,.6)', 3);
      line(ctx, 0, s * 0.3, 0, -s * 0.5, 'rgba(160,60,80,.6)', 3);
      line(ctx, 0, s * 0.3, s * 0.6, -s * 0.35, 'rgba(160,60,80,.6)', 3); break;
    case 'crab': circle(ctx, 0, 0, s * 0.62, colour);
      circle(ctx, -s * 0.85, -s * 0.45, s * 0.36, colour); circle(ctx, s * 0.85, -s * 0.45, s * 0.36, colour);
      circle(ctx, -s * 0.22, -s * 0.3, 3.4, '#fff'); circle(ctx, s * 0.22, -s * 0.3, 3.4, '#fff');
      line(ctx, -s * 0.6, s * 0.4, -s, s * 0.75, colour, 4); line(ctx, s * 0.6, s * 0.4, s, s * 0.75, colour, 4); break;
    case 'balloon': circle(ctx, 0, -s * 0.25, s * 0.78, colour);
      circle(ctx, -s * 0.28, -s * 0.55, s * 0.2, 'rgba(255,255,255,.55)');
      ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(0, s * 0.55); ctx.quadraticCurveTo(s * 0.3, s * 0.95, 0, s * 1.3); ctx.stroke(); break;
    case 'kite': ctx.fillStyle = colour; ctx.beginPath();
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.7, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.7, 0); ctx.closePath(); ctx.fill();
      line(ctx, 0, -s, 0, s, 'rgba(255,255,255,.7)', 2);
      ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(0, s); ctx.quadraticCurveTo(s * 0.5, s * 1.4, s * 0.15, s * 1.8); ctx.stroke(); break;
    case 'cat': {
      circle(ctx, 0, s * 0.25, s * 0.62, colour); circle(ctx, 0, -s * 0.42, s * 0.48, colour);
      tri(ctx, -s * 0.34, -s * 0.82, s * 0.34, s * 0.42, colour);
      tri(ctx, s * 0.34, -s * 0.82, s * 0.34, s * 0.42, colour);
      const eye = awake ? 3.6 : 1.6;
      circle(ctx, -s * 0.18, -s * 0.45, eye, awake ? '#27ae60' : '#222');
      circle(ctx, s * 0.18, -s * 0.45, eye, awake ? '#27ae60' : '#222');
      ctx.strokeStyle = colour; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(s * 0.55, s * 0.55);
      ctx.quadraticCurveTo(s * 1.15, s * 0.5, s * 1.05, awake ? -s * 0.5 : -s * 0.05); ctx.stroke();
      if (!awake) { ctx.fillStyle = 'rgba(60,80,140,.85)'; ctx.font = `bold ${Math.round(s * 0.7)}px sans-serif`; ctx.fillText('z', s * 0.55, -s * 0.85); }
      break;
    }
    case 'owl': circle(ctx, 0, 0, s * 0.72, colour);
      circle(ctx, -s * 0.28, -s * 0.2, s * 0.3, '#fff8ec'); circle(ctx, s * 0.28, -s * 0.2, s * 0.3, '#fff8ec');
      circle(ctx, -s * 0.28, -s * 0.2, awake ? 5 : 3, '#222'); circle(ctx, s * 0.28, -s * 0.2, awake ? 5 : 3, '#222');
      tri(ctx, 0, s * 0.18, s * 0.3, s * 0.28, '#f39c12');
      tri(ctx, -s * 0.5, -s * 0.72, s * 0.34, s * 0.4, colour); tri(ctx, s * 0.5, -s * 0.72, s * 0.34, s * 0.4, colour); break;
    case 'cup': rect(ctx, -s * 0.6, -s * 0.5, s * 1.2, s, colour);
      ctx.strokeStyle = colour; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(s * 0.75, 0, s * 0.36, -1.2, 1.2); ctx.stroke();
      rect(ctx, -s * 0.6, -s * 0.62, s * 1.2, s * 0.16, 'rgba(255,255,255,.75)'); break;
    case 'cake': rect(ctx, -s * 0.85, -s * 0.1, s * 1.7, s * 0.75, colour);
      rect(ctx, -s * 0.85, -s * 0.42, s * 1.7, s * 0.34, '#fff5f7');
      circle(ctx, 0, -s * 0.62, s * 0.26, '#e74c3c'); break;
    case 'sign': rect(ctx, -3, -s * 0.1, 6, s * 1.1, '#6d4c41');
      ctx.fillStyle = colour; ctx.beginPath();
      ctx.moveTo(-s * 0.95, -s * 0.75); ctx.lineTo(s * 0.55, -s * 0.75); ctx.lineTo(s * 1.0, -s * 0.38);
      ctx.lineTo(s * 0.55, 0); ctx.lineTo(-s * 0.95, 0); ctx.closePath(); ctx.fill();
      circle(ctx, -s * 0.55, -s * 0.38, 4, '#fff8ec'); break;
    case 'flag': line(ctx, -s * 0.5, s, -s * 0.5, -s, '#6d4c41', 5);
      ctx.fillStyle = colour; ctx.beginPath();
      ctx.moveTo(-s * 0.5, -s); ctx.lineTo(s * 0.95, -s * 0.68); ctx.lineTo(-s * 0.5, -s * 0.34);
      ctx.closePath(); ctx.fill(); break;
    case 'flower': line(ctx, 0, s * 0.2, 0, s, '#27ae60', 4);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6;
        circle(ctx, Math.cos(a) * s * 0.45, -s * 0.25 + Math.sin(a) * s * 0.45, s * 0.34, colour);
      }
      circle(ctx, 0, -s * 0.25, s * 0.3, '#f9e79f'); break;
    case 'wave': ctx.strokeStyle = colour; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, s * 0.3, s * 0.85, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); break;
    case 'key': ctx.strokeStyle = colour; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.42, 0, TAU); ctx.stroke();
      line(ctx, -s * 0.05, 0, s * 0.95, 0, colour, 6);
      line(ctx, s * 0.6, 0, s * 0.6, s * 0.45, colour, 6);
      line(ctx, s * 0.95, 0, s * 0.95, s * 0.55, colour, 6); break;
    case 'window': rect(ctx, -s * 0.62, -s * 0.85, s * 1.24, s * 1.7, '#6d4c41');
      rect(ctx, -s * 0.48, -s * 0.7, s * 0.96, s * 1.4, colour);
      line(ctx, 0, -s * 0.7, 0, s * 0.7, '#6d4c41', 4);
      line(ctx, -s * 0.48, 0, s * 0.48, 0, '#6d4c41', 4); break;
    case 'clock': circle(ctx, 0, 0, s * 0.85, '#fff8ec');
      ctx.strokeStyle = colour; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, TAU); ctx.stroke();
      line(ctx, 0, 0, 0, -s * 0.55, '#333', 5);
      line(ctx, 0, 0, awake ? -s * 0.5 : s * 0.45, s * 0.25, '#333', 5);
      circle(ctx, 0, 0, 4, '#c0392b'); break;
    case 'lamp': line(ctx, 0, s, 0, -s * 0.35, '#37474f', 6);
      circle(ctx, 0, -s * 0.62, s * 0.42, colour);
      if (colour !== '#2c3e50') circle(ctx, 0, -s * 0.62, s * 0.72, 'rgba(255,209,102,.28)');
      rect(ctx, -s * 0.4, s * 0.92, s * 0.8, 6, '#37474f'); break;
    case 'lantern': line(ctx, 0, -s * 1.5, 0, -s * 0.7, 'rgba(255,255,255,.5)', 2);
      ctx.fillStyle = colour; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.72, s * 0.9, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2;
      for (const dx of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.ellipse(dx * s, 0, s * 0.3, s * 0.9, 0, 0, TAU); ctx.stroke(); }
      circle(ctx, 0, 0, s * 1.05, 'rgba(255,220,120,.16)');
      rect(ctx, -s * 0.3, -s * 0.98, s * 0.6, 6, '#8d6e63');
      line(ctx, 0, s * 0.9, 0, s * 1.35, '#f1c40f', 4); break;
    case 'stall': { // striped awning over a counter, goods sit in front of it
      rect(ctx, -s * 0.92, -s * 0.28, s * 1.84, s * 1.2, '#5d4037');
      rect(ctx, -s * 0.92, s * 0.34, s * 1.84, 9, '#3e2723');
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#fff5e6' : colour;
        ctx.beginPath();
        const x0 = -s * 1.05 + i * s * 0.35;
        ctx.moveTo(x0, -s * 0.34); ctx.lineTo(x0 + s * 0.35, -s * 0.34);
        ctx.lineTo(x0 + s * 0.28, -s * 0.82); ctx.lineTo(x0 + s * 0.07, -s * 0.82);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(x0 + s * 0.175, -s * 0.34, s * 0.175, 0, Math.PI); ctx.fill();
      }
      line(ctx, -s * 0.92, -s * 0.3, -s * 0.92, s * 0.92, '#3e2723', 6);
      line(ctx, s * 0.92, -s * 0.3, s * 0.92, s * 0.92, '#3e2723', 6);
      break;
    }
    case 'dumpling': ctx.fillStyle = colour; ctx.beginPath();
      ctx.arc(0, s * 0.25, s * 0.85, Math.PI, TAU); ctx.fill();
      rect(ctx, -s * 0.85, s * 0.2, s * 1.7, s * 0.3, colour);
      ctx.strokeStyle = 'rgba(180,140,90,.7)'; ctx.lineWidth = 3;
      for (const dx of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.arc(dx * s, s * 0.2, s * 0.28, Math.PI, TAU); ctx.stroke(); } break;
    case 'apple': circle(ctx, -s * 0.3, s * 0.12, s * 0.58, colour); circle(ctx, s * 0.3, s * 0.12, s * 0.58, colour);
      line(ctx, 0, -s * 0.35, s * 0.12, -s * 0.8, '#6d4c41', 4);
      ctx.fillStyle = '#27ae60'; ctx.beginPath(); ctx.ellipse(s * 0.42, -s * 0.72, s * 0.36, s * 0.18, 0.6, 0, TAU); ctx.fill(); break;
    case 'gem': ctx.fillStyle = colour; ctx.beginPath();
      ctx.moveTo(-s * 0.8, -s * 0.3); ctx.lineTo(-s * 0.35, -s * 0.8); ctx.lineTo(s * 0.35, -s * 0.8);
      ctx.lineTo(s * 0.8, -s * 0.3); ctx.lineTo(0, s * 0.9); ctx.closePath(); ctx.fill();
      line(ctx, -s * 0.8, -s * 0.3, s * 0.8, -s * 0.3, 'rgba(255,255,255,.8)', 3);
      line(ctx, 0, s * 0.9, -s * 0.35, -s * 0.8, 'rgba(255,255,255,.5)', 2); break;
    case 'bottle': rect(ctx, -s * 0.42, -s * 0.2, s * 0.84, s * 1.15, colour);
      rect(ctx, -s * 0.18, -s * 0.95, s * 0.36, s * 0.8, colour);
      rect(ctx, -s * 0.42, s * 0.1, s * 0.84, s * 0.42, '#fff8ec'); break;
    case 'table': rect(ctx, -s * 0.95, -s * 0.35, s * 1.9, 10, colour);
      rect(ctx, -s * 0.8, -s * 0.2, 8, s * 0.95, colour); rect(ctx, s * 0.72, -s * 0.2, 8, s * 0.95, colour);
      rect(ctx, -s * 0.95, -s * 0.62, s * 1.9, s * 0.3, 'rgba(255,255,255,.65)'); break;
    case 'book': rect(ctx, -s * 0.62, -s * 0.8, s * 1.24, s * 1.6, colour);
      rect(ctx, -s * 0.62, -s * 0.8, s * 0.24, s * 1.6, 'rgba(0,0,0,.3)');
      rect(ctx, -s * 0.2, -s * 0.5, s * 0.62, 6, '#fff8ec');
      rect(ctx, -s * 0.2, -s * 0.18, s * 0.62, 6, '#fff8ec'); break;
    case 'plant': ctx.fillStyle = '#b5651d'; ctx.beginPath();
      ctx.moveTo(-s * 0.55, s * 0.1); ctx.lineTo(s * 0.55, s * 0.1); ctx.lineTo(s * 0.38, s * 0.95); ctx.lineTo(-s * 0.38, s * 0.95);
      ctx.closePath(); ctx.fill();
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = colour; ctx.beginPath();
        ctx.ellipse(i * s * 0.26, -s * 0.35 - Math.abs(i) * -4, s * 0.2, s * 0.62, i * 0.42, 0, TAU); ctx.fill();
      } break;
    case 'snowman': circle(ctx, 0, s * 0.55, s * 0.68, '#ffffff'); circle(ctx, 0, -s * 0.42, s * 0.46, '#ffffff');
      ctx.strokeStyle = '#d6e9f7'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, s * 0.55, s * 0.68, 0, TAU); ctx.stroke();
      rect(ctx, -s * 0.5, -s * 0.08, s, s * 0.24, colour); // scarf: the diff recolours this
      tri(ctx, s * 0.62, -s * 0.42, s * 0.55, s * 0.22, '#e67e22');
      circle(ctx, -s * 0.16, -s * 0.55, 3.4, '#222'); circle(ctx, s * 0.16, -s * 0.55, 3.4, '#222');
      rect(ctx, -s * 0.42, -s * 1.05, s * 0.84, s * 0.3, '#37474f');
      rect(ctx, -s * 0.62, -s * 0.78, s * 1.24, 7, '#37474f'); break;
    case 'gift': rect(ctx, -s * 0.7, -s * 0.35, s * 1.4, s * 1.15, colour);
      rect(ctx, -s * 0.78, -s * 0.62, s * 1.56, s * 0.32, colour);
      rect(ctx, -5, -s * 0.62, 10, s * 1.42, '#f9e79f');
      circle(ctx, -s * 0.28, -s * 0.85, s * 0.24, '#f9e79f'); circle(ctx, s * 0.28, -s * 0.85, s * 0.24, '#f9e79f'); break;
    case 'bell': ctx.fillStyle = colour; ctx.beginPath();
      ctx.arc(0, s * 0.25, s * 0.72, Math.PI, TAU); ctx.fill();
      rect(ctx, -s * 0.85, s * 0.2, s * 1.7, s * 0.24, colour);
      circle(ctx, 0, s * 0.62, s * 0.24, '#b7950b'); circle(ctx, 0, -s * 0.62, s * 0.2, '#b7950b'); break;
    case 'candle': rect(ctx, -s * 0.34, -s * 0.25, s * 0.68, s * 1.15, '#fff5e6');
      ctx.fillStyle = colour; ctx.beginPath();
      ctx.ellipse(0, -s * 0.62 + (awake ? Math.sin(t * 9) * 2 : 0), s * 0.26, s * 0.46, 0, 0, TAU); ctx.fill();
      circle(ctx, 0, -s * 0.6, s * 0.62, 'rgba(255,180,60,.25)'); break;
    case 'temple': rect(ctx, -s * 1.05, s * 0.25, s * 2.1, s * 0.85, colour);
      rect(ctx, -s * 0.8, -s * 0.3, s * 1.6, s * 0.6, colour);
      rect(ctx, -s * 0.52, -s * 0.85, s * 1.04, s * 0.6, colour);
      tri(ctx, 0, -s * 1.15, s * 1.3, s * 0.55, '#8a7a5c');
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      for (let i = -3; i <= 3; i++) rect(ctx, i * s * 0.28 - 3, s * 0.3, 6, s * 0.75, 'rgba(0,0,0,.22)'); break;
    case 'door': rect(ctx, -s * 0.62, -s * 0.95, s * 1.24, s * 1.9, colour);
      ctx.beginPath(); ctx.arc(0, -s * 0.95, s * 0.62, Math.PI, TAU); ctx.fillStyle = colour; ctx.fill();
      circle(ctx, s * 0.34, 0, 5, '#f1c40f');
      line(ctx, 0, -s * 1.4, 0, s * 0.95, 'rgba(0,0,0,.35)', 4); break;
    case 'mushroom': rect(ctx, -s * 0.3, -s * 0.05, s * 0.6, s * 0.85, '#fff5e6');
      ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.95, Math.PI, TAU); ctx.fill();
      circle(ctx, -s * 0.4, -s * 0.45, s * 0.17, '#fff'); circle(ctx, s * 0.32, -s * 0.62, s * 0.14, '#fff');
      circle(ctx, s * 0.05, -s * 0.25, s * 0.12, '#fff'); break;
    case 'frog': circle(ctx, 0, s * 0.18, s * 0.66, colour);
      circle(ctx, -s * 0.4, -s * 0.42, s * 0.3, colour); circle(ctx, s * 0.4, -s * 0.42, s * 0.3, colour);
      circle(ctx, -s * 0.4, -s * 0.45, awake ? 5 : 3.4, '#123'); circle(ctx, s * 0.4, -s * 0.45, awake ? 5 : 3.4, '#123');
      ctx.strokeStyle = '#145a32'; ctx.lineWidth = 3; ctx.beginPath();
      ctx.arc(0, s * 0.1, s * 0.4, 0.2, Math.PI - 0.2); ctx.stroke();
      circle(ctx, 0, s * 0.5, s * 0.36, '#d5f5e3'); break;
    case 'butterfly': {
      const flap = awake ? 0.45 + Math.abs(Math.sin(t * 8)) * 0.55 : 1;
      ctx.save(); ctx.scale(flap, 1);
      ctx.fillStyle = colour;
      ctx.beginPath(); ctx.ellipse(-s * 0.55, -s * 0.3, s * 0.55, s * 0.42, -0.6, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.55, -s * 0.3, s * 0.55, s * 0.42, 0.6, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-s * 0.45, s * 0.35, s * 0.42, s * 0.34, 0.6, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.45, s * 0.35, s * 0.42, s * 0.34, -0.6, 0, TAU); ctx.fill();
      ctx.restore();
      rect(ctx, -3, -s * 0.7, 6, s * 1.4, '#333'); break;
    }
    case 'bee': ctx.fillStyle = colour; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.8, s * 0.55, 0, 0, TAU); ctx.fill();
      rect(ctx, -s * 0.35, -s * 0.5, s * 0.28, s, '#333'); rect(ctx, s * 0.18, -s * 0.5, s * 0.28, s, '#333');
      circle(ctx, -s * 0.1, -s * 0.72, s * 0.4, 'rgba(255,255,255,.75)');
      circle(ctx, s * 0.45, -s * 0.72, s * 0.34, 'rgba(255,255,255,.75)'); break;
    case 'tower': ctx.fillStyle = colour; ctx.beginPath();
      ctx.moveTo(-s * 0.62, s * 1.05); ctx.lineTo(-s * 0.42, -s * 0.8); ctx.lineTo(s * 0.42, -s * 0.8); ctx.lineTo(s * 0.62, s * 1.05);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -s * 0.8, s * 0.58, Math.PI, TAU); ctx.fillStyle = '#3d4a75'; ctx.fill();
      rect(ctx, -s * 0.2, s * 0.45, s * 0.4, s * 0.6, '#ffd166');
      rect(ctx, -s * 0.34, -s * 0.15, s * 0.24, s * 0.34, '#ffd166');
      rect(ctx, s * 0.12, -s * 0.15, s * 0.24, s * 0.34, '#ffd166'); break;
    case 'telescope': ctx.save(); ctx.rotate(-0.6);
      rect(ctx, -s * 0.95, -s * 0.22, s * 1.9, s * 0.44, colour);
      rect(ctx, s * 0.75, -s * 0.3, s * 0.34, s * 0.6, '#8a6d1f');
      ctx.restore();
      line(ctx, 0, s * 0.1, -s * 0.55, s, '#5d4037', 6);
      line(ctx, 0, s * 0.1, s * 0.55, s, '#5d4037', 6);
      line(ctx, 0, s * 0.1, 0, s, '#5d4037', 6); break;
    case 'gear': {
      ctx.fillStyle = colour;
      for (let i = 0; i < 8; i++) {
        ctx.save(); ctx.rotate(i * TAU / 8 + (awake ? t * 0.8 : 0));
        rect(ctx, -s * 0.16, -s * 0.98, s * 0.32, s * 0.42, colour); ctx.restore();
      }
      circle(ctx, 0, 0, s * 0.72, colour);
      circle(ctx, 0, 0, s * 0.34, '#232c47'); break;
    }
    default: circle(ctx, 0, 0, s * 0.6, colour);
  }
  ctx.restore();
}

// Draw a whole panel at (ox, oy). side: 'left' original, 'right' twin.
export function paintPanel(ctx, scene, side, ox, oy, t) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath(); ctx.rect(0, 0, PANEL.w, PANEL.h); ctx.clip();
  paintBackdrop(ctx, scene, side);
  const diffByObject = new Map(scene.diffs.map((d) => [d.at, d]));
  scene.objects.forEach((obj, i) => {
    const diff = diffByObject.get(i);
    let { x, y, size, colour } = obj;
    let awake = false, flip = 1;
    if (side === 'right' && diff) {
      if (diff.how === 'missing') return;
      if (diff.how === 'colour') colour = diff.alt;
      if (diff.how === 'moved') { x += diff.dx || 0; y += diff.dy || 0; }
      if (diff.how === 'bigger') size = Math.round(size * 1.5);
      if (diff.how === 'flipped') flip = -1;
      if (diff.how === 'awake') awake = true;
    }
    ctx.save();
    ctx.translate(x, y); ctx.scale(flip, 1);
    paintObject(ctx, { ...obj, size }, colour, t, awake);
    ctx.restore();
    if (side === 'right' && diff && diff.how === 'twin') {
      ctx.save();
      ctx.translate(x + size * 1.15, y + size * 0.55);
      paintObject(ctx, { ...obj, size: Math.round(size * 0.62) }, colour, t, false);
      ctx.restore();
    }
  });
  // faint quadrant grid: Mira's announced scans refer to it
  ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1; ctx.setLineDash([6, 7]);
  ctx.beginPath(); ctx.moveTo(PANEL.w / 2, 0); ctx.lineTo(PANEL.w / 2, PANEL.h);
  ctx.moveTo(0, PANEL.h / 2); ctx.lineTo(PANEL.w, PANEL.h / 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('NW', 8, 20); ctx.fillText('NE', PANEL.w - 34, 20);
  ctx.fillText('SW', 8, PANEL.h - 10); ctx.fillText('SE', PANEL.w - 34, PANEL.h - 10);
  ctx.restore();
}
