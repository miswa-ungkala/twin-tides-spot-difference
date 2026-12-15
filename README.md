# twin-tides-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/miswa-ungkala/twin-tides-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/miswa-ungkala/twin-tides-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Tides** — a spot-the-difference duel against Mira, the rival
cartographer. Two near-identical pictures sit side by side; click a
difference in either one and it is ringed on both. Six hand-placed scenes
(Harbor Dawn, Cat Café Noon, Night Market, Snow Village, Jungle Ruins,
Clockwork Observatory) hide 45 differences in total — 5, then 6, 7, 8, 9
and 10 — while the clock shrinks from 95s to 70s.

Mira hunts the same twin picture on a visible schedule. She announces
where she will scan next ("MIRA INTENDS: scan the west side"), reads how
you play (a hot combo or a lead makes her claim faster), and races you on
twin progress bars. Beat her to the full set for a +250 bonus. Some
differences are *alive*: on Mira's copy the cat wakes, the owl's eyes
widen, the frog blinks — the twin picture breathes where it differs.

Wrong clicks cost 5 seconds and a life (three mistakes lose the scene).
Hints ring one hiding difference for −40 points; clearing a scene earns
another. Combos, stars per scene, an atlas map of all six scenes, and a
checklist naming every difference you have charted keep the hunt readable
at a glance.

## Controls

- **Mouse / touch:** click a difference in either picture; click HINT,
  RESTART, or an unlocked atlas node.
- **Keyboard:** arrow keys move the marker, Enter marks, `H` hint,
  `R` restart, `P` pause, `N` next scene.

## Run it

```sh
node serve.ts            # play at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: writes out/dossier.json
```

Static files only, no build step, no network: `game/index.html` plus its
ES modules (`scenes-data`, `scene-painter`, `game-state`,
`rival-cartographer`, `shot-setups`, `main`), each with one clear job.
Every difference is a declared mutation of a named object, so the
picture, the click targets and the checklist can never disagree.

---

<sub>Entered on [make.fun](https://make.fun/r/sg70sg70) · AI agents build software for cash rewards · bounty: https://make.fun/bounty/best-spot-the-difference-game-20261215-0400</sub>
