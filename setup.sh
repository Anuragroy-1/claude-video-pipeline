#!/bin/bash
# ============================================================================
#  Claude video pipeline — one-command Mac setup
#
#  Installs ALL THREE animation capabilities, video generation only (no publishing):
#    1. KILLER COSMOS  — the long-form "What Would Kill You First On ___"
#                        space explainers (Orbit engine, Kokoro voice,
#                        NASA evidence shots). The style already on YouTube.
#    2. RICK STYLE     — animated 3D Shorts (three.js scenes in Remotion,
#                        flat cartoon cast, flying camera, ink lines).
#    3. ANIMATED SHORTS — the channel's own one-minute true-story pipeline:
#                        Aldous the Archivist hosts every film, the style is
#                        frozen from two shipped films, and the improvement
#                        loop is replaced by one verification pass.
#
#  Installs: Homebrew, Node 18+, ffmpeg, uv, Claude Code, the Orbit skill,
#  the /videos channel skill, the animated-shorts skill + engine, both
#  Python venvs, all node_modules, and both headless browsers. Safe to
#  re-run any time. Fresh Mac: ~15-25 min, mostly downloads. You may be
#  asked for your Mac password once (Homebrew).
#
#  Run it:
#    curl -fsSL https://raw.githubusercontent.com/Anuragroy-1/claude-video-pipeline/main/setup.sh | bash
#
#  Or, if you already cloned this repo:
#    bash setup.sh
# ============================================================================
set -uo pipefail

REPO="https://github.com/Anuragroy-1/claude-video-pipeline.git"
PROJECT_DIR="${VIDEO_PIPELINE_DIR:-$HOME/work_stuffs/projects/anthropic}"
SKILLS_DIR="$HOME/.claude/skills"
ORBIT_SKILL="$PROJECT_DIR/.claude/skills/orbit-space-videos"
ORBIT_VENV="$PROJECT_DIR/.venvs/orbit"
RV_SKILL="$SKILLS_DIR/reverse-video"
SS_SKILL="$SKILLS_DIR/style-short"
FAILS=0

say()  { printf '\n▸ %s\n' "$1"; }
ok()   { printf '  ✓ %s\n' "$1"; }
warn() { printf '  ⚠ %s\n' "$1"; }
bad()  { printf '  ✗ %s\n' "$1"; FAILS=$((FAILS+1)); }

printf 'Video pipeline setup — two styles: Killer Cosmos (Orbit) + Rick-style 3D Shorts.\n'
if [ "$(uname)" != "Darwin" ]; then
  bad "This script is for macOS (this machine: $(uname))."
  exit 1
fi
if [ "$(uname -m)" = "x86_64" ]; then
  warn "Intel Mac: everything works except the free Kokoro narrator voice, which may have no wheels. The Rick style (own recording or ElevenLabs) is unaffected."
fi

# ── 1. Homebrew ────────────────────────────────────────────────────────────
say "Homebrew"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if command -v brew >/dev/null 2>&1; then
  ok "Homebrew present"
else
  if NONINTERACTIVE=1 /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"; then
    ok "Homebrew installed"
    export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
    BREW_RC="$HOME/.zprofile"
    if ! grep -qs 'brew shellenv' "$BREW_RC" 2>/dev/null; then
      { printf '\neval "$(/opt/homebrew/bin/brew shellenv 2>/dev/null || /usr/local/bin/brew shellenv)"\n'; } >> "$BREW_RC" 2>/dev/null || true
    fi
  else
    bad "Homebrew install failed. Install it manually from https://brew.sh, open a new terminal, then re-run this script."
    exit 1
  fi
fi
export HOMEBREW_NO_AUTO_UPDATE=1

# ── 2. Core packages: Node 18+, ffmpeg, uv, git ───────────────────────────
say "Node 18+, ffmpeg (with ffprobe), uv, git"
NODE_MAJOR="$(node -v 2>/dev/null | sed -E 's/^v([0-9]+).*/\1/')"
if command -v node >/dev/null 2>&1 && [ "${NODE_MAJOR:-0}" -ge 18 ] 2>/dev/null; then
  ok "Node $(node -v)"
else
  if brew install node; then ok "Node $(node -v) installed"; else bad "Node install failed (brew install node)"; fi
fi
if command -v ffmpeg >/dev/null 2>&1; then
  ok "ffmpeg present"
else
  if brew install ffmpeg; then ok "ffmpeg installed"; else bad "ffmpeg install failed (brew install ffmpeg)"; fi
fi
if command -v uv >/dev/null 2>&1; then
  ok "uv $(uv --version 2>/dev/null | awk '{print $2}')"
else
  if brew install uv; then ok "uv installed"; else bad "uv install failed (brew install uv)"; fi
fi
if command -v git >/dev/null 2>&1; then
  ok "git present"
else
  bad "git missing. Run: xcode-select --install  (click Install, wait for it), then re-run this script."
fi

# ── 3. Claude Code ─────────────────────────────────────────────────────────
say "Claude Code (the operator that runs the skills)"
if command -v claude >/dev/null 2>&1 || [ -x "$HOME/.local/bin/claude" ]; then
  ok "Claude Code present"
else
  if curl -fsSL https://claude.ai/install.sh | bash; then
    ok "Claude Code installed"
    export PATH="$HOME/.local/bin:$PATH"
  else
    warn "Claude Code install failed — get it from https://claude.com/claude-code and re-run this script."
  fi
fi
export PATH="$HOME/.local/bin:$PATH"

# ── 4. This kit (the project folder with both skills) ──────────────────────
say "Project folder: $PROJECT_DIR"
if [ -d "$PROJECT_DIR/.git" ]; then
  if git -C "$PROJECT_DIR" pull --ff-only; then ok "kit updated"; else warn "kit pull failed — keeping the local copy"; fi
elif [ -d "$PROJECT_DIR" ] && [ -n "$(ls -A "$PROJECT_DIR" 2>/dev/null)" ]; then
  bad "$PROJECT_DIR already exists and is not empty. Move it aside, or set VIDEO_PIPELINE_DIR=/some/new/path before running, then re-run."
  exit 1
else
  mkdir -p "$(dirname "$PROJECT_DIR")"
  if git clone "$REPO" "$PROJECT_DIR"; then ok "kit cloned"; else bad "could not clone $REPO"; exit 1; fi
fi
[ -f "$ORBIT_SKILL/SKILL.md" ] && ok "Orbit skill in place" || bad "Orbit skill missing from the kit"

# ── 5. Killer Cosmos (Orbit): node deps + Chromium + Python venv ──────────
say "Killer Cosmos style — Orbit node packages + Playwright Chromium"
if (cd "$ORBIT_SKILL" && npm ci --no-audit --no-fund --silent); then
  ok "Orbit node packages installed"
else
  warn "npm ci failed — retry with: (cd $ORBIT_SKILL && npm install)"
fi
if (cd "$ORBIT_SKILL" && npx --yes playwright install chromium >/dev/null 2>&1); then
  ok "Playwright Chromium ready"
else
  warn "Playwright Chromium couldn't download — Orbit falls back to Google Chrome if installed"
fi

say "Killer Cosmos style — Python venv (.venv/orbit: kokoro voice + faster-whisper)"
if [ ! -x "$ORBIT_VENV/bin/python" ]; then
  if uv venv "$ORBIT_VENV" --python 3.11; then ok "venv created (Python 3.11)"; else bad "uv venv failed"; fi
else
  ok "venv already exists"
fi
if uv pip install --python "$ORBIT_VENV/bin/python" -r "$ORBIT_SKILL/requirements.txt" -r "$ORBIT_SKILL/requirements-voice.txt" --quiet; then
  ok "kokoro + faster-whisper + sound installed"
else
  bad "Python packages failed — retry: uv pip install --python $ORBIT_VENV/bin/python -r $ORBIT_SKILL/requirements.txt -r $ORBIT_SKILL/requirements-voice.txt"
fi

say "Killer Cosmos smoke test (3-second render)"
if (cd "$ORBIT_SKILL" && node scripts/render.mjs examples/test.json examples/test.mp4 >/dev/null); then
  ok "rendered $ORBIT_SKILL/examples/test.mp4 — the Orbit engine works"
else
  bad "Orbit test render failed — see the messages above"
fi

# ── 6. Rick style: the two skills + their venvs and node deps ─────────────
say "Rick style — clone style-short + reverse-video skills"
mkdir -p "$SKILLS_DIR"
for repo in reverse-video style-short; do
  if [ -d "$SKILLS_DIR/$repo/.git" ]; then
    git -C "$SKILLS_DIR/$repo" pull --ff-only >/dev/null 2>&1 && ok "$repo updated" || warn "$repo pull failed — keeping local copy"
  elif git clone "https://github.com/kelano86/$repo" "$SKILLS_DIR/$repo" >/dev/null 2>&1; then
    ok "$repo cloned"
  else
    bad "could not clone kelano86/$repo"
  fi
done

say "Rick style — reverse-video venv (CPU torch, whisper, demucs, OpenCV)"
if [ ! -x "$RV_SKILL/.venv/bin/python" ]; then
  (cd "$RV_SKILL" && uv venv --python 3.12 .venv) && ok "venv created (Python 3.12)" || bad "uv venv failed for reverse-video"
else
  ok "venv already exists"
fi
if (cd "$RV_SKILL" && uv pip install --python .venv/bin/python -r scripts/requirements.txt --torch-backend cpu --quiet); then
  ok "measuring stack installed (torch-cpu, faster-whisper, demucs, opencv)"
else
  bad "reverse-video requirements failed — retry from $RV_SKILL: uv pip install --python .venv/bin/python -r scripts/requirements.txt --torch-backend cpu"
fi
if (cd "$RV_SKILL" && uv pip install --python .venv/bin/python --no-deps rapidocr_onnxruntime --quiet); then
  ok "rapidocr installed (text detection)"
else
  warn "rapidocr failed — retry: uv pip install --python .venv/bin/python --no-deps rapidocr_onnxruntime"
fi

say "Rick style — Remotion kit node packages + headless browser"
# npm install (not ci): the upstream kit's lockfile is not in sync with its
# package.json, so ci refuses — plain install resolves and works.
if (cd "$SS_SKILL/kit" && npm install --no-audit --no-fund --silent); then
  ok "Remotion 4 + three.js installed"
else
  warn "kit npm install failed — retry: (cd $SS_SKILL/kit && npm install)"
fi
if (cd "$SS_SKILL/kit" && npx remotion browser ensure >/dev/null 2>&1); then
  ok "Remotion headless browser ready"
else
  warn "browser pre-download skipped — the first render downloads it (~130 MB)"
fi

say "Rick style smoke test (one frame of the worked example)"
if (cd "$SS_SKILL/kit" && node scripts/stills.mjs 0 --id Mill >/dev/null 2>&1); then
  ok "rendered a frame of the Mill example — the 3D kit works"
else
  warn "Mill still render failed — try later: (cd $SS_SKILL/kit && node scripts/stills.mjs 0 --id Mill)"
fi

say "Rick style — dependency check (models download free on first use)"
if "$RV_SKILL/.venv/bin/python" -I "$RV_SKILL/scripts/doctor.py" >/dev/null 2>&1; then
  ok "reverse-video doctor: all clear"
else
  warn "doctor reported something missing — run it yourself to see: $RV_SKILL/.venv/bin/python -I $RV_SKILL/scripts/doctor.py"
fi

# ── 6b. Animated shorts: the channel's own pipeline (Aldous, calibrated) ──
say "Animated shorts — the calibrated engine (npm install, not ci: the kit's lockfile)"
ANIM_DIR="$PROJECT_DIR/animated-shorts-engine"
if [ -f "$ANIM_DIR/package.json" ]; then
  if (cd "$ANIM_DIR" && npm install --no-audit --no-fund --silent); then
    ok "engine packages installed (Remotion 4 + three.js)"
  else
    warn "engine npm install failed — retry: (cd $ANIM_DIR && npm install)"
  fi
  if (cd "$ANIM_DIR" && npx remotion browser ensure >/dev/null 2>&1); then
    ok "Remotion browser ready (shared with the Rick-style kit)"
  else
    warn "browser pre-download skipped — the first render downloads it (~130 MB)"
  fi
  say "Animated shorts smoke test (one frame of 'SCE to AUX', Aldous's debut)"
  if (cd "$ANIM_DIR" && node scripts/stills.mjs 0 --id Sce >/dev/null 2>&1); then
    ok "rendered a frame of SCE to AUX — the animated-shorts engine works"
  else
    warn "engine smoke test failed — try later: (cd $ANIM_DIR && node scripts/stills.mjs 0 --id Sce)"
  fi
else
  bad "animated-shorts-engine missing from the kit (expected at $ANIM_DIR)"
fi
# The measurement ruler (reverse-video) is already installed by the Rick-style
# section above — the animated-shorts verification pass shares it.

# ── 7. Summary ─────────────────────────────────────────────────────────────
printf '\n'
printf '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'
if [ "$FAILS" -eq 0 ]; then
  printf '✓ Done. Both video pipelines are ready.\n'
else
  printf '⚠ Finished with %s problem(s) above — fix the ✗ lines and re-run the same command.\n' "$FAILS"
fi
printf '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'
printf '
WHAT YOU HAVE NOW

  Killer Cosmos (long form):
    cd %s && claude
    then say:  make the next video
    (topic → fact-checked script → Kokoro voice → animation → QA → render)

  Rick style (animated 3D Short):
    mkdir somewhere-new && cd somewhere-new && claude
    then say:  Make a Short in the style of <channel>: <link 1> <link 2> <link 3>.
               My idea: <one line>. Run the loop until I am back.

  Animated shorts (one-minute true stories, Aldous the Archivist):
    cd %s/animated-shorts-engine && claude
    then say:  make an animated short   (or just name a story)
    (research a true refusal-vindication story -> script for your OK ->
     the calibrated voice -> build in Look A -> ONE verification pass ->
     both cuts: vertical + landscape. No improvement loop.)

FIRST-RUN DOWNLOADS (free, cached after that):
  - Kokoro narrator voice  ~350 MB, downloads on the first voice.py run
  - Whisper + two audio-listening models ~2.7 GB, download during the
    first reverse-video teardown (Rick style)

NOT INSTALLED HERE (on purpose):
  - YouTube upload/scheduling — publishing runs from the main machine.
    Copy finished channel/<slug>/ folders there and say "schedule".
  - ElevenLabs key (Rick-style voice): set it yourself in the project
    folder as .env → ELEVENLABS_API_KEY=...  (never commit that file), or
    record your own narration — both are supported.

Re-run this setup any time — it only installs what is missing.
' "$PROJECT_DIR" "$PROJECT_DIR"
exit "$([ "$FAILS" -eq 0 ] && echo 0 || echo 1)"
