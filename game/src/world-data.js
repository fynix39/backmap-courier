// BACKMAP world data: the Vale of Tern, its nine landmarks, twelve contracts,
// four body-forms, five weathers and the regulars who hand out the work.
// 12 contracts x 4 forms x 5 weathers x 9 landmarks = 2,160 deliveries.

export const WORLD = { w: 3400, h: 2300, name: 'the Vale of Tern' };

export const LANDMARKS = [
  { id: 'mill',      name: 'Bramble Mill',        x: 620,  y: 520,  kind: 'mill',       blurb: 'flour, gossip, one very loud wheel' },
  { id: 'glass',     name: 'Glasshouse Row',      x: 980,  y: 1010, kind: 'town',       blurb: 'tomatoes under glass, couriers under oath' },
  { id: 'ferry',     name: 'Veska Ferry',         x: 1330, y: 1450, kind: 'ferry',      blurb: 'Mina rings the bell, the river answers' },
  { id: 'bridge',    name: 'Old Tern Bridge',     x: 1620, y: 1050, kind: 'bridge',     blurb: 'the only dry crossing for ten miles' },
  { id: 'larch',     name: 'Mother Larch',        x: 470,  y: 1720, kind: 'tree',       blurb: 'a tree older than the road, twice as stubborn' },
  { id: 'toll',      name: 'North Tollgate',      x: 1760, y: 300,  kind: 'toll',       blurb: 'pay in coin, or pay in news' },
  { id: 'chapel',    name: 'Drowned Chapel',      x: 2130, y: 840,  kind: 'chapel',     blurb: 'bells under water, still keeping time' },
  { id: 'kilns',     name: 'Cinder Kilns',        x: 2420, y: 1580, kind: 'kilns',      blurb: 'bricks, smoke, and Ivo who never sleeps' },
  { id: 'lighthouse',name: 'Saltspire Lighthouse',x: 2960, y: 430,  kind: 'lighthouse', blurb: 'last light before the salt sea' },
];

export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);

// The four ways Tobin the courier folds his own body. No vehicle is ever
// bought or boarded: the vehicle is him, and every road he walks is inked
// onto his back, so the map he carries is the map he has earned.
export const FORMS = [
  { id: 'foot',  key: '1', name: 'On Foot',  unlockAt: 0, speed: 215, terrain: 'anywhere dry',  note: 'slow, sure, climbs anything' },
  { id: 'cycle', key: '2', name: 'Cyclefold', unlockAt: 1, speed: 385, terrain: 'roads',        note: 'legs become wheels; mud is misery' },
  { id: 'skiff', key: '3', name: 'Skiffback', unlockAt: 3, speed: 430, terrain: 'the river',    note: 'ribs become a hull; currents carry you' },
  { id: 'rail',  key: '4', name: 'Railfold',  unlockAt: 5, speed: 640, terrain: 'the rail line',note: 'spine on the rails; fastest thing alive' },
];

export const WEATHERS = [
  { id: 'clear',    name: 'Clear Bell',  icon: '☀', effect: 'every road honest' },
  { id: 'rain',     name: 'Sluice Rain', icon: '☂', effect: 'mud slows feet & wheels, river runs fast' },
  { id: 'fog',      name: 'Low Fog',     icon: '≋', effect: 'your back-map fades; landmarks glow' },
  { id: 'tailwind', name: 'Tailwind',    icon: '➤', effect: 'the vale pushes you east, kindly' },
  { id: 'frost',    name: 'Hard Frost',  icon: '✳', effect: 'river frozen: walk it, no skiff' },
];

export const REGULARS = [
  { name: 'Mina Veska',   role: 'ferrykeeper', at: 'ferry',      line: 'Mind the current, map-back. It minds you.' },
  { name: 'Old Pell',     role: 'miller',      at: 'mill',       line: 'Flour first, heroics after. Always.' },
  { name: 'Sister Wren',  role: 'chapel diver',at: 'chapel',     line: 'The bells rang twice. That means hurry.' },
  { name: 'Ivo Cinder',   role: 'kilnmaster',  at: 'kilns',      line: 'Bricks don’t wait. Neither do I.' },
  { name: 'Aunt Sorrel',  role: 'glass grower',at: 'glass',      line: 'Carry it like it’s already broken, love.' },
  { name: 'Keeper Bram',  role: 'lighthouse',  at: 'lighthouse', line: 'Salt on the wind. Storm by Thursday.' },
];

export const CONTRACTS = [
  { name: 'Flour for the Glasshouses', from: 'mill',       to: 'glass',      cargo: '3 sacks of rye flour',   pay: 40,  mins: 4, giver: 'Old Pell' },
  { name: 'Tomatoes to the Ferry',     from: 'glass',      to: 'ferry',      cargo: 'a crate of glass tomatoes', pay: 55, mins: 4, giver: 'Aunt Sorrel' },
  { name: 'The Bell Rope',             from: 'ferry',      to: 'chapel',     cargo: '40 ft of bell rope',     pay: 80,  mins: 5, giver: 'Mina Veska' },
  { name: 'Bricks for the Tollgate',   from: 'kilns',      to: 'toll',       cargo: 'a hod of cinder bricks', pay: 95,  mins: 5, giver: 'Ivo Cinder' },
  { name: 'Lamp Oil, Urgent',          from: 'toll',       to: 'lighthouse', cargo: '2 tins of lamp oil',     pay: 120, mins: 5, giver: 'Keeper Bram' },
  { name: 'Seedlings for Mother Larch',from: 'glass',      to: 'larch',      cargo: '12 larch seedlings',     pay: 90,  mins: 5, giver: 'Aunt Sorrel' },
  { name: 'The Drowned Hymnal',        from: 'chapel',     to: 'mill',       cargo: 'a hymnal, still damp',   pay: 130, mins: 6, giver: 'Sister Wren' },
  { name: 'Salt for the Kilns',        from: 'lighthouse', to: 'kilns',      cargo: 'a barrel of sea salt',   pay: 150, mins: 6, giver: 'Keeper Bram' },
  { name: 'Wedding Cake, Do Not Tilt', from: 'glass',      to: 'bridge',     cargo: 'one wedding cake',       pay: 140, mins: 4, giver: 'Aunt Sorrel' },
  { name: 'Ferry Tokens, Heavy',       from: 'toll',       to: 'ferry',      cargo: 'a sack of ferry tokens', pay: 110, mins: 5, giver: 'Mina Veska' },
  { name: 'Kiln Glaze, Fragile',       from: 'kilns',      to: 'glass',      cargo: 'jars of green glaze',    pay: 160, mins: 6, giver: 'Ivo Cinder' },
  { name: 'The Last Letter',           from: 'larch',      to: 'lighthouse', cargo: 'a letter, sealed 40 years', pay: 220, mins: 7, giver: 'Sister Wren' },
];

// Feats earned between contracts: refits of Tobin's own body.
export const FEATS = [
  { at: 2,  name: 'Waxed Hull',    note: 'Skiffback shrugs off rain-swollen currents' },
  { at: 4,  name: 'Brass Bell',    note: 'regulars wave you through; +10% pay' },
  { at: 6,  name: 'Inked Compass', note: 'your back-map never fades in fog' },
  { at: 8,  name: 'Iron Soles',    note: 'frost and mud no longer slow your feet' },
  { at: 10, name: 'Second Spine',  note: 'Railfold carries two cargoes at once' },
];

export const EVENTS = [
  { name: 'FERRY BELL!',  text: 'Mina rings twice — river deliveries pay double for 60s' },
  { name: 'MARKET HOUR',  text: 'Glasshouse Row is buying — town deliveries +50%' },
  { name: 'KILN FIRING',  text: 'Ivo fired the big kiln — kiln cargo is hot and hurried' },
  { name: 'TIDE TURN',    text: 'the salt tide turns — the river runs north, fast' },
];
