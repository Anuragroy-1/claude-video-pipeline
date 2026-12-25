# The frozen calibration — measured, matched, locked

Everything here was measured with reverse-video on the reference channel's three best performers
and confirmed on two shipped films. It is law: if a film disagrees with these numbers, fix the film.

## The story shape (the beat map, ~62 s, 234-240 words)

| Beat | Place | Share |
|---|---|---|
| Aldous's open | the study: he presents the story's object under his lamp | 0-6% |
| The strange claim | the story's world, acted out, one specific number in it | 6-15% |
| Stakes | what the refusal is about, shown big | 15-25% |
| The mocker | one line of shouted/gestured scorn, the crowd's contempt | 25-35% |
| The flat refusal | the hero doesn't argue, they just do it | 35-45% |
| Escalation | the mocker wins; the world reacts | 45-60% |
| The turn | the mechanism starts showing itself | 60-70% |
| The analogy | ONE household question, the mechanism in plain words | 70-80% |
| The payoff | the vindication, physical and visible | 80-90% |
| Aldous's button | the object walks to the shelf, beside every object before it | 90-100% |

- Ends on a statement. One question total (the analogy). Present tense, third person, "He + act."
- Short sentences, dry tone, 2-5 numbers per script, you-address only inside the analogy.

## The voice (Brian, one take)

```json
{"voice_id": "nPczCjzI2devNBz1zQrb", "model": "eleven_multilingual_v2",
 "settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": true, "speed": 1.03}}
```

Then tighten `--close --max 1.08 --keep 0.06 --gap 0.05`, then `tools/close_word_gaps.py --keep 0.02`
(ElevenLabs spaces every word ~65 ms; the kit's tighten closes phrase gaps only — both are needed).
Pass window: **59-67 s total**. Expected measurement: 225-235 wpm while talking, 99%+ talk,
pauses ≤ 0.3 s. Film two's first take measured 229 — their exact median.

## The captions (Special Elite, exact spec)

`words: 1, y: 0.705, lead: 0.137, font: 'Typewriter', weight: 400, size: 78, color: '#FCFBFB',
stroke: 5, strokeColor: '#090507', shadow: '0px 3px 7px rgba(0,0,0,0.45)'`
(The 78 px is calibrated: Special Elite's caps sit low — it measures ~59 px, their exact number.
Landscape cut: `size: 105, y: 0.78`.)

## The camera grammar (their measured rules)

- Handheld wobble on EVERY shot, `hand: 0.9-1.2`. Locked cameras are off-grammar.
- Every shot's camera TRANSLATES (push/pull). A drift-only shot measures as plain "handheld"
  and drops the push/pull share under their 93-98.5%.
- No in-shot fov changes (they read as accidental snap zooms; theirs run 0-2 per FILM). One
  deliberate snap allowed, on a story beat.
- 12-15 shots, 8-15 cuts/min, every shot boundary on a word start by the film's own `words.json`
  clock (±0.12 s). One join max per place-change (blend 0.9-1.1).
- Motion blur and dissolves: keep the machinery exactly as the engine ships it.

## The sound

- The bed: `public/<name>/music.mp3` — the shared compressed CC0 piano (loudnorm I=-16 LRA=5,
  plus the pink-noise floor; source kept as `music_orig.mp3` in bouncingbomb's folder). Copy it in.
- `sound.json`: `bed_under: 14`, `voice_eq: ""`, `events: []`. Their measured beds run -20 to -22 dB
  under the voice and 0-1 discrete effects: the bed carries the energy, do not stack effect hits.
- Mix target: -14 LUFS, true peak ≤ -1 dBTP (mix.py defaults, already right).

## The look (Look A — Blueprint & Ink)

- Palette: cream paper `#F2EDE4`, ink navy `#1b2a4a`, annotation red `#C0392B` (Aldous's scarf).
- The looks live in each film's `looks.ts`; copy film two's (it carries PAPER, STORM, CONTROL,
  CAPSULE, LUNAR, LAMPROOM, INK + the TRIM). Brightness target: 0.38-0.43 measured whole-film.
- In-world paper: everything annotated like an engineer's print — chalkboards, memos, schematics,
  maps. The world tells the story with signs, papers and props (their fifth measured trait).
- Saturation ~0.15-0.2 measured is CORRECT for Look A (theirs runs 0.4-0.6 — the desaturated print
  is OURS, a yours-pile choice; never chase theirs).

## Aldous (the host)

`src/films/host.ts`: the CastSpec (glasses, grey `#9a9aa2` hair, red scarf, ink-navy waistcoat,
1.65 m) and `buildStudy(scene, origin)` — the study: two bookshelves, the desk under the lamp, and
**the shelf with every film's object on it** (film one's drum is placed by the builder; your film
adds its object to the shelf in your world.ts, and the button beat walks the desk model there).
Ritual: he opens presenting the object, may witness mid-film (silent, red scarf visible), and
closes shelving it. He never speaks; the narrator is the voice.

## The FilmDef pair (both cuts from one film)

```ts
export const x: FilmDef = { id: 'X', duration: DURATION, words, voice: '<name>/voice.wav', captions, create: (c, o) => Film.create(c, o, 'day') };
export const xWide: FilmDef = { ...x, id: 'XWide', width: 1920, height: 1080, captions: { ...captions, size: 105, y: 0.78 } };
```
Register both in `src/films/index.ts`. The engine reads its size from the composition — every fix
lands in both cuts for free.
