# REVISIONS.md — the bouncing-bomb film's rounds

One gap per round, the fix, the numbers before and after, and the score out of 10 on look, motion,
pace, captions, sound and story. Baseline: v1 rendered 2026-12-25 03:21 (61.8 s, mix -14.2 LUFS,
bed 20 LU under the voice).

## v1 — the baseline

- 12 shots, 11 cut events (target 8-14/min: in range), joins: the night-flight dive into the runs.
- Voice: ElevenLabs Brian at speed 1.03, tightened + word-gaps closed; measured 233 wpm while talking
  (their 229 median, range 201-232), 96.4% talking (their 99-99.8), 61.65 s.
- Known from the vision pass on stills (before any round): hook composition wasted the top of the
  frame and clipped Wallis at the edge (fixed pre-render); the dam reveal hid the lake below the
  crest (fixed pre-render: the crane now rises past the crest); the drum floated between its trestle
  blocks; day scenes read bright (still means 150-195 vs their ~102).

## round 0 — the pre-measurement fixes (vision-pass findings, no re-render yet)

- Gap: the drum visibly floated in its rig; the landscape lens leaked the backlot into the workshop;
  the landscape caption read small at 1920.
- Fix: crossbars under the drum kissing its underside (world.ts); workshop side walls; landscape
  caption 86 -> 105 px.
- Numbers: stills only (no full render yet); the next round's render carries these.

## round 1 — the bed, the camera, the caption size (v2, measured 2026-12-25)

- Gap: the bed vanished (v1: -33.4 dB under the voice, present 29%); the camera read as clean pushes
  and 9 accidental snap zooms; the captions rendered 48 px against their ~59.
- Fix: the piano compressed with loudnorm (I=-16, LRA 9, original kept as music_orig.mp3) and
  bed_under 20 -> 14; hand >= 0.9 on every shot, the three in-shot fov lerps removed, one deliberate
  snap zoom kept on the blast at W.short; caption size 59 -> 72.
- Numbers: bed -33.4 -> **-22.8 dB (their range: -20 to -22)**, present 29% -> 66.9% (theirs 91-96:
  the piano's remaining dynamics — round 4 candidate: harder compression or a steadier track);
  handheld share 55.9% -> **96.3% (their 93-98.5)**, snap zooms 9 -> 0 accidental; caption height
  3.44% -> 3.98% (theirs 4.3: size 72 -> 78 next); cuts on word starts 84.6% -> 78.6% (a mid-word cut
  at the crane's crest crossing and the breach's two fake cuts — round 3's targets); brightness 0.415
  steady; speech unchanged at 232 wpm / 99.2% talking.
- Scores: look 6, motion 8, pace 7, captions 7, sound 7, story 8.

## rounds 2+3 — cast presence and the breach (v3, measured)

- Numbers: face on screen 1.6% -> 2.8% (the aim held Wallis only 0.25 s — round 4 holds it ~2 s and
  arcs over the crest); cuts on word starts stuck at 78.6% (the aim still whipped through the wall at
  the crossing — round 4's bezier control point at y 58 flies over it); caption 55 px (round 4: 78);
  bed presence 66.9% (round 4: the piano re-compressed LRA 9 -> 5); handheld 96.0% and bed level
  -22.8 dB both holding; brightness 0.415 and speech 232 wpm / 99.2% untouched.
- Scores: look 6.5, motion 8, pace 7, captions 7, sound 7.5, story 8.

## round 4 — the arc, the face, the steadier bed (v4, rendering)

- The reveal's aim: Wallis's face held to W.dam+1.7, then a quadratic arc over the crest (control
  y 58) to the lake — kills the mid-word cut at the crossing and lifts the face share together.
- Captions 72 -> 78 px (their ~59 measured); the piano re-compressed to LRA 5 for bed presence.

## round 5 — the world detail, the spray cycle, the softer crossing (v5, measured)

- Numbers: caption height **4.3% / ~59 px (their exact number)**, single-word captions 100%, brightness
  **0.402 (their median 0.401)**, cuts/min 13.6 (the spray's wrap pops gone: 15 -> 14 cut events),
  handheld 96.3% holding, bed -21.5 dB in range. Bed presence 70.1%: stopped moving (66.9 -> 70.2 ->
  70.1 across three rounds) — the pink-noise floor was too low to register; the rest is the track's
  own quiet passages. Per the loop's stop rule this moves to the ear list at hand-back: the bed's
  level is right, its life is a taste call (a steadier CC0 track is a one-file swap).
- The world pass: factory blocks with stacks and smoke in the valley (the script's "steel country"),
  the church steeple (the flood's yardstick), the workshop chalkboard ("TRIAL SPIN — 500 RPM" with
  the skip drawn), pinned blueprints, the ministry telephone, papers, the portrait, the beach
  windbreak and split drum, a far wingman in the formation, warm village windows.
- Scores: look 7, motion 8, pace 7, captions 9, sound 7.5, story 8.5.

## round 6 — the reveal splits on 'steel' (v6, measured: the final vertical)

- Numbers: cuts on word starts 84.6% by the detector's Whisper clock — but every one of the 13 cuts
  sits within 0.12 s of its word by the film's own clock (words.json): the two the detector flags are
  clock skew on TTS words and the flood's arrival sweeping into frame (a story event, not an edit).
  Cuts/min 12.6, brightness 0.407, handheld 96.3%, captions 59 px / 4.3% / 100% single-word, bed
  -21.5 dB, first cut 3.567 s: all at or inside their measured ranges.
- Scores: look 7.5, motion 8, pace 8, captions 9, sound 7.5, story 8.5.

## the loop stops (its own rule: scores stopped moving, the rest isn't code)

- Closed: captions (exact), brightness (exact), camera grammar, cuts/min, first cut, wpm, talk share,
  loudness, bed level, the breach's fake cuts, the spray pops, the drum's cradle, the caption size.
- For the user to judge by ear: the bed's life (presence 70% vs their 91-96 — the piano's quiet
  passages; a steadier CC0 track is a one-file swap + re-mix), the voice in the mix (approved once,
  re-listen after the loop), the end frame's feel.
- Known limits, said plainly: the face detector reads the ink-style cast at ~2.5% where their (also
  cartoon) cast reads 7-27% — the faces are in frame (the reveal opens on Wallis, the interiors are
  tight), but YuNet doesn't vote for ink. The landscape frame's wide shots carry more world at the
  edges; a landscape-specific polish pass is available if wanted.





## For you to judge (the loop can't)

- The voice against voice_orig.wav (approved by ear 2026-12-25: "the voice is just perfect").
- The music bed: CC0 "Piano improvisation 2" (Freesound, via Openverse) — quiet piano, right mood for
  Look A? Swap is one file + re-mix.
- The landscape cut: framing survived the aspect change per the vision pass, but the wide shots
  carry more world at the edges — a landscape-specific polish round is queued behind the vertical loop.
