// BACKMAP HUD: score, day clock, contract card, live event, body-form bar and
// the back-map — a minimap drawn as the tattoo spreading across Tobin's back,
// inked only where he has actually been.
import { WORLD, LANDMARKS, CONTRACTS, FORMS, WEATHERS, landmarkById } from './world-data.js';
import { riverCenterX, railY, ROADS, SEA_X } from './terrain.js';
import { activeContract, formUnlocked, targetLandmark, fmtClock, fmtTimer, hasFeat, onKnownRoad } from './game-state.js';
import { VIEW } from './render-world.js';

const INK = '#1d2b33';
const GOLD = '#e9b44c';
const CREAM = '#f7ecd2';
const PANEL = 'rgba(24,38,44,.94)';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(233,180,76,.65)'; ctx.lineWidth = 2; ctx.stroke();
}

function text(ctx, s, x, y, size, color = CREAM, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

export function drawTopBar(ctx, g) {
  panel(ctx, 14, 12, VIEW.w - 28, 58);
  text(ctx, 'BACKMAP', 34, 50, 30, GOLD);
  text(ctx, 'the courier whose back is the map', 196, 50, 15.5, 'rgba(247,236,210,.85)', 'left', 400);
  const weather = WEATHERS.find((w) => w.id === g.weather);
  const stats = [
    [`✦ ${g.score}`, 'marks'],
    [`☰ ${g.done}/${CONTRACTS.length}`, 'contracts'],
    [`✒ ${g.inked.size}/9`, 'inked'],
    [`◷ ${fmtClock(g.clock)}`, 'day ends 20:00'],
    [`${weather.icon} ${weather.name}`, weather.effect.split(',')[0]],
  ];
  let x = 560;
  for (const [big, small] of stats) {
    text(ctx, big, x, 42, 19, CREAM);
    text(ctx, small, x, 62, 11.5, 'rgba(247,236,210,.7)', 'left', 400);
    x += Math.max(118, ctx.measureText(big).width + 34);
  }
}

export function drawTaskCard(ctx, g) {
  const c = activeContract(g);
  const from = landmarkById(c.from), to = landmarkById(c.to);
  const target = targetLandmark(g);
  const dist = Math.round(Math.hypot(g.player.x - target.x, g.player.y - target.y) / 10);
  panel(ctx, 14, 82, 352, 196);
  text(ctx, g.carrying ? 'DELIVER' : 'PICK UP', 34, 112, 14, GOLD);
  text(ctx, c.name, 34, 140, 21.5, CREAM);
  text(ctx, `“${c.cargo}”`, 34, 164, 15, 'rgba(247,236,210,.9)', 'left', 400);
  text(ctx, `${from.name}  →  ${to.name}`, 34, 190, 16.5, '#a8d8c8');
  text(ctx, `for ${c.giver} · pays ${c.pay} marks`, 34, 214, 14.5, 'rgba(247,236,210,.85)', 'left', 400);
  const urgent = g.contractLeft < 45;
  text(ctx, `⏱ ${fmtTimer(g.contractLeft)} bonus time`, 34, 244, 17, urgent ? '#ff9d8a' : GOLD);
  text(ctx, `${dist} m to ${target.name}`, 196, 244, 15, CREAM);
  if (onKnownRoad(g, g.player.x, g.player.y)) {
    text(ctx, '✒ known road: +20% — your back remembers it', 34, 228, 13, GOLD);
  }
  // Contract pips: the whole day's work at a glance.
  for (let i = 0; i < CONTRACTS.length; i++) {
    ctx.fillStyle = i < g.done ? GOLD : i === g.contractIndex ? '#fff' : 'rgba(247,236,210,.28)';
    ctx.beginPath(); ctx.arc(40 + i * 26, 264, i === g.contractIndex ? 7 : 5.5, 0, 6.29); ctx.fill();
  }
}

export function drawEventBanner(ctx, g, t) {
  if (!g.event) return;
  const w = 560;
  const x = VIEW.w / 2 - w / 2;
  ctx.fillStyle = '#c1443c';
  ctx.beginPath(); ctx.roundRect(x, 82, w, 52, 13); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, `⚑ ${g.event.name}  ${Math.ceil(g.eventLeft)}s`, VIEW.w / 2, 108, 20, '#fff', 'center');
  text(ctx, g.event.text, VIEW.w / 2, 128, 13.5, 'rgba(255,255,255,.92)', 'center', 400);
}

// The back-map: parchment skin, river and rail, roads inked gold only once
// Tobin has stood at both ends, landmarks as red tattoo dots.
export function drawBackMap(ctx, g) {
  const W = 330, H = 252, X = VIEW.w - W - 14, Y = 82;
  panel(ctx, X, Y, W, H);
  text(ctx, 'YOUR BACK = THE MAP', X + 18, Y + 30, 15.5, GOLD);
  text(ctx, g.weather === 'fog' && !hasFeat(g, 'Inked Compass') ? 'fog fades ink…' : 'inked as you walk',
    X + W - 16, Y + 30, 11.5, 'rgba(247,236,210,.75)', 'right', 400);
  const mx = X + 16, my = Y + 42, mw = W - 32, mh = H - 58;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 10); ctx.clip();
  ctx.fillStyle = '#e9d9ae'; ctx.fillRect(mx, my, mw, mh);
  const sx = (wx) => mx + (wx / WORLD.w) * mw;
  const sy = (wy) => my + (wy / WORLD.h) * mh;
  ctx.fillStyle = '#7fb6c4';
  ctx.fillRect(sx(SEA_X), my, mw, mh);
  // River.
  ctx.strokeStyle = '#3f9db4'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let y = 0; y <= WORLD.h; y += 90) {
    const px = sx(riverCenterX(y)), py = sy(y);
    y === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
  // Rail.
  ctx.strokeStyle = '#6d5638'; ctx.lineWidth = 3; ctx.setLineDash([7, 5]);
  ctx.beginPath();
  for (let x = 0; x <= WORLD.w; x += 110) {
    const px = sx(x), py = sy(railY(x));
    x === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke(); ctx.setLineDash([]);
  // Roads: faint until both ends are inked, then tattoo gold.
  for (const road of ROADS) {
    const inkedRoad = g.inked.has(road.a) && g.inked.has(road.b);
    ctx.strokeStyle = inkedRoad ? '#b5791f' : 'rgba(122,90,46,.4)';
    ctx.lineWidth = inkedRoad ? 3.4 : 2;
    ctx.beginPath();
    road.pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(sx(x), sy(y)) : ctx.lineTo(sx(x), sy(y)));
    ctx.stroke();
  }
  // Contract route on the back.
  const target = targetLandmark(g);
  ctx.strokeStyle = '#c1443c'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(sx(g.player.x), sy(g.player.y));
  ctx.lineTo(sx(target.x), sy(target.y));
  ctx.stroke(); ctx.setLineDash([]);
  // Landmarks.
  for (const L of LANDMARKS) {
    const px = sx(L.x), py = sy(L.y);
    const inked = g.inked.has(L.id);
    ctx.fillStyle = inked ? '#c1443c' : 'rgba(29,43,51,.45)';
    ctx.beginPath(); ctx.arc(px, py, inked ? 5.5 : 4, 0, 6.29); ctx.fill();
    if (inked) {
      ctx.fillStyle = INK;
      ctx.font = '700 10.5px Georgia, serif';
      ctx.textAlign = px > mx + mw - 70 ? 'right' : 'left';
      ctx.fillText(L.name.replace(' Lighthouse', ''), px + (px > mx + mw - 70 ? -8 : 8), py + 3.5);
    }
  }
  // Tobin, as a gold star on his own skin.
  const px = sx(g.player.x), py = sy(g.player.y);
  ctx.fillStyle = GOLD;
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 ? 5 : 11;
    const vx = px + Math.cos(a) * r, vy = py + Math.sin(a) * r;
    i === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (g.weather === 'fog' && !hasFeat(g, 'Inked Compass')) {
    ctx.fillStyle = 'rgba(238,242,238,.45)'; ctx.fillRect(mx, my, mw, mh);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(138,100,32,.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 10); ctx.stroke();
}

export function drawFormBar(ctx, g) {
  const W = 640, X = VIEW.w / 2 - W / 2, Y = VIEW.h - 86;
  panel(ctx, X, Y, W, 72);
  FORMS.forEach((form, i) => {
    const fx = X + 14 + i * 156;
    const active = g.form === form.id;
    const unlocked = formUnlocked(g, form);
    ctx.fillStyle = active ? GOLD : 'rgba(247,236,210,.10)';
    ctx.beginPath(); ctx.roundRect(fx, Y + 10, 146, 52, 11); ctx.fill();
    if (active) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    const fg = active ? INK : unlocked ? CREAM : 'rgba(247,236,210,.42)';
    text(ctx, `${form.key} ${form.name}`, fx + 12, Y + 34, 16.5, fg);
    text(ctx, unlocked ? form.terrain : `unlocks at ${form.unlockAt} contracts`,
      fx + 12, Y + 54, 11.5, active ? 'rgba(29,43,51,.75)' : 'rgba(247,236,210,.65)', 'left', 400);
  });
}

export function drawControls(ctx, g) {
  panel(ctx, 14, VIEW.h - 86, 300, 72);
  text(ctx, 'WASD / arrows — move', 30, VIEW.h - 58, 14.5);
  text(ctx, 'click — set waypoint · E — pick up / deliver', 30, VIEW.h - 36, 13, 'rgba(247,236,210,.85)', 'left', 400);
  text(ctx, '1–4 — fold body-form · Shift — sprint', 30, VIEW.h - 17, 13, 'rgba(247,236,210,.85)', 'left', 400);
  // Feats, current form and stamina.
  panel(ctx, VIEW.w - 314, VIEW.h - 86, 300, 72);
  const featLine = !g.feats.length
    ? 'Feats: none yet — deliver to earn refits'
    : g.feats.length <= 3
      ? `Feats: ${g.feats.join(' · ')}`
      : `Feats: ${g.feats.slice(0, 2).join(' · ')} +${g.feats.length - 2} more`;
  text(ctx, featLine, VIEW.w - 298, VIEW.h - 58, 13.5, GOLD);
  text(ctx, `Form: ${FORMS.find((f) => f.id === g.form).name} · ${g.carrying ? 'carrying cargo' : 'empty-handed'}`,
    VIEW.w - 298, VIEW.h - 36, 13.5);
  ctx.fillStyle = 'rgba(247,236,210,.25)';
  ctx.beginPath(); ctx.roundRect(VIEW.w - 298, VIEW.h - 28, 268, 9, 4); ctx.fill();
  ctx.fillStyle = '#7fc46a';
  ctx.beginPath(); ctx.roundRect(VIEW.w - 298, VIEW.h - 28, 268 * g.player.stamina, 9, 4); ctx.fill();
}

export function drawToastAndDialogue(ctx, g) {
  if (g.dialogue && g.dialogueLeft > 0) {
    const w = 620, x = VIEW.w / 2 - w / 2, y = VIEW.h - 168;
    ctx.fillStyle = 'rgba(247,236,210,.96)';
    ctx.beginPath(); ctx.roundRect(x, y, w, 64, 14); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, g.dialogue.who, x + 22, y + 27, 15, '#b5523c');
    text(ctx, g.dialogue.text, x + 22, y + 50, 16.5, INK, 'left', 400);
  } else if (g.toast && g.toastLeft > 0) {
    ctx.font = '700 16px Georgia, serif';
    const w = ctx.measureText(g.toast).width + 44;
    const x = VIEW.w / 2 - w / 2, y = VIEW.h - 150;
    panel(ctx, x, y, w, 44, 12);
    text(ctx, g.toast, VIEW.w / 2, y + 29, 16, CREAM, 'center');
  }
}

export function drawTitle(ctx, g, t) {
  ctx.fillStyle = 'rgba(18,30,36,.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 780, x = VIEW.w / 2 - w / 2, y = 118;
  panel(ctx, x, y, w, 430, 22);
  text(ctx, 'BACKMAP', VIEW.w / 2, y + 92, 76, GOLD, 'center');
  text(ctx, 'Every road you walk is tattooed on your back.', VIEW.w / 2, y + 140, 24, CREAM, 'center');
  text(ctx, 'You do not ride vehicles. You fold into them.', VIEW.w / 2, y + 174, 24, CREAM, 'center');
  text(ctx, '12 contracts × 4 body-forms × 5 weathers × 9 landmarks = 2,160 deliveries',
    VIEW.w / 2, y + 220, 18, '#a8d8c8', 'center');
  const lines = [
    'Cross the Vale of Tern on foot, as a Cyclefold on the roads,',
    'a Skiffback on the river, a Railfold on the single rail line.',
    'Weather rewrites the map: rain floods, frost freezes the river shut.',
    'Deliver all 12 contracts before the day ends at 20:00.',
  ];
  lines.forEach((s, i) => text(ctx, s, VIEW.w / 2, y + 262 + i * 28, 17, 'rgba(247,236,210,.92)', 'center', 400));
  if (Math.sin(t * 3) > -0.4) {
    text(ctx, '— click or press Space to start delivering —', VIEW.w / 2, y + 398, 20, GOLD, 'center');
  }
}

export function drawEnd(ctx, g) {
  ctx.fillStyle = 'rgba(18,30,36,.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 680, x = VIEW.w / 2 - w / 2, y = 150;
  panel(ctx, x, y, w, 380, 22);
  text(ctx, g.done >= CONTRACTS.length ? 'THE VALE, INKED WHOLE' : 'DUSK OVER THE VALE',
    VIEW.w / 2, y + 84, 42, GOLD, 'center');
  text(ctx, `Contracts delivered: ${g.done}/${CONTRACTS.length}`, VIEW.w / 2, y + 140, 24, CREAM, 'center');
  text(ctx, `Landmarks on your back: ${g.inked.size}/9`, VIEW.w / 2, y + 182, 24, CREAM, 'center');
  text(ctx, `Marks earned: ${g.score}`, VIEW.w / 2, y + 224, 30, GOLD, 'center');
  text(ctx, g.feats.length ? `Feats: ${g.feats.join(' · ')}` : 'No feats earned — the road is still out there',
    VIEW.w / 2, y + 268, 16, 'rgba(247,236,210,.9)', 'center', 400);
  text(ctx, '— press R to walk the vale again —', VIEW.w / 2, y + 330, 19, GOLD, 'center');
}

export function drawHud(ctx, g, t) {
  drawTopBar(ctx, g);
  drawTaskCard(ctx, g);
  drawEventBanner(ctx, g, t);
  drawBackMap(ctx, g);
  drawControls(ctx, g);
  drawFormBar(ctx, g);
  drawToastAndDialogue(ctx, g);
}
