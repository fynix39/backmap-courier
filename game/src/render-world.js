// Rendering the Vale of Tern: terrain, river, rail, roads, towns, landmarks,
// regulars, wildlife, the dashed contract route and Tobin in his four
// body-forms. Everything is drawn from code; no image assets, no network.
import { WORLD, LANDMARKS, REGULARS, landmarkById } from './world-data.js';
import { riverCenterX, RIVER_HALF, railY, ROADS, SEA_X, BRIDGE_Y, makeRng } from './terrain.js';
import { routePoints, targetLandmark } from './game-state.js';

export const VIEW = { w: 1280, h: 720 };

const INK = '#1d2b33';
const GOLD = '#e9b44c';
const CREAM = '#f7ecd2';

export function cameraFor(g) {
  const p = g.player;
  return {
    x: Math.max(0, Math.min(WORLD.w - VIEW.w, p.x - VIEW.w / 2)),
    y: Math.max(0, Math.min(WORLD.h - VIEW.h, p.y - VIEW.h / 2)),
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function label(ctx, text, x, y, size = 15, fg = CREAM, bg = 'rgba(29,43,51,.82)') {
  ctx.font = `700 ${size}px Georgia, serif`;
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = bg;
  rr(ctx, x - w / 2, y - size - 6, w, size + 13, 7);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 2);
}

function drawGround(ctx, cam, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#8fbf6f');
  grad.addColorStop(0.55, '#79ad5e');
  grad.addColorStop(1, '#679a52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Mown stripes and meadow patches, fixed to the world so they scroll.
  const rnd = makeRng(99);
  for (let i = 0; i < 220; i++) {
    const x = rnd() * WORLD.w - cam.x, y = rnd() * WORLD.h - cam.y;
    if (x < -160 || y < -120 || x > VIEW.w + 160 || y > VIEW.h + 120) continue;
    ctx.fillStyle = i % 3 ? 'rgba(255,244,190,.10)' : 'rgba(38,84,44,.13)';
    ctx.beginPath();
    ctx.ellipse(x, y, 60 + rnd() * 130, 26 + rnd() * 54, rnd() * 3, 0, 6.29);
    ctx.fill();
  }
  // Hills shading in the north-east and south-west.
  for (const h of [{ x: 2500, y: 420, r: 360 }, { x: 350, y: 1050, r: 320 }, { x: 1300, y: 2050, r: 340 }]) {
    const x = h.x - cam.x, y = h.y - cam.y;
    if (x < -h.r || y < -h.r || x > VIEW.w + h.r || y > VIEW.h + h.r) continue;
    const hg = ctx.createRadialGradient(x, y, 30, x, y, h.r);
    hg.addColorStop(0, 'rgba(196,178,128,.85)');
    hg.addColorStop(1, 'rgba(196,178,128,0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(x, y, h.r, 0, 6.29); ctx.fill();
  }
  // The salt sea.
  const seaX = SEA_X - cam.x;
  if (seaX < VIEW.w) {
    const sg = ctx.createLinearGradient(seaX, 0, VIEW.w, 0);
    sg.addColorStop(0, '#57b6c4'); sg.addColorStop(1, '#2e7f9e');
    ctx.fillStyle = sg;
    ctx.fillRect(Math.max(0, seaX), 0, VIEW.w, VIEW.h);
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const y = ((i * 97 + t * 22) % (VIEW.h + 60)) - 30;
      const x = seaX + 30 + ((i * 173) % Math.max(60, VIEW.w - seaX - 60));
      ctx.beginPath(); ctx.arc(x, y, 16, 3.4, 5.9); ctx.stroke();
    }
    ctx.fillStyle = '#e8d9a8';
    ctx.fillRect(seaX - 14, 0, 16, VIEW.h);
  }
}

function drawFields(ctx, cam, fields) {
  const crops = ['#d9b95c', '#a9c46a', '#c98d4e', '#7fae56'];
  for (const f of fields) {
    const x = f.x - cam.x, y = f.y - cam.y;
    if (x < -340 || y < -260 || x > VIEW.w + 340 || y > VIEW.h + 260) continue;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(f.rot);
    ctx.fillStyle = crops[f.crop];
    rr(ctx, -f.w / 2, -f.h / 2, f.w, f.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(90,64,30,.35)'; ctx.lineWidth = 2;
    for (let i = -f.h / 2 + 12; i < f.h / 2; i += 16) {
      ctx.beginPath(); ctx.moveTo(-f.w / 2 + 6, i); ctx.lineTo(f.w / 2 - 6, i); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawRiver(ctx, cam, t, weather) {
  const frozen = weather === 'frost';
  ctx.beginPath();
  for (let y = -40; y <= VIEW.h + 40; y += 26) {
    const wy = y + cam.y;
    const x = riverCenterX(wy) - RIVER_HALF - cam.x;
    y === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  for (let y = VIEW.h + 40; y >= -40; y -= 26) {
    const wy = y + cam.y;
    ctx.lineTo(riverCenterX(wy) + RIVER_HALF - cam.x, y);
  }
  ctx.closePath();
  const rg = ctx.createLinearGradient(0, 0, VIEW.w, 0);
  if (frozen) { rg.addColorStop(0, '#cfe8ef'); rg.addColorStop(1, '#a8cfdd'); }
  else { rg.addColorStop(0, '#3f9db4'); rg.addColorStop(0.5, '#55b8c9'); rg.addColorStop(1, '#2f86a3'); }
  ctx.fillStyle = rg;
  ctx.fill();
  ctx.strokeStyle = frozen ? 'rgba(255,255,255,.8)' : 'rgba(233,180,76,.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Current streaks racing south (north when the tide turns).
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 34; i++) {
    const wy = ((i * 211 + t * (weather === 'rain' ? 190 : 105)) % (WORLD.h + 200)) - 100;
    const y = wy - cam.y;
    if (y < -30 || y > VIEW.h + 30) continue;
    const cx = riverCenterX(wy) - cam.x + ((i * 67) % 150) - 75;
    ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx + 4, y + 34); ctx.stroke();
  }
  if (frozen) {
    ctx.strokeStyle = 'rgba(70,120,150,.5)';
    for (let i = 0; i < 12; i++) {
      const wy = i * 197 + 80, y = wy - cam.y;
      if (y < 0 || y > VIEW.h) continue;
      const cx = riverCenterX(wy) - cam.x;
      ctx.beginPath(); ctx.moveTo(cx - 90, y); ctx.lineTo(cx - 20, y + 26); ctx.lineTo(cx + 60, y + 8); ctx.stroke();
    }
  }
}

function drawRoadsAndRail(ctx, cam, t) {
  for (const road of ROADS) {
    ctx.beginPath();
    road.pts.forEach(([x, y], i) => {
      const sx = x - cam.x, sy = y - cam.y;
      if (i === 0) ctx.moveTo(sx, sy);
      else {
        const [px, py] = road.pts[i - 1];
        ctx.quadraticCurveTo(px - cam.x, py - cam.y, (px + x) / 2 - cam.x, (py + y) / 2 - cam.y);
        ctx.lineTo(sx, sy);
      }
    });
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = '#e3c98f'; ctx.lineWidth = 22; ctx.stroke();
    ctx.strokeStyle = 'rgba(122,90,46,.5)'; ctx.lineWidth = 2; ctx.setLineDash([14, 18]);
    ctx.stroke(); ctx.setLineDash([]);
  }
  // Old Tern Bridge: stone arches over the river.
  const bx = riverCenterX(BRIDGE_Y) - cam.x, by = BRIDGE_Y - cam.y;
  if (by > -120 && by < VIEW.h + 120) {
    ctx.fillStyle = '#9b8f7d';
    rr(ctx, bx - 300, by - 34, 600, 68, 10); ctx.fill();
    ctx.fillStyle = '#7d7261';
    for (const off of [-190, -64, 64, 190]) { ctx.beginPath(); ctx.arc(bx + off, by + 34, 44, 3.14, 6.29); ctx.fill(); }
    ctx.fillStyle = '#e3c98f';
    rr(ctx, bx - 300, by - 26, 600, 52, 8); ctx.fill();
    ctx.fillStyle = '#6d5b3a';
    for (let x = -290; x < 300; x += 42) ctx.fillRect(bx + x, by - 38, 7, 12);
    for (let x = -290; x < 300; x += 42) ctx.fillRect(bx + x, by + 26, 7, 12);
  }
  // Rail line: sleepers, twin rails, telegraph poles.
  ctx.beginPath();
  for (let x = -40; x <= VIEW.w + 40; x += 30) {
    const y = railY(x + cam.x) - cam.y;
    x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#8a7355'; ctx.lineWidth = 20; ctx.stroke();
  for (let x = -40; x <= VIEW.w + 40; x += 30) {
    const y = railY(x + cam.x) - cam.y;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan((railY(x + cam.x + 8) - railY(x + cam.x - 8)) / 16));
    ctx.fillStyle = '#6d5638'; ctx.fillRect(-4, -13, 8, 26);
    ctx.restore();
  }
  for (const off of [-7, 7]) {
    ctx.beginPath();
    for (let x = -40; x <= VIEW.w + 40; x += 30) {
      const y = railY(x + cam.x) - cam.y + off;
      x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#d7dde2'; ctx.lineWidth = 3; ctx.stroke();
  }
  for (let wx = 180; wx < WORLD.w; wx += 340) {
    const x = wx - cam.x, y = railY(wx) - cam.y - 34;
    if (x < -30 || x > VIEW.w + 30) continue;
    ctx.strokeStyle = '#5d4a30'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y + 34); ctx.lineTo(x, y - 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 15, y - 18); ctx.lineTo(x + 15, y - 18); ctx.stroke();
  }
}

function drawVegetation(ctx, cam, scatter, t) {
  for (const f of scatter.flowers) {
    const x = f.x - cam.x, y = f.y - cam.y;
    if (x < 0 || y < 0 || x > VIEW.w || y > VIEW.h) continue;
    ctx.fillStyle = ['#f2d16b', '#e88ca0', '#f7f3e3', '#b48ce0'][f.c];
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.29); ctx.fill();
  }
  for (const r of scatter.reeds) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x < -20 || y < -20 || x > VIEW.w + 20 || y > VIEW.h + 20) continue;
    ctx.strokeStyle = '#4e7d46'; ctx.lineWidth = 2.4;
    for (const o of [-5, 0, 5]) {
      ctx.beginPath(); ctx.moveTo(x + o, y + 12);
      ctx.quadraticCurveTo(x + o + Math.sin(t * 1.6 + r.x) * 3, y - 8, x + o, y - 20); ctx.stroke();
    }
  }
  for (const s of scatter.sheep) {
    const x = s.x + Math.sin(t * 0.24 + s.ph) * 26 - cam.x;
    const y = s.y + Math.cos(t * 0.19 + s.ph) * 16 - cam.y;
    if (x < -30 || y < -30 || x > VIEW.w + 30 || y > VIEW.h + 30) continue;
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.ellipse(x, y + 9, 17, 6, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f4efe2';
    ctx.beginPath(); ctx.ellipse(x, y, 17, 12, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#4a4238';
    ctx.beginPath(); ctx.arc(x + 16, y - 3, 6, 0, 6.29); ctx.fill();
  }
  const sorted = [...scatter.trees].sort((a, b) => a.y - b.y);
  for (const tr of sorted) {
    const x = tr.x - cam.x, y = tr.y - cam.y;
    if (x < -60 || y < -80 || x > VIEW.w + 60 || y > VIEW.h + 60) continue;
    const s = tr.s;
    ctx.fillStyle = 'rgba(0,0,0,.20)';
    ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 6 * s, 24 * s, 9 * s, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#6d4c2f';
    ctx.fillRect(x - 3.5 * s, y - 16 * s, 7 * s, 20 * s);
    const greens = ['#3f7d3a', '#4c8a3f', '#5d9a45', '#35703d'];
    ctx.fillStyle = greens[Math.floor(tr.hue * 4) % 4];
    for (const [ox, oy, r] of [[0, -34, 25], [-17, -22, 18], [17, -22, 18], [0, -18, 20]]) {
      ctx.beginPath(); ctx.arc(x + ox * s, y + oy * s, r * s, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,240,180,.28)';
    ctx.beginPath(); ctx.arc(x - 8 * s, y - 40 * s, 12 * s, 0, 6.29); ctx.fill();
  }
  for (const r of scatter.rocks) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x < -30 || y < -30 || x > VIEW.w + 30 || y > VIEW.h + 30) continue;
    ctx.fillStyle = '#9aa0a3';
    ctx.beginPath();
    ctx.moveTo(x - r.s, y + r.s * 0.5); ctx.lineTo(x - r.s * 0.3, y - r.s);
    ctx.lineTo(x + r.s * 0.7, y - r.s * 0.5); ctx.lineTo(x + r.s, y + r.s * 0.5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.moveTo(x - r.s * 0.3, y - r.s); ctx.lineTo(x + r.s * 0.7, y - r.s * 0.5); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  }
}

function drawHouse(ctx, x, y, h) {
  ctx.fillStyle = 'rgba(0,0,0,.20)';
  ctx.beginPath(); ctx.ellipse(x + 6, y + h.h / 2 + 6, h.w * 0.62, 10, 0, 0, 6.29); ctx.fill();
  if (h.glass) {
    ctx.fillStyle = 'rgba(168,220,214,.85)';
    rr(ctx, x - h.w / 2, y - h.h / 2, h.w, h.h, 5); ctx.fill();
    ctx.strokeStyle = '#5e8f7a'; ctx.lineWidth = 2.4;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x - h.w / 2 + (h.w / 4) * i, y - h.h / 2); ctx.lineTo(x - h.w / 2 + (h.w / 4) * i, y + h.h / 2); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(x - h.w / 2, y); ctx.lineTo(x + h.w / 2, y); ctx.stroke();
    ctx.fillStyle = 'rgba(220,70,50,.75)';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - h.w / 3 + i * h.w / 6, y + ((i % 2) * 12 - 6), 4.5, 0, 6.29); ctx.fill(); }
    return;
  }
  ctx.fillStyle = '#f0e2c4';
  rr(ctx, x - h.w / 2, y - h.h / 2, h.w, h.h, 4); ctx.fill();
  const roofs = ['#b5523c', '#9c4a38', '#7d6a8a', '#4e7d8a'];
  ctx.fillStyle = roofs[h.roof];
  ctx.beginPath();
  ctx.moveTo(x - h.w / 2 - 6, y - h.h / 6);
  ctx.lineTo(x, y - h.h / 2 - 17);
  ctx.lineTo(x + h.w / 2 + 6, y - h.h / 6);
  ctx.lineTo(x + h.w / 2, y + h.h / 8);
  ctx.lineTo(x - h.w / 2, y + h.h / 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d4a30';
  ctx.fillRect(x - 6, y + h.h / 8, 12, h.h / 2 - h.h / 8);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - h.w / 2 + 8, y + 4, 10, 10);
  ctx.fillRect(x + h.w / 2 - 18, y + 4, 10, 10);
}

function drawLandmark(ctx, L, cam, t, g) {
  const x = L.x - cam.x, y = L.y - cam.y;
  if (x < -220 || y < -240 || x > VIEW.w + 220 || y > VIEW.h + 240) return;
  const inked = g.inked.has(L.id);
  const isTarget = targetLandmark(g).id === L.id;
  // Beacon ring: gold when inked, pulsing white when it is the task target.
  ctx.strokeStyle = isTarget ? 'rgba(255,255,255,.95)' : inked ? 'rgba(233,180,76,.85)' : 'rgba(29,43,51,.35)';
  ctx.lineWidth = isTarget ? 4 : 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.arc(x, y, 74 + (isTarget ? Math.sin(t * 3.4) * 7 : 0), 0, 6.29); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath(); ctx.ellipse(x + 10, y + 46, 62, 15, 0, 0, 6.29); ctx.fill();

  if (L.kind === 'mill') {
    ctx.fillStyle = '#e8dcc0'; rr(ctx, x - 30, y - 58, 60, 104, 8); ctx.fill();
    ctx.fillStyle = '#b5523c';
    ctx.beginPath(); ctx.moveTo(x - 40, y - 52); ctx.lineTo(x, y - 96); ctx.lineTo(x + 40, y - 52); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(x, y - 66); ctx.rotate(t * 0.55);
    ctx.fillStyle = '#f7ecd2';
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); rr(ctx, -7, -78, 15, 72, 6); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y - 66, 9, 0, 6.29); ctx.fill();
  } else if (L.kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f4efe2' : '#c1443c';
      const w = 46 - i * 4;
      ctx.fillRect(x - w / 2, y + 40 - (i + 1) * 34, w, 34);
    }
    ctx.fillStyle = '#33414a'; rr(ctx, x - 20, y - 152, 40, 28, 5); ctx.fill();
    const beam = ctx.createRadialGradient(x, y - 138, 4, x, y - 138, 190);
    beam.addColorStop(0, 'rgba(255,236,160,.75)'); beam.addColorStop(1, 'rgba(255,236,160,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.arc(x, y - 138, 190, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y - 138, 13, 0, 6.29); ctx.fill();
  } else if (L.kind === 'tree') {
    ctx.fillStyle = '#5d4028';
    ctx.beginPath();
    ctx.moveTo(x - 22, y + 52); ctx.quadraticCurveTo(x - 8, y - 30, x - 30, y - 84);
    ctx.lineTo(x - 8, y - 88); ctx.quadraticCurveTo(x, y - 40, x + 10, y - 92);
    ctx.lineTo(x + 30, y - 80); ctx.quadraticCurveTo(x + 14, y - 20, x + 24, y + 52);
    ctx.closePath(); ctx.fill();
    for (const [ox, oy, r] of [[0, -128, 74], [-62, -96, 52], [62, -96, 52], [-30, -66, 44], [34, -62, 44]]) {
      ctx.fillStyle = '#2f6b35';
      ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,180,.22)';
      ctx.beginPath(); ctx.arc(x + ox - r * 0.3, y + oy - r * 0.35, r * 0.45, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = GOLD;
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.4) * 66, y - 96 + Math.cos(i * 1.7) * 38, 4, 0, 6.29); ctx.fill(); }
  } else if (L.kind === 'kilns') {
    for (const [ox, h] of [[-52, 92], [0, 124], [54, 80]]) {
      ctx.fillStyle = '#a65a40';
      ctx.beginPath();
      ctx.moveTo(x + ox - 30, y + 46); ctx.lineTo(x + ox - 15, y + 46 - h);
      ctx.lineTo(x + ox + 15, y + 46 - h); ctx.lineTo(x + ox + 30, y + 46);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7c3f2a'; ctx.fillRect(x + ox - 17, y + 40 - h, 34, 11);
      ctx.fillStyle = 'rgba(240,240,240,.55)';
      for (let i = 0; i < 3; i++) {
        const sy = y + 30 - h - ((t * 26 + i * 34 + ox) % 92);
        ctx.beginPath(); ctx.arc(x + ox + Math.sin(t + i) * 9, sy, 11 + i * 5, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(x + ox, y + 30, 10 + Math.sin(t * 6 + ox) * 2.4, 0, 6.29); ctx.fill();
    }
  } else if (L.kind === 'chapel') {
    ctx.fillStyle = '#cfd6d2'; rr(ctx, x - 44, y - 30, 88, 76, 6); ctx.fill();
    ctx.fillStyle = '#5e7d8a';
    ctx.beginPath(); ctx.moveTo(x - 54, y - 26); ctx.lineTo(x, y - 74); ctx.lineTo(x + 54, y - 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b9c4c0'; rr(ctx, x - 15, y - 118, 30, 62, 4); ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.fillRect(x - 3, y - 142, 6, 28); ctx.fillRect(x - 11, y - 134, 22, 6);
    ctx.fillStyle = 'rgba(85,184,201,.5)';
    ctx.beginPath(); ctx.ellipse(x, y + 48, 92, 22, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    rr(ctx, x - 24, y - 12, 15, 26, 7); ctx.fill();
    rr(ctx, x + 10, y - 12, 15, 26, 7); ctx.fill();
  } else if (L.kind === 'ferry') {
    ctx.fillStyle = '#8a6a44'; rr(ctx, x - 90, y + 6, 180, 20, 6); ctx.fill();
    ctx.fillStyle = '#6d5638';
    for (let i = -80; i <= 80; i += 26) ctx.fillRect(x + i, y + 22, 8, 26);
    ctx.fillStyle = '#7c4a30';
    ctx.beginPath();
    ctx.moveTo(x + 36, y + 44); ctx.lineTo(x + 128, y + 44); ctx.lineTo(x + 108, y + 70); ctx.lineTo(x + 54, y + 70);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + 82, y + 44); ctx.lineTo(x + 82, y - 22); ctx.stroke();
    ctx.fillStyle = '#f7ecd2';
    ctx.beginPath(); ctx.moveTo(x + 82, y - 22); ctx.lineTo(x + 82, y + 26); ctx.lineTo(x + 118, y + 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#33414a'; ctx.fillRect(x - 52, y - 74, 9, 82);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x - 47, y - 84, 15, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#8a6420'; ctx.beginPath(); ctx.arc(x - 47, y - 84, 6, 0, 6.29); ctx.fill();
  } else if (L.kind === 'toll') {
    ctx.fillStyle = '#e8dcc0'; rr(ctx, x - 56, y - 44, 112, 90, 7); ctx.fill();
    ctx.fillStyle = '#4e7d8a';
    ctx.beginPath(); ctx.moveTo(x - 68, y - 40); ctx.lineTo(x, y - 88); ctx.lineTo(x + 68, y - 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c1443c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 96, y + 22); ctx.lineTo(x + 96, y - 16); ctx.stroke();
    ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 9; ctx.setLineDash([22, 22]);
    ctx.beginPath(); ctx.moveTo(x - 96, y + 22); ctx.lineTo(x + 96, y - 16); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y - 60, 15, 0, 6.29); ctx.fill();
    ctx.fillStyle = INK; ctx.font = '900 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('¢', x, y - 54);
  } else if (L.kind === 'bridge') {
    ctx.fillStyle = '#8a7c66';
    rr(ctx, x - 26, y - 96, 52, 150, 8); ctx.fill();
    ctx.fillStyle = '#b5523c';
    ctx.beginPath(); ctx.moveTo(x - 38, y - 92); ctx.lineTo(x, y - 132); ctx.lineTo(x + 38, y - 92); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; rr(ctx, x - 13, y - 74, 26, 34, 10); ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(x, y - 140, 8, 0, 6.29); ctx.fill();
  } else { // town: market cross and bunting
    ctx.fillStyle = '#9b8f7d'; rr(ctx, x - 10, y - 92, 20, 138, 6); ctx.fill();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y - 104, 17, 0, 6.29); ctx.fill();
    const cols = ['#c1443c', '#e9b44c', '#4e7d8a', '#7fae56'];
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const bx = x + dir * (16 + i * 17), by = y - 96 + Math.sin(i / 6 * Math.PI) * 22;
        ctx.fillStyle = cols[i % 4];
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + dir * 14, by + 3); ctx.lineTo(bx + dir * 7, by + 19); ctx.closePath(); ctx.fill();
      }
    }
    for (const [ox, c] of [[-96, '#c1443c'], [96, '#4e7d8a']]) {
      ctx.fillStyle = '#e8dcc0'; rr(ctx, x + ox - 34, y + 2, 68, 44, 5); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(x + ox - 42, y + 6); ctx.lineTo(x + ox, y - 30); ctx.lineTo(x + ox + 42, y + 6); ctx.closePath(); ctx.fill();
    }
  }
  label(ctx, `${inked ? '✒ ' : ''}${L.name}`, x, y - 128, 16, isTarget ? '#ffe9a8' : CREAM);
}

function drawRegulars(ctx, cam, t) {
  const coats = ['#c1443c', '#4e7d8a', '#7d6a8a', '#b5793c', '#4c8a5a', '#33414a'];
  REGULARS.forEach((r, i) => {
    const L = landmarkById(r.at);
    const x = L.x + 96 + Math.sin(t * 0.5 + i * 2.1) * 22 - cam.x;
    const y = L.y + 58 + Math.cos(t * 0.4 + i * 1.7) * 12 - cam.y;
    if (x < -40 || y < -60 || x > VIEW.w + 40 || y > VIEW.h + 40) return;
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.beginPath(); ctx.ellipse(x, y + 24, 17, 6, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = coats[i];
    rr(ctx, x - 13, y - 16, 26, 40, 10); ctx.fill();
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath(); ctx.arc(x, y - 26, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = coats[i];
    ctx.beginPath(); ctx.arc(x, y - 31, 12, 3.14, 6.29); ctx.fill();
    ctx.fillRect(x - 15, y - 32, 30, 5);
    label(ctx, r.name, x, y - 48, 12.5);
  });
}

function drawRoute(ctx, cam, g, t) {
  const pts = routePoints(g);
  ctx.strokeStyle = 'rgba(29,43,51,.55)';
  ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.setLineDash([2, 22]);
  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x - cam.x, p.y - cam.y) : ctx.lineTo(p.x - cam.x, p.y - cam.y));
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 6; ctx.setLineDash([2, 22]); ctx.lineDashOffset = -t * 60;
  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x - cam.x, p.y - cam.y) : ctx.lineTo(p.x - cam.x, p.y - cam.y));
  ctx.stroke();
  ctx.setLineDash([]);
  const target = pts[pts.length - 1];
  const tx = target.x - cam.x, ty = target.y - cam.y;
  ctx.fillStyle = '#c1443c';
  ctx.beginPath();
  ctx.moveTo(tx, ty - 118 + Math.sin(t * 3.2) * 6);
  ctx.lineTo(tx - 15, ty - 148 + Math.sin(t * 3.2) * 6);
  ctx.lineTo(tx + 15, ty - 148 + Math.sin(t * 3.2) * 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.beginPath(); ctx.arc(tx, ty - 136 + Math.sin(t * 3.2) * 6, 6, 0, 6.29); ctx.fill();
}

// Tobin himself: big, readable, and visibly the vehicle. His back carries a
// miniature inked map; each fold wraps a different machine around him.
export function drawTobin(ctx, x, y, g, t, scale = 1) {
  const p = g.player;
  const bob = p.moving ? Math.abs(Math.sin(t * 9)) * 4 : Math.sin(t * 2) * 1.6;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * p.face, scale);
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.ellipse(0, 34, 42, 11, 0, 0, 6.29); ctx.fill();

  if (g.form === 'skiff') {
    ctx.fillStyle = 'rgba(255,255,255,.65)';
    for (const o of [-52, 52]) { ctx.beginPath(); ctx.ellipse(o, 30, 30, 7, 0, 0, 6.29); ctx.fill(); }
    ctx.fillStyle = '#7c4a30';
    ctx.beginPath();
    ctx.moveTo(-72, 6); ctx.quadraticCurveTo(0, 52, 78, 2); ctx.lineTo(58, -14); ctx.lineTo(-54, -12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9c6238'; rr(ctx, -58, -16, 118, 13, 6); ctx.fill();
    ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(18, -8); ctx.lineTo(18, -74); ctx.stroke();
    ctx.fillStyle = '#f7ecd2';
    ctx.beginPath(); ctx.moveTo(18, -74); ctx.lineTo(18, -14); ctx.lineTo(58, -14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c1443c';
    ctx.beginPath(); ctx.moveTo(18, -74); ctx.lineTo(44, -66); ctx.lineTo(18, -56); ctx.closePath(); ctx.fill();
  }
  if (g.form === 'cycle') {
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    for (const o of [-40, 42]) {
      ctx.beginPath(); ctx.arc(o, 24, 21, 0, 6.29); ctx.stroke();
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 3; i++) {
        const a = t * 7 + i * 2.09;
        ctx.beginPath(); ctx.moveTo(o, 24); ctx.lineTo(o + Math.cos(a) * 19, 24 + Math.sin(a) * 19); ctx.stroke();
      }
      ctx.lineWidth = 6;
    }
    ctx.strokeStyle = '#c1443c'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-40, 24); ctx.lineTo(-6, -8); ctx.lineTo(34, -6); ctx.lineTo(42, 24);
    ctx.moveTo(-6, -8); ctx.lineTo(2, 24); ctx.lineTo(42, 24);
    ctx.stroke();
  }
  if (g.form === 'rail') {
    ctx.fillStyle = 'rgba(240,240,240,.7)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-58 - i * 24, -52 - i * 13 + Math.sin(t * 5 + i) * 3, 12 + i * 6, 0, 6.29);
      ctx.fill();
    }
    ctx.fillStyle = '#33414a'; rr(ctx, -86, -34, 150, 56, 14); ctx.fill();
    ctx.fillStyle = '#c1443c'; rr(ctx, -86, 8, 150, 15, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 4; i++) rr(ctx, -70 + i * 34, -24, 24, 22, 5), ctx.fill();
    ctx.fillStyle = '#1d2b33'; ctx.fillRect(-74, -58, 17, 28);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(66, -8, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#1d2b33';
    for (const o of [-58, -18, 26, 56]) { ctx.beginPath(); ctx.arc(o, 28, 13, 0, 6.29); ctx.fill(); }
  }

  // Legs (walking forms only).
  if (g.form === 'foot' || g.form === 'cycle') {
    const swing = p.moving ? Math.sin(t * 10) * 13 : 0;
    ctx.strokeStyle = '#3a4a5a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, 6 - bob); ctx.lineTo(-8 + swing, 32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 6 - bob); ctx.lineTo(10 - swing, 32); ctx.stroke();
    ctx.fillStyle = '#5d4028';
    ctx.beginPath(); ctx.ellipse(-6 + swing, 35, 10, 5, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12 - swing, 35, 10, 5, 0, 0, 6.29); ctx.fill();
  }
  // Coat body with the inked back-map panel.
  const bodyY = (g.form === 'skiff' || g.form === 'rail' ? -34 : -30) - bob;
  ctx.fillStyle = '#2e6f6a';
  rr(ctx, -21, bodyY, 44, 44, 14); ctx.fill();
  ctx.fillStyle = '#f2e3ba';
  rr(ctx, -16, bodyY + 6, 34, 32, 7); ctx.fill();
  ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-11, bodyY + 30); ctx.quadraticCurveTo(-2, bodyY + 12, 4, bodyY + 22);
  ctx.quadraticCurveTo(9, bodyY + 30, 14, bodyY + 12);
  ctx.stroke();
  ctx.strokeStyle = '#3f9db4';
  ctx.beginPath(); ctx.moveTo(1, bodyY + 8); ctx.quadraticCurveTo(5, bodyY + 20, 2, bodyY + 34); ctx.stroke();
  ctx.fillStyle = '#c1443c';
  for (const [ox, oy] of [[-10, 29], [4, 21], [13, 12]]) {
    ctx.beginPath(); ctx.arc(ox, bodyY + oy, 3.2, 0, 6.29); ctx.fill();
  }
  // Arms.
  ctx.strokeStyle = '#2e6f6a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  const armSwing = p.moving ? Math.sin(t * 10) * 9 : 0;
  ctx.beginPath(); ctx.moveTo(-19, bodyY + 12); ctx.lineTo(-30, bodyY + 34 + armSwing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(21, bodyY + 12); ctx.lineTo(32, bodyY + 34 - armSwing); ctx.stroke();
  // Head, cap, scarf.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(2, bodyY - 14, 15, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#c1443c';
  ctx.beginPath(); ctx.arc(2, bodyY - 19, 16, 3.14, 6.29); ctx.fill();
  ctx.fillRect(2, bodyY - 21, 24, 6);
  ctx.fillStyle = GOLD;
  rr(ctx, -12, bodyY - 4, 30, 9, 4); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, bodyY); ctx.quadraticCurveTo(-34 - Math.sin(t * 6) * 5, bodyY + 8, -38, bodyY + 22);
  ctx.lineTo(-24, bodyY + 20); ctx.quadraticCurveTo(-16, bodyY + 10, -8, bodyY + 6);
  ctx.closePath(); ctx.fill();
  // Cargo parcel when carrying.
  if (g.carrying) {
    ctx.fillStyle = '#c9a86a'; rr(ctx, 24, bodyY + 18, 26, 22, 4); ctx.fill();
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(37, bodyY + 18); ctx.lineTo(37, bodyY + 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, bodyY + 29); ctx.lineTo(50, bodyY + 29); ctx.stroke();
  }
  ctx.restore();
}

function drawWildlife(ctx, cam, t, g) {
  // Birds crossing the vale.
  ctx.strokeStyle = 'rgba(29,43,51,.75)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const bx = ((i * 431 + t * 46) % (WORLD.w + 300)) - 150 - cam.x;
    const by = 240 + i * 130 + Math.sin(t * 1.3 + i * 2) * 26 - cam.y;
    if (bx < -30 || bx > VIEW.w + 30 || by < 0 || by > VIEW.h) continue;
    const flap = Math.sin(t * 9 + i * 1.9) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx, by - 5, bx + 2, by);
    ctx.quadraticCurveTo(bx + 8, by - 5, bx + 15, by + flap);
    ctx.stroke();
  }
  // A goods train that is not Tobin, for scale and life.
  if (g.form !== 'rail') {
    const tx = ((t * 210) % (WORLD.w + 700)) - 350;
    const ty = railY(tx);
    const sx = tx - cam.x, sy = ty - cam.y;
    if (sx > -260 && sx < VIEW.w + 260 && sy > -80 && sy < VIEW.h + 80) {
      for (let i = 3; i >= 0; i--) {
        const cx = sx - i * 96, cy = railY(tx - i * 96) - cam.y;
        ctx.fillStyle = ['#33414a', '#7c4a30', '#4e7d8a', '#7d6a8a'][i];
        rr(ctx, cx - 44, cy - 40, 88, 44, 8); ctx.fill();
        ctx.fillStyle = '#ffe9a8'; rr(ctx, cx - 30, cy - 32, 20, 18, 4); ctx.fill();
        ctx.fillStyle = '#1d2b33';
        for (const o of [-28, 28]) { ctx.beginPath(); ctx.arc(cx + o, cy + 8, 10, 0, 6.29); ctx.fill(); }
      }
      ctx.fillStyle = 'rgba(240,240,240,.65)';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(sx + 30 + i * 22, sy - 58 - i * 12, 11 + i * 5, 0, 6.29); ctx.fill(); }
    }
  }
  // Cloud shadows drifting over everything.
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 733 + t * 26) % (WORLD.w + 600)) - 300 - cam.x;
    const cy = ((i * 389) % WORLD.h) - cam.y;
    if (cx < -260 || cx > VIEW.w + 260 || cy < -140 || cy > VIEW.h + 140) continue;
    ctx.fillStyle = 'rgba(30,50,60,.13)';
    ctx.beginPath(); ctx.ellipse(cx, cy, 190, 62, 0.2, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 90, cy + 22, 130, 46, 0.2, 0, 6.29); ctx.fill();
  }
}

export function drawWeatherOverlay(ctx, g, t) {
  if (g.weather === 'rain') {
    ctx.strokeStyle = 'rgba(210,235,250,.55)'; ctx.lineWidth = 2;
    ctx.beginPath();
    const rnd = makeRng(5);
    for (let i = 0; i < 150; i++) {
      const x = (rnd() * (VIEW.w + 200) + t * 260) % (VIEW.w + 200) - 100;
      const y = (rnd() * VIEW.h + t * 620) % VIEW.h;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(40,70,90,.16)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  } else if (g.weather === 'fog') {
    for (let i = 0; i < 7; i++) {
      const y = (i * 127 + Math.sin(t * 0.4 + i) * 18) % VIEW.h;
      const fg = ctx.createLinearGradient(0, y - 70, 0, y + 70);
      fg.addColorStop(0, 'rgba(238,242,238,0)');
      fg.addColorStop(0.5, 'rgba(238,242,238,.42)');
      fg.addColorStop(1, 'rgba(238,242,238,0)');
      ctx.fillStyle = fg; ctx.fillRect(0, y - 70, VIEW.w, 140);
    }
  } else if (g.weather === 'frost') {
    ctx.fillStyle = 'rgba(200,230,245,.14)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    const rnd = makeRng(9);
    for (let i = 0; i < 90; i++) {
      const x = (rnd() * VIEW.w + Math.sin(t + i) * 14 + VIEW.w) % VIEW.w;
      const y = (rnd() * VIEW.h + t * 55) % VIEW.h;
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.29); ctx.fill();
    }
  } else if (g.weather === 'tailwind') {
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const x = ((i * 271 + t * 430) % (VIEW.w + 240)) - 120;
      const y = (i * 97) % VIEW.h;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 42, y - 8, x + 88, y); ctx.stroke();
    }
  }
}

export function drawWorld(ctx, g, scatter, houses, t) {
  const cam = cameraFor(g);
  drawGround(ctx, cam, t);
  drawFields(ctx, cam, scatter.fields);
  drawRiver(ctx, cam, t, g.weather);
  drawRoadsAndRail(ctx, cam, t);
  // Fresh ink trail where Tobin has just travelled.
  if (g.trail.length > 2) {
    ctx.strokeStyle = 'rgba(233,180,76,.75)';
    ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.setLineDash([1, 15]);
    ctx.beginPath();
    g.trail.forEach((p, i) => i === 0 ? ctx.moveTo(p.x - cam.x, p.y - cam.y) : ctx.lineTo(p.x - cam.x, p.y - cam.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  drawVegetation(ctx, cam, scatter, t);
  const sortedHouses = [...houses].sort((a, b) => a.y - b.y);
  for (const h of sortedHouses) {
    const x = h.x - cam.x, y = h.y - cam.y;
    if (x < -90 || y < -90 || x > VIEW.w + 90 || y > VIEW.h + 90) continue;
    drawHouse(ctx, x, y, h);
  }
  drawRoute(ctx, cam, g, t);
  for (const L of LANDMARKS) drawLandmark(ctx, L, cam, t, g);
  drawRegulars(ctx, cam, t);
  drawWildlife(ctx, cam, t, g);
  drawTobin(ctx, g.player.x - cam.x, g.player.y - cam.y, g, t, 1.12);
  drawWeatherOverlay(ctx, g, t);
  return cam;
}
