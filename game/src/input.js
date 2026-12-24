// Keyboard and mouse for BACKMAP: WASD/arrows to move, 1-4 to fold into a
// body-form, E to pick up or deliver, Shift to sprint, click to set a
// waypoint on the world (or on Tobin's back-map).
import { VIEW } from './render-world.js';

export function createInput(canvas, hooks) {
  const keys = new Set();
  const state = { x: 0, y: 0, sprint: false, interact: false };

  const refresh = () => {
    state.x = (keys.has('d') || keys.has('arrowright') ? 1 : 0) -
              (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    state.y = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) -
              (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    state.sprint = keys.has('shift');
  };

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys.add(k);
    refresh();
    if (['1', '2', '3', '4'].includes(k)) hooks.onFormKey(k);
    if (k === 'e' || k === 'enter') state.interact = true;
    if (k === ' ' || k === 'r') hooks.onStartKey(k);
    if (k.startsWith('arrow') || k === ' ') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
    refresh();
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * VIEW.w;
    const cy = ((e.clientY - rect.top) / rect.height) * VIEW.h;
    hooks.onClick(cx, cy);
  });

  return {
    state,
    consumeInteract() {
      const was = state.interact;
      state.interact = false;
      return was;
    },
  };
}
