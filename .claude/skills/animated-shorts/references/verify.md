# The verification pass — the loop's replacement

One measurement, one conditional fix, done. The ruler is reverse-video's `measure.py` — the same
tool that measured the reference channel — run on the mixed render in a FRESH work folder
(`teardown/<name>-v1/work/video.mp4`). Never iterate by feel; never re-render to "see if it's
better"; the checklist is the whole judge.

```bash
PY=~/.claude/skills/reverse-video/.venv/bin/python
mkdir -p teardown/<name>-v1/work && cp out/<id>/v1_mix.mp4 teardown/<name>-v1/work/video.mp4
$PY -I ~/.claude/skills/reverse-video/scripts/measure.py teardown/<name>-v1/work
$PY -I ~/.claude/skills/reverse-video/scripts/listen.py teardown/<name>-v1/work
```

## The tolerance checklist

| Metric | Pass | If out — the one fix |
|---|---|---|
| wpm while talking | 222-236 | re-take at adjusted speed (`speed × current/target`), costs credits — say it first |
| Take length | 59-67 s | usually fixed by the tighten chain, not a re-take; only outside that, re-take |
| Talking share | ≥ 98.5% | re-run the word-gap closer; check `--keep` wasn't raised |
| Cuts / min | 8-15 | trim or join a shot boundary; never below 8 (too few flights) |
| Cut events vs shot boundaries | every designed cut on a word by `words.json` | cross-reference the cut list against the film's own word starts; move the boundary to the word |
| Handheld push/pull share | ≥ 80% | the drift-only shots: give each a translate; the remaining share is slow-drift grammar (film two shipped at 81.6) |
| Accidental snap zooms | ≤ 2 | remove in-shot fov lerps |
| Brightness | 0.36-0.44 whole-film | the dark rooms' look exposure ±0.1; day exteriors are naturally bright, let the mean carry it |
| Captions | 1 word ≥ 99%, ~59 px, y 70.1-70.5%, lead 0.13-0.16 s | size 78 is calibrated — only fix if the font changed |
| Bed under voice | -20 to -23 dB | `bed_under` ±2 in sound.json, re-mix (free) |
| Loudness | -14 ± 0.5 LUFS, peak ≤ -1 dBTP | mix.py already targets this; only a source-clipped voice needs a re-take |

## The ruler's known skews (do NOT chase these — they are not defects)

- The detector's Whisper clock flags cuts as "mid-word" that sit exactly on their word by the
  film's own EL-alignment clock. Judge cut timing against `words.json` (±0.12 s), not the detector's
  percentage; 85%+ by its ruler is normal for a TTS-voiced film.
- The face detector reads the ink-style cast at ~2.5%. Verify faces by EYE on stills instead.
- Bed "presence" (share of time the bed is audible) is a property of the piano track (~70%), not the
  mix. It is an ear item for hand-back; a steadier CC0 track is a one-file swap.
- Saturation ~0.15-0.2 is Look A, not a gap (theirs runs 0.4-0.6 — the print look is OURS).

## The one-fix rule

Everything passes → v1 is the final; skip to both cuts. Anything out → name it from the table
above, apply exactly that fix, render v2, re-measure ONLY the failed rows, confirm, done. There is
no v3. If something is out of tolerance with no fix in the table, stop and put it on the hand-back
list with its number — the user decides whether it ships.

## The hand-back

- Both cut paths + the numbers table against the calibration.
- `REVISIONS.md` entry (the film's folder or the project's ledger): what moved, what didn't.
- The ear list, always: the bed's life played loud, the voice in the mix, the button frame's feel.
- The shelf: confirm this film's object joined the others — the channel's cabinet is the brand.
