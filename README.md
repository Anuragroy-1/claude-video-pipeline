# Claude video pipeline (Mac)

All three channel animation capabilities, video generation only, one command on a fresh Mac:

```bash
curl -fsSL https://raw.githubusercontent.com/Anuragroy-1/claude-video-pipeline/main/setup.sh | bash
```

~15–25 min on a fresh Mac (mostly downloads). You may type your Mac password once for Homebrew. Safe to re-run — it only installs what's missing.

## What lands where

The kit clones into `~/work_stuffs/projects/anthropic` — the same layout as the main machine, so every skill path matches.

| | Style 1 — Killer Cosmos | Style 2 — Rick-style Shorts | Style 3 — Animated shorts |
|---|---|---|---|
| What | Long-form "What Would Kill You First On ___" space explainers (the style already on YouTube) | Animated 3D story Shorts: flat cartoon cast, painted 3D sets, flying camera | The channel's own one-minute true stories, hosted by **Aldous the Archivist** — measured style, loop-free, vertical + landscape from one film |
| Engine | Orbit — canvas drawn in code, Playwright + Chromium | three.js scenes in Remotion 4 | the same Remotion 4/three.js lineage, calibrated: frozen voice chain, caption spec, camera grammar, Look A (Blueprint & Ink) |
| Skill | `.claude/skills/orbit-space-videos` + `.claude/skills/videos` | `~/.claude/skills/style-short` + `~/.claude/skills/reverse-video` (both cloned from kelano86) | `.claude/skills/animated-shorts` (in this repo) + the shared reverse-video ruler |
| Voice | Kokoro `am_michael` @ 1.09 (free, offline) | your own recording, or ElevenLabs on your key | ElevenLabs Brian @ 1.03 (calibrated: one take, ~1,290 credits per film) |
| Use it | `cd ~/work_stuffs/projects/anthropic && claude` → "make the next video" | new folder → `claude` → "Make a Short in the style of ___: links. My idea: ___" | `cd ~/work_stuffs/projects/anthropic/animated-shorts-engine && claude` → "make an animated short", or name a story |

Also installed: Homebrew, Node 18+, ffmpeg, uv, Claude Code, Python venvs (`.venvs/orbit` + reverse-video's), Playwright Chromium, Remotion's headless browser.

## What's in this repo

- `setup.sh` — the installer above (self-updating: re-runs pull this repo).
- `.claude/skills/orbit-space-videos/` — the Orbit skill verbatim (engine, scripts, fonts, references, Venus example). Upstream: MoneyMasteryHub/free-claude-video-skills.
- `.claude/skills/videos/SKILL.md` — the channel brain, generation-only edition.
- `.claude/skills/animated-shorts/` — the animated-shorts pipeline skill: the runbook plus the frozen calibration (voice, captions, camera grammar, sound, look, Aldous), the build patterns with the pitfall ledger, and the verify checklist that replaces the improvement loop with one measurement pass.
- `animated-shorts-engine/` — the calibrated engine the skill builds films in: the three.js/Remotion machinery, Aldous's shared host module (`src/films/host.ts` — his study, his shelf), two shipped worked examples ("The Bomb That Bounced", "SCE to AUX"), the voice-chain tools, and `STYLE.md`/`PILES.md` (the frozen measured spec). Films live side by side in `src/films/`, each registered as a vertical + landscape pair. Audio and API keys are never shipped; a new film generates its own.
- `channel/style-rules.md` — the channel brief (voice, pacing, palette, no-gos).
- `channel/test-jupiter/` — the reference episode build (build script, scene, script, sources, word timings).
- `killer-cosmos-pipeline.md` — how the whole pipeline works, written up.

## Deliberately not here

- **Publishing** — the YouTube upload/scheduling stack (OAuth, MCP server, `.venvs/ytmcp`) stays on the main machine. Copy finished `channel/<slug>/` folders there and say "schedule".
- **Channel state** — `idea-bank.md` and `production-log.md` (AirDrop them over if you want the second machine to share the idea queue; otherwise it researches fresh ones).
- **ElevenLabs key** — if you use it, put `ELEVENLABS_API_KEY=...` in a `.env` file inside your Short's project folder yourself. Never commit that file.
- **Episode folders** (Mars, Moon) and finished renders.

## First-run downloads (free, cached)

- Kokoro voice ~350 MB on the first `voice.py` run.
- Whisper + two audio-listening models ~2.7 GB during the first `reverse-video` teardown (Rick style).
- Remotion's headless browser ~130 MB before the first render (the setup pre-downloads it).
