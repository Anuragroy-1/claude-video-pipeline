# Building a film — the patterns and the pitfall ledger

Copy `src/films/sce` (the newest calibration) to `src/films/<name>`, keep the machinery whole
(the Shot interface, join, the camera helpers, the Film class, the ink pass, the grade), and change
only the story parts. Every pitfall below was bought with a measured round on films one and two —
following them IS the loop's replacement.

## The W table (word anchors)

- Every shot boundary, join center and action time comes from W (`at('<word>')`), never raw seconds —
  a re-take moves the whole film and nothing else changes.
- **Hyphenated words tokenize split** ("thirty-six" → 'thirty' + 'six'; "pilot's"/"hell's" keep the
  apostrophe). Check the actual tokens in the film's `words.json` before trusting an anchor:
  `python -I -c "import json; print([x['w'] for x in json.load(open('src/films/<name>/words.json'))])"`.
- Duplicate words take an occurrence index: `at('Moon', 1)` is the second "Moon".

## The world (Look A's drafting-desk grammar)

- First: `const study = buildStudy(scene, V(0,0,0))` — Aldous's study at the origin, and add THIS
  film's object to his shelf (a small model of the story's hero object, beside the drum and every
  object before it). Export its spots for the shots.
- Then 3-5 more places, laid out as zones in one backlot: a room, an exterior, a close-up set, the
  payoff place. Reuse materials across zones; paint kinds are brick, plaster, cobbles, tiles, wood,
  stone, burlap, grass, slabs (plus plain THREE materials for machines).
- In-world paper: every set carries an annotation — a chalkboard with the story's numbers, a memo
  with a red stamp, a schematic, a map. `canvasTexture(w, h, draw)`, Inter for in-world text.
- Screens that flip for the payoff: one shared `MeshStandardMaterial` per screen family
  (`map` + `emissiveMap`), swapped ONCE in an act (`needsUpdate = true`) at a word — film two's
  garbage-to-clean flip. Build both textures up front.
- Lights: build the PointLights in `buildWorld`, return them, drive them in `setLook` by
  `look.lamp` (`intensity = k * look.lamp`). Anything not driven stays dark forever.

## The cast

- Aldous: `new Actor({ ...ALDOUS })` from `host.ts`. He is in every film. No starter-template
  characters ever ship.
- The story's people: real people do ONLY documented things (their words may be mouthed —
  `mouthAt(t)` over the quote's own word times). Invented narrators/assistants may exist if the
  script says they're invented at the gate.
- Rig fields: body (coat), shirt (collar), hat (flatcap/tophat/cap/beanie/none + hatColor, which is
  required even for hatless), hair (visible grey needs ~`#9a9aa2`), height, belly, mustache,
  waistcoat, scarf, glasses, blush, seed.
- Faces read best at 1.5-2.5 m; interiors at fov 34-38 put them at their measured presence.

## The shots (the grammar, every line earned)

- 12-15 shots. First cut inside their 1.2-3.7 s window. Cuts on word starts. ONE join for a
  place-to-place flight (blend 0.9-1.1); joins can read as TWO cut events — center the blend ON the
  word (+0.1-0.15 s if the detector flags the pair early).
- `hand: 0.9-1.2` on every shot; the camera always translates. Story-beat pacing: new place every
  few seconds, per the beat map.
- Aldous's open: he presents the object BEHIND his desk like a jeweler (arms 'point', lamp pooling
  on the desk, camera at 1.5-2 m on his face + the object). Static-centered-host framing read
  "forgettable" in film two's vision check — stage him with the object, close.
- The button: the object model lerps desk → shelf (deterministic from t), Aldous beside it, the
  camera ending on the shelf with every past object in frame.

## Animations (deterministic, no state)

- Every act animation is a pure function of t — no wrapping cycles inside a shot: **a particle
  system whose positions wrap (mod) teleports its points and the detector reads each wrap as a
  cut.** Film one's spray did this (three fake cuts). Cycles must exceed the shot's length.
- No per-frame visibility toggles (flicker = cuts): visibility flips happen ONCE at a threshold time.
  No pulsing scales (`sin(t*9)` read as repeated cuts). Impacts: a grade flash
  (`gauss(t, t0, 0.2)`), a point-light burst, one frame-accurate prop rotation.
- Lightning/strikes: a drawn bolt plane visible for ~0.3 s + the flash grade. Explosions: the flash +
  a light burst + a swap to the broken set (the swap rides the shot cut, never mid-shot).

## The pitfall ledger (measured, in one place)

1. Drift-only shots → classified plain "handheld", push/pull share drops under target. Push instead.
2. In-shot fov lerps → 9 accidental "snap zooms" on film one. Constant fov per shot.
3. Pour/pulse/spray wraps → fake cuts. Deterministic, non-wrapping, threshold-flipped.
4. Hyphenated anchors → the word guard throws at render. Check tokens first.
5. Caption px vs measured: Special Elite measures ~20% smaller than its px size. 78 px → 59 measured.
6. The bed under a dynamic CC0 track: compress first (loudnorm I=-16 LRA=5) or presence sits at
   ~70% all night; a -44 dBFS pink-noise floor under it helps continuity but do not chase 91-96%
   — that's track taste, an ear item at hand-back.
7. The face detector does not read ink-style cast (~2.5% measured where theirs reads 7-27%).
   Verify faces by eye on stills, not by the number.
8. A join's two phases can both read as cuts; a fast aim crossing a big object (a wall) reads as
   one. Split the shot at the word instead of whipping the aim through it.
9. Warm-grey hair (#d8d4cc) vanishes on the pale head. #9a9aa2 reads.
10. The world detail carries the story: factories with smoke, a church steeple, a period telephone
    on the wall — one pass of story-bearing props per film, placed where the crane reveals them.
