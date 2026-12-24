// BACKMAP entry point: wires state, input, world rendering and HUD into one
// requestAnimationFrame loop. Static and offline: no network, no assets.
import { FORMS, WORLD } from './world-data.js';
import { scatterWorld, scatterHouses } from './terrain.js';
import { createGame, updateGame, trySetForm, interact } from './game-state.js';
import { drawWorld, cameraFor, VIEW } from './render-world.js';
import { drawHud, drawTitle, drawEnd } from './render-hud.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);

let game = createGame(seed);
game.started = false;
const shot = params.get('shot');
if (shot) applyShot(game, shot);

const scatter = scatterWorld(7);
const houses = scatterHouses(11);

const input = createInput(canvas, {
  onFormKey(key) {
    const form = FORMS.find((f) => f.key === key);
    if (form && game.started) trySetForm(game, form.id);
  },
  onStartKey(key) {
    if (!game.started) game.started = true;
    else if (game.finished && key === 'r') {
      game = createGame(seed);
      game.started = true;
    }
  },
  onClick(cx, cy) {
    if (!game.started) { game.started = true; return; }
    if (game.finished) return;
    // Clicking Tobin's back-map sets a waypoint by tattoo coordinates.
    const mapX = VIEW.w - 330 - 14, mapY = 82;
    if (cx > mapX + 16 && cx < mapX + 314 && cy > mapY + 42 && cy < mapY + 236) {
      game.waypoint = {
        x: ((cx - mapX - 16) / 298) * WORLD.w,
        y: ((cy - mapY - 42) / 194) * WORLD.h,
      };
      return;
    }
    const cam = cameraFor(game);
    game.waypoint = { x: cx + cam.x, y: cy + cam.y };
    // Clicking near Tobin himself interacts (pick up / deliver).
    if (Math.hypot(cx + cam.x - game.player.x, cy + cam.y - game.player.y) < 90) {
      interact(game);
      game.waypoint = null;
    }
  },
});

let last = performance.now();
let elapsed = shot ? 26.4 : 0; // fixed, lively moment for screenshots

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (game.started && !game.finished && !shot) {
    elapsed += dt;
    updateGame(game, dt, {
      x: input.state.x,
      y: input.state.y,
      sprint: input.state.sprint,
      interact: input.consumeInteract(),
    });
  } else if (!shot) {
    elapsed += dt;
  }
  drawWorld(ctx, game, scatter, houses, elapsed);
  drawHud(ctx, game, elapsed);
  if (!game.started) drawTitle(ctx, game, elapsed);
  if (game.finished) drawEnd(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
