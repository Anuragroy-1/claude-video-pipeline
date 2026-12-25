# How the Killer Cosmos videos are made

The full stack, skills, repos, and step-by-step mechanism behind the channel — written so you can understand it and reproduce it yourself. Everything except the Claude subscription is free and open-source.

**Channel:** [Killer Cosmos](https://youtube.com/@killercosmosYT) — faceless space-explainer channel, long-form (9–10 min) videos, "What Would Kill You First On ___" format, English narration, 2 uploads/day.

---

## 1. The one-paragraph version

Claude Code (Anthropic's agentic CLI/editor assistant) is the operator. Two "skills" (instruction + script packages dropped into the project folder) give it the ability to research a topic, write and fact-check a script, turn it into a voiceover, animate a full video in code, and render an MP4. A third piece, an open-source YouTube MCP server, gives it authenticated access to the YouTube APIs for uploading, thumbnails, comments, and analytics. One command — "make the next video" — runs the entire chain from idea to scheduled upload, with human approval gates at the script and the final video.

---

## 2. The stack at a glance

| Piece | What it is | Where it comes from |
|---|---|---|
| **Claude Code** | The AI agent that runs everything (Pro plan, ~$20/mo, or API billing) | anthropic.com/claude-code |
| **Orbit space-video skill** | The video factory: script formula, render engine, TTS, sound, NASA images | [github.com/MoneyMasteryHub/free-claude-video-skills](https://github.com/MoneyMasteryHub/free-claude-video-skills) (free, no account needed) |
| **`/videos` channel skill** | Custom-written channel brain: idea bank, production log, house style, upload pack, scheduling protocol | Written in-session by Claude; lives in the project folder (shareable, see §8) |
| **youtube-mcp-server** | MCP server: 40 tools over YouTube Data + Analytics + Reporting APIs (upload, thumbnails, comments, retention curves, revenue) | [github.com/pauling-ai/youtube-mcp-server](https://github.com/pauling-ai/youtube-mcp-server) (MIT) |
| **Kokoro-82M TTS** | The free offline narrator voice | Apache-2.0 model by hexgrad, ONNX build by thewh1teagle |
| **faster-whisper** | Word-level timing extraction from the voiceover | MIT |
| **Playwright + Chromium** | Headless browser that draws and screenshots every frame | Apache-2.0 |
| **ffmpeg** | Encodes the frames into the final MP4 | LGPL/GPL |
| **NASA Images API** | Real space photos used as "evidence" shots | Public domain (credit required) |

Underlying course that this whole setup follows: "Claude YouTube Automation FULL COURSE in 30 Minutes" by Money Mastery Hub — https://youtu.be/O_am14xr-Wg

---

## 3. The two skills, in detail

### 3.1 Orbit — the video factory

A skill is just a folder of instructions (SKILL.md), reference docs, and scripts that Claude Code loads and executes. Orbit's folder contains:

- `engine/` — a canvas renderer (`engine.js`). **Every visual is drawn in code**: planets, the tiny astronaut marked with a red "YOU" arrow, gauges, counters, chapter cards, verdict stamps, gag props. No stock footage, nothing to license. Fonts: Anton + Inter (both SIL Open Font License).
- `scripts/voice.py` — free offline voiceover via Kokoro-82M (Apache-2.0). First run downloads the ~350 MB model; after that it's fully local and free. Voices: `am_michael` (deep, warm — the one this channel uses), `bm_george`, `am_fenrir`, etc. Optional upgrade path: export an ElevenLabs MP3 and feed that instead.
- `scripts/timestamps.py` — runs faster-whisper on the voiceover to get the start time of **every single word**. All on-screen cues are anchored to these word times, so captions and stamps land exactly on the stressed word.
- `scripts/nasa.py` — searches and downloads NASA images/videos with their credit lines (saved as `.credit.txt` next to each file). Anything flagged THIRD-PARTY is never used.
- `scripts/sound.py` — the entire soundtrack is **synthesized from the scene JSON** with numpy/scipy: whooshes on cuts, low hits on stamps, risers on chapter cards, soft ticks on counters, a mood pad (dread / tense / wonder) ducked under the narration. No samples, no licenses.
- `scripts/render.mjs` — the renderer: loads the scene into headless Chromium via Playwright, screenshots frame by frame (1920×1080 @ 30fps), pipes them through ffmpeg into the final MP4 with the audio muxed in. Can also output stills at chosen timestamps for QA.
- `references/` — the house creative bible: the script formula (cold open that breaks a "rule", planted callback, killers in escalation order, an everyday comparison for every number, a joke with a gag prop every 45–60 s, the survival game, the reversal ending), shot grammar, and every element type.
- `examples/` — a complete 2-minute Venus film to copy from.

### 3.2 `/videos` — the channel brain (custom)

This one isn't from any repo — it was written by Claude in-session to wrap Orbit into a repeatable channel operation. One invocation = one full episode. It encodes:

- **Read state first**: production log, ranked idea bank, channel style brief.
- **Topic selection**: the "outlier method" — find small channels with disproportionately-viewed videos in the niche, filter to recent, plus NASA/ESA mission news hooks. Never invent trend data; say "evergreen" when there's no news hook.
- **Hard rules**: fact-check every number against NASA/ESA/JPL primary sources and write `sources.md`; never publish without the human saying the word; never skip visual QA.
- **The upload pack**: 3 title options, description with chapters timed from the word timestamps, tags, a pinned comment asking a specific question, and **3 fully rendered thumbnail variants** (built as 1280×720 scenes in the same engine, QA'd at phone size).
- **The scheduling protocol** (see §5).

---

## 4. The pipeline — one episode, end to end

Each video gets its own folder (`channel/<topic>/`). A 9–10 minute episode looks like this:

1. **Pick the topic** — top unused idea from the ranked idea bank (or research a fresh batch of 10 if the bank is low). Ideas need built-in danger and a measurable number.
2. **Write the script** — ~150 words/minute, second person, present tense, following the Orbit beat map. Numbers written as spoken words ("four hundred and sixty-five degrees") so the voice reads them right. No em dashes, no "not just X but Y".
3. **Fact-check** — every number against primary sources → `sources.md`. Contested numbers get rounded down and hedged with "about".
4. **Human gate #1** — the script is shown for approval before anything is produced.
5. **Voiceover** — Kokoro `am_michael` at speed 1.09 (the channel's approved pace) → `vo.wav`. ~1,550–1,650 words for a 9–10 min episode.
6. **Word timings** — faster-whisper → `words.json`, the clock every cue hangs off.
7. **NASA evidence** — 3–6 real images for the "proof moments", downloaded with credit lines.
8. **Scene build** — a small Python script generates `scene.json`: 30–40 shots of 8–15 s, one new visual element every 1.5–3 s, every joke gets a gag prop, every number becomes an object (counter/gauge/thermometer/lineup), chapter cards for each killer, the opening shot mirrored at the end, an endcard question.
9. **Visual QA loop** — render stills at the midpoint of every shot → each frame is vision-checked (readable text, no overlaps, numbers right, something alive in every shot) → fix → re-check. Max 2 fix passes. This caught 8 real layout bugs on the Mars episode.
10. **Sound** — `sound.py --mood dread` → `mix.wav`, music ducked under the voice.
11. **Render** — `render.mjs` → `final.mp4` (~2 min of render per 90 s of video). Then 6–8 frames pulled from the finished MP4 for a final encode/sync check.
12. **Thumbnails + upload pack** — 3 rendered thumbnail variants and the full metadata pack.
13. **Human gate #2** — the human watches `final.mp4` and says **"schedule"**. Nothing is ever uploaded without that word.

---

## 5. Upload and channel operations

- **Upload**: via the YouTube MCP server — `videos.insert` as private with a `publishAt` timestamp, then `thumbnails.set` with the chosen thumbnail. Quota: an upload costs ~1,600 of the 10,000 daily API units, so 2/day is far under the cap.
- **Slots**: 10:00 and 18:00 local time, max one video per slot, next open slot at least 30 min away.
- **After it's live**: the pinned comment from the upload pack goes up as a channel top-level comment.
- **The analytics loop**: +48 h after each video goes live — retention curve (where people leave), traffic sources, CTR/impressions, top search terms — all through the same MCP server, and the lessons get written back into the production log and style rules.
- **The log**: every episode appends date, topic, length, QA notes, and lessons to `production-log.md`, and marks the idea used in the idea bank. The QA lessons (layout collision fixes, a render-crash splice technique, whisper mishears that don't affect timing) carry forward episode to episode.

**One-time setup (about 30 min):** Google Cloud project → enable YouTube Data + Analytics + Reporting APIs → OAuth desktop-app credentials → sign in with the channel-owner account. Gotcha both repos warn about: publish the OAuth app to *Production*, or refresh tokens die every 7 days.

---

## 6. What the videos actually look like

Dark space, flat shapes, Anton + Inter typography, a yellow highlight / red danger / green safe palette. The viewer is a tiny astronaut with a red "YOU" arrow who falls into the place; the dangers arrive in escalating order, each with a chapter card, a number that counts up, and a verdict stamp. Real NASA photos appear as evidence shots with credit lines. The ending is always a reversal — the thing you thought would kill you first isn't what gets you.

Current episodes: Mars (9:37) and the Moon (9:50), both ~1,600 words, 30–40 shots, 6 NASA images, "dread" mood.

---

## 7. Costs, licenses, rules

- **Money:** Claude Code Pro (~$20/mo) or API usage. Everything else — the skill, the voice model, Whisper, Playwright, ffmpeg, the MCP server, NASA images — is free and open-source. No per-video cost.
- **Licenses:** Kokoro is Apache-2.0, faster-whisper and the MCP server are MIT, fonts are OFL. The MMH skills are explicitly "free to use for your own videos, including monetised ones."
- **NASA rules:** always show the credit, never imply NASA endorses the video, never put the NASA logo on thumbnails or branding, skip third-party-flagged assets.
- **YouTube's "inauthentic content" policy** (the real risk): mass-produced template channels get demonetized. Same tool is fine — like everyone using the same video editor — but the research, angle, and story have to be yours. The edge is topic selection and genuine fact-checking, not the renderer.

---

## 8. How to reproduce this yourself

1. Get Claude Code (Pro or higher) — desktop app or the VS Code extension.
2. Download the Orbit skill: `https://github.com/MoneyMasteryHub/free-claude-video-skills/raw/main/downloads/Orbit-Space-Video-Skill.zip` — drag the zip into the Claude Code chat and say "Set up this skill for me." It installs Node deps, Chromium, Python deps, and ffmpeg itself, then self-tests with a 3-second render. First-time setup: 10–15 min.
3. Make a 60–90 second test video on any topic before going full length. Approve the script, watch the result, adjust by asking.
4. Clone `pauling-ai/youtube-mcp-server`, `pip install -e .` it into a venv, register it in the project's `.mcp.json`, and do the Google OAuth dance (§5).
5. Optional: reuse the `/videos` channel-brain skill and the channel brief (style rules, idea bank, production log structure) — they're plain Markdown + one SKILL.md, and they're what turns "a video generator" into "a channel that runs itself." Ask and you'll get the files.
6. Cadence: the course's own advice — 1–2 videos/day, don't judge week 1, read every comment.

**Honest timeline:** AdSense needs the YouTube Partner Program (1,000 subs + 4,000 watch-hours). That's months of consistent posting. First money is realistically affiliates/sponsors before AdSense. The tooling removes the production cost, not the audience-building work.

---

*Shared December 2026. Video IDs for the live episodes: Mars = youtu.be/iu5z85mG5Ec, Moon = youtu.be/7-nusJzzIvs.*
