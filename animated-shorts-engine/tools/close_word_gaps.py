"""Close the word-level micro-gaps an ElevenLabs take leaves between words.

The kit's tighten.py closes gaps between phrases; ElevenLabs also spaces every
word ~60-90 ms apart, which is most of the missing talk share against a
narrator who phonates continuously (the teardown's reference talks 99.7% of
the time). This compresses every inter-word silence to KEEP seconds,
sample-accurately, and rewrites words.json onto the new timeline so the film
builds on the tightened times. Written for the bouncing-bomb film; not part
of the kit. Originals are kept beside the outputs.

usage: python -I tools/close_word_gaps.py --film <name> [--keep 0.02]
"""
import argparse, json, shutil, wave
from pathlib import Path

import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('--film', required=True)
ap.add_argument('--keep', type=float, default=0.02, help='seconds of silence kept between words')
ap.add_argument('--lead', type=float, default=0.04, help='seconds kept before the first word')
ap.add_argument('--tail', type=float, default=0.30, help='seconds kept after the last word')
a = ap.parse_args()

proj = Path(__file__).resolve().parent.parent
src = proj / 'src' / 'films' / a.film
pub = proj / 'public' / a.film
words = json.loads((src / 'words.json').read_text())

with wave.open(str(pub / 'voice.wav'), 'rb') as w:
    assert w.getnchannels() == 1 and w.getsampwidth() == 2, 'expected 16-bit mono wav'
    sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).copy()


def n(t):
    return int(round(t * sr))


keep, lead, tail = max(n(a.keep), 1), n(a.lead), n(a.tail)

pieces, new_words = [], []
out = min(n(words[0]['s']), lead)          # lead-in: the silence just before word 1
pieces.append(x[:out])
prev_e, compressed, removed = None, 0, 0.0

for wd in words:
    s, e = n(wd['s']), n(wd['e'])
    if prev_e is not None and s - prev_e > keep:
        kept = keep                        # keep the last KEEP ms of the gap (next to the word's attack)
        pieces.append(x[s - kept:s])
        out += kept
        removed += (s - prev_e - kept) / sr
        compressed += 1
    nw = dict(wd)
    nw['s'], nw['e'] = round(out / sr, 3), round((out + (e - s)) / sr, 3)
    pieces.append(x[s:e])
    out += e - s
    new_words.append(nw)
    prev_e = e

pieces.append(x[prev_e:min(prev_e + tail, len(x))])
out += len(pieces[-1])
y = np.concatenate(pieces)

shutil.copy2(pub / 'voice.wav', pub / 'voice_phrasetight.wav')
shutil.copy2(src / 'words.json', src / 'words_phrasetight.json')
with wave.open(str(pub / 'voice.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(y.tobytes())
(src / 'words.json').write_text(json.dumps(new_words, ensure_ascii=False, indent=1))

print(f'{len(words)} words | {len(x)/sr:.2f}s -> {out/sr:.2f}s | removed {removed:.1f}s over {compressed} word gaps')
print(f'wrote voice.wav + words.json (originals: voice_phrasetight.wav, words_phrasetight.json)')
