# VIRALFRAME AI — Workspace Audit Report

**Audit Date:** 2026-12-07  
**Workspace Root:** `/Users/oswaldo/Documents/AI_WORKFLOW_REELS`

---

## 1. Hardware & System Resources

| Resource | Specification |
|---|---|
| **Machine / Chip** | Apple M5 (10 CPU cores) |
| **Memory (RAM)** | 16 GB (17,179,869,184 bytes) |
| **Storage** | 926 GiB total, **587 GiB available** (35% used) |
| **OS** | macOS (Apple Silicon / arm64) |
| **Hardware Acceleration** | VideoToolbox & AudioToolbox enabled in FFmpeg; Apple Silicon MPS available |

---

## 2. Existing Project Structure & Test Footage

- `/Users/oswaldo/Documents/AI_WORKFLOW_REELS/videos/` exists, **currently empty (`0` files)**.
- `.git/` exists (previously tracked files were deleted from working tree prior to this audit; no active source code present).
- **External Candidate Footage Found:** `/Users/oswaldo/Desktop/IMG_4523.mov` (75.49 MB, `45.055s`, `1920x1080`, `60 fps`, `hevc` + `aac`, created `Dec 7 15:28`). Kept untouched pending user confirmation or placement of test footage in `videos/`.
- **Supported Input Formats:** `.mp4`, `.mov`, `.mkv`, `.webm`, `.m4v`, `.avi` (all supported by installed FFmpeg 9.0.2).

---

## 3. Software & Runtime Environment

| Tool / Runtime | Path / Version | Status |
|---|---|---|
| **Python** | `/opt/homebrew/bin/python3` (`3.15.2`) | Available |
| **uv** | `/opt/homebrew/bin/uv` | Available (recommended for isolated `.venv` management) |
| **Node.js** | `/opt/homebrew/bin/node` (`v26.13.1`) | Available |
| **npm / npx** | `/opt/homebrew/bin/npm` (`11.20.0`) | Available |
| **FFmpeg / FFprobe** | `/opt/homebrew/bin/ffmpeg` (`9.0.2`) | Available (`libx264`, `libx265`, `libass`, `libfreetype`, `libharfbuzz`, `whisper`, `videotoolbox`, `neon`) |
| **whisper-cli** | `/opt/homebrew/bin/whisper-cli` | Available (whisper.cpp CLI) |
| **Playwright** | Global npm (`1.64.1`) | Available |
| **Git** | `/usr/bin/git` | Available |

### Pre-installed Python Packages (System Python 3.15)
- `numpy` (`2.5.4`), `pillow` (`13.0.0`), `scipy` (`1.18.1`), `aiohttp` (`3.14.5`), `edge-tts` (`7.3.1`), `tabulate` (`0.10.0`).
- **Missing (to install in project `.venv`):** `opencv-python`, `mediapipe` (or compatible face/pose tracking), `faster-whisper` / `openai-whisper`, `fastapi`, `uvicorn`, `pydantic`, `watchdog`, `librosa` / `soundfile`, `scenedetect`.

### Pre-installed Local AI Models (`~/.cache/whisper/`)
- `ggml-base.en.bin` (148 MB) — ready for `whisper-cli`
- `ggml-small.en.bin` (487 MB) — ready for `whisper-cli`
- `small.en.pt` (483 MB) — PyTorch Whisper weights

---

## 4. APIs & Environment Variables

- **Cloud LLM / Image API keys:** None configured in environment (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `PEXELS_API_KEY`, `PIXABAY_API_KEY`, `UNSPLASH_API_KEY` are not set).
- **Practical Alternative:**
  - **Transcription:** Local `whisper-cli` with `ggml-small.en.bin` (fast, zero-cost, offline, word-level timestamps via `-ojf` / DTW or JSON output).
  - **Semantic Analysis & Creative Direction:** Built-in deterministic NLP + rule-based/heuristic semantic classifier with optional LLM API hook (auto-activates if `OPENAI_API_KEY` / `GEMINI_API_KEY` / `ANTHROPIC_API_KEY` is provided in `.env` or environment).
  - **Visual Assets:** Procedural SVG/Canvas/Three.js 3D & 2D generation + local procedural textures + Wikimedia Commons / open-source public APIs (no key required) + optional Pexels/Unsplash/AI image generation when keys are configured.
  - **Audio / SFX:** Procedural WebAudio/NumPy/SciPy synthesized SFX library (whooshes, risers, impacts, digital clicks, UI chimes, sub-bass drops) + FFmpeg audio mastering (`loudnorm`, `afftdn`, `acompressor`, `deesser` / EQ, sidechain ducking).

---

## 5. Limitations & Recommendations

1. **Test Footage Missing in `videos/`:** `AI_WORKFLOW_REELS/videos/` is currently empty. Either move/copy a talking-head video into `videos/` or confirm using `/Users/oswaldo/Desktop/IMG_4523.mov`.
2. **Python 3.15 Compatibility:** Some binary wheels (like `mediapipe` or `torch`) may not yet have prebuilt wheels for Python 3.15; we should check `uv` with Python 3.12 or 3.11 if needed for MediaPipe/OpenCV, or test wheel availability first.
3. **Remotion + Three.js + GSAP:** Can be installed cleanly in a local Node.js project (`ui/` and `renderer/`) using `npm` (`remotion`, `@remotion/cli`, `three`, `gsap`, `react`, `tailwindcss`).
