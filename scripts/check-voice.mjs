// Listens to voice clips with a speech recogniser (Whisper) and reports the
// words it hears differently, as a rough check that every clip is clear.
//   node scripts/check-voice.mjs <lang> <folder of WORD.wav or WORD.mp3> [every-nth]
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pipeline } from '@huggingface/transformers';
import { HELLO, WORDS } from '../src/words.js';

const [lang, dir, nth = '1'] = process.argv.slice(2);
const asr = await pipeline('automatic-speech-recognition', 'Xenova/whisper-base', { dtype: 'q8' });
const flat = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
const say = Object.fromEntries([HELLO[lang], ...WORDS[lang]].map((w) => [w.text, w.say]));
const files = readdirSync(dir).filter((f) => /\.(wav|mp3)$/.test(f)).filter((_, i) => i % Number(nth) === 0);
const misses = [];
for (const f of files) {
  const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', join(dir, f), '-af', 'adelay=300,apad=pad_dur=0.5', '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], { maxBuffer: 1 << 26 });
  const audio = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const { text } = await asr(audio, { language: lang === 'nl' ? 'dutch' : 'english', task: 'transcribe' });
  const word = f.replace(/\.\w+$/, '');
  if (flat(text) !== flat(word) && flat(text) !== flat(say[word] || '')) misses.push(word + '→' + text.trim());
}
console.log(`${dir}: ${files.length - misses.length}/${files.length} heard exactly`);
console.log('  heard differently: ' + misses.join(' | '));
