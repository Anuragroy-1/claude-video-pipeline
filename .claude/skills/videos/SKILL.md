---
name: videos
description: Runs the channel video pipeline end-to-end - topic research, script, voiceover, animation, QA, render, and upload pack. Use when the user says "videos", "/videos", "make the next video(s)", or asks to produce channel content.
---

# /videos — one-command channel production

> Generation-only edition: produces the video, the thumbnails and the upload pack. Publishing (API upload, scheduling, pinned comments) runs from the main machine — see 4.5.

## 0. Read state first (always)
- `channel/production-log.md` — what's been made, QA notes, analytics TODOs
- `channel/idea-bank.md` — ranked unused ideas
- `channel/style-rules.md` — channel brief (name, voice, pacing, no-gos)
- Fresh install: if production-log.md or idea-bank.md don't exist yet, create them empty on first use and research the first batch of ideas.
Project root = `~/work_stuffs/projects/anthropic`. Orbit skill lives at `.claude/skills/orbit-space-videos/` (read its `references/` before writing any script or scene). Python venv: `source .venvs/orbit/bin/activate` for ALL python steps (Python 3.11, has kokoro + faster-whisper). Node is system (v18+).

## 1. Pick the topic
- If idea bank has unused approved ideas → take the top one (tell the user which).
- Else: research 10 ideas (outlier method: small channels + outlier views in the niche, "this month" filter, autocomplete demand; plus NASA/ESA mission news hooks). Each idea: title ("What Would Kill You First On ___" family), one-line hook, killer facts with numbers, twist, why-click-now. Present ranked, user picks — unless the user said hands-off, then take #1 and log it.
- Target length: 8-10 minutes (~1,100-1,550 words at ~150 wpm). Shorts/demo cuts only when explicitly asked.

## 2. Script + facts
- Follow `.claude/skills/orbit-space-videos/references/script.md` beat map. Second person, present tense, short sentences, numbers written as spoken words, no em dashes, no "not just X but Y".
- Fact-check EVERY number against NASA/ESA/JPL primary sources → write `sources.md` next to the script. Round contested numbers down and say "about". Label on-screen estimates.
- Show the script and wait for OK (hands-off mode: log "auto-approved" and continue).

## 3. Produce (per-video folder `channel/<slug>/`)
1. Voice: `python .claude/skills/orbit-space-videos/scripts/voice.py script.txt vo.wav --voice am_michael --speed 1.09` (speed 1.09 = the pace approved in test-jupiter; see style-rules.md).
2. Word timings: `python .../scripts/timestamps.py vo.wav words.json` (first run per machine downloads Whisper; "dosimeter"-type mishears are fine, timings still valid).
3. NASA evidence: `python .../scripts/nasa.py search "<query>"` then `get <id> media/` — 3-6 items, never THIRD-PARTY flagged, keep `.credit.txt` files. If NASA unreachable: draw fully in code, note it.
4. Scene: write `build_<slug>.py` modeled on `channel/test-jupiter/build_jupiter.py`, cues anchored to words.json stressed words. House rules: 8-15s shots, one new element every 1.5-3s, every joke gets a gag prop, numbers become objects (counter/gauge/thermo/lineup), mirror the opening shot at the end, endcard question.
   Layout lessons (QA-proven): keep captions clear of world elements (probe/planet); let big headlines exit (set `dur`) before stamps slam; tag top-left, counters top-left column, evidence center or right, never stack timer+photo.
5. Stills QA: `node .../scripts/render.mjs scene.json x.mp4 --stills <mid-shot times> --dir stills`, then visually check EVERY still by Reading each jpg (in some editors Read returns a CDN URL instead of showing the image — if a URL 400s, re-Read the file for a fresh one and inspect it). Fix collisions, max 2 fix passes.
6. Sound: `python .../scripts/sound.py scene.json vo.wav mix.wav --mood dread` (mood per topic: dread/tense/wonder).
7. Render: `node .../scripts/render.mjs scene.json final.mp4 --audio mix.wav` (~2 min per 90s of video; run in background if long). Extract 6-8 frames from the MP4, QA them (encode artifacts, sync spot-check one stamp moment).
8. Tempo changes: never re-time by hand - either regenerate voice at a new `--speed` and redo timestamps, or `ffmpeg atempo` + scale ALL scene times by 1/factor (t0/dur/t1/stampAt/drop/dead/cook + shot start/end).

## 4. Upload pack (always, in `<slug>/upload-pack.md`)
3 title options; description with chapters timed from words.json + sources list; single-line tags; pinned comment asking a specific question. **Thumbnails are DESIGNED AND RENDERED, not just described**: build 3 variants as 1280x720 scene JSONs from the Orbit engine (tiny YOU vs huge subject, 2-3 Anton words white+red, red arrow, strong contrast, no NASA logo), render stills to `<slug>/thumb1.jpg / thumb2.jpg / thumb3.jpg`, and QA each at phone size (shrink mentally / crop-check; if unreadable at ~320px wide, simplify). Present all 3 with the finished video; the user picks one. If a humanizer/persona doc exists in style-rules.md, match its voice.

## 4.5 Publishing — not on this machine
This install is video generation only. The YouTube upload/scheduling stack (`.venvs/ytmcp`, OAuth, the YouTube MCP) lives on the main machine and is deliberately not here. If the user watches final.mp4 and says "schedule" or "post", tell them: copy the finished `channel/<slug>/` folder (final.mp4 + upload-pack.md + thumbs) to the main machine and say "schedule" there.

## 5. Log + handoff
- Append to `channel/production-log.md`: date, topic, length, files, QA notes/fixes.
- Mark the idea used in `channel/idea-bank.md`; if fewer than 5 unused ideas remain, research a fresh batch of 10 and log them.
- Tell the user: file path to watch, upload pack path, and that pressing Publish is theirs.

## Never
- Never publish/upload directly - the user presses the button.
- Never skip the fact-check or the frame QA.
- Never invent trend/view data in research - say "evergreen" when there's no news hook.
- Never use THIRD-PARTY-flagged NASA assets or non-NASA agency imagery without licence checks.
