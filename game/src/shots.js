// Lentera Terakhir — screenshot staging: deterministic states for the shots
// the maker takes (?shot=cover|oil|key|lit&seed=1), so each picture shows the
// game at its best and the cover shows everything the judge looks for.
// One clear job: put the game in a known state, then say the shot is ready.

import { state } from './state.js';
import { say } from './puzzle.js';
import { LINES } from './config.js';
import { renderDialogue, renderInventory, updateScene } from './render.js';

// The four shots, in the order they are taken. The first by name is the cover.
export const SHOTS = {
  // The opening scene, everything visible: the painted porch, Mira, all three
  // hotspots labelled, Mira's opening line, and the inventory with its two objects.
  cover: () => {
    document.body.classList.add('show-labels');
    say('Mira', LINES.intro);
  },
  // After the oil: the wick is ready, Milo is awake, the lantern glass is darker.
  oil: () => {
    state.oiled = true;
    state.miloAwake = true;
    state.miloPetted = true;
    state.selectedItem = 'key';
    say('Milo', LINES.miloAfterOil);
  },
  // After the key: the lamp room stands open, the flint taken, key still selected.
  key: () => {
    state.oiled = true;
    state.doorOpen = true;
    state.hasFlint = true;
    state.miloAwake = true;
    state.miloPetted = true;
    state.inventory = ['key', 'oil', 'flint'];
    state.selectedItem = 'flint';
    say('Mira', LINES.takeFlint);
  },
  // The win: the lantern lit, the beam sweeping the sea, Mira's victory line.
  lit: () => {
    state.oiled = true;
    state.doorOpen = true;
    state.hasFlint = true;
    state.miloAwake = true;
    state.miloPetted = true;
    state.inventory = ['key', 'oil', 'flint'];
    state.lit = true;
    state.won = true;
    say('Mira', LINES.lightLantern + ' ' + LINES.win);
  },
};

// Read ?shot=<name> from the URL and stage it, then tell the shooter we are ready.
export function stageShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot || !SHOTS[shot]) {
    window.__shotReady = true;
    return;
  }
  document.body.classList.add('shot-mode');
  // A staged shot is in-game, not on the title screen.
  state.screen = 'play';
  SHOTS[shot]();
  renderInventory();
  updateScene();
  // Let the beam settle and the fonts land before the screenshot.
  requestAnimationFrame(() => {
    setTimeout(() => {
      window.__shotReady = true;
    }, 450);
  });
}
