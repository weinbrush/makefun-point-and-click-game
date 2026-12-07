// Lentera Terakhir — all sound is synthesized with the Web Audio API, so the
// game needs no audio files at all: waves on the shore, a slow music-box
// loop, and small sounds for clicks, pickups and the lantern's spark.

import { state } from './state.js';

// The audio context is created on the first user gesture (browsers block
// sound before that) and the master gain starts at 0, faded in gently.
let audioCtx = null;
let masterGain = null;
let muted = false;
let ambienceTimer = null;
let musicTimer = null;

// Resume or create the audio context, and start the sea and the music box.
export function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0;
  masterGain.connect(audioCtx.destination);
  masterGain.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 2);
  startAmbience();
  startMusicBox();
  return audioCtx;
}

// The sea: a low filtered noise that swells and fades like waves on the shore.
function startAmbience() {
  if (!audioCtx || ambienceTimer) return;
  const bufferSize = 2 * audioCtx.sampleRate;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = audioCtx.createGain();
  gain.gain.value = 0.045;
  noise.connect(filter).connect(gain).connect(masterGain);
  noise.start();
  ambienceTimer = setInterval(() => {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0.09, t + 1.8);
    gain.gain.linearRampToValueAtTime(0.035, t + 4.5);
  }, 4600);
}

// A tiny music box: a slow pentatonic lullaby, one note at a time.
function startMusicBox() {
  if (!audioCtx || musicTimer) return;
  const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];
  let i = 0;
  musicTimer = setInterval(() => {
    if (muted || !audioCtx) return;
    playNote(notes[i % notes.length], 0.05, 1.6);
    i += 1;
  }, 950);
}

// One soft sine note with a gentle fade, as if struck on a music box.
function playNote(freq, volume, duration) {
  if (!audioCtx || !masterGain || muted) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(masterGain);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

// A soft click for taps, a two-note chime for picking something up,
// and a little noise burst for the flint striking its spark.
export function playClick() {
  playNote(660, 0.06, 0.12);
}

export function playPickup() {
  if (!audioCtx) return;
  playNote(880, 0.06, 0.35);
  setTimeout(() => playNote(1174.66, 0.05, 0.4), 90);
}

export function playSpark() {
  if (!audioCtx || !masterGain || muted) return;
  const t = audioCtx.currentTime;
  const duration = 0.18;
  const buffer = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * duration), audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 2000;
  const gain = audioCtx.createGain();
  gain.gain.value = 0.16;
  noise.connect(filter).connect(gain).connect(masterGain);
  noise.start(t);
  playNote(1046.5, 0.07, 0.6);
}

// A warm major chord when the lantern catches.
export function playWinChord() {
  if (!audioCtx) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    setTimeout(() => playNote(freq, 0.07, 2.2), i * 120);
  });
}

// A warm two-note chime: the oil finds the wick.
export function playChime() {
  playNote(523.25, 0.07, 0.5);
  setTimeout(() => playNote(783.99, 0.06, 0.7), 120);
}

// A brass clink: the key turns, the flint is taken.
export function playClink() {
  playNote(1200, 0.06, 0.12);
  setTimeout(() => playNote(900, 0.06, 0.18), 50);
}

// A low purr: two soft pulses for Milo.
export function playPurr() {
  playNote(110, 0.1, 0.35);
  setTimeout(() => playNote(110, 0.1, 0.35), 400);
}

// The win arpeggio: the lantern catches and the light comes back.
export function playWin() {
  playWinChord();
}

// The mute button toggles the master gain and its own label.
export function toggleMute() {
  muted = !muted;
  if (masterGain && audioCtx) {
    masterGain.gain.linearRampToValueAtTime(muted ? 0 : 0.5, audioCtx.currentTime + 0.2);
  }
  const btn = document.getElementById('muteBtn');
  if (btn) btn.textContent = muted ? 'Sound: off' : 'Sound: on';
  return muted;
}

export function isMuted() {
  return muted;
}
