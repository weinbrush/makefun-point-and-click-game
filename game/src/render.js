// Lentera Terakhir — the painted scene: every shape of the cottage porch at dusk,
// drawn as inline SVG, plus the dialogue box, the objective tracker and the
// inventory strip. One clear job: what the player sees, and keeping it in
// step with the state.

import { GAME_TITLE, GAME_SUBTITLE, HOTSPOTS, ITEMS, LINES, OBJECTIVES } from './config.js';
import { state } from './state.js';

const NS = 'http://www.w3.org/2000/svg';

// Small helper: make an SVG element with attributes (and optional text), hung under a parent.
function el(tag, attrs, parent, text) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, v);
  if (text !== undefined && text !== null) node.textContent = text;
  if (parent) parent.appendChild(node);
  return node;
}

// ---- the painted scene -------------------------------------------------------

// Defs: the dusk gradients and the soft glow the lit lantern wears.
function buildDefs(svg) {
  const defs = el('defs', {}, svg);
  const sky = el('linearGradient', { id: 'skyGrad', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  el('stop', { offset: '0', 'stop-color': '#1d3a4d' }, sky);
  el('stop', { offset: '0.55', 'stop-color': '#3f6a72' }, sky);
  el('stop', { offset: '0.8', 'stop-color': '#e08a4c' }, sky);
  el('stop', { offset: '1', 'stop-color': '#f2b25c' }, sky);
  const sea = el('linearGradient', { id: 'seaGrad', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  el('stop', { offset: '0', 'stop-color': '#2e5a66' }, sea);
  el('stop', { offset: '1', 'stop-color': '#17313d' }, sea);
  const glow = el('radialGradient', { id: 'lampGlow' }, defs);
  el('stop', { offset: '0', 'stop-color': '#ffd97a', 'stop-opacity': '0.95' }, glow);
  el('stop', { offset: '0.5', 'stop-color': '#ffb347', 'stop-opacity': '0.45' }, glow);
  el('stop', { offset: '1', 'stop-color': '#ffb347', 'stop-opacity': '0' }, glow);
  const wood = el('linearGradient', { id: 'woodGrad', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  el('stop', { offset: '0', 'stop-color': '#8a5a34' }, wood);
  el('stop', { offset: '1', 'stop-color': '#6b4225' }, wood);
}

// Sky: dusk gradient, low sun, a rising moon, drifting clouds, gulls, early stars.
function drawSky(svg) {
  el('rect', { x: 0, y: 0, width: 1280, height: 440, fill: 'url(#skyGrad)' }, svg);
  // The moon, rising over the cottage roof.
  el('circle', { id: 'moonHalo', cx: 170, cy: 105, r: 54, fill: '#f7ecd0', opacity: 0.2 }, svg);
  el('circle', { id: 'moon', cx: 170, cy: 105, r: 32, fill: '#f7ecd0' }, svg);
  el('circle', { cx: 158, cy: 96, r: 6, fill: '#e3d3a8', opacity: 0.8 }, svg);
  el('circle', { cx: 182, cy: 116, r: 4, fill: '#e3d3a8', opacity: 0.7 }, svg);
  el('circle', { id: 'sun', cx: 980, cy: 400, r: 52, fill: '#f7c873' }, svg);
  el('circle', { cx: 980, cy: 400, r: 74, fill: '#f7c873', opacity: 0.25 }, svg);
  // Early stars, faint at the top of the sky, each twinkling on its own beat.
  const stars = [[80, 60], [200, 40], [330, 90], [470, 45], [620, 70], [760, 35], [1120, 70], [1210, 130], [150, 150], [540, 120], [900, 55], [1050, 160], [260, 190], [700, 190]];
  stars.forEach(([x, y], i) => {
    el('circle', { cx: x, cy: y, r: 2.2, fill: '#ffe9b0', opacity: 0.85, class: 'star', style: `animation-delay:${(i % 6) * 0.55}s` }, svg);
  });
  // Clouds, soft and low, drifting.
  for (const [x, y, w] of [[180, 120, 150], [520, 90, 190], [880, 150, 170]]) {
    const cloud = el('g', { class: 'cloud' }, svg);
    el('ellipse', { cx: x, cy: y, rx: w / 2, ry: 16, fill: '#f2b25c', opacity: 0.35 }, cloud);
    el('ellipse', { cx: x + 40, cy: y + 8, rx: w / 3, ry: 11, fill: '#e08a4c', opacity: 0.3 }, cloud);
  }
  // Gulls heading home.
  for (const [x, y] of [[420, 170], [455, 155], [700, 130]]) {
    el('path', { d: `M ${x} ${y} q 8 -8 16 0 q 8 -8 16 0`, fill: 'none', stroke: '#22303a', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
  }
}

// Sea: a band of water with wave strokes and two little boats waiting for light.
function drawSea(svg) {
  el('rect', { x: 0, y: 430, width: 1280, height: 130, fill: 'url(#seaGrad)' }, svg);
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 140;
    const y = 455 + (i % 3) * 28;
    el('path', { d: `M ${x} ${y} q 25 -7 50 0 q 25 7 50 0`, fill: 'none', stroke: '#7fb3b8', 'stroke-width': 2.5, opacity: 0.5, class: 'wave', style: `animation-delay:${(i % 4) * 0.8}s` }, svg);
  }
  // Two boats, small and patient, their lamps unlit until Mira relights hers.
  for (const [x, y] of [[880, 470], [1120, 500]]) {
    el('path', { d: `M ${x} ${y} l 14 -26 l 4 26 z`, fill: '#22303a' }, svg);
    el('path', { d: `M ${x - 26} ${y} h 70 l -12 16 h -46 z`, fill: '#2c3e46' }, svg);
    el('circle', { class: 'boat-lamp', cx: x + 8, cy: y - 30, r: 3, fill: '#ffd97a' }, svg);
  }
}

// Fireflies over the porch boards, blinking as they drift.
function drawFireflies(svg) {
  const spots = [[420, 620], [520, 652], [700, 640], [900, 622], [1120, 642], [480, 584], [760, 602]];
  spots.forEach(([x, y], i) => {
    el('circle', { cx: x, cy: y, r: 3, fill: '#ffe9b0', class: 'firefly', style: `animation-delay:${i * 0.9}s` }, svg);
  });
}

// The cottage wall and its lamp-room door, on the left of the porch.
function drawCottage(svg) {
  el('rect', { x: 0, y: 140, width: 400, height: 420, fill: '#e8d3a8' }, svg);
  el('rect', { x: 0, y: 140, width: 400, height: 420, fill: '#d9bd8a', opacity: 0.35 }, svg);
  // Timber frame lines.
  for (const y of [140, 280, 420, 560]) el('rect', { x: 0, y, width: 400, height: 10, fill: '#6b4225' }, svg);
  for (const x of [0, 130, 260, 390]) el('rect', { x, y: 140, width: 10, height: 420, fill: '#6b4225' }, svg);
  // A small window, warm from inside.
  el('rect', { x: 300, y: 210, width: 66, height: 80, fill: '#5a3a22', rx: 4 }, svg);
  el('rect', { id: 'windowGlow', x: 308, y: 218, width: 50, height: 64, fill: '#ffcf6e', rx: 2 }, svg);
  el('rect', { x: 330, y: 218, width: 5, height: 64, fill: '#5a3a22' }, svg);
  el('rect', { x: 308, y: 246, width: 50, height: 5, fill: '#5a3a22' }, svg);
  // The lamp-room door: tall, arched, brass-handled. Opens when the key is used.
  const door = el('g', { id: 'doorGroup' }, svg);
  el('path', { d: 'M 140 560 L 140 300 Q 140 240 205 240 Q 270 240 270 300 L 270 560 Z', fill: '#7a4a28', stroke: '#5a3a22', 'stroke-width': 4 }, door);
  el('path', { d: 'M 140 560 L 140 300 Q 140 240 205 240 Q 270 240 270 300 L 270 560 Z', fill: 'none', stroke: '#9c6a3e', 'stroke-width': 2, opacity: 0.6 }, door);
  el('circle', { id: 'doorKnob', cx: 252, cy: 420, r: 8, fill: '#d9a441' }, door);
  el('rect', { id: 'doorKeyhole', x: 246, y: 448, width: 10, height: 16, rx: 5, fill: '#3a2412' }, door);
  // The dark room behind the door, revealed when it opens.
  const room = el('g', { id: 'lampRoom', opacity: 0 }, svg);
  el('rect', { x: 148, y: 260, width: 114, height: 300, fill: '#241608' }, room);
  el('path', { id: 'flintIcon', d: 'M 190 380 l 22 -14 l 6 26 l -22 14 z M 196 396 l 30 -8', fill: 'none', stroke: '#ffd97a', 'stroke-width': 4, 'stroke-linecap': 'round' }, room);
}

// The brass lantern on its post — the focal point of the whole scene.
function drawLantern(svg) {
  const g = el('g', { id: 'lanternGroup' }, svg);
  // The beam, only visible once lit; main.js sweeps it across the sea.
  el('polygon', { id: 'beam', points: '640,300 1280,430 1280,560', fill: '#ffd97a', opacity: 0 }, g);
  el('circle', { id: 'lanternHalo', cx: 640, cy: 300, r: 150, fill: 'url(#lampGlow)', opacity: 0 }, g);
  // Post and base.
  el('rect', { x: 632, y: 330, width: 16, height: 230, fill: '#4a3220' }, g);
  el('rect', { x: 612, y: 545, width: 56, height: 18, fill: '#3a2412' }, g);
  // Brass frame, glass panes, wick and cap.
  el('path', { d: 'M 600 330 L 640 250 L 680 330 Z', fill: '#c98f2e', stroke: '#8a5a14', 'stroke-width': 3 }, g);
  el('rect', { x: 596, y: 326, width: 88, height: 10, fill: '#a8761f' }, g);
  el('rect', { id: 'lanternGlass', x: 606, y: 296, width: 68, height: 34, fill: '#cfd8d3', opacity: 0.85, rx: 3 }, g);
  el('rect', { x: 636, y: 296, width: 8, height: 34, fill: '#a8761f' }, g);
  el('rect', { id: 'lanternWick', x: 636, y: 318, width: 8, height: 12, fill: '#3a2412' }, g);
  el('circle', { id: 'lanternFlame', cx: 640, cy: 306, r: 0, fill: '#ffdf6b' }, g);
  el('rect', { x: 628, y: 244, width: 24, height: 10, fill: '#8a5a14' }, g);
  el('circle', { cx: 640, cy: 242, r: 7, fill: '#c98f2e' }, g);
}

// Mira, the keeper's granddaughter: yellow raincoat, red scarf, dark bun.
// She reads by silhouette: a bright coat against the dusk. She bobs gently
// and blinks; her arm points at the lantern until it is lit.
function drawMira(svg) {
  const g = el('g', { id: 'mira' }, svg);
  // Legs and boots.
  el('rect', { x: 786, y: 540, width: 14, height: 66, fill: '#2e2a26', rx: 5 }, g);
  el('rect', { x: 812, y: 540, width: 14, height: 66, fill: '#2e2a26', rx: 5 }, g);
  el('rect', { x: 778, y: 596, width: 26, height: 14, fill: '#1d1a16', rx: 5 }, g);
  el('rect', { x: 808, y: 596, width: 26, height: 14, fill: '#1d1a16', rx: 5 }, g);
  // The yellow coat, flared at the hem.
  el('path', { d: 'M 772 470 L 806 430 L 840 470 L 856 548 L 756 548 Z', fill: '#f2c230', stroke: '#c99a1a', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
  // Arms: one resting, one pointing at the lantern when it is dark.
  el('path', { id: 'miraArm', d: 'M 776 478 q -22 26 -8 52', fill: 'none', stroke: '#f2c230', 'stroke-width': 13, 'stroke-linecap': 'round' }, g);
  el('path', { d: 'M 836 478 q 20 22 10 46', fill: 'none', stroke: '#f2c230', 'stroke-width': 13, 'stroke-linecap': 'round' }, g);
  // Red scarf, fluttering.
  el('path', { d: 'M 786 436 q 20 -10 40 0 l 6 14 q -23 -8 -52 0 z', fill: '#c0392b' }, g);
  el('path', { d: 'M 822 448 q 22 6 30 22 l -12 6 q -8 -14 -22 -18 z', fill: '#c0392b' }, g);
  // Head and bun.
  el('circle', { cx: 806, cy: 408, r: 24, fill: '#f0c8a0' }, g);
  el('path', { d: 'M 782 408 q 0 -26 24 -26 q 24 0 24 26 q -6 -14 -24 -14 q -18 0 -24 14', fill: '#2e2018' }, g);
  el('circle', { cx: 806, cy: 378, r: 10, fill: '#2e2018' }, g);
  const eyes = el('g', { class: 'mira-eyes' }, g);
  el('circle', { cx: 798, cy: 410, r: 2.6, fill: '#22303a' }, eyes);
  el('circle', { cx: 814, cy: 410, r: 2.6, fill: '#22303a' }, eyes);
  el('path', { d: 'M 800 424 q 6 5 12 0', fill: 'none', stroke: '#8a5a34', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
}

// Milo the cat, curled on the fish crate. He wakes when the lantern is oiled,
// and his tail wags once he is awake.
function drawMilo(svg) {
  const g = el('g', { id: 'miloGroup' }, svg);
  // The fish crate.
  el('rect', { x: 950, y: 560, width: 130, height: 52, fill: '#8a5a34', rx: 4 }, g);
  el('rect', { x: 950, y: 560, width: 130, height: 10, fill: '#6b4225' }, g);
  el('rect', { x: 950, y: 590, width: 130, height: 8, fill: '#6b4225' }, g);
  el('path', { d: 'M 972 560 l -10 -16 M 1000 560 l -6 -18 M 1040 560 l 4 -16', stroke: '#c9c9c9', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  // The cat: a curled orange tabby, tail wrapped round.
  el('ellipse', { id: 'miloBody', cx: 1012, cy: 540, rx: 52, ry: 26, fill: '#e08a3c' }, g);
  el('ellipse', { cx: 1012, cy: 540, rx: 52, ry: 26, fill: 'none', stroke: '#b96a24', 'stroke-width': 2, opacity: 0.5 }, g);
  el('circle', { id: 'miloHead', cx: 1058, cy: 522, r: 20, fill: '#e08a3c' }, g);
  el('path', { d: 'M 1044 506 l 4 -12 l 10 10 z M 1064 504 l 8 -10 l 6 12 z', fill: '#e08a3c' }, g);
  el('path', { id: 'miloEye', d: 'M 1050 522 q 5 3 10 0', fill: 'none', stroke: '#3a2412', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
  el('path', { id: 'miloTail', d: 'M 966 552 q -22 6 -14 22 q 6 12 22 8', fill: 'none', stroke: '#e08a3c', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
  // The "Z" of sleep, gone once he wakes.
  el('text', { id: 'miloZ', x: 1088, y: 492, 'font-size': 22, fill: '#ffe9b0', 'font-family': 'Georgia, serif', 'font-weight': 'bold' }, g, 'Z');
}

// Porch props: planks, rope coil, bucket, fishing net, potted plant.
function drawPorch(svg) {
  el('rect', { x: 0, y: 560, width: 1280, height: 160, fill: 'url(#woodGrad)' }, svg);
  for (let i = 0; i < 8; i++) {
    el('rect', { x: 0, y: 560 + i * 20, width: 1280, height: 2, fill: '#4a2c14', opacity: 0.6 }, svg);
  }
  // Rope coil by the door.
  el('circle', { cx: 330, cy: 640, r: 34, fill: 'none', stroke: '#c9a86a', 'stroke-width': 9 }, svg);
  el('circle', { cx: 330, cy: 640, r: 20, fill: 'none', stroke: '#c9a86a', 'stroke-width': 9 }, svg);
  // Bucket and net on the right.
  el('path', { d: 'M 1160 600 h 70 l -8 60 h -54 z', fill: '#5a6a72' }, svg);
  el('ellipse', { cx: 1195, cy: 600, rx: 35, ry: 6, fill: '#7a8a92' }, svg);
  el('path', { d: 'M 420 600 q 40 -18 80 0 q -40 26 -80 0', fill: 'none', stroke: '#c9c9c9', 'stroke-width': 2, opacity: 0.6 }, svg);
  el('path', { d: 'M 420 612 q 40 -18 80 0', fill: 'none', stroke: '#c9c9c9', 'stroke-width': 2, opacity: 0.5 }, svg);
  // Potted plant by the cottage corner.
  el('path', { d: 'M 392 612 h 34 l -5 34 h -24 z', fill: '#a8542e' }, svg);
  el('path', { d: 'M 409 612 q -16 -26 -4 -44 q 10 16 4 44 M 409 612 q 14 -30 26 -38 q -2 20 -26 38', fill: '#4a7a3a' }, svg);
}

// Hotspot rings and labels: the pulsing circles that say "you can use this".
function drawHotspots(svg) {
  const layer = el('g', { id: 'hotspotLayer' }, svg);
  for (const h of HOTSPOTS) {
    const g = el('g', { class: 'hotspot', 'data-id': h.id, tabindex: 0 }, layer);
    // A soft white halo behind the gold ring, so every ring reads on any background.
    el('circle', { class: 'halo', cx: h.x, cy: h.y, r: h.r + 4, fill: 'none', stroke: '#ffffff', 'stroke-width': 6, opacity: 0.25 }, g);
    el('circle', { class: 'ring', cx: h.x, cy: h.y, r: h.r, fill: 'none', stroke: '#ffd97a', 'stroke-width': 3, 'stroke-dasharray': '10 8' }, g);
    el('circle', { class: 'dot', cx: h.x, cy: h.y - h.r - 6, r: 7, fill: '#ffd97a' }, g);
    const label = el('g', { class: 'hotspot-label' }, g);
    el('text', { x: h.x, y: h.y - h.r - 22, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 'bold', fill: '#fff3cf', 'font-family': 'Georgia, serif' }, label, h.label);
  }
}

// ---- build & update ----------------------------------------------------------

export function buildScene() {
  const svg = document.getElementById('sceneSvg');
  svg.innerHTML = '';
  buildDefs(svg);
  drawSky(svg);
  drawSea(svg);
  drawCottage(svg);
  drawPorch(svg);
  drawFireflies(svg);
  drawLantern(svg);
  drawMira(svg);
  drawMilo(svg);
  drawHotspots(svg);
  updateScene();
}

// Keep the picture in step with the state: door, lantern, Milo, beam, objectives.
export function updateScene() {
  const $ = (id) => document.getElementById(id);
  const door = $('doorGroup');
  if (door) door.setAttribute('transform', state.doorOpen ? 'translate(-118 0) scale(1 1)' : '');
  const room = $('lampRoom');
  if (room) room.setAttribute('opacity', state.doorOpen ? 1 : 0);
  const knob = $('doorKnob');
  if (knob) knob.setAttribute('opacity', state.doorOpen ? 0 : 1);
  const flint = $('flintIcon');
  if (flint) flint.setAttribute('opacity', state.hasFlint ? 0 : 1);
  const glass = $('lanternGlass');
  if (glass) glass.setAttribute('fill', state.lit ? '#ffe08a' : state.oiled ? '#d8c9a0' : '#cfd8d3');
  const flame = $('lanternFlame');
  if (flame) flame.setAttribute('r', state.lit ? 9 : 0);
  const halo = $('lanternHalo');
  if (halo) halo.setAttribute('opacity', state.lit ? 0.9 : 0);
  const beam = $('beam');
  if (beam) beam.setAttribute('opacity', state.lit ? 0.28 : 0);
  const miloZ = $('miloZ');
  if (miloZ) miloZ.setAttribute('opacity', state.miloAwake ? 0 : 1);
  const eye = $('miloEye');
  if (eye) eye.setAttribute('d', state.miloAwake ? 'M 1050 520 q 5 -4 10 0' : 'M 1050 522 q 5 3 10 0');
  const arm = $('miraArm');
  if (arm) arm.setAttribute('d', state.lit ? 'M 776 478 q -22 26 -8 52' : 'M 776 470 q 34 -18 66 -6');
  document.body.classList.toggle('won', state.won);
  document.body.classList.toggle('lit', state.lit);
  renderObjectives();
}

// The objective tracker: tick each job off as the story solves it.
export function renderObjectives() {
  const done = { oil: state.oiled, door: state.doorOpen, light: state.lit };
  document.querySelectorAll('#objectiveList li').forEach((li) => {
    li.classList.toggle('done', !!done[li.dataset.step]);
  });
}

// ---- title & win screens -----------------------------------------------------

export function hideTitleScreen() {
  const t = document.getElementById('titleScreen');
  if (t) t.style.display = 'none';
  if (state.screen === 'title') state.screen = 'play';
}

export function showTitleScreen() {
  const t = document.getElementById('titleScreen');
  if (t) t.style.display = '';
  state.screen = 'title';
}

// Fill the win screen with the night's numbers, then let the body class show it.
export function showWinScreen() {
  const fish = document.getElementById('winFish');
  if (fish) fish.textContent = state.miloPetted ? LINES.fishGift : '';
  const time = document.getElementById('statTime');
  if (time) {
    const s = Math.round(state.secondsPlayed);
    time.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  const clicks = document.getElementById('statClicks');
  if (clicks) clicks.textContent = String(state.clicks);
  const milo = document.getElementById('statMilo');
  if (milo) milo.textContent = state.miloPetted ? 'Brought a fish' : 'Slept through it';
}

// ---- dialogue & inventory (DOM, below the scene) -----------------------------

// The typewriter: lines appear letter by letter, unless the page is staging
// a screenshot — then the whole line lands at once, so the shot is complete.
let typeTimer = null;

export function completeTypewriter() {
  if (typeTimer) {
    clearInterval(typeTimer);
    typeTimer = null;
  }
  const text = document.getElementById('dialogueText');
  if (text) {
    text.textContent = state.dialogue || LINES.intro;
    text.classList.remove('typing');
  }
}

export function renderDialogue(speaker, line) {
  const box = document.getElementById('dialogueBox');
  const who = document.getElementById('dialogueSpeaker');
  const text = document.getElementById('dialogueText');
  const portrait = document.getElementById('dialoguePortrait');
  if (!box || !who || !text) return;
  who.textContent = speaker;
  if (portrait) portrait.innerHTML = portraitFor(speaker);
  const full = line || state.dialogue || LINES.intro;
  completeTypewriter();
  if (document.body.classList.contains('shot-mode')) {
    text.textContent = full;
    return;
  }
  text.textContent = '';
  text.classList.add('typing');
  let i = 0;
  typeTimer = setInterval(() => {
    i += 1;
    text.textContent = full.slice(0, i);
    if (i >= full.length) completeTypewriter();
  }, 12);
}

// A small round portrait of whoever is speaking: Mira in her yellow hood,
// Milo the orange tabby.
export function portraitFor(speaker) {
  if (speaker === 'Milo') {
    return '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="28" fill="#2e4a58"/>'
      + '<path d="M16 22 l3 -8 l7 6 z M40 22 l-3 -8 l-7 6 z" fill="#e08a3c"/>'
      + '<circle cx="28" cy="32" r="15" fill="#e08a3c"/>'
      + '<circle cx="22" cy="30" r="1.8" fill="#3a2412"/><circle cx="34" cy="30" r="1.8" fill="#3a2412"/>'
      + '<path d="M26 36 h4 l-2 3 z" fill="#c96a5a"/>'
      + '<path d="M24 41 q4 3 8 0" fill="none" stroke="#3a2412" stroke-width="1.6" stroke-linecap="round"/></svg>';
  }
  return '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="28" fill="#2e4a58"/>'
    + '<circle cx="28" cy="30" r="14" fill="#f0c8a0"/>'
    + '<path d="M14 30 q0 -14 14 -14 q14 0 14 14 q-4 -8 -14 -8 q-10 0 -14 8" fill="#2e2018"/>'
    + '<circle cx="28" cy="14" r="5" fill="#2e2018"/>'
    + '<circle cx="23" cy="31" r="1.8" fill="#22303a"/><circle cx="33" cy="31" r="1.8" fill="#22303a"/>'
    + '<path d="M24 38 q4 3 8 0" fill="none" stroke="#8a5a34" stroke-width="1.6" stroke-linecap="round"/>'
    + '<path d="M14 44 q14 -8 28 0 l2 12 h-32 z" fill="#f2c230"/></svg>';
}

export function renderInventory() {
  const strip = document.getElementById('inventoryStrip');
  if (!strip) return;
  strip.innerHTML = '';
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const slot = document.createElement('button');
    slot.className = 'inv-slot' + (state.selectedItem === id ? ' selected' : '');
    slot.type = 'button';
    slot.dataset.item = id;
    slot.title = item.blurb;
    slot.innerHTML = `<span class="inv-icon">${itemIcon(id)}</span><span class="inv-name">${item.name}</span>`;
    slot.addEventListener('click', () => {
      state.selectedItem = state.selectedItem === id ? null : id;
      renderInventory();
    });
    strip.appendChild(slot);
  }
  const empty = document.createElement('div');
  empty.className = 'inv-empty';
  empty.textContent = state.inventory.length === 0 ? 'Inventory is empty.' : 'Click an item, then click the scene to use it.';
  strip.appendChild(empty);
}

// The inventory icons are real bundled pictures (game-icons.net, CC BY 3.0,
// recoloured to the game's palette), not drawn shapes.
export function itemIcon(id) {
  const item = ITEMS[id];
  if (!item) return '';
  return `<img class="inv-img" src="${item.icon}" alt="${item.name}">`;
}
