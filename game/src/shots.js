// Screenshot states: deterministic mid/late-game moments, reached instantly
// via ?shot=cover|rail|town|frost so the maker's screenshots show the game
// at its busiest — never a title screen. Also used as an autopilot demo.
import { EVENTS } from './world-data.js';
import { riverCenterX, railY } from './terrain.js';

export function applyShot(g, name) {
  g.started = true;
  if (name === 'cover') {
    // Contract 8 of 12: Skiffback on the river below Old Tern Bridge,
    // carrying sea salt to the kilns while the ferry bell doubles pay.
    g.done = 7;
    g.contractIndex = 7;
    g.carrying = true;
    g.contractLeft = 212;
    g.score = 1185;
    g.clock = 13 * 60 + 24;
    g.form = 'skiff';
    g.weather = 'clear';
    g.event = EVENTS[0];
    g.eventLeft = 41;
    g.player.x = riverCenterX(1240) + 10;
    g.player.y = 1240;
    g.player.face = 1;
    g.player.moving = true;
    g.inked = new Set(['mill', 'glass', 'ferry', 'bridge', 'larch', 'toll', 'chapel', 'lighthouse']);
    g.feats = ['Waxed Hull', 'Brass Bell', 'Inked Compass'];
    g.dialogue = { who: 'Mina Veska', text: '“Bell’s rung twice, map-back — river pay is double!”' };
    g.dialogueLeft = 99;
    for (let i = 0; i < 60; i++) {
      const y = 1240 - i * 13;
      g.trail.push({ x: riverCenterX(y) + Math.sin(i / 6) * 26, y });
    }
  } else if (name === 'rail') {
    // Railfold at full speed through low fog, hymnal aboard, tollgate ahead.
    g.done = 6;
    g.contractIndex = 6;
    g.carrying = true;
    g.contractLeft = 268;
    g.score = 940;
    g.clock = 11 * 60 + 5;
    g.form = 'rail';
    g.weather = 'fog';
    g.event = EVENTS[3];
    g.eventLeft = 33;
    g.player.x = 2050;
    g.player.y = railY(2050);
    g.player.face = -1;
    g.player.moving = true;
    g.inked = new Set(['mill', 'glass', 'ferry', 'bridge', 'chapel', 'toll']);
    g.feats = ['Waxed Hull', 'Brass Bell', 'Inked Compass'];
    g.toast = '≋ Low Fog: your back-map fades; landmarks glow';
    g.toastLeft = 99;
    for (let i = 0; i < 40; i++) g.trail.push({ x: 2050 + i * 22, y: railY(2050 + i * 22) });
  } else if (name === 'town') {
    // Cyclefold through Glasshouse Row on market hour, wedding cake aboard.
    g.done = 8;
    g.contractIndex = 8;
    g.carrying = true;
    g.contractLeft = 154;
    g.score = 1420;
    g.clock = 15 * 60 + 41;
    g.form = 'cycle';
    g.weather = 'tailwind';
    g.event = EVENTS[1];
    g.eventLeft = 48;
    g.player.x = 1085;
    g.player.y = 1035;
    g.player.face = 1;
    g.player.moving = true;
    g.inked = new Set(['mill', 'glass', 'ferry', 'bridge', 'larch', 'toll', 'chapel', 'kilns']);
    g.feats = ['Waxed Hull', 'Brass Bell', 'Inked Compass', 'Iron Soles'];
    g.dialogue = { who: 'Aunt Sorrel', text: '“That cake took me all morning. Do. Not. Tilt it.”' };
    g.dialogueLeft = 99;
    for (let i = 0; i < 46; i++) g.trail.push({ x: 1085 - i * 17, y: 1035 + Math.sin(i / 5) * 20 });
  } else if (name === 'frost') {
    // Hard frost: the river is a road. Walking the ice to the Drowned Chapel.
    g.done = 9;
    g.contractIndex = 9;
    g.carrying = true;
    g.contractLeft = 301;
    g.score = 1615;
    g.clock = 9 * 60 + 12;
    g.form = 'foot';
    g.weather = 'frost';
    g.event = EVENTS[2];
    g.eventLeft = 52;
    g.player.x = riverCenterX(920);
    g.player.y = 920;
    g.player.face = 1;
    g.player.moving = true;
    g.inked = new Set(['mill', 'glass', 'ferry', 'bridge', 'larch', 'toll', 'chapel', 'kilns', 'lighthouse']);
    g.feats = ['Waxed Hull', 'Brass Bell', 'Inked Compass', 'Iron Soles'];
    g.toast = '✳ Hard Frost: river frozen — walk it, no skiff';
    g.toastLeft = 99;
    for (let i = 0; i < 44; i++) {
      const y = 920 + i * 15;
      g.trail.push({ x: riverCenterX(y) + Math.cos(i / 7) * 20, y });
    }
  }
  return g;
}
