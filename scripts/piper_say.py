"""Synthesize words with a Piper voice. usage: piper_say.py MODEL OUTDIR [SPEAKER] < lines of NAME<TAB>TEXT"""
import os, sys, wave
from pathlib import Path
model, outdir = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
speaker = int(sys.argv[3]) if len(sys.argv) > 3 else None
import piper
# espeak-ng cannot cope with long data paths, so hand it a short relative one.
os.chdir(Path(piper.__file__).parent)
from piper import PiperVoice, SynthesisConfig
voice = PiperVoice.load(model, espeak_data_dir="espeak-ng-data")
# PIPER_LENGTH above 1 slows the voice down a little, which is easier for children.
cfg = SynthesisConfig(length_scale=float(os.environ.get("PIPER_LENGTH", "1.15")), speaker_id=speaker)
outdir.mkdir(parents=True, exist_ok=True)
for line in sys.stdin:
    name, text = line.rstrip("\n").split("\t")
    with wave.open(str(outdir / (name + ".wav")), "wb") as wf:
        voice.synthesize_wav(text, wf, syn_config=cfg)
print("done", outdir)
