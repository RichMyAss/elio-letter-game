// Chimes (Web Audio) and the reading voice.
//
// The voice is a set of clips recorded ahead of time from neural speech models
// (see scripts/make-voice.mjs), one per word and language, in public/voice/.
// If a clip is missing the browser's own speech is used instead.

import { LANGS } from './words.js';

let ctx = null;
let master = null;
let muted = false;
let talking = null; // the clip that is playing now
let turn = 0; // so that only the latest word gets spoken

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0];
const clips = new Map(); // address -> promise of a decoded clip (or null)

/** Browsers only allow sound after a tap or key press, so call this from one. */
export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    // On an iPhone or iPad, Web Audio is silenced by the ring/silent switch
    // unless the page says it is playing media, as a video would.
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch {
      // not supported here; the switch decides
    }
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.4;
    master.connect(ctx.destination);
    // iOS only really opens the sound once something has been started from a tap.
    const silence = ctx.createBufferSource();
    silence.buffer = ctx.createBuffer(1, 1, 22050);
    silence.connect(ctx.destination);
    silence.start();
  }
  wake();
}

/** Phones stop the sound ('suspended' or 'interrupted') whenever the game is left. */
function wake() {
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
}

// Any touch or key opens the sound, wherever it lands. A finger going down
// does not count for iOS, so listen for it lifting as well.
for (const type of ['pointerup', 'touchend', 'click', 'keydown']) {
  window.addEventListener(type, unlock, { capture: true, passive: true });
}
// Coming back to the game after a call, the lock screen or another app.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wake();
});
window.addEventListener('pageshow', wake);

function tone(freq, when, length, level, type = 'sine') {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(level, when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(gain).connect(master);
  osc.start(when);
  osc.stop(when + length + 0.05);
}

/** One bell note for the letter at position `index` in a word. */
export function chime(index) {
  if (!ctx) return;
  const f = SCALE[index % SCALE.length];
  tone(f, ctx.currentTime, 0.5, 0.35);
  tone(f * 2, ctx.currentTime, 0.25, 0.08, 'triangle');
}

/** A soft pop when a letter is pressed. */
export function pop() {
  if (!ctx) return;
  tone(220, ctx.currentTime, 0.12, 0.3, 'triangle');
}

function clip(word) {
  const url = `${import.meta.env.BASE_URL}voice/${word.lang}/${word.text}.mp3`;
  if (!clips.has(url)) {
    clips.set(
      url,
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => null),
    );
  }
  return clips.get(url);
}

/** Start fetching a word's clip so it is ready by the time its tiles have landed. */
export function preload(word) {
  if (ctx) clip(word);
}

function hush() {
  if (talking) {
    try {
      talking.stop();
    } catch {
      // already finished
    }
    talking = null;
  }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

/** Read a word aloud in its own language. */
export async function speak(word) {
  if (muted || !ctx) return;
  const mine = ++turn;
  const buffer = await clip(word);
  if (mine !== turn || muted) return;
  hush();
  if (buffer) {
    talking = ctx.createBufferSource();
    talking.buffer = buffer;
    talking.connect(ctx.destination);
    talking.start();
  } else {
    browserVoice(word);
  }
}

/** Fallback: the browser's built in speech. */
function browserVoice(word) {
  if (!('speechSynthesis' in window)) return;
  const locale = LANGS[word.lang].locale;
  const prefix = locale.slice(0, 2);
  const voices = speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith(prefix));
  const u = new SpeechSynthesisUtterance(word.say);
  u.voice = voices.find((v) => v.lang === locale) || voices[0] || null;
  u.lang = u.voice ? u.voice.lang : locale;
  u.rate = 0.8;
  speechSynthesis.speak(u);
}

export function setMuted(value) {
  muted = value;
  if (muted) hush();
}
