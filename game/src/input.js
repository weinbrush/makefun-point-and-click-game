// Lentera Terakhir — input: pointer taps on the scene and the inventory,
// keyboard play (Tab cycles hotspots, Enter uses, 1-3 pick items, Esc cancels,
// R restarts), and the cursor label that says what answers back.
// One clear job: turning the player's hands into game actions.

import { HOTSPOTS } from './config.js';
import { state, resetState } from './state.js';
import { interact, useItemOn, say } from './puzzle.js';
import { renderDialogue, renderInventory, updateScene, buildScene, completeTypewriter, hideTitleScreen } from './render.js';
import { LINES } from './config.js';
import { ensureAudio, toggleMute, playClick } from './audio.js';

// Wire up the scene, the inventory strip and the keyboard, once at boot.
export function bindInput() {
  const svg = document.getElementById('sceneSvg');
  const cursorLabel = document.getElementById('cursorLabel');

  // The first touch anywhere marks the device as touch: hotspot labels stay
  // visible, since there is no hover on a phone.
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') document.body.classList.add('touch');
    ensureAudio();
  }, { passive: true });

  // Hovering a hotspot: the cursor says what it is, and the ring brightens.
  svg.addEventListener('mousemove', (e) => {
    const hotspot = hotspotAt(e);
    if (hotspot) {
      cursorLabel.textContent = state.selectedItem
        ? 'Use ' + state.selectedItem + ' on ' + hotspot.label
        : hotspot.label + ' — ' + hotspot.hint;
      cursorLabel.style.left = (e.clientX + 16) + 'px';
      cursorLabel.style.top = (e.clientY + 14) + 'px';
      cursorLabel.classList.add('show');
      svg.style.cursor = 'pointer';
    } else {
      cursorLabel.classList.remove('show');
      svg.style.cursor = state.selectedItem ? 'crosshair' : 'default';
    }
  });
  svg.addEventListener('mouseleave', () => cursorLabel.classList.remove('show'));

  // Tapping the scene: use the selected item, or just interact.
  // pointerdown (not click) so a tap on a phone answers at once.
  svg.addEventListener('pointerdown', (e) => {
    if (state.screen !== 'play') return;
    const hotspot = hotspotAt(e);
    if (!hotspot) {
      if (state.selectedItem) {
        state.selectedItem = null;
        renderInventory();
      }
      return;
    }
    state.clicks += 1;
    playClick();
    if (state.selectedItem) useItemOn(state.selectedItem, hotspot.id);
    else interact(hotspot.id);
  });

  // Tapping the dialogue box finishes the typewriter line at once.
  const dialogueBox = document.getElementById('dialogueBox');
  if (dialogueBox) dialogueBox.addEventListener('pointerdown', () => completeTypewriter());

  // Keyboard play: Tab cycles, Enter uses, digits pick items, Esc cancels, R restarts.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const dir = e.shiftKey ? -1 : 1;
      state.focusedHotspot = (state.focusedHotspot + dir + HOTSPOTS.length) % HOTSPOTS.length;
      focusHotspot(state.focusedHotspot);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      // Buttons keep their native behaviour; anywhere else, Enter/Space uses
      // the hotspot the keyboard focus is on (state.focusedHotspot).
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
      e.preventDefault();
      if (state.screen !== 'play') return;
      const h = HOTSPOTS[state.focusedHotspot];
      state.clicks += 1;
      if (state.selectedItem) useItemOn(state.selectedItem, h.id);
      else interact(h.id);
      return;
    }
    if (e.key >= '1' && e.key <= '3') {
      const id = state.inventory[Number(e.key) - 1];
      if (id) {
        state.selectedItem = state.selectedItem === id ? null : id;
        renderInventory();
      }
      return;
    }
    if (e.key === 'Escape') {
      state.selectedItem = null;
      renderInventory();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      restart();
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      toggleMute();
      return;
    }
    if (e.key === 'h' || e.key === 'H') {
      state.hint = LINES.hintIdle;
      const hint = document.getElementById('hintLine');
      if (hint) hint.textContent = state.hint;
    }
  });

  // The Play Again button on the win screen.
  const again = document.getElementById('playAgain');
  if (again) again.addEventListener('click', restart);
}

// Which hotspot (if any) sits under the pointer? The SVG scales to its box with
// preserveAspectRatio="meet", so it may letterbox: convert the pointer into
// viewBox coordinates through the real rendered scale and offset.
function hotspotAt(e) {
  const svg = document.getElementById('sceneSvg');
  const rect = svg.getBoundingClientRect();
  const scale = Math.min(rect.width / 1280, rect.height / 720);
  const offX = (rect.width - 1280 * scale) / 2;
  const offY = (rect.height - 720 * scale) / 2;
  const x = (e.clientX - rect.left - offX) / scale;
  const y = (e.clientY - rect.top - offY) / scale;
  for (const h of HOTSPOTS) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

// Keyboard focus: outline the focused hotspot's ring, move DOM focus to it
// (so Tab stays inside the game's own cycle), and name it.
function focusHotspot(index) {
  document.querySelectorAll('#sceneSvg .hotspot').forEach((node, i) => {
    node.classList.toggle('focused', i === index);
    if (i === index && node.focus) node.focus();
  });
  const h = HOTSPOTS[index];
  const label = document.getElementById('cursorLabel');
  if (label) {
    label.textContent = h.label + ' — press Enter to use it';
    label.classList.add('show');
    setTimeout(() => label.classList.remove('show'), 1600);
  }
}

// Restart from scratch: fresh state, fresh scene, the opening line.
export function restart() {
  resetState();
  state.screen = 'play';
  hideTitleScreen();
  buildScene();
  renderInventory();
  state.startedAt = Date.now();
  const hint = document.getElementById('hintLine');
  if (hint) hint.textContent = 'Click the scene to look around. Tab cycles hotspots, Enter uses one, 1–3 pick an item, H hints.';
  say('Mira', LINES.intro);
  document.body.classList.remove('won');
}
