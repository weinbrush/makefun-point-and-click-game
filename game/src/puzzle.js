// Lentera Terakhir — the puzzle: what happens when you click a hotspot,
// with or without an inventory item in hand. The story solves in order:
// oil the lantern, unlock the lamp room, take the flint, light the lantern.
// One clear job: the rules, and the lines they produce.

import { LINES } from './config.js';
import { state, addItem, hasItem } from './state.js';
import { renderDialogue, renderInventory, updateScene, showWinScreen } from './render.js';
import { playChime, playClink, playPurr, playSpark, playWinChord } from './audio.js';

// Say a line out loud: put it in the dialogue box and remember it.
export function say(speaker, line) {
  state.dialogue = line;
  renderDialogue(speaker, line);
}

// Clicking a hotspot with nothing selected: look at it, or take the obvious step.
export function interact(hotspotId) {
  if (state.won) {
    if (hotspotId === 'milo') say('Milo', LINES.miloWin);
    else say('Mira', LINES.win);
    return;
  }
  if (hotspotId === 'lantern') return touchLantern();
  if (hotspotId === 'milo') return touchMilo();
  if (hotspotId === 'door') return touchDoor();
  return;
}

// Clicking a hotspot with an inventory item selected: try to use it there.
export function useItemOn(itemId, hotspotId) {
  state.selectedItem = null;
  renderInventory();
  if (hotspotId === 'lantern' && itemId === 'oil') return oilLantern();
  if (hotspotId === 'door' && itemId === 'key') return unlockDoor();
  if (hotspotId === 'lantern' && itemId === 'flint') return lightLantern();
  if (hotspotId === 'lantern' && itemId === 'key') return say('Mira', LINES.keyWrong);
  if (hotspotId === 'door' && itemId === 'oil') return say('Mira', LINES.oilWrong);
  if (hotspotId === 'door' && itemId === 'flint') return say('Mira', LINES.flintWrong);
  if (hotspotId === 'milo') return say('Mira', 'Milo sniffs the ' + itemName(itemId) + ' and decides it is not food.');
  return say('Mira', 'That does nothing here.');
}

function itemName(id) {
  return { key: 'brass key', oil: 'oil can', flint: 'flint striker' }[id] || id;
}

function touchLantern() {
  if (!state.oiled) return say('Mira', LINES.lookLantern);
  if (!state.hasFlint) return say('Mira', LINES.lookLanternOiled);
  return lightLantern();
}

function touchMilo() {
  if (!state.miloPetted) {
    state.miloPetted = true;
    state.miloAwake = true;
    playPurr();
    updateScene();
    return say('Mira', LINES.petMilo + ' ' + LINES.lookMiloPetted);
  }
  if (!state.miloAwake) {
    state.miloAwake = true;
    updateScene();
    return say('Milo', LINES.miloAfterOil);
  }
  return say('Milo', state.lit ? LINES.miloWin : LINES.lookMiloPetted);
}

function touchDoor() {
  if (!state.doorOpen) return say('Mira', LINES.lookDoor);
  if (!state.hasFlint) {
    state.hasFlint = true;
    addItem('flint');
    playClink();
    renderInventory();
    updateScene();
    return say('Mira', LINES.takeFlint);
  }
  return say('Mira', LINES.lookDoorOpen);
}

function oilLantern() {
  if (state.oiled) return say('Mira', LINES.oilAgain);
  state.oiled = true;
  if (!state.miloAwake) {
    state.miloAwake = true;
    say('Milo', LINES.oilLantern + ' ' + LINES.miloAfterOil);
  } else {
    say('Mira', LINES.oilLantern);
  }
  playChime();
  updateScene();
}

function unlockDoor() {
  if (state.doorOpen) return say('Mira', LINES.keyAgain);
  state.doorOpen = true;
  playClink();
  updateScene();
  say('Mira', LINES.keyDoor + ' ' + LINES.lookDoorOpen);
}

function lightLantern() {
  if (state.lit) return say('Mira', LINES.win);
  if (!state.oiled) return say('Mira', LINES.lightTooSoon);
  if (!hasItem('flint')) return say('Mira', LINES.lightNoFlint);
  state.lit = true;
  state.won = true;
  playSpark();
  playWinChord();
  updateScene();
  say('Mira', LINES.lightLantern + ' ' + LINES.win);
  showWinScreen();
}
