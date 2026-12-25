---
name: animated-shorts
description: Make a new animated short in the channel's measured style — one minute, one true story, hosted by Aldous the Archivist (the channel's own character, never a generic cast). Research a real refusal-vindication story, write the script to the frozen beat map at the calibrated word rate, generate the voice, build in the calibrated three.js/Remotion engine (Look A, Blueprint & Ink), verify ONCE against the tolerance checklist (no improvement loop), and render both cuts - vertical 1080x1920 and landscape 1920x1080. Use when someone says "make an animated short", "next animated short", "new animated shorts video", or names a story for the format.
---

# Animated shorts — the channel's pipeline

One minute. One true story. Aldous the Archivist opens it, watches it, and shelves its object.
Built from two real films ("The Bomb That Bounced", "SCE to AUX"), whose calibrations are frozen in
`references/calibration.md`. The engine lives in the master project; each film is a new folder inside it.

**The loop is gone.** The seven-round calibration that produced film one is baked into these files:
follow them exactly and v1 lands inside tolerance — film two proved it (one conditional fix, no loop).
What replaces the loop is `references/verify.md`: one measurement pass against the checklist, one
fix pass only if something is out of tolerance, done.

## What a film needs before anything runs

- The master project (the calibrated engine): `~/work_stuffs/projects/animated-short-1` — or a fresh
  copy of it. Films live side by side in `src/films/<name>/`; the host and his study are shared
  (`src/films/host.ts`).
- ElevenLabs, the user's key in `.env` at the project root. One take ≈ 1 credit a character
  (≈ 1,290 for a 62-second script; the free tier is 10,000/month). Say the cost, get the yes.
- `reverse-video` set up (the measurement ruler). Without it there is no verification pass.

## The steps

### 1. The story (research, then three to pick from)

A real story in the shape the teardown measured: **someone refuses what everyone does, the crowd
mocks, a mechanism proves them right.** Find three candidates, each with its strange-claim hook in
one line (their hooks: "He sawed gaps into a railroad every 39 feet"). Real events only — the facts
the script stands on get checked against the record BEFORE the script gate, and every invented
element gets named as invented at the gate. Real people only do documented things; narrator color
("calm as a memo") is allowed, claimed acts are not.

### 2. The script gate (nothing builds before the OK)

Write to the frozen beat map (`references/calibration.md`): **~234-240 words** for ~62 seconds at the
calibrated 229-232 wpm. Aldous's open (the study, the story's object presented), the strange claim,
stakes, the mocker, the flat refusal, escalation, the turn at 60-70%, ONE household analogy
(their signature — "Ever skipped a stone?"), the payoff, Aldous's button (the object walks to the
shelf, beside every object from every film before it). Ends on a statement, never a question; one
question total, in the analogy. Show the script with the beat table, word count, runtime estimate,
and the fact-check notes — and wait for the user's OK. Rewriting is minutes; rebuilding is hours.

### 3. The voice (the frozen chain, no calibration takes)

```bash
PY=~/.claude/skills/reverse-video/.venv/bin/python   # the ruler's venv, everything runs with -I
cd <project> && $PY -I scripts/voice.py --film <name>          # voice.json: Brian, speed 1.03 (calibration.md)
$PY -I scripts/tighten.py --film <name> --close --max 1.08 --keep 0.06 --gap 0.05 --apply
$PY -I tools/close_word_gaps.py --film <name> --keep 0.02
```

The sanity check is the take's LENGTH, not its rate: **59-67 seconds passes** (film two's take was
62.7s and measured 229 wpm on the real ruler, first try). Only re-take outside that window, and a
re-take costs the same credits again — say so first.

### 4. The build (copy film two, swap the story)

Copy `src/films/sce` to `src/films/<name>` (the newest calibration), then change only the story
parts, exactly as `references/build.md` instructs: the W word-anchors (hyphenated words tokenize
split — check `words.json` before trusting an anchor), the world (call `buildStudy(scene, V(0,0,0))`
first — Aldous's study is the opening set and the shelf gains this film's object), the cast
(Aldous from `host.ts` + the documented people, designed per the rules), the shots (the grammar
rules are not suggestions — every rule there was bought with a measured round). Register both cuts
in `src/films/index.ts` per the pair pattern (`<name>` + `<name>Wide`, the landscape captions
config differs only in size/y). Typecheck. Stills at every beat, eyeball them, fix, then render.

### 5. The verification pass (the loop's replacement)

```bash
$PY -I scripts/render.mjs --id <Id> --name v1
$PY -I scripts/mix.py --film <name> out/<id>/v1.mp4 out/<id>/v1_mix.mp4     # bed_under 14, the shared compressed bed
$PY -I ~/.claude/skills/reverse-video/scripts/measure.py teardown/<name>-v1/work   (the mix copied in as video.mp4)
```

Read the numbers against the tolerance checklist in `references/verify.md`. Everything in tolerance:
v1 IS the final. Anything out: ONE fix pass (the fix is named in the checklist next to each
tolerance), render v2, confirm, done. Never iterate by feel — the checklist is the whole judge.

### 6. Both cuts

Render `<Id>Wide` and mix it. Both files exist now: `out/<id>/vN_mix.mp4` and `out/<idwide>/wide1_mix.mp4`.

### 7. Hand back

The four paths' two, the numbers table against the calibration, the score, `REVISIONS.md` entry, and
the ear list — the two things no number covers: the bed's life and the voice in the mix. The user
plays it out loud. That's the finish line, the same one the tutorial taught.

## Rules

- Aldous hosts every film. No generic cast, no starter template characters in a shipped film.
- Original story, cast and places per film; never anyone's footage, lines, characters or music.
- Costs said before spending, credits reported after.
- One gap, one fix, one re-render — that is the whole loop now.
- The calibration files are law: if a number disagrees with them, fix the film, not the file.
