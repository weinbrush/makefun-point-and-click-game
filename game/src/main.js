// Lentera Terakhir — boot: build the scene, fill the title screen, wire the
// input, say the opening line, and run the animation loop (lantern flicker,
// beam sweep, sea shimmer). One clear job: start the game and keep it moving.

import { GAME_TITLE, GAME_SUBTITLE, TITLE_BLURB, HOW_TO, LINES } from './config.js';
import { state } from './state.js';
import { buildScene, renderDialogue, renderInventory, updateScene, hideTitleScreen } from './render.js';
import { bindInput } from './input.js';
import { say } from './puzzle.js';
import { toggleMute, ensureAudio, playClick } from './audio.js';
import { stageShot } from './shots.js';

function boot() {
  document.title = GAME_TITLE + ' — a tiny point-and-click';
  const title = document.getElementById('gameTitle');
  if (title) title.textContent = GAME_TITLE;
  const sub = document.getElementById('gameSubtitle');
  if (sub) sub.textContent = GAME_SUBTITLE;

  // The title screen: the story in two lines, and how to play in three steps.
  const emblem = document.getElementById('titleEmblem');
  if (emblem) emblem.src = 'assets/icons/lantern.svg';
  const story = document.getElementById('titleStory');
  if (story) story.textContent = TITLE_BLURB;
  const howTo = document.getElementById('howTo');
  if (howTo) {
    howTo.innerHTML = '';
    HOW_TO.forEach((step, i) => {
      const row = document.createElement('div');
      const num = document.createElement('span');
      num.className = 'how-num';
      num.textContent = String(i + 1);
      const text = document.createElement('span');
      text.textContent = step;
      row.appendChild(num);
      row.appendChild(text);
      howTo.appendChild(row);
    });
  }
  const playBtn = document.getElementById('playBtn');
  if (playBtn) playBtn.addEventListener('click', startGame);

  buildScene();
  renderInventory();
  bindInput();

  const muteBtn = document.getElementById('muteBtn');
  if (muteBtn) muteBtn.addEventListener('click', toggleMute);

  // The opening line, then the shot staging (a no-op without ?shot=).
  say('Mira', LINES.intro);
  stageShot();

  // ?autostart=1 skips the title screen: the automated playtest needs to
  // reach the scene without a click.
  if (new URLSearchParams(location.search).get('autostart') === '1') startGame();

  // Animation loop: the flame flickers, the beam sweeps, the waves breathe.
  // Cheap on purpose — a few attribute writes a frame, no canvas, no assets.
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    state.elapsed += dt;
    if (state.screen === 'play' && state.startedAt && !state.won) {
      state.secondsPlayed = (Date.now() - state.startedAt) / 1000;
    }
    const t = state.elapsed;
    const flame = document.getElementById('lanternFlame');
    if (flame && state.lit) {
      const flicker = 8.4 + Math.sin(t * 11) * 0.9 + Math.sin(t * 23) * 0.5;
      flame.setAttribute('r', String(Math.max(6, flicker)));
    }
    const beam = document.getElementById('beam');
    if (beam && state.lit) {
      // Sweep the beam slowly across the sea, from the lantern to the right.
      const sweep = Math.sin(t * 0.35) * 0.5 + 0.5;
      const y2 = 430 + sweep * 90;
      beam.setAttribute('points', `640,300 1280,${y2 - 60} 1280,${y2 + 60}`);
    }
    const halo = document.getElementById('lanternHalo');
    if (halo && state.lit) halo.setAttribute('opacity', String(0.8 + Math.sin(t * 7) * 0.08));
    const sun = document.getElementById('sun');
    if (sun) sun.setAttribute('cy', String(400 + Math.sin(t * 0.2) * 2));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Pressing Play: hide the title, start the clock, and wake the sound.
export function startGame() {
  ensureAudio();
  playClick();
  hideTitleScreen();
  state.screen = 'play';
  state.startedAt = Date.now();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
