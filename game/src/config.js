// Lentera Terakhir — game data: the scene, its hotspots, the dialogue and the items.
// One clear job: everything the game says and everything you can click, in one place.

export const GAME_TITLE = 'Lentera Terakhir';
export const GAME_SUBTITLE = 'a tiny point-and-click about a light that must come back';

// The title screen: the story in two lines and how to play in three steps.
export const TITLE_BLURB = 'The lantern on the point went out at the worst tide. Oil it, unlock the lamp room, find the flint — and bring the light back before dark.';
export const HOW_TO = [
  'Click the scene to look at things.',
  'Click an inventory item, then click the scene to use it there.',
  'Tab cycles hotspots · Enter uses one · 1–3 pick items · R restarts',
];

// The three jobs of the night, shown in the objective tracker.
export const OBJECTIVES = [
  { id: 'oil', label: 'Oil the lantern' },
  { id: 'door', label: 'Unlock the lamp room' },
  { id: 'light', label: 'Light the lantern' },
];

// The three hotspots of the scene. Each one: where it sits (SVG viewBox 1280x720),
// what the cursor calls it, and the line Mira says when you look at it first.
export const HOTSPOTS = [
  {
    id: 'lantern',
    label: 'Old brass lantern',
    hint: 'The lamp that guides the boats home',
    x: 640, y: 300, r: 95,
  },
  {
    id: 'milo',
    label: 'Milo the cat',
    hint: 'Asleep on the fish crate since noon',
    x: 1010, y: 520, r: 80,
  },
  {
    id: 'door',
    label: 'Lamp-room door',
    hint: 'Locked. The key hangs by the cottage window',
    x: 205, y: 330, r: 90,
  },
];

// The two objects Mira carries from the start. A third (the flint striker) is
// found inside the lamp room once the door is open. Each one wears a real icon
// bundled under game/assets/icons (game-icons.net, CC BY 3.0, recoloured).
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Warm from Mira’s pocket. Fits the lamp-room door.', icon: 'assets/icons/key.svg' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, smelling faintly of sardines.', icon: 'assets/icons/oil.svg' },
  flint: { id: 'flint', name: 'Flint Striker', blurb: 'Strikes a spark on the first try. Mostly.', icon: 'assets/icons/flint.svg' },
};

// Every line anyone says. Mira narrates; Milo answers in meows.
export const LINES = {
  intro: 'The light went out at the worst tide — the boats need it back before dark.',
  lookLantern: 'Grandfather’s lantern. The wick is dry as old paper. It needs oil first.',
  lookLanternOiled: 'The wick is drinking the oil. Now it needs a spark.',
  lookLanternLit: 'The beam sweeps the sea, gold and steady. The boats are coming home.',
  lookMilo: 'Milo has slept on that crate since noon. He dreams of fish, probably.',
  lookMiloPetted: 'Milo purrs like a small motorboat. He will remember this kindness.',
  lookDoor: 'The lamp-room door. Locked tight against the sea wind.',
  lookDoorOpen: 'The lamp room stands open. A flint striker hangs just inside.',
  oilLantern: 'You tip the can. The wick drinks the oil, dark and slow.',
  oilAgain: 'Already oiled. The wick is ready — it only needs a spark.',
  oilWrong: 'Oil is for the lantern, not that.',
  keyDoor: 'The key turns with a brass click. The lamp room swings open.',
  keyAgain: 'The door is already open. The flint striker waits inside.',
  keyWrong: 'The key fits nothing here.',
  flintWrong: 'The flint is for striking a spark, not for doors.',
  takeFlint: 'You take the flint striker from its hook.',
  lightLantern: 'A spark — and the lantern catches! Gold light spills over the water.',
  lightTooSoon: 'The wick is still dry. Oil first, then a spark.',
  lightNoFlint: 'You need a spark. The flint striker hangs inside the lamp room.',
  win: 'The light is back! The boats will see us, and Grandfather would be proud.',
  miloWin: 'Milo curls up in the warm light, purring at the beam.',
  petMilo: 'You scratch behind Milo’s ear. He leans into it, eyes shut.',
  miloAfterOil: 'Mrrp! Milo wakes, stretches, and watches the lantern with new respect.',
  fishGift: 'Milo trots over with a little fish — his way of saying thanks for the ear scratch.',
  hintIdle: 'Try the oil can on the lantern — then the key on the door.',
};
