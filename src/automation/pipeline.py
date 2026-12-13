"""End-to-end autonomous pipeline: Ingestion -> Analysis -> Creative Brain -> Remotion Render -> Audio Master -> QC."""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import time
from dataclasses import asdict
from pathlib import Path
from typing import Any, Callable

from src.compositing.extract_character import extract_character_webm
from src.editing_brain.planner import build_editing_plan
from src.quality_control.qc import run_quality_control
from src.sound_design.audio_engine import master_and_mix_audio
from src.transcription.transcriber import transcribe_video
from src.video_analysis.analyzer import analyze_video

ROOT_DIR = Path(__file__).resolve().parents[2]
PROJECTS_DIR = ROOT_DIR / "projects"
EXPORTS_FINAL_DIR = ROOT_DIR / "exports" / "final"
EXPORTS_DRAFTS_DIR = ROOT_DIR / "exports" / "drafts"
RENDERER_DIR = ROOT_DIR / "renderer"


def _safe_slug(name: str) -> str:
    s = re.sub(r"[^A-Za-z0-9]+", "_", Path(name).stem).strip("_").upper()
    return s or "REEL"


def _prepare_renderer_source(
    src_video: Path,
    dest_mp4: Path,
    trim_start_seconds: float = 0.0,
    trim_duration_seconds: float | None = None,
) -> None:
    """Create a fast-seeking H.264/AAC proxy in renderer/public/ without touching the original."""
    dest_mp4.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-y"]
    if trim_start_seconds > 0:
        cmd.extend(["-ss", f"{trim_start_seconds:.3f}"])
    if trim_duration_seconds is not None and trim_duration_seconds > 0:
        cmd.extend(["-t", f"{trim_duration_seconds:.3f}"])
    cmd.extend([
        "-i", str(src_video),
        "-r", "30", "-fps_mode", "cfr",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "16",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        str(dest_mp4),
    ])
    subprocess.run(cmd, capture_output=True, check=True)


def run_pipeline(
    video_path: str | Path,
    project_id: str | None = None,
    creative_profile: str = "autonomous",
    intensity: str = "balanced",
    language: str = "en",
    output_resolution: str = "1080x1920",
    trim_start_seconds: float = 2.0,
    trim_duration_seconds: float | None = 42.75,
    progress_cb: Callable[[str, str], None] | None = None,
) -> dict[str, Any]:
    def emit(phase: str, msg: str) -> None:
        if progress_cb:
            progress_cb(phase, msg)
        print(f"[{phase}] {msg}", flush=True)

    src = Path(video_path).resolve()
    if not src.exists():
        raise FileNotFoundError(f"Source video not found: {src}")

    ts_tag = time.strftime("%Y%m%d_%H%M%S")
    pid = project_id or f"{_safe_slug(src.name)}_{ts_tag}"
    proj_dir = PROJECTS_DIR / pid
    (proj_dir / "analysis").mkdir(parents=True, exist_ok=True)
    (proj_dir / "timeline").mkdir(parents=True, exist_ok=True)
    (proj_dir / "assets").mkdir(parents=True, exist_ok=True)
    (proj_dir / "renders").mkdir(parents=True, exist_ok=True)
    (proj_dir / "reports").mkdir(parents=True, exist_ok=True)

    emit("PHASE_02_INGESTION", f"Referencing original footage: {src.name} (trim_start={trim_start_seconds}s, dur={trim_duration_seconds}s)")
    proxy_mp4 = RENDERER_DIR / "public" / "source_video.mp4"
    _prepare_renderer_source(
        src,
        proxy_mp4,
        trim_start_seconds=trim_start_seconds,
        trim_duration_seconds=trim_duration_seconds,
    )

    emit("PHASE_02B_CHARACTER_MATTE", "Extracting foreground speaker alpha matte for behind-character compositing")
    fg_webm = RENDERER_DIR / "public" / "fg_character.webm"
    extract_character_webm(proxy_mp4, fg_webm)

    emit("PHASE_03_VIDEO_ANALYSIS", "Inspecting video, scene cuts, lighting, and face tracking")
    va_path = proj_dir / "analysis" / "video_analysis.json"
    va_res = analyze_video(proxy_mp4, out_json_path=va_path)
    va_dict = asdict(va_res)

    emit("PHASE_04_TRANSCRIPTION", "Transcribing speech with word-level timestamps")
    tr_path = proj_dir / "analysis" / "transcript.json"
    tr_res = transcribe_video(proxy_mp4, language=language, total_duration=va_res.duration, out_json_path=tr_path)
    tr_dict = asdict(tr_res)

    emit("PHASE_05_08_CREATIVE_PLAN", "Running Semantic Analysis, Creative Director & Editing Brain")
    plan_path = proj_dir / "timeline" / "editing_plan.json"
    plan = build_editing_plan(
        project_id=pid,
        video_analysis=va_dict,
        transcript_data=tr_dict,
        requested_profile=creative_profile,
        intensity=intensity,
        output_resolution=output_resolution,
        out_json_path=plan_path,
    )

    # Props file for Remotion
    props_path = proj_dir / "timeline" / "remotion_props.json"
    props_path.write_text(json.dumps({"plan": plan}, indent=2))

    emit("PHASE_11_14_RENDER", "Rendering 1080x1920 motion graphics, 3D & kinetic typography via Remotion")
    draft_render = proj_dir / "renders" / "draft_remotion.mp4"
    browser_candidates = [
        Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
        *sorted((Path.home() / "Library" / "Caches" / "ms-playwright").glob("chromium-*/chrome-mac*/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing")),
    ]
    browser_exec = next((str(p) for p in browser_candidates if p.exists()), None)
    render_cmd = [
        "npx", "remotion", "render",
        "src/index.ts", "ViralFrameReel",
        str(draft_render),
        "--props", str(props_path),
        "--codec", "h264",
        "--crf", "18",
        "--log", "error",
    ]
    if browser_exec:
        render_cmd.extend(["--browser-executable", browser_exec])
    subprocess.run(render_cmd, cwd=str(RENDERER_DIR), check=True)

    emit("PHASE_13_AUDIO_DESIGN", "Mastering speech & mixing synchronized procedural SFX")
    mastered_render = proj_dir / "renders" / "mastered_v01.mp4"
    master_and_mix_audio(draft_render, plan, mastered_render)

    emit("PHASE_15_QUALITY_CONTROL", "Running autonomous technical & visual quality inspection")
    qc_dir = proj_dir / "reports" / "qc"
    qc_report = run_quality_control(mastered_render, plan, qc_dir)

    emit("PHASE_17_18_EXPORT", "Archiving final export & project manifest")
    EXPORTS_FINAL_DIR.mkdir(parents=True, exist_ok=True)
    EXPORTS_DRAFTS_DIR.mkdir(parents=True, exist_ok=True)

    final_name = f"{_safe_slug(src.name)}_FINAL_V01.mp4"
    final_export = EXPORTS_FINAL_DIR / final_name
    version = 1
    while final_export.exists():
        version += 1
        final_name = f"{_safe_slug(src.name)}_FINAL_V{version:02d}.mp4"
        final_export = EXPORTS_FINAL_DIR / final_name

    shutil.copy2(mastered_render, final_export)
    shutil.copy2(draft_render, EXPORTS_DRAFTS_DIR / f"{_safe_slug(src.name)}_DRAFT.mp4")

    manifest = {
        "project_id": pid,
        "source_video": str(src),
        "creative_profile": plan["creative_profile"],
        "duration": va_res.duration,
        "scenes_count": len(plan["scenes"]),
        "qc_passed": qc_report.passed,
        "qc_score": qc_report.score,
        "final_export": str(final_export),
        "editing_plan": str(plan_path),
        "transcript": str(tr_path),
        "qc_report": str(qc_dir / "qc_report.json"),
    }
    (proj_dir / "project_manifest.json").write_text(json.dumps(manifest, indent=2))
    emit("COMPLETE", f"Final reel exported: {final_export} (QC Score: {qc_report.score}/100)")
    return manifest
