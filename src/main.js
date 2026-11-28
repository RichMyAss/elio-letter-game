import '@fontsource/fredoka/latin-600.css';
import '@fontsource/fredoka/latin-700.css';
import './style.css';

import * as THREE from 'three/webgpu';
import {
  abs,
  color,
  float,
  floor,
  fract,
  hash,
  instanceIndex,
  length,
  max,
  mix,
  mod,
  normalLocal,
  normalView,
  pass,
  positionLocal,
  positionViewDirection,
  positionWorld,
  screenUV,
  sin,
  smoothstep,
  texture,
  time,
  uniform,
  userData,
  vec2,
  vec3,
} from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { Board } from './board.js';
import { LANGS, LETTERS, THEMES } from './words.js';
import { chime, pop, preload, setMuted, speak, unlock } from './audio.js';
import { makePlanet } from './planets.js';

const TILE = 0.9; // width of a tile; squares are 1 apart
const THICK = 0.42;
const MAX_CELLS = 260;
const PALETTE = ['#19c8ff', '#ff4fd8', '#ffc233', '#6dff5a', '#a77bff', '#ff7a3d', '#3df5c0', '#ff5577'];

const $ = (id) => document.getElementById(id);
const canvas = $('scene');

// ---------------------------------------------------------------- renderer

const renderer = new THREE.WebGPURenderer({ canvas, antialias: true });
let sharpness = Math.min(window.devicePixelRatio, 2); // lowered by itself on a device that cannot keep up
renderer.setPixelRatio(sharpness);
renderer.toneMapping = THREE.NeutralToneMapping;
await renderer.init();
$('badge').textContent = renderer.backend.isWebGPUBackend ? 'WEBGPU' : 'WEBGL 2';

const scene = new THREE.Scene();

// Deep space: a dark gradient with two soft nebula clouds.
const cloud = (x, y, r) => smoothstep(r, 0, length(screenUV.sub(vec2(x, y))));
scene.backgroundNode = mix(color('#070a2a'), color('#02020c'), screenUV.y)
  .add(color('#3b1470').mul(cloud(0.82, 0.2, 0.7)).mul(0.5))
  .add(color('#0b3a66').mul(cloud(0.1, 0.85, 0.8)).mul(0.45));

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.08;

scene.add(new THREE.HemisphereLight('#aab8ff', '#1a0a3a', 0.35));
const sun = new THREE.DirectionalLight('#ffffff', 0.9);
sun.position.set(-4, 9, 3);
scene.add(sun);

// ------------------------------------------------------------------ camera

const YAW = THREE.MathUtils.degToRad(34);
const PITCH = THREE.MathUtils.degToRad(44);
const CAM_DIR = new THREE.Vector3(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH));
const RIGHT = new THREE.Vector3(Math.cos(YAW), 0, -Math.sin(YAW));
const AWAY = new THREE.Vector3(-Math.sin(YAW), 0, -Math.cos(YAW)); // "up the screen" along the floor

const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
scene.add(camera);
const look = { x: 2, z: 0, view: 9 }; // where the camera is now
const goal = { x: 2, z: 0, view: 9 }; // where it is gliding to

// A window that is still hidden reports a size of 0, so never divide by it.
const aspectNow = () => window.innerWidth / window.innerHeight || 1;

// How many pixels the word banner (top) and the letter keys (bottom) cover.
const covered = { top: 0, bottom: 0 };

function placeCamera() {
  const aspect = aspectNow();
  // Look slightly off centre so the board sits in the middle of the part of
  // the screen that is not covered, which matters most on a phone.
  const shift = ((covered.bottom - covered.top) / 2) * (look.view / Math.max(1, window.innerHeight));
  camera.left = (-look.view * aspect) / 2;
  camera.right = (look.view * aspect) / 2;
  camera.top = look.view / 2 - shift;
  camera.bottom = -look.view / 2 - shift;
  camera.updateProjectionMatrix();
  camera.position.set(look.x, 0, look.z).addScaledVector(CAM_DIR, 80);
  camera.lookAt(look.x, 0, look.z);
}

function resize() {
  renderer.setSize(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), false);
  covered.bottom = $('dock').offsetHeight;
  covered.top = $('banner').offsetTop + $('banner').offsetHeight;
  document.documentElement.style.setProperty('--keys-h', covered.bottom + 'px');
  fitBanner();
  placeCamera();
}
window.addEventListener('resize', resize);

/** Glide the camera so the whole of a word is comfortably in view. */
function frameWord(placed) {
  const a = placed.cells[0];
  const b = placed.cells[placed.cells.length - 1];
  const cx = (a.x + b.x) / 2;
  const cz = (a.y + b.y) / 2;
  const dx = b.x - cx;
  const dz = b.y - cz;
  const halfW = Math.abs(dx * RIGHT.x + dz * RIGHT.z);
  const halfH = Math.abs(dx * AWAY.x + dz * AWAY.z) * Math.sin(PITCH);
  const aspect = aspectNow();
  goal.x = cx;
  goal.z = cz;
  const open = THREE.MathUtils.clamp(1 - (covered.top + covered.bottom) / Math.max(1, window.innerHeight), 0.35, 0.7);
  goal.view = THREE.MathUtils.clamp(Math.max((2 * halfH + 2.4) / open, (2 * halfW + 2.4) / (aspect * 0.94)), 8.5, 30);
}

// ------------------------------------------------------------------- stars

{
  const COUNT = 1100;
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const seed = hash(instanceIndex);
  const twinkle = sin(time.mul(seed.mul(2.5).add(0.6)).add(seed.mul(40))).mul(0.4).add(0.6);
  mat.colorNode = mix(color('#9db8ff'), color('#fff2d0'), hash(instanceIndex.add(7))).mul(twinkle).mul(seed.mul(1.6).add(0.3));
  const stars = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 10), mat, COUNT);
  const m = new THREE.Matrix4();
  for (let i = 0; i < COUNT; i++) {
    const size = 0.014 + Math.random() ** 3 * 0.06;
    m.makeScale(size, size, size).setPosition((Math.random() - 0.5) * 90, (Math.random() - 0.5) * 44, 0);
    stars.setMatrixAt(i, m);
  }
  stars.frustumCulled = false;
  stars.position.z = -300;
  stars.name = 'stars';
  camera.add(stars); // stars are so far away they never move
}

// ------------------------------------------------------------- floor grid

const gridCentre = uniform(new THREE.Vector2());
const grid = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false }));
{
  const cell = abs(fract(positionWorld.xz.add(0.5)).sub(0.5));
  const line = smoothstep(0.465, 0.5, max(cell.x, cell.y));
  const near = float(1).sub(smoothstep(4, 20, length(positionWorld.xz.sub(gridCentre))));
  grid.material.colorNode = color('#6f8cff');
  grid.material.opacityNode = line.mul(near).mul(0.3);
  grid.position.y = -THICK / 2 - 0.02;
  grid.renderOrder = -1;
  scene.add(grid);
}

// ------------------------------------------------------------------- tiles

await document.fonts.load('700 100px Fredoka').catch(() => {});

// All 26 letters drawn once into one picture; each tile shows its own square of it.
const atlas = (() => {
  const SIZE = 256;
  const c = document.createElement('canvas');
  c.width = SIZE * 8;
  c.height = SIZE * 4;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, c.width, c.height);
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.textBaseline = 'alphabetic';
  g.font = `700 ${SIZE * 0.74}px Fredoka, ui-rounded, "Arial Rounded MT Bold", sans-serif`;
  LETTERS.forEach((ch, i) => {
    const box = g.measureText(ch);
    const y = (i >> 3) * SIZE + SIZE / 2 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
    const x = (i % 8) * SIZE + SIZE / 2;
    // Green channel: a soft fat outline, used as a dark halo so the letter stands out.
    g.shadowColor = g.strokeStyle = '#00ff00';
    g.shadowBlur = SIZE * 0.06;
    g.lineWidth = SIZE * 0.12;
    g.strokeText(ch, x, y);
    // Red channel: the letter itself.
    g.shadowBlur = 0;
    g.fillStyle = '#ffff00';
    g.fillText(ch, x, y);
  });
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
})();

const tileGeo = new RoundedBoxGeometry(TILE, THICK, TILE, 5, 0.11);
const tileMat = new THREE.MeshPhysicalNodeMaterial({ roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 });
{
  // Each tile carries its own colour, brightness and letter in mesh.userData,
  // so every tile on the board shares this one material.
  const tint = userData('tint', 'color');
  const glow = userData('glow', 'float');
  const letter = userData('letter', 'float');
  const square = positionLocal.xz.div(TILE).add(0.5);
  const at = vec2(mod(letter, 8).add(square.x).div(8), float(1).sub(floor(letter.div(8)).add(square.y).div(4)));
  const onTop = smoothstep(0.6, 0.95, normalLocal.y);
  const mark = texture(atlas, at);
  const ink = mark.r.mul(onTop);
  const halo = float(1).sub(mark.g.mul(onTop).mul(0.72));
  // The lamp inside: brightest in the middle of the tile, fading to the rim.
  const lamp = float(1).sub(smoothstep(0.04, 0.66, length(positionLocal.xz).div(TILE))).mul(0.86).add(0.14);
  const side = smoothstep(-THICK / 2, THICK / 2, positionLocal.y).mul(0.5).add(0.5);
  const body = mix(tint, tint.mul(tint), 0.7);
  // Light catching the rounded edges, like the rim of a glass block.
  const rim = float(1).sub(normalView.dot(positionViewDirection).saturate()).pow(2.2); // a deeper, richer version of the colour
  tileMat.colorNode = mix(body.mul(0.16).mul(halo), vec3(1), ink);
  tileMat.emissiveNode = mix(body.mul(glow).mul(lamp).mul(side).mul(halo).mul(1.7), vec3(1).mul(glow.mul(0.5).add(0.8)), ink)
    .add(tint.mul(rim).mul(glow.mul(0.9).add(0.15)));
}

const board = new Board();
const tiles = new Map(); // cell -> tile
const tileOf = new Map(); // mesh -> tile
let meshes = [];
let T = 0; // seconds of game time
let hovered = null;
let dimUntil = 0;
let wordCount = 0;
const waves = [];
const timers = [];
const planets = [];
const after = (seconds, fn) => timers.push({ at: T + seconds, fn });

function addTile(cell, tint, startAt) {
  const mesh = new THREE.Mesh(tileGeo, tileMat);
  mesh.position.set(cell.x, 7, cell.y);
  mesh.visible = false;
  mesh.userData = { tint: new THREE.Color(tint), glow: 0.5, letter: cell.letter.charCodeAt(0) - 65 };
  const tile = { cell, mesh, y: 7, vy: 0, size: 0.3, hover: 0, pulse: 0, level: 1, startAt, hiUntil: 0, dying: false, phase: Math.random() * 6.28 };
  scene.add(mesh);
  tiles.set(cell, tile);
  tileOf.set(mesh, tile);
  meshes.push(mesh);
  return tile;
}

function dropTile(tile) {
  tile.dying = true;
  tiles.delete(tile.cell);
  if (hovered === tile) hovered = null;
}

// -------------------------------------------------------------- the banner

const banner = $('banner');
let current = null;

/** Shrink the word in the banner until it fits the space it has. */
function fitBanner() {
  const box = $('banner');
  let fit = 1;
  box.style.setProperty('--fit', fit);
  for (let i = 0; i < 5 && box.scrollWidth > box.clientWidth; i++) {
    fit *= (box.clientWidth / box.scrollWidth) * 0.98;
    box.style.setProperty('--fit', fit.toFixed(3));
  }
}

function showWord(word, tint) {
  current = word;
  banner.classList.remove('empty', 'said');
  banner.style.setProperty('--tint', tint);
  $('word').replaceChildren(
    ...[...word.text].map((ch) => {
      const s = document.createElement('span');
      s.textContent = ch;
      return s;
    }),
  );
  $('emoji').textContent = word.emoji;
  $('emoji').classList.remove('on');
  fitBanner();

  // The guide: the same word in English and in Dutch, side by side.
  const guide = $('guide');
  const was = guide.hidden;
  guide.hidden = false;
  guide.style.setProperty('--tint', tint);
  $('guide-emoji').textContent = word.emoji;
  for (const chip of guide.querySelectorAll('button')) {
    const w = chip.dataset.lang === word.lang ? word : word.other;
    chip.querySelector('b').textContent = w.label;
    chip.classList.toggle('now', w === word);
  }
  if (was) resize(); // the guide takes up room at the bottom
}

for (const chip of $('guide').querySelectorAll('button')) {
  chip.addEventListener('click', () => {
    if (!current) return;
    unlock();
    speak(chip.dataset.lang === current.lang ? current : current.other);
    chip.classList.add('said');
    setTimeout(() => chip.classList.remove('said'), 350);
  });
}

function sayWord() {
  if (!current) return;
  speak(current);
  banner.classList.remove('said');
  void banner.offsetWidth;
  banner.classList.add('said');
  $('emoji').classList.add('on');
}

// ---------------------------------------------------------------- the game

/**
 * Animate a word that the board has just placed: drop, chime, read aloud.
 * `letter` is the key that was pressed. Where the word only has that letter
 * inside it (X gives FOX), that letter is shown off so it is clear why.
 */
function play(placed, quiet = false, letter = '') {
  const { word, cells } = placed;
  const shown = letter && word.text[0] !== letter ? word.text.indexOf(letter) : -1;
  const tint = word.planet ? word.planet.tint : PALETTE[wordCount++ % PALETTE.length];
  const step = THREE.MathUtils.clamp(0.9 / cells.length, 0.085, 0.14);
  const fresh = new Set(placed.fresh);
  const wordTiles = [];
  preload(word);
  showWord(word, tint);
  frameWord(placed);

  cells.forEach((cell, i) => {
    const start = 0.12 + i * step;
    const isNew = fresh.has(cell);
    const tile = isNew ? addTile(cell, tint, T + start) : tiles.get(cell);
    if (!tile) return;
    wordTiles.push(tile);
    after(start + (isNew ? 0.16 : 0), () => {
      tile.pulse = 1;
      if (!isNew) tile.vy += 4;
      if (!quiet) chime(i);
      $('word').children[i]?.classList.add('on');
      if (i === shown) $('word').children[i]?.classList.add('key');
    });
  });

  const done = 0.12 + cells.length * step + 0.3;
  after(done, () => {
    if (current !== word) return; // a newer word has taken over
    dimUntil = T + 2.6;
    for (const tile of wordTiles) tile.hiUntil = dimUntil;
    const star = tiles.get(cells[shown]);
    if (star) {
      star.vy -= 7;
      star.pulse = 1.6;
    }
    const mid = cells[Math.floor(cells.length / 2)];
    waves.push({ x: mid.x, z: mid.y, t0: T, power: 0.22 });
    if (!quiet) sayWord();
    else $('emoji').classList.add('on');
    if (word.planet) {
      const a = cells[0];
      const b = cells[cells.length - 1];
      const planet = makePlanet(word.planet);
      planet.group.position.set((a.x + b.x) / 2, 3.3, (a.y + b.y) / 2);
      planet.born = T;
      scene.add(planet.group);
      planets.push(planet);
    }
  });

  for (const cell of board.trim(MAX_CELLS)) {
    const tile = tiles.get(cell);
    if (tile) dropTile(tile);
  }
}

let lastMove = -1;
function ready() {
  if (T - lastMove < 0.3) return false;
  lastMove = T;
  unlock();
  clearTimeout(hintTimer);
  $('hint').classList.add('gone');
  return true;
}

function pressLetter(letter) {
  if (!ready()) return;
  pop();
  const key = keyButtons[letter];
  key.classList.add('down');
  setTimeout(() => key.classList.remove('down'), 160);
  const placed = board.addLetter(letter);
  if (placed) play(placed, false, letter);
}

function tapTile(tile) {
  if (!ready()) return;
  pop();
  tile.vy -= 5;
  tile.pulse = 1;
  waves.push({ x: tile.cell.x, z: tile.cell.y, t0: T, power: 0.3 });
  const placed = board.growFrom(tile.cell);
  if (placed) play(placed);
}

/** Clear the board and start again with the name of the topic. */
function newBoard() {
  for (const tile of [...tiles.values()]) dropTile(tile);
  board.cells.clear();
  board.words.length = 0;
  board.used.clear();
  board.focus = { x: 0, y: 0 };
  timers.length = 0;
  const title = theme.title[lang];
  play(board.place(title, -Math.floor(title.text.length / 2), 0, 'h'));
}

// ------------------------------------------------------------------ topics

const stored = (name) => {
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
};
const store = (name, value) => {
  try {
    localStorage.setItem(name, value);
  } catch {
    // private windows may refuse; the choice just won't be remembered
  }
};

let theme = THEMES.find((t) => t.id === stored('theme')) || THEMES[0];
board.theme = theme.id;
const cards = new Map();

THEMES.forEach((t, i) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.style.setProperty('--h', Math.round(200 + (i / THEMES.length) * 360) % 360);
  card.innerHTML = '<span class="pic"></span><span class="name"></span><span class="other"></span>';
  card.querySelector('.pic').textContent = t.emoji;
  card.addEventListener('click', () => chooseTheme(t));
  cards.set(t, card);
  $('cards').append(card);
});

function openTopics() {
  $('topics').classList.remove('closed');
  document.body.classList.add('picking');
  hovered = null;
}

function closeTopics() {
  $('topics').classList.add('closed');
  document.body.classList.remove('picking');
}

/** Start a fresh board on a topic. */
function chooseTheme(next) {
  unlock();
  pop();
  theme = next;
  board.theme = next.id;
  store('theme', next.id);
  closeTopics();
  showTheme();
  newBoard();
}

/** Bring everything that names the topic or depends on it up to date. */
function showTheme() {
  const other = lang === 'en' ? 'nl' : 'en';
  $('topic').textContent = theme.emoji;
  $('topic').title = LANGS[lang].pick;
  $('pick').textContent = LANGS[lang].pick;
  $('pick-other').textContent = LANGS[other].pick;
  for (const [t, card] of cards) {
    card.querySelector('.name').textContent = t.title[lang].say;
    card.querySelector('.other').textContent = t.title[other].say;
    card.classList.toggle('now', t === theme);
  }
}

$('topic').addEventListener('click', () => {
  unlock();
  pop();
  if ($('topics').classList.contains('closed')) openTopics();
  else if (board.words.length) closeTopics();
});
// tapping beside the cards goes back to the game, once there is one
$('topics').addEventListener('click', (e) => {
  if (e.target === $('topics') && board.words.length) closeTopics();
});

// ---------------------------------------------------------------- language

let lang = LANGS[stored('lang')] ? stored('lang') : navigator.language?.toLowerCase().startsWith('nl') ? 'nl' : 'en';
let hintTimer = 0;

/** Switch language. Words already on the board stay; new words come in the new language. */
function setLang(next, announce = false) {
  lang = board.lang = next;
  document.documentElement.lang = next;
  $('lang').textContent = LANGS[next].flag;
  $('lang').title = LANGS[next].name;
  $('hint').textContent = LANGS[next].hint;
  store('lang', next);
  showTheme();
  if (announce && !document.body.classList.contains('picking')) {
    $('hint').classList.remove('gone');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => $('hint').classList.add('gone'), 2600);
  }
}
$('lang').addEventListener('click', () => {
  unlock();
  pop();
  setLang(lang === 'en' ? 'nl' : 'en', true);
});

// ------------------------------------------------------------------- input

const keyButtons = {};
LETTERS.forEach((letter, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = letter;
  b.style.setProperty('--h', Math.round(190 + (i / 26) * 330) % 360);
  b.addEventListener('click', () => pressLetter(letter));
  keyButtons[letter] = b;
  $('keys').append(b);
});
setLang(lang);

window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (document.body.classList.contains('picking')) {
    if (e.key === 'Escape' && board.words.length) closeTopics();
    return;
  }
  const letter = e.key.toUpperCase();
  if (keyButtons[letter]) pressLetter(letter);
  else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    unlock();
    sayWord();
  }
});

banner.addEventListener('click', () => {
  unlock();
  sayWord();
});
$('fresh').addEventListener('click', newBoard);
$('sound').addEventListener('click', () => {
  const off = $('sound').textContent === '🔊';
  $('sound').textContent = off ? '🔇' : '🔊';
  setMuted(off);
});

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function tileAt(e) {
  ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObjects(meshes, false)[0];
  const tile = hit && tileOf.get(hit.object);
  return tile && !tile.dying && T > tile.startAt ? tile : null;
}

const fingers = new Map();
let dragging = false;
let pinch = 0;

canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
  dragging = fingers.size > 1;
  pinch = 0;
});

canvas.addEventListener('pointermove', (e) => {
  const f = fingers.get(e.pointerId);
  if (!f) {
    if (e.pointerType === 'mouse') {
      hovered = tileAt(e);
      canvas.style.cursor = hovered ? 'pointer' : 'grab';
    }
    return;
  }
  const dx = e.clientX - f.x;
  const dy = e.clientY - f.y;
  f.x = e.clientX;
  f.y = e.clientY;
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()];
    const spread = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch) goal.view = look.view = THREE.MathUtils.clamp(look.view * (pinch / spread), 7, 34);
    pinch = spread;
    return;
  }
  if (!dragging && Math.hypot(e.clientX - f.sx, e.clientY - f.sy) > 9) {
    dragging = true;
    hovered = null;
    canvas.style.cursor = 'grabbing';
  }
  if (dragging) {
    const unit = look.view / window.innerHeight;
    const across = -dx * unit;
    const along = (dy * unit) / Math.sin(PITCH);
    goal.x = look.x += RIGHT.x * across + AWAY.x * along;
    goal.z = look.z += RIGHT.z * across + AWAY.z * along;
  }
});

function lift(e) {
  if (!fingers.delete(e.pointerId)) return;
  if (!dragging && e.type === 'pointerup') {
    const tile = tileAt(e);
    if (tile) tapTile(tile);
  }
  if (!fingers.size) {
    dragging = false;
    canvas.style.cursor = 'grab';
  }
}
canvas.addEventListener('pointerup', lift);
canvas.addEventListener('pointercancel', lift);
canvas.addEventListener('pointerleave', () => (hovered = null));
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    goal.view = THREE.MathUtils.clamp(goal.view * Math.exp(e.deltaY * 0.0015), 7, 34);
  },
  { passive: false },
);

// -------------------------------------------------------------- every frame

const pipeline = new THREE.RenderPipeline(renderer);
{
  const scenePass = pass(scene, camera);
  const picture = scenePass.getTextureNode('output');
  pipeline.outputNode = picture.add(bloom(picture, 0.38, 0.5, 0.95));
}

const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
let before = performance.now();

let framesSeen = 0;
let framesSlow = 0;

function frame() {
  const now = performance.now();
  const took = now - before;
  advance(Math.min(0.05, took / 1000));
  before = now;
  pipeline.render();

  // If most frames are slow (under about 40 a second) draw fewer pixels.
  // Long gaps are the tab being in the background, not a slow device.
  if (took < 250) {
    framesSeen++;
    if (took > 25) framesSlow++;
    if (framesSeen >= 90) {
      if (framesSlow > 54 && sharpness > 1) {
        sharpness = Math.max(1, sharpness - 0.5);
        renderer.setPixelRatio(sharpness);
        resize();
      }
      framesSeen = framesSlow = 0;
    }
  }
}

/** Move the whole game forward by dt seconds. */
function advance(dt) {
  T += dt;

  for (let i = timers.length - 1; i >= 0; i--) {
    if (timers[i].at <= T) timers.splice(i, 1)[0].fn();
  }
  while (waves.length && T - waves[0].t0 > 5) waves.shift();

  const k = ease(3.2, dt);
  look.x += (goal.x - look.x) * k;
  look.z += (goal.z - look.z) * k;
  look.view += (goal.view - look.view) * k;
  placeCamera();
  grid.position.x = Math.round(look.x);
  grid.position.z = Math.round(look.z);
  gridCentre.value.set(look.x, look.z);

  let removed = false;
  for (const mesh of meshes) {
    const tile = tileOf.get(mesh);
    if (T < tile.startAt) continue;
    mesh.visible = true;
    const { x, y: z } = tile.cell;

    let near = 0;
    if (hovered && !tile.dying) {
      const d = Math.hypot(x - hovered.cell.x, z - hovered.cell.y);
      near = tile === hovered ? 1 : Math.max(0, 1 - d / 2.6) * 0.2;
    }
    tile.hover += (near - tile.hover) * ease(14, dt);

    let rest = tile.hover * 0.36;
    for (const w of waves) {
      const d = Math.hypot(x - w.x, z - w.z);
      const p = (T - w.t0) * 9 - d;
      if (p > 0 && p < Math.PI) rest += (Math.sin(p) * w.power) / (1 + d * 0.22);
    }
    tile.vy += (-150 * (tile.y - rest) - 13 * tile.vy) * dt;
    tile.y += tile.vy * dt;
    tile.size += ((tile.dying ? 0 : 1) - tile.size) * ease(tile.dying ? 9 : 12, dt);
    tile.pulse *= Math.exp(-3.2 * dt);

    const want = T < dimUntil ? (T < tile.hiUntil ? 1.25 : 0.55) : 1;
    tile.level += (want - tile.level) * ease(5, dt);

    mesh.position.y = tile.y;
    mesh.scale.setScalar(Math.max(0.001, tile.size * (1 + tile.hover * 0.08) + tile.pulse * 0.07));
    mesh.rotation.y = tile === hovered ? Math.sin(T * 6) * 0.09 * tile.hover : 0;
    mesh.userData.glow = (0.5 + 0.07 * Math.sin(T * 1.6 + tile.phase)) * tile.level + tile.hover * 0.95 + tile.pulse * 1.3;

    if (tile.dying && tile.size < 0.02) {
      scene.remove(mesh);
      tileOf.delete(mesh);
      removed = true;
    }
  }
  if (removed) meshes = meshes.filter((m) => tileOf.has(m));

  for (let i = planets.length - 1; i >= 0; i--) {
    const p = planets[i];
    const age = T - p.born;
    const size = age < 3.4 ? 1 - Math.exp(-age * 7) * Math.cos(age * 9) : Math.max(0, 1 - (age - 3.4) * 3.5);
    p.group.scale.setScalar(Math.max(0.001, size));
    p.group.position.y = 3.3 + Math.sin(age * 2) * 0.12;
    p.ball.rotation.y += dt * 0.9;
    if (age > 3.4 && size <= 0) {
      scene.remove(p.group);
      p.dispose();
      planets.splice(i, 1);
    }
  }
}

resize();
openTopics(); // the game starts once a topic is picked
renderer.setAnimationLoop(frame);

if (import.meta.env.DEV) {
  // For testing from the console: step(2) plays two seconds of the game at once.
  const step = (seconds) => {
    for (let t = 0; t < seconds; t += 1 / 60) advance(1 / 60);
    pipeline.render();
  };
  window.__game = { board, tiles, pressLetter, tapTile, setLang, chooseTheme, THEMES, step, look, goal, camera };
}
