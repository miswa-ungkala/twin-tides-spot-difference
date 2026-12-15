// Pure game rules for Twin Tides: no canvas, no clock, no randomness.
// The browser feeds it clicks and fixed ticks; the self-test feeds it the
// same calls and checks every outcome, so what is tested is what is played.

import { SCENES, diffPoint, diffRadius } from './scenes-data.js';
import { rivalInterval } from './rival-cartographer.js';

export const START_LIVES = 3;
export const START_HINTS = 3;
export const WRONG_TIME_PENALTY = 5;

export function newCampaign() {
  return {
    level: 0, score: 0, hints: START_HINTS, stars: SCENES.map(() => 0),
    unlocked: 1, totalFound: 0, totalMistakes: 0, finished: false,
    scene: null,
  };
}

export function startScene(campaign, level) {
  const scene = SCENES[level];
  campaign.level = level;
  campaign.scene = {
    found: scene.diffs.map(() => false),
    foundCount: 0, rivalFound: 0, rivalClock: 0,
    timeLeft: scene.time, lives: START_LIVES, combo: 0, bestCombo: 0,
    mistakes: 0, elapsed: 0, phase: 'playing', // playing | cleared | lost
    hintIndex: -1, hintClock: 0, lastEvent: `Find ${scene.diffs.length} differences. Mira is already looking.`,
    log: [`${scene.name}: ${scene.diffs.length} differences, ${scene.time}s on the clock.`],
    marks: [], // {x, y, ok, age} click feedback, panel space
  };
  return campaign.scene;
}

function logEvent(state, text) {
  state.lastEvent = text;
  state.log = [text, ...state.log].slice(0, 4);
}

// Click in panel space (either panel; both share coordinates).
export function clickPanel(campaign, x, y) {
  const state = campaign.scene;
  const scene = SCENES[campaign.level];
  if (!state || state.phase !== 'playing') return { result: 'ignored' };
  for (let i = 0; i < scene.diffs.length; i++) {
    if (state.found[i]) continue;
    const p = diffPoint(scene, scene.diffs[i]);
    const dx = x - p.x, dy = y - p.y;
    if (dx * dx + dy * dy <= diffRadius(scene, scene.diffs[i]) ** 2) {
      state.found[i] = true;
      state.foundCount++;
      campaign.totalFound++;
      state.combo++;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      const gained = 100 + 25 * (state.combo - 1) + Math.floor(state.timeLeft / 2);
      campaign.score += gained;
      if (state.hintIndex === i) state.hintIndex = -1;
      state.marks.push({ x: p.x, y: p.y, ok: true, age: 0 });
      logEvent(state, `Found: ${scene.diffs[i].label} (+${gained}). ${scene.diffs.length - state.foundCount} remain.`);
      if (state.foundCount === scene.diffs.length) clearScene(campaign);
      return { result: 'found', index: i, gained };
    }
  }
  state.mistakes++;
  campaign.totalMistakes++;
  state.combo = 0;
  state.lives--;
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
  state.marks.push({ x, y, ok: false, age: 0 });
  logEvent(state, `Not a difference: -${WRONG_TIME_PENALTY}s, ${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left.`);
  if (state.lives <= 0) loseScene(campaign, 'Out of lives — Mira keeps this page of the atlas.');
  else if (state.timeLeft <= 0) loseScene(campaign, 'Time up — the twin picture fades.');
  return { result: 'wrong', lives: state.lives };
}

export function useHint(campaign) {
  const state = campaign.scene;
  const scene = SCENES[campaign.level];
  if (!state || state.phase !== 'playing') return { result: 'ignored' };
  if (campaign.hints <= 0) { logEvent(state, 'No hints left. Earn one by clearing a scene.'); return { result: 'none' }; }
  const next = state.found.findIndex((f) => !f);
  if (next === -1) return { result: 'ignored' };
  campaign.hints--;
  campaign.score = Math.max(0, campaign.score - 40);
  state.hintIndex = next;
  state.hintClock = 4;
  logEvent(state, `Hint (-40): look in the ${scene.diffs[next].quad} — something ${scene.diffs[next].how === 'missing' ? 'is missing' : 'changed'} there.`);
  return { result: 'hint', index: next };
}

function clearScene(campaign) {
  const state = campaign.scene;
  const scene = SCENES[campaign.level];
  state.phase = 'cleared';
  const beatRival = state.rivalFound < scene.diffs.length;
  const bonus = Math.floor(state.timeLeft) * 5 + (beatRival ? 250 : 0) + state.lives * 50;
  campaign.score += bonus;
  campaign.hints += 1;
  const stars = state.mistakes === 0 && beatRival ? 3 : state.mistakes <= 1 ? 2 : 1;
  campaign.stars[campaign.level] = Math.max(campaign.stars[campaign.level], stars);
  campaign.unlocked = Math.max(campaign.unlocked, Math.min(SCENES.length, campaign.level + 2));
  if (campaign.level === SCENES.length - 1) campaign.finished = true;
  logEvent(state, `Scene cleared! +${bonus} bonus${beatRival ? ' (beat Mira +250)' : ''}, +1 hint, ${stars} star${stars > 1 ? 's' : ''}.`);
}

function loseScene(campaign, why) {
  const state = campaign.scene;
  state.phase = 'lost';
  state.combo = 0;
  logEvent(state, why);
}

// Advance by dt seconds (browser passes real dt; tests pass fixed steps).
export function tick(campaign, dt) {
  const state = campaign.scene;
  const scene = SCENES[campaign.level];
  if (!state || state.phase !== 'playing') return;
  state.elapsed += dt;
  state.timeLeft -= dt;
  for (const mark of state.marks) mark.age += dt;
  state.marks = state.marks.filter((m) => m.age < 1.2);
  if (state.hintClock > 0) {
    state.hintClock -= dt;
    if (state.hintClock <= 0) state.hintIndex = -1;
  }
  // Mira claims differences on her announced schedule.
  if (state.rivalFound < scene.diffs.length) {
    state.rivalClock += dt;
    const every = rivalInterval(scene, state.foundCount, state.rivalFound, state.combo, state.mistakes);
    if (state.rivalClock >= every) {
      state.rivalClock = 0;
      const claimed = scene.diffs[state.rivalFound];
      state.rivalFound++;
      logEvent(state, `Mira charted the ${claimed.label} (${state.rivalFound}/${scene.diffs.length}). Race her to the rest!`);
    }
  }
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    loseScene(campaign, 'Time up — the twin picture fades.');
  }
}

export function remaining(campaign) {
  const scene = SCENES[campaign.level];
  return scene.diffs.length - campaign.scene.foundCount;
}
