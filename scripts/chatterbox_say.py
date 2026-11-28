"""Synthesize single words with Chatterbox Multilingual (a large local neural voice).

usage: chatterbox_say.py LANG OUTDIR [REFERENCE.wav] < lines of NAME<TAB>TEXT

Big speech models sometimes ramble or add noises on one-word inputs, so each
word is tried a few times and the take whose length best suits the word is kept.
"""
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

lang, outdir = sys.argv[1], Path(sys.argv[2])
reference = sys.argv[3] if len(sys.argv) > 3 else None
outdir.mkdir(parents=True, exist_ok=True)
device = "mps" if torch.backends.mps.is_available() else "cpu"
model = ChatterboxMultilingualTTS.from_pretrained(device=device)
SR = model.sr

# The model allows itself 1000 sound tokens (40 seconds) per call. A take that
# never decides it is finished would run all of that, taking minutes and a lot
# of memory, so stop it early: one word never needs more than a few seconds.
_inference = model.t3.inference


def _short_inference(*args, **kwargs):
    kwargs["max_new_tokens"] = 150
    return _inference(*args, **kwargs)


model.t3.inference = _short_inference
TRIES = int(os.environ.get("CHATTERBOX_TRIES", "4"))
FIRST_SEED = int(os.environ.get("CHATTERBOX_SEED", "0"))  # change to get different takes of a word


def spoken_part(x):
    """Cut silence off both ends, and anything after a long pause (stray extra sounds)."""
    level = np.abs(x)
    win = int(SR * 0.02)
    env = np.convolve(level, np.ones(win) / win, mode="same")
    loud = env > max(0.004, env.max() * 0.025)  # low, so soft sounds like s, f and h survive
    if not loud.any():
        return x[:0]
    idx = np.flatnonzero(loud)
    start, end = idx[0], idx[-1]
    gap = int(SR * 0.3)
    quiet = 0
    for i in range(start, end):
        quiet = 0 if loud[i] else quiet + 1
        if quiet >= gap:
            end = i - gap
            break
    pad = int(SR * 0.05)
    return x[max(0, start - pad) : end + pad]


for line in sys.stdin:
    name, text = line.rstrip("\n").split("\t")
    letters = sum(c.isalpha() for c in text)
    ideal = 0.22 + 0.065 * letters  # roughly how long this voice takes for a word this size
    best = None
    for seed in range(FIRST_SEED, FIRST_SEED + TRIES):
        torch.manual_seed(seed)
        # cfg_weight 0 stops the (English) built-in voice sample from colouring the accent
        try:
            wav = model.generate(text, language_id=lang, audio_prompt_path=reference, cfg_weight=0.0 if reference is None else 0.5, exaggeration=0.5, temperature=0.7)
        except (IndexError, RuntimeError):
            continue  # now and then a take comes out empty and the model trips over it
        take = spoken_part(wav.squeeze().cpu().numpy())
        seconds = len(take) / SR
        if seconds < 0.1:
            continue
        miss = abs(seconds - ideal) / ideal
        if best is None or miss < best[0]:
            best = (miss, take, seconds, seed)
        if 0.55 * ideal <= seconds <= 1.7 * ideal:
            break
    if best is None:
        print(f"{name}\tno usable take, try again with another CHATTERBOX_SEED\tFAILED", flush=True)
        continue
    sf.write(str(outdir / (name + ".wav")), best[1], SR)
    print(f"{name}\t{best[2]:.2f}s\tseed {best[3]}\t{'ok' if best[0] <= 0.7 else 'CHECK'}", flush=True)
