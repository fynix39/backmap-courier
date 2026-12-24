# BACKMAP: every road you walk is tattooed on your back, and you fold into the vehicle — 12 contracts × 4 body-forms × 5 weathers × 9 landmarks = 2,160 deliveries

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/fynix39/backmap-courier/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/fynix39/backmap-courier/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An open-world courier game in the Vale of Tern. Tobin the courier does not
carry a map and does not ride vehicles: **his back is the map** — every
landmark he reaches is tattooed onto his skin, roads between inked landmarks
become known roads he travels 20% faster — and **he folds his own body into
the vehicle**: On Foot anywhere dry, Cyclefold on the roads, Skiffback on the
river, Railfold on the single rail line.

## The world

- **9 named landmarks**: Bramble Mill, Glasshouse Row, Veska Ferry, Old Tern
  Bridge, Mother Larch, North Tollgate, Drowned Chapel, Cinder Kilns and
  Saltspire Lighthouse, joined by roads, one river, one rail line and the
  salt sea.
- **12 named contracts** from six regulars (Mina Veska the ferrykeeper, Old
  Pell the miller, Sister Wren the chapel diver, Ivo Cinder the kilnmaster,
  Aunt Sorrel the glass grower, Keeper Bram of the lighthouse), each with
  cargo, pay and a bonus timer.
- **4 body-forms** unlocked by delivering (1, 3 and 5 contracts), plus 5
  body-refit feats: Waxed Hull, Brass Bell, Inked Compass, Iron Soles,
  Second Spine.
- **5 weathers** that rewrite route choice: Clear Bell, Sluice Rain (mud
  slows feet and wheels, the river runs fast), Low Fog (your back-map fades),
  Tailwind, and Hard Frost (the river freezes — walk it, no skiff).
- **Live events**: Ferry Bell, Market Hour, Kiln Firing and Tide Turn change
  what a delivery is worth for 60 seconds.
- One working day, 08:00–20:00: deliver all 12 contracts before dusk.

## Controls

- **WASD / arrows** — move
- **1–4** — fold into a body-form (where the terrain allows it)
- **E** — pick up / deliver at a landmark
- **Click** — set a waypoint in the world or on your back-map; click Tobin to interact
- **Shift** — sprint on foot (stamina)

## Run it

Static files, no build step, no network: serve `game/` with any static HTTP
server and open `index.html` in desktop Chrome. Screenshot states live at
`?shot=cover|rail|town|frost`.

`node main.ts` (Node 22, standard library only) hands the entry in: it copies
`game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with the kit's `buildDossier`.

## Source layout

- `game/src/world-data.js` — landmarks, contracts, forms, weathers, regulars
- `game/src/terrain.js` — river/rail/road geometry and seeded scatter
- `game/src/game-state.js` — rules: forms × terrain × weather, contracts, ink
- `game/src/render-world.js` — terrain, towns, landmarks, Tobin's four forms
- `game/src/render-hud.js` — task card, event banner, the back-map minimap
- `game/src/input.js`, `game/src/shots.js`, `game/src/main.js` — input, screenshot states, loop

MIT licensed; see `LICENSE`.
