// Makes the spoken word clips in public/voice/<lang>/<WORD>.mp3.
//
//   node scripts/make-voice.mjs en        English, with the Kokoro neural voice (npm: kokoro-js)
//   node scripts/make-voice.mjs nl        Dutch, with the Chatterbox Multilingual neural voice
//
// Dutch needs one environment variable:
//   CHATTERBOX_PYTHON  a python (3.11) that has chatterbox-tts installed
// or, for the smaller and quicker Piper voice instead (pip: piper-tts):
//   PIPER_PYTHON  a python that has piper-tts installed
//   PIPER_VOICE   path to a Dutch Piper voice, e.g. nl_NL-pim-medium.onnx
//   PIPER_LENGTH  optional pace, 1 is normal and 1.3 is slower (default 1.15)
// Both need ffmpeg. Run this again whenever src/words.js changes.

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HELLO, WORDS } from '../src/words.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const langs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const wavOnly = process.argv.find((a) => a.startsWith('--wav='))?.slice(6); // keep raw wavs here, skip mp3
const outName = process.argv.find((a) => a.startsWith('--out='))?.slice(6); // folder name in public/voice, default the language
const words = (lang) => [HELLO[lang], ...WORDS[lang]];
const line = (w) => w.say + '.';

async function english(dir) {
  const { KokoroTTS } = await import('kokoro-js');
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
  for (const w of words('en')) {
    const audio = await tts.generate(line(w), { voice: 'af_heart', speed: 0.9 });
    await audio.save(join(dir, w.text + '.wav'));
  }
}

function dutch(dir) {
  const { CHATTERBOX_PYTHON, PIPER_PYTHON, PIPER_VOICE } = process.env;
  const input = words('nl').map((w) => w.text + '\t' + line(w)).join('\n') + '\n';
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
function encode(wavDir, outDir) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  for (const f of readdirSync(wavDir).filter((f) => f.endsWith('.wav'))) {
    const src = join(wavDir, f);
    const probe = spawnSync('ffmpeg', ['-hide_banner', '-i', src, '-af', `${SHAPE},volumedetect`, '-f', 'null', '-'], { encoding: 'utf8' });
    const peak = Number(/max_volume: (-?[\d.]+) dB/.exec(probe.stderr)?.[1] ?? 0);
    const gain = (-1.5 - peak).toFixed(1);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-af', `${SHAPE},volume=${gain}dB,apad=pad_dur=0.05`, '-ac', '1', '-ar', '24000', '-b:a', '64k', join(outDir, f.replace('.wav', '.mp3'))]);
  }
}

for (const lang of langs.length ? langs : ['en']) {
  const dir = wavOnly ? join(wavOnly, lang) : join(tmpdir(), 'letter-game-voice-' + lang);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const from = process.argv.find((a) => a.startsWith('--from='))?.slice(7); // reuse wavs made earlier
  if (!from) await (lang === 'nl' ? dutch(dir) : english(dir));
  if (!wavOnly) encode(from ? join(from, lang) : dir, join(root, 'public/voice', outName ?? lang));
  console.log(lang, words(lang).length, 'words done');
}
