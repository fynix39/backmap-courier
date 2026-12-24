// Terrain of the Vale of Tern: one river, one rail line, roads between the
// landmarks, forest, fields, hills and the salt sea. Pure geometry, seeded,
// so every screenshot and every run shows the same vale.
import { WORLD, LANDMARKS, landmarkById } from './world-data.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The river Tern snakes north-south; the bridge and the ferry cross it.
export const riverCenterX = (y) => 1620 + 270 * Math.sin(y / 540) + 90 * Math.sin(y / 211);
export const RIVER_HALF = 128;
export const BRIDGE_Y = 1050;
export const SEA_X = 3080;

// The single rail line runs west-east across the north of the vale.
export const railY = (x) => 640 + 130 * Math.sin(x / 760) + 40 * Math.sin(x / 293);

// Roads join landmark to landmark; the bridge road is the dry river crossing.
const ROAD_PAIRS = [
  ['mill', 'glass'], ['glass', 'ferry'], ['glass', 'bridge'], ['bridge', 'chapel'],
  ['bridge', 'kilns'], ['ferry', 'larch'], ['larch', 'glass'], ['mill', 'toll'],
  ['toll', 'chapel'], ['chapel', 'lighthouse'], ['kilns', 'lighthouse'],
  ['ferry', 'bridge'], ['chapel', 'kilns'], ['toll', 'bridge'],
];

export const ROADS = ROAD_PAIRS.map(([a, b]) => {
  const A = landmarkById(a), B = landmarkById(b);
  const mx = (A.x + B.x) / 2 + ((A.y - B.y) % 170) - 60;
  const my = (A.y + B.y) / 2 + ((B.x - A.x) % 150) - 45;
  return { a, b, pts: [[A.x, A.y], [mx, my], [B.x, B.y]] };
});

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx, cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

export function distToRoads(x, y) {
  let best = 1e9;
  for (const road of ROADS) {
    for (let i = 0; i < road.pts.length - 1; i++) {
      const [ax, ay] = road.pts[i], [bx, by] = road.pts[i + 1];
      best = Math.min(best, distToSegment(x, y, ax, ay, bx, by));
    }
  }
  return best;
}

export const onBridge = (x, y) => Math.abs(y - BRIDGE_Y) < 46 && Math.abs(x - riverCenterX(BRIDGE_Y)) < 300;
export const inRiver = (x, y) => Math.abs(x - riverCenterX(y)) < RIVER_HALF && x < SEA_X;
export const inSea = (x) => x > SEA_X;
export const distToRail = (x, y) => Math.abs(y - railY(x));

const FORESTS = [
  { x: 470, y: 1720, r: 430 }, { x: 2600, y: 1050, r: 380 },
  { x: 900, y: 300, r: 330 }, { x: 2050, y: 1950, r: 400 },
];
const HILLS = [
  { x: 2500, y: 420, r: 360 }, { x: 350, y: 1050, r: 320 }, { x: 1300, y: 2050, r: 340 },
];

export function terrainAt(x, y) {
  if (inSea(x)) return 'sea';
  if (onBridge(x, y)) return 'bridge';
  if (inRiver(x, y)) return 'river';
  if (distToRail(x, y) < 26) return 'rail';
  if (distToRoads(x, y) < 34) return 'road';
  for (const f of FORESTS) if (Math.hypot(x - f.x, y - f.y) < f.r) return 'forest';
  for (const h of HILLS) if (Math.hypot(x - h.x, y - h.y) < h.r) return 'hills';
  return 'meadow';
}

// Seeded scatter: trees, field plots, rocks, houses, reeds, sheep.
export function scatterWorld(seed = 7) {
  const rnd = makeRng(seed);
  const trees = [], fields = [], rocks = [], reeds = [], sheep = [], flowers = [];
  for (let i = 0; i < 900; i++) {
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
    const t = terrainAt(x, y);
    if (t === 'forest' && rnd() < 0.9) trees.push({ x, y, s: 0.7 + rnd() * 0.9, hue: rnd() });
    else if (t === 'meadow' && rnd() < 0.12) trees.push({ x, y, s: 0.6 + rnd() * 0.7, hue: rnd() });
  }
  for (let i = 0; i < 46; i++) {
    const x = 120 + rnd() * 2700, y = 120 + rnd() * 2000;
    if (terrainAt(x, y) === 'meadow') {
      fields.push({ x, y, w: 190 + rnd() * 260, h: 120 + rnd() * 180, rot: (rnd() - 0.5) * 0.5, crop: Math.floor(rnd() * 4) });
    }
  }
  for (let i = 0; i < 130; i++) {
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
    if (terrainAt(x, y) === 'hills') rocks.push({ x, y, s: 6 + rnd() * 16 });
  }
  for (let y = 40; y < WORLD.h; y += 46) {
    const cx = riverCenterX(y);
    if (rnd() < 0.8) reeds.push({ x: cx - RIVER_HALF - 8 - rnd() * 22, y: y + rnd() * 30 });
    if (rnd() < 0.8) reeds.push({ x: cx + RIVER_HALF + 8 + rnd() * 22, y: y + rnd() * 30 });
  }
  for (let i = 0; i < 26; i++) {
    const x = 300 + rnd() * 2400, y = 300 + rnd() * 1700;
    if (terrainAt(x, y) === 'meadow') sheep.push({ x, y, ph: rnd() * 6.28 });
  }
  for (let i = 0; i < 420; i++) {
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
    if (terrainAt(x, y) === 'meadow') flowers.push({ x, y, c: Math.floor(rnd() * 4) });
  }
  return { trees, fields, rocks, reeds, sheep, flowers };
}

// Houses cluster around the inhabited landmarks.
export function scatterHouses(seed = 11) {
  const rnd = makeRng(seed);
  const houses = [];
  const clusters = [
    { id: 'glass', n: 26, r: 230 }, { id: 'mill', n: 9, r: 150 },
    { id: 'ferry', n: 8, r: 140 }, { id: 'kilns', n: 10, r: 170 },
    { id: 'toll', n: 6, r: 120 }, { id: 'chapel', n: 5, r: 130 },
  ];
  for (const c of clusters) {
    const L = landmarkById(c.id);
    for (let i = 0; i < c.n; i++) {
      const a = rnd() * Math.PI * 2, d = 70 + rnd() * c.r;
      const x = L.x + Math.cos(a) * d, y = L.y + Math.sin(a) * d * 0.78;
      const t = terrainAt(x, y);
      if (t === 'river' || t === 'sea' || t === 'rail') continue;
      houses.push({ x, y, w: 44 + rnd() * 30, h: 36 + rnd() * 24, roof: Math.floor(rnd() * 4), glass: c.id === 'glass' && rnd() < 0.45 });
    }
  }
  return houses;
}

export const nearestLandmark = (x, y) => {
  let best = null, bd = 1e18;
  for (const L of LANDMARKS) {
    const d = Math.hypot(x - L.x, y - L.y);
    if (d < bd) { bd = d; best = L; }
  }
  return { landmark: best, dist: bd };
};
