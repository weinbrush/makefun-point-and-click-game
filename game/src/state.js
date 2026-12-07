// Lentera Terakhir — game state: flags, inventory and the NPC's memory.
// One clear job: what has happened so far, and nothing else.

import { ITEMS } from './config.js';

// Fresh state for a new game (and for the screenshot staging).
export function freshState() {
  return {
    // Which screen the player is on: the title, the game itself, or the win.
    screen: 'title',
    // Puzzle flags, in the order the story solves them.
    oiled: false,
    doorOpen: false,
    hasFlint: false,
    lit: false,
    won: false,
    // Milo remembers kindness: petting him before the lantern is lit changes
    // what he says afterwards — the NPC who remembers what you did.
    miloPetted: false,
    miloAwake: false,
    // Inventory: the two starting objects; the flint joins once found.
    inventory: [ITEMS.key.id, ITEMS.oil.id],
    selectedItem: null,
    // Which hotspot the keyboard is focused on (Tab cycles them).
    focusedHotspot: 0,
    // The line showing in the dialogue box right now.
    dialogue: '',
    // One-line hint shown under the scene while the player is stuck.
    hint: '',
    // Seconds since the game started; drives the flicker and the beam.
    elapsed: 0,
    // Win-screen stats: scene actions taken, and seconds actually played.
    clicks: 0,
    startedAt: null,
    secondsPlayed: 0,
  };
}

// The single live state object. reset() is used by Restart and by the
// screenshot staging, so every shot starts from a known state.
export let state = freshState();

export function resetState() {
  state = freshState();
  return state;
}

// Inventory helpers: has / add / remove, by item id.
export function hasItem(id) {
  return state.inventory.includes(id);
}

export function addItem(id) {
  if (!hasItem(id)) state.inventory.push(id);
}

export function removeItem(id) {
  state.inventory = state.inventory.filter((x) => x !== id);
}
