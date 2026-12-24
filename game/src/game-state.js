// BACKMAP rules: Tobin's body-forms, weather, contracts, events and the ink
// that spreads across his back. Movement is where the hook lives: the form
// you fold into decides which terrain is a road and which is a wall.
import { WORLD, LANDMARKS, CONTRACTS, FORMS, WEATHERS, EVENTS, FEATS, landmarkById } from './world-data.js';
import { terrainAt, inRiver, inSea, onBridge, riverCenterX, railY, distToRail, distToRoads, nearestLandmark } from './terrain.js';

export function createGame(seed = 1) {
  return {
    seed,
    time: 0,               // seconds played
    clock: 8 * 60,         // minutes since midnight; the day ends at 20:00
    score: 0,
    done: 0,               // contracts delivered
    contractIndex: 0,
    carrying: false,
    contractLeft: CONTRACTS[0].mins * 60,
    form: 'foot',
    weather: 'clear',
    weatherLeft: 150,
    event: null,
    eventLeft: 0,
    eventTimer: 75,
    player: { x: 980, y: 1080, vx: 0, vy: 0, face: 1, moving: false, stamina: 1 },
    inked: new Set(['glass']),       // landmarks tattooed onto his back
    visitedRoads: new Set(),
    feats: [],
    toast: null, toastLeft: 0,
    dialogue: null, dialogueLeft: 0,
    waypoint: null,
    finished: false,
    trail: [],             // recent positions, drawn as fresh ink
  };
}

export const activeContract = (g) => CONTRACTS[Math.min(g.contractIndex, CONTRACTS.length - 1)];
export const formById = (id) => FORMS.find((f) => f.id === id);
export const formUnlocked = (g, form) => g.done >= form.unlockAt;
export const hasFeat = (g, name) => g.feats.includes(name);

export function targetLandmark(g) {
  const c = activeContract(g);
  return landmarkById(g.carrying ? c.to : c.from);
}

// Route to the target, bent through the bridge when the river is in the way
// and Tobin is not in a form that can cross water.
export function routePoints(g) {
  const t = targetLandmark(g);
  const p = g.player;
  const pts = [{ x: p.x, y: p.y }];
  const canSwim = g.form === 'skiff' || g.weather === 'frost';
  const pSide = Math.sign(p.x - riverCenterX(p.y));
  const tSide = Math.sign(t.x - riverCenterX(t.y));
  if (!canSwim && pSide !== tSide && !onBridge(p.x, p.y)) {
    pts.push({ x: riverCenterX(1050) - 240 * pSide, y: 1050 });
    pts.push({ x: riverCenterX(1050) + 240 * tSide, y: 1050 });
  }
  if (g.waypoint) pts.push({ x: g.waypoint.x, y: g.waypoint.y });
  pts.push({ x: t.x, y: t.y });
  return pts;
}

// A road between two inked landmarks is a known road: Tobin's back
// remembers every stone of it, so he travels it a fifth faster. This is
// what makes the tattoo a route-planning decision, not a trophy shelf —
// the long way over inked roads often beats the short way over raw vale.
export function onKnownRoad(g, x, y) {
  if (g.inked.size < 2) return false;
  return distToRoads(x, y) < 34 && terrainAt(x, y) === 'road';
}

export const KNOWN_ROAD_BONUS = 1.2;

// Speed multiplier from form x terrain x weather: the heart of route choice.
export function speedFactor(g, x, y) {
  const t = terrainAt(x, y);
  const w = g.weather;
  const known = onKnownRoad(g, x, y) ? KNOWN_ROAD_BONUS : 1;
  switch (g.form) {
    case 'foot': {
      if (t === 'river') return w === 'frost' ? 0.85 : 0;
      if (t === 'sea') return 0;
      let f = t === 'road' || t === 'bridge' ? 1.15 : t === 'forest' ? 0.8 : t === 'hills' ? 0.62 : 1;
      if (w === 'rain' && !hasFeat(g, 'Iron Soles')) f *= 0.78;
      return f * known;
    }
    case 'cycle': {
      if (t === 'river' || t === 'sea') return 0;
      let f = t === 'road' || t === 'bridge' ? 1.25 : t === 'rail' ? 0.7 : t === 'forest' ? 0.45 : t === 'hills' ? 0.4 : 0.72;
      if (w === 'rain') f *= 0.62;
      if (w === 'frost' && t === 'road') f *= 0.8;
      return f * known;
    }
    case 'skiff': {
      if (w === 'frost') return 0;
      if (t === 'river' || t === 'sea') return w === 'rain' ? 1.3 : 1;
      return 0;
    }
    case 'rail': {
      return distToRail(x, y) < 40 ? 1 : 0;
    }
    default: return 1;
  }
}

export function trySetForm(g, formId) {
  const form = formById(formId);
  if (!form || !formUnlocked(g, form)) return false;
  const p = g.player;
  const probe = { ...g, form: formId };
  if (speedFactor(probe, p.x, p.y) <= 0 && formId !== 'foot') {
    g.toast = formId === 'skiff' ? 'Skiffback needs water under you' :
              formId === 'rail' ? 'Railfold needs the rail line' :
              'You cannot fold into that here';
    g.toastLeft = 2.4;
    return false;
  }
  g.form = formId;
  g.toast = `Folded into ${form.name} — ${form.note}`;
  g.toastLeft = 2.2;
  return true;
}

function awardFeats(g) {
  for (const feat of FEATS) {
    if (g.done >= feat.at && !g.feats.includes(feat.name)) {
      g.feats.push(feat.name);
      g.toast = `FEAT EARNED: ${feat.name} — ${feat.note}`;
      g.toastLeft = 4;
    }
  }
  for (const form of FORMS) {
    if (g.done === form.unlockAt && form.unlockAt > 0) {
      g.toast = `NEW BODY-FORM: ${form.name} (key ${form.key}) — ${form.note}`;
      g.toastLeft = 4.5;
    }
  }
}

export function interact(g) {
  const c = activeContract(g);
  const t = targetLandmark(g);
  const p = g.player;
  if (Math.hypot(p.x - t.x, p.y - t.y) > 120) return false;
  if (!g.carrying) {
    g.carrying = true;
    g.dialogue = { who: c.giver, text: `“${c.cargo} — to ${landmarkById(c.to).name}. Don’t tilt it.”` };
    g.dialogueLeft = 4;
    return true;
  }
  // Deliver: pay scaled by time left, event bonus and the Brass Bell feat.
  let pay = c.pay + Math.max(0, Math.round(g.contractLeft / 6));
  if (g.event && g.event.name === 'FERRY BELL!' && (c.from === 'ferry' || c.to === 'ferry')) pay *= 2;
  if (g.event && g.event.name === 'MARKET HOUR' && (c.from === 'glass' || c.to === 'glass')) pay = Math.round(pay * 1.5);
  if (hasFeat(g, 'Brass Bell')) pay = Math.round(pay * 1.1);
  g.score += pay;
  g.done += 1;
  g.carrying = false;
  g.dialogue = { who: c.giver, text: `“Delivered! +${pay} marks. Your back grows another road.”` };
  g.dialogueLeft = 4;
  if (g.done >= CONTRACTS.length) { g.finished = true; return true; }
  g.contractIndex += 1;
  g.contractLeft = activeContract(g).mins * 60;
  awardFeats(g);
  return true;
}

export function updateGame(g, dt, input) {
  if (g.finished) return;
  g.time += dt;
  g.clock += dt * 0.55; // a working day, compressed
  if (g.clock >= 20 * 60) g.finished = true;
  g.contractLeft = Math.max(0, g.contractLeft - dt);
  if (g.toastLeft > 0) g.toastLeft -= dt;
  if (g.dialogueLeft > 0) g.dialogueLeft -= dt;

  // Weather turns; events flare and fade.
  g.weatherLeft -= dt;
  if (g.weatherLeft <= 0) {
    const i = WEATHERS.findIndex((w) => w.id === g.weather);
    g.weather = WEATHERS[(i + 1 + (g.seed % 2)) % WEATHERS.length].id;
    g.weatherLeft = 140 + (g.done * 13) % 60;
    const w = WEATHERS.find((x) => x.id === g.weather);
    g.toast = `${w.icon} ${w.name}: ${w.effect}`;
    g.toastLeft = 3.5;
    if (g.weather === 'frost' && g.form === 'skiff') g.form = 'foot';
  }
  g.eventTimer -= dt;
  if (g.eventTimer <= 0 && !g.event) {
    g.event = EVENTS[g.done % EVENTS.length];
    g.eventLeft = 60;
    g.eventTimer = 150;
  }
  if (g.event) { g.eventLeft -= dt; if (g.eventLeft <= 0) g.event = null; }

  // Movement: keyboard vector, or steer to a clicked waypoint.
  const p = g.player;
  let dx = input.x, dy = input.y;
  if (dx === 0 && dy === 0 && g.waypoint) {
    const wx = g.waypoint.x - p.x, wy = g.waypoint.y - p.y;
    const d = Math.hypot(wx, wy);
    if (d < 26) g.waypoint = null;
    else { dx = wx / d; dy = wy / d; }
  }
  const mag = Math.hypot(dx, dy);
  p.moving = mag > 0.01;
  if (p.moving) {
    dx /= mag; dy /= mag;
    if (dx !== 0) p.face = Math.sign(dx);
    const sprint = input.sprint && p.stamina > 0.05 && g.form === 'foot';
    p.stamina = Math.max(0, Math.min(1, p.stamina + (sprint ? -dt * 0.4 : dt * 0.22)));
    const base = formById(g.form).speed * (sprint ? 1.55 : 1);
    const wind = g.weather === 'tailwind' ? dx * 42 : 0;
    const nx = p.x + (dx * base * speedFactor(g, p.x + dx * 30, p.y) + wind) * dt;
    const ny = p.y + dy * base * speedFactor(g, p.x, p.y + dy * 30) * dt;
    // Slide along banks and walls instead of sticking to them.
    if (speedFactor(g, nx, p.y) > 0) p.x = nx;
    if (speedFactor(g, p.x, ny) > 0) p.y = ny;
    if (g.form === 'rail') p.y += (railY(p.x) - p.y) * Math.min(1, dt * 6);
    if (g.form === 'skiff' && inRiver(p.x, p.y)) p.y += dt * (g.weather === 'rain' ? 46 : 24); // current
    p.x = Math.max(40, Math.min(WORLD.w - 40, p.x));
    p.y = Math.max(40, Math.min(WORLD.h - 40, p.y));
    g.trail.push({ x: p.x, y: p.y });
    if (g.trail.length > 260) g.trail.shift();
  } else {
    p.stamina = Math.min(1, p.stamina + dt * 0.3);
  }

  // Ink: reaching a landmark tattoos it onto Tobin's back for good.
  const { landmark, dist } = nearestLandmark(p.x, p.y);
  if (dist < 150 && !g.inked.has(landmark.id)) {
    g.inked.add(landmark.id);
    g.score += 25;
    g.toast = `✒ ${landmark.name} inked onto your back (+25) — ${g.inked.size}/9 landmarks`;
    g.toastLeft = 3.5;
  }
  if (inSea(p.x) && g.form !== 'skiff') p.x = 3060;
  if (input.interact) interact(g);
}

export const fmtClock = (mins) => {
  const h = Math.floor(mins / 60), m = Math.floor(mins % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};
export const fmtTimer = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
export { LANDMARKS };
