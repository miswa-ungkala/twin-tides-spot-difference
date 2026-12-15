// Six hand-placed twin scenes. Every difference is a declared mutation of a
// named object, so the picture, the click targets and the checklist can never
// disagree: the painter draws the mutation, the state machine tests the same
// coordinates, and the self-test walks both.
//
// Object:  [kind, x, y, size, colour] in panel space (560 x 470).
// Diff:    { at: objectIndex, how: mutation, label, hint quadrant }
// Mutations (right panel only): missing, colour, extra, moved, bigger,
// flipped, twin (a second small copy), awake (it moves / glows: a living diff).

const o = (kind, x, y, size, colour) => ({ kind, x, y, size, colour });

export const PANEL = { w: 560, h: 470 };

export const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dawn', place: 'Port Lumen', time: 95, rivalEvery: 26,
    sky: ['#ffd9a0', '#ff9e7d', '#7ec8e3'], ground: '#2e7d9b', ground2: '#1d5a73',
    backdrop: 'harbor', blurb: 'Fishing boats wake under a peach sky.',
    objects: [
      o('sun', 86, 74, 34, '#ffdf6b'), o('cloud', 210, 58, 30, '#fff3e0'),
      o('cloud', 420, 84, 26, '#ffe8d6'), o('bird', 320, 66, 16, '#33566b'),
      o('bird', 368, 96, 13, '#33566b'), o('lighthouse', 492, 196, 58, '#e4572e'),
      o('house', 96, 252, 44, '#f2e3c6'), o('house', 188, 262, 38, '#e8b4a0'),
      o('tree', 272, 248, 40, '#3d9970'), o('lamp', 338, 262, 30, '#ffd166'),
      o('flag', 492, 118, 20, '#e4572e'), o('boat', 120, 368, 52, '#c0392b'),
      o('boat', 300, 392, 46, '#2471a3'), o('boat', 452, 362, 40, '#7d3c98'),
      o('fish', 206, 424, 18, '#f39c12'), o('fish', 392, 430, 15, '#1abc9c'),
      o('shell', 64, 438, 16, '#f5b7b1'), o('crab', 512, 436, 18, '#e74c3c'),
      o('balloon', 150, 140, 24, '#e74c3c'), o('kite', 452, 168, 22, '#8e44ad'),
      o('cat', 252, 322, 22, '#5d4037'), o('cup', 356, 322, 16, '#ecf0f1'),
      o('sign', 40, 330, 26, '#8d6e63'), o('flower', 420, 306, 16, '#e91e63'),
      o('star', 512, 52, 13, '#fff9c4'), o('wave', 180, 452, 26, '#aed6f1'),
      o('wave', 470, 404, 22, '#aed6f1'), o('key', 318, 168, 16, '#f1c40f'),
    ],
    diffs: [
      { at: 10, how: 'colour', alt: '#2471a3', label: 'lighthouse flag', quad: 'NE' },
      { at: 13, how: 'missing', label: 'purple boat', quad: 'SE' },
      { at: 18, how: 'bigger', label: 'red balloon', quad: 'NW' },
      { at: 15, how: 'colour', alt: '#e74c3c', label: 'teal fish', quad: 'SE' },
      { at: 20, how: 'awake', label: 'sleeping cat', quad: 'SW' },
    ],
  },
  {
    id: 'cafe', name: 'Cat Café Noon', place: 'Rue Moustache', time: 90, rivalEvery: 23,
    sky: ['#f7e8c9', '#f2d5a0', '#e8b4a0'], ground: '#b08968', ground2: '#8d6e63',
    backdrop: 'cafe', blurb: 'Six cats, one sunny window, zero hurry.',
    objects: [
      o('window', 96, 108, 52, '#aed6f1'), o('window', 280, 108, 52, '#aed6f1'),
      o('window', 464, 108, 52, '#aed6f1'), o('clock', 280, 214, 30, '#5d4037'),
      o('lamp', 92, 226, 28, '#ffd166'), o('lamp', 468, 226, 28, '#ffd166'),
      o('sign', 182, 222, 26, '#7d3c98'), o('book', 378, 222, 22, '#c0392b'),
      o('table', 110, 348, 52, '#8d6e63'), o('table', 280, 362, 52, '#8d6e63'),
      o('table', 450, 348, 52, '#8d6e63'), o('cat', 110, 306, 26, '#e67e22'),
      o('cat', 280, 320, 26, '#5d4037'), o('cat', 450, 306, 26, '#ecf0f1'),
      o('cup', 70, 330, 15, '#e74c3c'), o('cup', 240, 344, 15, '#2471a3'),
      o('cup', 410, 330, 15, '#27ae60'), o('cake', 150, 330, 18, '#f5b7b1'),
      o('cake', 320, 344, 18, '#f9e79f'), o('flower', 492, 330, 16, '#e91e63'),
      o('plant', 44, 428, 30, '#27ae60'), o('plant', 516, 428, 30, '#27ae60'),
      o('cat', 190, 428, 24, '#7d3c98'), o('cat', 372, 428, 24, '#f39c12'),
      o('balloon', 190, 96, 20, '#1abc9c'), o('star', 372, 92, 14, '#f1c40f'),
      o('key', 516, 300, 15, '#f1c40f'), o('fish', 44, 300, 16, '#5dade2'),
    ],
    diffs: [
      { at: 3, how: 'moved', dx: 0, dy: -26, label: 'wall clock', quad: 'N' },
      { at: 11, how: 'colour', alt: '#2471a3', label: 'ginger cat', quad: 'SW' },
      { at: 18, how: 'missing', label: 'lemon cake', quad: 'S' },
      { at: 24, how: 'bigger', label: 'teal balloon', quad: 'NW' },
      { at: 6, how: 'flipped', label: 'café sign', quad: 'W' },
      { at: 22, how: 'awake', label: 'purple cat', quad: 'SW' },
    ],
  },
  {
    id: 'market', name: 'Night Market', place: 'Lantern Row', time: 85, rivalEvery: 21,
    sky: ['#1b2a4a', '#27355e', '#3b2d5c'], ground: '#2c2140', ground2: '#1e1830',
    backdrop: 'market', blurb: 'Lanterns, dumplings and a moon that watches.',
    objects: [
      o('moon', 492, 66, 30, '#f9e79f'), o('star', 70, 54, 13, '#fff9c4'),
      o('star', 180, 88, 11, '#fff9c4'), o('star', 330, 50, 12, '#fff9c4'),
      o('lantern', 80, 150, 26, '#e74c3c'), o('lantern', 180, 132, 24, '#f39c12'),
      o('lantern', 280, 150, 26, '#e91e63'), o('lantern', 380, 132, 24, '#1abc9c'),
      o('lantern', 480, 150, 26, '#f1c40f'), o('stall', 104, 300, 62, '#c0392b'),
      o('stall', 280, 312, 62, '#7d3c98'), o('stall', 456, 300, 62, '#2471a3'),
      o('dumpling', 72, 304, 17, '#f7e8c9'), o('dumpling', 136, 304, 17, '#f7e8c9'),
      o('apple', 248, 316, 16, '#e74c3c'), o('apple', 312, 316, 16, '#27ae60'),
      o('gem', 424, 304, 17, '#5dade2'), o('gem', 488, 304, 17, '#af7ac5'),
      o('cat', 104, 404, 24, '#ecf0f1'), o('owl', 280, 402, 24, '#a67c52'),
      o('cat', 456, 404, 24, '#e67e22'), o('sign', 190, 392, 24, '#f39c12'),
      o('sign', 370, 392, 24, '#1abc9c'), o('cup', 70, 440, 15, '#e91e63'),
      o('bottle', 490, 436, 17, '#27ae60'), o('flower', 190, 446, 15, '#e91e63'),
      o('flower', 370, 446, 15, '#f1c40f'), o('bird', 408, 84, 15, '#aed6f1'),
    ],
    diffs: [
      { at: 7, how: 'colour', alt: '#e74c3c', label: 'teal lantern', quad: 'NE' },
      { at: 13, how: 'missing', label: 'second dumpling', quad: 'W' },
      { at: 15, how: 'colour', alt: '#f39c12', label: 'green apple', quad: 'S' },
      { at: 19, how: 'awake', label: 'market owl', quad: 'S' },
      { at: 24, how: 'bigger', label: 'green bottle', quad: 'SE' },
      { at: 1, how: 'twin', label: 'corner star', quad: 'NW' },
      { at: 21, how: 'flipped', label: 'amber sign', quad: 'SW' },
    ],
  },
  {
    id: 'snow', name: 'Snow Village', place: 'Frost Hollow', time: 80, rivalEvery: 19,
    sky: ['#a8c8e8', '#c9dff2', '#eaf4fc'], ground: '#eef6fc', ground2: '#d6e9f7',
    backdrop: 'snow', blurb: 'Every roof wears a white hat tonight.',
    objects: [
      o('moon', 84, 66, 28, '#fdf6d8'), o('star', 220, 52, 12, '#ffffff'),
      o('star', 400, 76, 12, '#ffffff'), o('cloud', 320, 104, 28, '#ffffff'),
      o('pine', 64, 238, 48, '#1e6b52'), o('pine', 496, 238, 48, '#1e6b52'),
      o('house', 180, 262, 52, '#c0392b'), o('house', 380, 262, 52, '#2471a3'),
      o('window', 180, 268, 20, '#ffd166'), o('window', 380, 268, 20, '#ffd166'),
      o('snowman', 280, 330, 40, '#ffffff'), o('lamp', 110, 340, 28, '#ffd166'),
      o('lamp', 450, 340, 28, '#ffd166'), o('pine', 180, 392, 36, '#27ae60'),
      o('pine', 380, 392, 36, '#27ae60'), o('gift', 84, 430, 20, '#e91e63'),
      o('gift', 476, 430, 20, '#7d3c98'), o('bell', 280, 168, 20, '#f1c40f'),
      o('bird', 452, 140, 15, '#e74c3c'), o('cat', 196, 442, 22, '#5d4037'),
      o('owl', 364, 442, 22, '#a67c52'), o('sign', 280, 438, 24, '#8d6e63'),
      o('candle', 132, 442, 16, '#f39c12'), o('candle', 428, 442, 16, '#f39c12'),
      o('balloon', 140, 132, 20, '#5dade2'), o('kite', 500, 330, 20, '#e67e22'),
      o('star', 508, 52, 12, '#ffffff'), o('flower', 44, 360, 14, '#e91e63'),
    ],
    diffs: [
      { at: 10, how: 'colour', alt: '#e74c3c', label: 'snowman scarf', quad: 'S' },
      { at: 8, how: 'colour', alt: '#2c3e50', label: 'lit window', quad: 'W' },
      { at: 17, how: 'missing', label: 'gold bell', quad: 'N' },
      { at: 15, how: 'bigger', label: 'pink gift', quad: 'SW' },
      { at: 18, how: 'moved', dx: -34, dy: 18, label: 'robin', quad: 'NE' },
      { at: 5, how: 'twin', label: 'tall pine', quad: 'E' },
      { at: 20, how: 'awake', label: 'snow owl', quad: 'SE' },
      { at: 24, how: 'colour', alt: '#e91e63', label: 'blue balloon', quad: 'NW' },
    ],
  },
  {
    id: 'jungle', name: 'Jungle Ruins', place: 'Temple of Twins', time: 75, rivalEvery: 17,
    sky: ['#7ec850', '#4da653', '#2e7d4f'], ground: '#3a6b35', ground2: '#2a5227',
    backdrop: 'jungle', blurb: 'Two stone twins guard a door that hums.',
    objects: [
      o('sun', 492, 64, 30, '#ffdf6b'), o('cloud', 120, 62, 28, '#e8f8e0'),
      o('bird', 250, 74, 16, '#e91e63'), o('bird', 330, 104, 14, '#f39c12'),
      o('temple', 280, 252, 92, '#b8a88a'), o('door', 280, 300, 40, '#5d4037'),
      o('gem', 280, 196, 20, '#1abc9c'), o('tree', 72, 250, 56, '#1e6b52'),
      o('tree', 488, 250, 56, '#1e6b52'), o('mushroom', 96, 392, 26, '#e74c3c'),
      o('mushroom', 464, 392, 26, '#e74c3c'), o('frog', 180, 430, 22, '#27ae60'),
      o('frog', 380, 430, 22, '#27ae60'), o('butterfly', 150, 150, 18, '#af7ac5'),
      o('butterfly', 410, 150, 18, '#5dade2'), o('flower', 64, 448, 16, '#e91e63'),
      o('flower', 496, 448, 16, '#f1c40f'), o('key', 196, 330, 17, '#f1c40f'),
      o('key', 364, 330, 17, '#f1c40f'), o('owl', 120, 320, 24, '#a67c52'),
      o('cat', 440, 320, 24, '#e67e22'), o('apple', 240, 446, 16, '#e74c3c'),
      o('apple', 320, 446, 16, '#e74c3c'), o('sign', 280, 398, 24, '#8d6e63'),
      o('star', 64, 140, 12, '#fff9c4'), o('bee', 330, 170, 14, '#f1c40f'),
      o('bee', 230, 170, 14, '#f1c40f'), o('shell', 448, 448, 15, '#f5b7b1'),
    ],
    diffs: [
      { at: 6, how: 'colour', alt: '#e74c3c', label: 'temple gem', quad: 'N' },
      { at: 9, how: 'bigger', label: 'red mushroom', quad: 'SW' },
      { at: 13, how: 'colour', alt: '#f39c12', label: 'violet butterfly', quad: 'NW' },
      { at: 17, how: 'missing', label: 'left gold key', quad: 'W' },
      { at: 11, how: 'awake', label: 'pond frog', quad: 'SW' },
      { at: 22, how: 'twin', label: 'fallen apple', quad: 'S' },
      { at: 3, how: 'moved', dx: 30, dy: -22, label: 'amber bird', quad: 'NE' },
      { at: 19, how: 'flipped', label: 'ruin owl', quad: 'W' },
      { at: 25, how: 'missing', label: 'honey bee', quad: 'N' },
    ],
  },
  {
    id: 'observatory', name: 'Clockwork Observatory', place: 'Gearspire', time: 70, rivalEvery: 15,
    sky: ['#141c33', '#1f2b4d', '#2d3a63'], ground: '#232c47', ground2: '#171f36',
    backdrop: 'observatory', blurb: 'Mira saved her sharpest eyes for last.',
    objects: [
      o('moon', 84, 70, 30, '#f9e79f'), o('star', 200, 50, 12, '#fff9c4'),
      o('star', 340, 84, 11, '#fff9c4'), o('star', 470, 48, 13, '#fff9c4'),
      o('tower', 280, 268, 96, '#5d6d9e'), o('clock', 280, 196, 44, '#f7e8c9'),
      o('telescope', 120, 330, 44, '#c9a227'), o('telescope', 440, 330, 44, '#c9a227'),
      o('gear', 110, 170, 30, '#b7950b'), o('gear', 450, 170, 30, '#b7950b'),
      o('gear', 280, 398, 26, '#7d6608'), o('lamp', 64, 420, 26, '#ffd166'),
      o('lamp', 496, 420, 26, '#ffd166'), o('book', 180, 430, 22, '#c0392b'),
      o('book', 380, 430, 22, '#2471a3'), o('owl', 180, 300, 24, '#a67c52'),
      o('cat', 380, 300, 24, '#ecf0f1'), o('gem', 140, 262, 17, '#af7ac5'),
      o('gem', 420, 262, 17, '#5dade2'), o('key', 230, 330, 16, '#f1c40f'),
      o('key', 330, 330, 16, '#f1c40f'), o('candle', 84, 300, 16, '#f39c12'),
      o('candle', 476, 300, 16, '#f39c12'), o('sign', 280, 452, 24, '#8d6e63'),
      o('bird', 392, 130, 15, '#aed6f1'), o('balloon', 168, 120, 19, '#e74c3c'),
      o('flower', 124, 452, 14, '#e91e63'), o('flower', 436, 452, 14, '#f1c40f'),
    ],
    diffs: [
      { at: 5, how: 'moved', dx: 0, dy: 24, label: 'tower clock', quad: 'N' },
      { at: 8, how: 'colour', alt: '#5dade2', label: 'brass gear', quad: 'NW' },
      { at: 13, how: 'missing', label: 'red star-book', quad: 'SW' },
      { at: 15, how: 'awake', label: 'telescope owl', quad: 'W' },
      { at: 18, how: 'colour', alt: '#e91e63', label: 'blue gem', quad: 'E' },
      { at: 20, how: 'twin', label: 'winding key', quad: 'S' },
      { at: 0, how: 'bigger', label: 'crescent moon', quad: 'NW' },
      { at: 24, how: 'flipped', label: 'night bird', quad: 'NE' },
      { at: 11, how: 'colour', alt: '#2c3e50', label: 'gate lamp', quad: 'SW' },
      { at: 26, how: 'missing', label: 'pink flower', quad: 'S' },
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);
export const diffPoint = (scene, diff) => {
  const obj = scene.objects[diff.at];
  return { x: obj.x + (diff.dx || 0) / 2, y: obj.y + (diff.dy || 0) / 2 };
};
export const diffRadius = (scene, diff) =>
  Math.max(34, Math.min(48, scene.objects[diff.at].size + 14));
