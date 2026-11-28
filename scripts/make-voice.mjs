// Makes the spoken word clips in public/voice/<lang>/<WORD>.mp3.
//
//   node scripts/make-voice.mjs en        English, with the Kokoro neural voice (npm: kokoro-js)
//   node scripts/make-voice.mjs nl        Dutch, with the Chatterbox Multilingual neural voice
//
// It only records words that have no clip yet, and deletes clips for words
// that are no longer in src/words.js. Add --all to record everything again.
//
// Dutch needs one environment variable:
//   CHATTERBOX_PYTHON  a python (3.11) that has chatterbox-tts installed
// or, for the smaller and quicker Piper voice instead (pip: piper-tts):
//   PIPER_PYTHON  a python that has piper-tts installed
//   PIPER_VOICE   path to a Dutch Piper voice, e.g. nl_NL-pim-medium.onnx
//   PIPER_LENGTH  optional pace, 1 is normal and 1.3 is slower (default 1.15)
// Both need ffmpeg. Run this again whenever src/words.js changes.

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORDS } from '../src/words.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const langs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const everything = process.argv.includes('--all');
const line = (w) => w.say + '.';

async function english(dir, words) {
  const { KokoroTTS } = await import('kokoro-js');
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
  for (const w of words) {
    const audio = await tts.generate(line(w), { voice: 'af_heart', speed: 0.9 });
    await audio.save(join(dir, w.text + '.wav'));
  }
}

function dutch(dir, words) {
  const { CHATTERBOX_PYTHON, PIPER_PYTHON, PIPER_VOICE } = process.env;
  const input = words.map((w) => w.text + '\t' + line(w)).join('\n') + '\n';
  let run;
  if (CHATTERBOX_PYTHON) {
    run = spawnSync(CHATTERBOX_PYTHON, [join(root, 'scripts/chatterbox_say.py'), 'nl', dir], { input, stdio: ['pipe', 'inherit', 'inherit'], env: { ...process.env, PYTORCH_ENABLE_MPS_FALLBACK: '1' } });
  } else if (PIPER_PYTHON && PIPER_VOICE) {
    run = spawnSync(PIPER_PYTHON, [join(root, 'scripts/piper_say.py'), PIPER_VOICE, dir], { input, stdio: ['pipe', 'inherit', 'inherit'] });
  } else {
    throw new Error('Set CHATTERBOX_PYTHON, or PIPER_PYTHON and PIPER_VOICE (see the top of this file).');
  }
  if (run.status !== 0) throw new Error('Dutch voice failed');
}

// Cut the silence off both ends so the word starts the moment it is played,
// and bring every clip to the same loudness so both voices match.
const TRIM = 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.02';
const SHAPE = `${TRIM},areverse,${TRIM},areverse`;
function encode(wav, mp3) {
  const probe = spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', `${SHAPE},volumedetect`, '-f', 'null', '-'], { encoding: 'utf8' });
  const peak = Number(/max_volume: (-?[\d.]+) dB/.exec(probe.stderr)?.[1] ?? 0);
  const gain = (-1.5 - peak).toFixed(1);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-af', `${SHAPE},volume=${gain}dB,apad=pad_dur=0.05`, '-ac', '1', '-ar', '24000', '-b:a', '64k', mp3]);
}

for (const lang of langs.length ? langs : ['en']) {
  const out = join(root, 'public/voice', lang);
  const wavs = join(tmpdir(), 'letter-game-voice-' + lang); // kept between runs, so a stopped run carries on
  mkdirSync(out, { recursive: true });
  mkdirSync(wavs, { recursive: true });
  if (everything) for (const f of readdirSync(wavs)) rmSync(join(wavs, f));

  const wanted = new Set(WORDS[lang].map((w) => w.text));
  for (const f of readdirSync(out)) if (!wanted.has(f.replace('.mp3', ''))) rmSync(join(out, f));

  const todo = WORDS[lang].filter((w) => everything || !existsSync(join(out, w.text + '.mp3')));
  const toRecord = todo.filter((w) => !existsSync(join(wavs, w.text + '.wav')));
  console.log(`${lang}: ${wanted.size} words, ${todo.length} need a clip, ${toRecord.length} to record`);
  if (toRecord.length) await (lang === 'nl' ? dutch(wavs, toRecord) : english(wavs, toRecord));
  const failed = [];
  for (const w of todo) {
    if (!existsSync(join(wavs, w.text + '.wav'))) {
      failed.push(w.text);
      continue;
    }
    encode(join(wavs, w.text + '.wav'), join(out, w.text + '.mp3'));
    rmSync(join(wavs, w.text + '.wav'));
  }
  if (failed.length) console.log(`${lang}: no recording for ${failed.join(' ')}; run this again`);
  console.log(`${lang}: done, ${readdirSync(out).length} clips`);
}
