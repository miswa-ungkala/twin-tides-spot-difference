// Mira, the rival cartographer: she hunts the same twin picture on a visible
// schedule, announces where she will look next, and reads how you play.
// Her pace is a pure function of elapsed ticks and your finds, so a replay
// with the same clicks always produces the same race (deterministic).

export const RIVAL_NAME = 'MIRA';

const QUADRANT_WORDS = {
  N: 'the north edge', S: 'the south edge', W: 'the west side', E: 'the east side',
  NW: 'the NW quadrant', NE: 'the NE quadrant', SW: 'the SW quadrant', SE: 'the SE quadrant',
};

// Mira scans in a fixed order per scene; the intent line names the quadrant
// of the next difference she will claim, so the player can race her there.
export function rivalIntent(scene, rivalFound, playerFound, combo) {
  const next = scene.diffs[rivalFound];
  if (!next) return { line: 'MIRA has charted every difference.', read: 'Beat her total to take the bonus.' };
  const where = QUADRANT_WORDS[next.quad] || 'the middle';
  let read = 'She watches your cursor, not the picture.';
  if (combo >= 3) read = `READS YOU: ${combo} finds in a row — she quickens her pace.`;
  else if (playerFound > rivalFound) read = 'READS YOU: you lead, so she stops double-checking.';
  else if (rivalFound > playerFound) read = 'READS YOU: she leads and starts showboating.';
  else if (playerFound === 0) read = 'READS YOU: no finds yet — she thinks you are bluffing.';
  return { line: `MIRA INTENDS: scan ${where} next.`, read };
}

// Seconds until Mira claims her next difference. A hot combo or a player
// lead makes her faster; falling behind makes her careless and slower.
export function rivalInterval(scene, playerFound, rivalFound, combo, mistakes) {
  let every = scene.rivalEvery;
  if (combo >= 3) every -= 4;
  if (playerFound > rivalFound) every -= 3;
  if (rivalFound > playerFound + 1) every += 4;
  if (mistakes >= 2) every -= 2;
  return Math.max(8, every);
}

export function rivalGrade(playerFound, rivalFound, total) {
  if (playerFound >= total && rivalFound < total) return 'OUT-CHARTED MIRA';
  if (rivalFound >= total && playerFound < total) return 'MIRA CHARTED IT FIRST';
  if (playerFound > rivalFound) return 'AHEAD OF MIRA';
  if (playerFound < rivalFound) return 'BEHIND MIRA';
  return 'NECK AND NECK';
}
