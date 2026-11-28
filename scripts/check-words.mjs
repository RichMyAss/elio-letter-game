// Checks the word lists and the board logic. Run with: node scripts/check-words.mjs
import { Board } from '../src/board.js';
import { BY_FIRST, LETTERS, THEMES, WORDS } from '../src/words.js';

const problems = [];
for (const lang of ['en', 'nl']) {
  for (const w of WORDS[lang]) {
    if (!/^[A-Z]{2,12}$/.test(w.text)) problems.push(`${lang} ${w.text}: letters A-Z only, 2 to 12 long`);
    if (!w.other || w.other.other !== w) problems.push(`${lang} ${w.text}: no partner in the other language`);
  }
  for (const l of LETTERS) if (!BY_FIRST[lang][l]?.length) problems.push(`${lang}: no word at all starts with ${l}`);
}
for (const t of THEMES) {
  for (const lang of ['en', 'nl']) {
    const own = WORDS[lang].filter((w) => w.rank[t.id] !== undefined);
    const letters = new Set(own.map((w) => w.text[0]));
    console.log(`${t.emoji} ${t.title[lang].text.padEnd(11)} ${lang}  ${String(own.length).padStart(2)} words, ${letters.size} letters; none for ${LETTERS.filter((l) => !letters.has(l)).join('')}`);
  }
}
console.log(`total: ${WORDS.en.length} English, ${WORDS.nl.length} Dutch`);

// Play a long random game, switching topic and language as it goes, and make
// sure the board is always a valid crossword and every press gives a word.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const all = new Set([...WORDS.en, ...WORDS.nl].map((w) => w.text));
const b = new Board(rnd);
const first = (letter) => b.addLetter(letter).word.text;
b.theme = 'space';
console.log('space en  E:', first('E'), first('E'), '| M:', first('M'), first('M'), first('M'));
b.lang = 'nl';
console.log('space nl  E:', first('E'), first('E'), '| M:', first('M'), first('M'), first('M'), '| X:', first('X'));
let onTopic = 0;
let moves = 0;
for (let n = 0; n < 3000; n++) {
  if (n % 41 === 0) b.lang = b.lang === 'en' ? 'nl' : 'en';
  if (n % 173 === 0) b.theme = THEMES[Math.floor(rnd() * THEMES.length)].id;
  const cells = [...b.cells.values()];
  const placed = rnd() < 0.5 ? b.growFrom(cells[Math.floor(rnd() * cells.length)]) : b.addLetter(LETTERS[Math.floor(rnd() * 26)]);
  if (!placed) problems.push(`move ${n} gave no word`);
  else {
    moves++;
    if (placed.word.lang !== b.lang) problems.push(`move ${n}: wrong language`);
    if (b.onTopic(placed.word)) onTopic++;
  }
}
for (const c of b.cells.values()) {
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    if (b.get(c.x - dx, c.y - dy)) continue;
    let s = '';
    for (let x = c.x, y = c.y; b.get(x, y); x += dx, y += dy) s += b.get(x, y).letter;
    if (s.length > 1 && !all.has(s)) problems.push(`nonsense run on the board: ${s}`);
  }
}
console.log(`game: ${moves} words placed, ${Math.round((onTopic / moves) * 100)}% on topic, ${b.cells.size} tiles`);
if (problems.length) {
  console.log('\nPROBLEMS\n' + [...new Set(problems)].slice(0, 30).join('\n'));
  process.exit(1);
}
console.log('all good');
