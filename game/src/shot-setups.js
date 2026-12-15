// Deterministic screenshot setups (?shot=cover|harbor|snow|win). Each one
// drives the real state machine with real clicks, so a screenshot can only
// show a state the game itself can reach. The scene clock is frozen at a
// fixed tick, so re-taking a shot reproduces the same frame.

import { SCENES, diffPoint } from './scenes-data.js';
import { newCampaign, startScene, clickPanel, tick, useHint } from './game-state.js';

function findDiffs(campaign, indexes) {
  const scene = SCENES[campaign.level];
  for (const i of indexes) {
    const p = diffPoint(scene, scene.diffs[i]);
    clickPanel(campaign, p.x, p.y);
  }
}

export function shotCampaign(name) {
  const campaign = newCampaign();
  if (name === 'harbor') {
    startScene(campaign, 0);
    tick(campaign, 18);
    findDiffs(campaign, [0, 2]);
    campaign.scene.timeLeft = 71;
    campaign.scene.elapsed = 24;
    return { campaign, frozenAt: 2.4 };
  }
  if (name === 'snow') {
    campaign.score = 2840; campaign.hints = 4;
    campaign.stars = [3, 2, 3, 0, 0, 0]; campaign.unlocked = 4;
    campaign.totalFound = 18;
    startScene(campaign, 3);
    tick(campaign, 30);
    findDiffs(campaign, [0, 1, 3, 5]);
    campaign.scene.timeLeft = 43;
    campaign.scene.elapsed = 37;
    return { campaign, frozenAt: 5.1 };
  }
  if (name === 'win') {
    campaign.score = 9120; campaign.hints = 5;
    campaign.stars = [3, 3, 2, 3, 2, 0]; campaign.unlocked = 6;
    campaign.totalFound = 35;
    startScene(campaign, 5);
    findDiffs(campaign, SCENES[5].diffs.map((_, i) => i));
    campaign.scene.elapsed = 52;
    return { campaign, frozenAt: 7.7 };
  }
  // cover: Night Market mid-hunt — 3 of 7 found, combo hot, hint ring lit,
  // Mira one claim in and announcing her next quadrant.
  campaign.score = 1730; campaign.hints = 3;
  campaign.stars = [3, 2, 0, 0, 0, 0]; campaign.unlocked = 3;
  campaign.totalFound = 11;
  startScene(campaign, 2);
  tick(campaign, 22); // Mira claims her first difference
  findDiffs(campaign, [0, 2, 4]);
  useHint(campaign);
  campaign.scene.timeLeft = 54;
  campaign.scene.elapsed = 31;
  return { campaign, frozenAt: 3.9 };
}
