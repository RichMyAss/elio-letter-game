# Elio's Letters

An endless 3D Scrabble board among the stars, for learning words in English and Dutch. Press a letter and a word drops in,
tile by tile, and is read out loud. Tap any tile and a new word grows through it.

Play it online: https://richmyass.github.io/elio-letter-game/ (works on phones too).
Every push to `main` is built and published there by `.github/workflows/deploy.yml`.

## Play on this computer

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints (http://localhost:5173).

- **Pick a topic** on the first screen: Space, Animals, Vehicles, Sport, Outdoors, Food, Home, Body, Sea or Colours.
  The topic button (top right) brings the screen back; picking a topic starts a fresh board.
- **Letter bar or keyboard**: adds the next word of the topic starting with that letter (E is always ELIO first;
  in Space, M is MERCURY then MARS). Every letter stays in the topic: where no word of the topic starts with
  the letter, the key gives a word that has the letter in it (X in Animals is FOX).
- **Tap a tile**: a new word grows through that tile, like adding to a Scrabble board.
- **The guide above the letters** shows the word in English and in Dutch. Tap either one to hear it in that language.
- **Tap the word at the top** (or press space): hear it again.
- **Flag button**: switch between English and Dutch at any time. Words already on the board stay.
- **Drag** to move around, **scroll or pinch** to zoom, 🧹 for a fresh board.

## How it is made

- `src/main.js` draws everything with three.js on WebGPU (it falls back to WebGL 2 by itself).
  All tiles share one shader material; each tile's colour, glow and letter are per-tile values.
- `src/board.js` is the crossword logic: where a word may go so the board stays a valid Scrabble board.
- `src/words.js` holds the topics. Every entry is one idea written as `ENGLISH/DUTCH:emoji`, so each word knows its
  partner in the other language. The order in each topic is the order the words come out.
  After changing it, run `node scripts/check-words.mjs` (checks the lists and plays a long random game).
- `src/audio.js` plays the chimes and the voice.

## The voice

Each word is a short clip in `public/voice/<lang>/`, made ahead of time with neural
speech models that run on this computer (no account or key needed):

- English: [Kokoro](https://www.npmjs.com/package/kokoro-js), voice `af_heart`
- Dutch: [Chatterbox Multilingual](https://github.com/resemble-ai/chatterbox), a large model (about 3 GB)

After changing `src/words.js`, make the clips again (needs `ffmpeg`):

```bash
node scripts/make-voice.mjs en
```

```bash
CHATTERBOX_PYTHON=/path/to/python3.11 node scripts/make-voice.mjs nl
```

For Dutch, first `pip install chatterbox-tts "setuptools<81"` into a Python 3.11 environment
(on this computer that is `.voice-env/cb/bin/python`; the folder `.voice-env` is about 5 GB, is not in git,
and can be deleted when no more words need recording).
Only words without a clip are recorded, so a stopped run can simply be started again.
Dutch takes a few seconds per word; the top of `scripts/make-voice.mjs` shows how to use the
smaller, quicker Piper voice instead.
A word with no clip is read by the browser's built in voice instead.
`node scripts/check-voice.mjs en public/voice/en` runs the clips through a speech
recogniser as a rough check that each word is clear.
