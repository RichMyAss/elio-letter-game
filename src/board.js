// The endless crossword board. Pure logic, no drawing.
// A cell is a square with one letter; it can belong to one across word (h)
// and one down word (v), exactly like Scrabble.

import { BY_FIRST, BY_LETTER } from './words.js';

const STEP = { h: [1, 0], v: [0, 1] };
const key = (x, y) => x + ',' + y;

export class Board {
  constructor(random = Math.random) {
    this.random = random;
    this.lang = 'en'; // which language new words come in; can change at any time
    this.theme = 'space'; // which topic new words come from first
    this.cells = new Map();
    this.words = [];
    this.used = new Set();
    this.nextId = 1;
    this.focus = { x: 0, y: 0 };
  }

  get(x, y) {
    return this.cells.get(key(x, y));
  }

  /** Can `text` go at x,y in direction dir? Returns the number of squares it crosses, or -1. */
  fit(text, x, y, dir) {
    const [dx, dy] = STEP[dir];
    if (this.get(x - dx, y - dy) || this.get(x + dx * text.length, y + dy * text.length)) return -1;
    let crossings = 0;
    for (let i = 0; i < text.length; i++) {
      const cx = x + dx * i;
      const cy = y + dy * i;
      const cell = this.get(cx, cy);
      if (cell) {
        if (cell.letter !== text[i] || cell[dir]) return -1;
        crossings++;
      } else if (this.get(cx + dy, cy + dx) || this.get(cx - dy, cy - dx)) {
        return -1; // would touch a neighbour sideways and make a nonsense word
      }
    }
    return crossings === text.length ? -1 : crossings;
  }

  place(word, x, y, dir) {
    const [dx, dy] = STEP[dir];
    const id = this.nextId++;
    const placed = { id, word, x, y, dir, cells: [], fresh: [] };
    for (let i = 0; i < word.text.length; i++) {
      const cx = x + dx * i;
      const cy = y + dy * i;
      let cell = this.get(cx, cy);
      if (!cell) {
        cell = { x: cx, y: cy, letter: word.text[i], h: null, v: null };
        this.cells.set(key(cx, cy), cell);
        placed.fresh.push(cell);
      }
      cell[dir] = id;
      placed.cells.push(cell);
    }
    this.words.push(placed);
    this.used.add(word);
    const last = placed.cells[placed.cells.length - 1];
    this.focus = { x: (x + last.x) / 2, y: (y + last.y) / 2 };
    return placed;
  }

  /** Every way `word` can cross letters already on the board. */
  crossingsFor(word) {
    const out = [];
    for (const cell of this.cells.values()) {
      for (let i = 0; i < word.text.length; i++) {
        if (word.text[i] !== cell.letter) continue;
        for (const dir of ['h', 'v']) {
          if (cell[dir]) continue;
          const [dx, dy] = STEP[dir];
          const x = cell.x - dx * i;
          const y = cell.y - dy * i;
          if (this.fit(word.text, x, y, dir) > 0) out.push({ x, y, dir });
        }
      }
    }
    return out;
  }

  /** Is this word part of the topic being played? */
  onTopic(word) {
    return word.rank[this.theme] !== undefined;
  }

  /**
   * The words a letter may give. They never leave the topic: its words that
   * start with the letter (`BY_FIRST`) or, for a tapped tile, have it anywhere
   * (`BY_LETTER`). A topic with no word starting with the letter gives one that
   * has the letter in it, so X in Animals is FOX.
   */
  choices(letter, index) {
    const all = index[this.lang][letter] || [];
    const own = all.filter((w) => this.onTopic(w));
    if (own.length) return own;
    const inside = (BY_LETTER[this.lang][letter] || []).filter((w) => w.rank[this.theme] > 0); // not ELIO, who is first everywhere
    return inside.length ? inside : all;
  }

  /**
   * Words in the order we would like to use them: ones not on the board yet
   * first. `shuffle` mixes each group up; otherwise the topic's own order is kept.
   */
  ordered(list, shuffle) {
    const mix = shuffle ? new Map(list.map((w) => [w, this.random()])) : null;
    const score = (w) => (this.used.has(w) ? 1 : 0) + (mix ? mix.get(w) : (w.rank[this.theme] ?? 0)) / 1000;
    return [...list].sort((a, b) => score(a) - score(b));
  }

  /** A tile was tapped: grow a new word through that tile. */
  growFrom(cell) {
    const dirs = ['h', 'v'].filter((d) => !cell[d]);
    if (dirs.length) {
      for (const word of this.ordered(this.choices(cell.letter, BY_LETTER), true)) {
        const spots = [];
        for (let i = 0; i < word.text.length; i++) {
          if (word.text[i] !== cell.letter) continue;
          for (const dir of dirs) {
            const [dx, dy] = STEP[dir];
            const x = cell.x - dx * i;
            const y = cell.y - dy * i;
            if (this.fit(word.text, x, y, dir) > 0) spots.push({ x, y, dir });
          }
        }
        if (spots.length) {
          const s = spots[Math.floor(this.random() * spots.length)];
          return this.place(word, s.x, s.y, s.dir);
        }
      }
    }
    // No room through this tile: make a word for its letter close by instead.
    return this.addLetter(cell.letter, cell);
  }

  /** A letter was pressed: add the next word that starts with it. */
  addLetter(letter, near = this.focus) {
    const list = this.choices(letter, BY_FIRST);
    if (!list.length) return null;
    if (list.every((w) => this.used.has(w))) list.forEach((w) => this.used.delete(w));
    const order = this.ordered(list, false);
    const dist = (s, w) => {
      const [dx, dy] = STEP[s.dir];
      const mx = s.x + (dx * (w.text.length - 1)) / 2 - near.x;
      const my = s.y + (dy * (w.text.length - 1)) / 2 - near.y;
      return mx * mx + my * my;
    };
    // Always the next word in line, so E is always ELIO first. Cross the
    // board where it fits; otherwise start a new island in the nearest free space.
    const word = order[0];
    const spots = this.crossingsFor(word);
    if (spots.length) {
      spots.sort((a, b) => dist(a, word) - dist(b, word));
      return this.place(word, spots[0].x, spots[0].y, spots[0].dir);
    }
    const cx = Math.round(near.x);
    const cy = Math.round(near.y);
    for (let r = 0; r < 60; r++) {
      const ring = [];
      for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) if (Math.max(Math.abs(x), Math.abs(y)) === r) ring.push([x, y]);
      ring.sort(() => this.random() - 0.5);
      for (const [ox, oy] of ring) {
        const x = cx + ox - Math.floor(word.text.length / 2);
        const y = cy + oy;
        if (this.roomy(word.text, x, y)) return this.place(word, x, y, 'h');
      }
    }
    return null;
  }

  /** Free space for a word across, with an empty square all the way round it. */
  roomy(text, x, y) {
    for (let cx = x - 1; cx <= x + text.length; cx++) for (let cy = y - 1; cy <= y + 1; cy++) if (this.get(cx, cy)) return false;
    return true;
  }

  /** Forget the oldest words once the board is very big. Returns the cells that vanished. */
  trim(maxCells) {
    const gone = [];
    while (this.cells.size > maxCells && this.words.length > 1) {
      const old = this.words.shift();
      for (const cell of old.cells) {
        cell[old.dir] = null;
        if (!cell.h && !cell.v) {
          this.cells.delete(key(cell.x, cell.y));
          gone.push(cell);
        }
      }
    }
    return gone;
  }
}
