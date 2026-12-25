# Claude video pipeline (Mac)

Both channel animation styles, video generation only, one command on a fresh Mac:

```bash
curl -fsSL https://raw.githubusercontent.com/Anuragroy-1/claude-video-pipeline/main/setup.sh | bash
```

~15–25 min on a fresh Mac (mostly downloads). You may type your Mac password once for Homebrew. Safe to re-run — it only installs what's missing.

## What lands where

The kit clones into `~/work_stuffs/projects/anthropic` — the same layout as the main machine, so every skill path matches.

| | Style 1 — Killer Cosmos | Style 2 — Rick-style Shorts |
|---|---|---|
| What | Long-form "What Would Kill You First On ___" space explainers (the style already on YouTube) | Animated 3D story Shorts: flat cartoon cast, painted 3D sets, flying camera |
| Engine | Orbit — canvas drawn in code, Playwright + Chromium | three.js scenes in Remotion 4 |
| Skill | `.claude/skills/orbit-space-videos` + `.claude/skills/videos` | `~/.claude/skills/style-short` + `~/.claude/skills/reverse-video` (both cloned from kelano86) |
| Voice | Kokoro `am_michael` @ 1.09 (free, offline) | your own recording, or ElevenLabs on your key |
| Use it | `cd ~/work_stuffs/projects/anthropic && claude` → "make the next video" | new folder → `claude` → "Make a Short in the style of ___: links. My idea: ___" |

Also installed: Homebrew, Node 18+, ffmpeg, uv, Claude Code, Python venvs (`.venvs/orbit` + reverse-video's), Playwright Chromium, Remotion's headless browser.

## What's in this repo

- `setup.sh` — the installer above (self-updating: re-runs pull this repo).
- `.claude/skills/orbit-space-videos/` — the Orbit skill verbatim (engine, scripts, fonts, references, Venus example). Upstream: MoneyMasteryHub/free-claude-video-skills.
- `.claude/skills/videos/SKILL.md` — the channel brain, generation-only edition.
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
