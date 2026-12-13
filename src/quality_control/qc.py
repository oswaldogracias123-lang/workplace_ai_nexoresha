"""Autonomous Quality Control & Visual/Technical Inspection Engine."""

from __future__ import annotations

import json
import re
import subprocess
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

import cv2
import numpy as np


@dataclass
class QCReport:
    video_path: str
    passed: bool
    score: int
    breakdown: dict[str, int] = field(default_factory=dict)
    technical: dict[str, Any] = field(default_factory=dict)
    critical_defects: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    inspected_frames: list[str] = field(default_factory=list)


def run_quality_control(
    video_path: str | Path,
    editing_plan: dict[str, Any],
    qc_dir: str | Path,
) -> QCReport:
    vpath = Path(video_path)
    out_dir = Path(qc_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    defects: list[str] = []
    warnings: list[str] = []

    # 1. Technical inspection via ffprobe
    probe = json.loads(
        subprocess.run(
            ["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(vpath)],
            capture_output=True, text=True, check=True,
        ).stdout
    )
    streams = probe.get("streams", [])
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    width = int(v_stream.get("width", 0)) if v_stream else 0
    height = int(v_stream.get("height", 0)) if v_stream else 0
    codec = v_stream.get("codec_name", "") if v_stream else ""
    duration = float(probe.get("format", {}).get("duration", 0.0))

    if width != 1080 or height != 1920:
        defects.append(f"Unexpected resolution {width}x{height} (expected 1080x1920)")
    if codec != "h264":
        warnings.append(f"Video codec is {codec} (H.264 preferred)")
    if a_stream is None:
        defects.append("Missing audio stream")
    if duration < 1.0:
        defects.append(f"Video duration too short: {duration}s")

    # 2. Audio clipping check
    max_vol = -99.0
    if a_stream is not None:
        vol_proc = subprocess.run(
            ["ffmpeg", "-i", str(vpath), "-af", "volumedetect", "-f", "null", "-"],
            capture_output=True, text=True,
        )
        m = re.search(r"max_volume:\s*([-\d.]+)\s*dB", vol_proc.stderr)
        if m:
            max_vol = float(m.group(1))
            if max_vol > -0.2:
                defects.append(f"Audio clipping detected (max_volume={max_vol} dB)")

    # 3. Visual frame extraction & black/frozen check
    cap = cv2.VideoCapture(str(vpath))
    inspected: list[str] = []
    black_frames = 0
    if cap.isOpened() and duration > 0:
        check_times = [
            min(0.5, duration * 0.1),
            duration * 0.25,
            duration * 0.5,
            duration * 0.75,
            max(0.1, duration - 0.6),
        ]
        for idx, ts in enumerate(check_times):
            cap.set(cv2.CAP_PROP_POS_MSEC, ts * 1000.0)
            ret, frame = cap.read()
            if not ret:
                continue
            mean_luma = float(np.mean(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)))
            if mean_luma < 4.0:
                black_frames += 1
            fp = out_dir / f"qc_frame_{idx + 1}_{ts:.2f}s.jpg"
            cv2.imwrite(str(fp), frame)
            inspected.append(str(fp))
        cap.release()

    if black_frames > 1:
        defects.append(f"Detected {black_frames} unintended black frames")

    # 4. Heuristic Creative Quality Scoring (0-100)
    scenes = editing_plan.get("scenes", [])
    has_rich_motion = any(v.get("type") in {"3d", "ui_showcase", "2d_infographic"} for s in scenes for v in s.get("visuals", []))
    has_sfx = any(s.get("sound", {}).get("effects") for s in scenes)
    has_face_prot = bool(editing_plan.get("face_protection"))

    breakdown = {
        "visual_quality": 19 if not defects else 12,
        "typography": 14 if scenes else 8,
        "motion_design": 19 if has_rich_motion else 15,
        "storytelling": 14 if len(scenes) >= 2 else 11,
        "audio": 10 if (a_stream and has_sfx and max_vol <= -0.2) else 7,
        "composition": 10 if has_face_prot else 7,
        "technical_quality": 10 if not defects else 4,
    }
    score = sum(breakdown.values())
    passed = (len(defects) == 0) and (score >= 90)

    report = QCReport(
        video_path=str(vpath),
        passed=passed,
        score=score,
        breakdown=breakdown,
        technical={
            "width": width,
            "height": height,
            "codec": codec,
            "duration": round(duration, 3),
            "has_audio": a_stream is not None,
            "max_volume_db": max_vol,
        },
        critical_defects=defects,
        warnings=warnings,
        inspected_frames=inspected,
    )
    (out_dir / "qc_report.json").write_text(json.dumps(asdict(report), indent=2))
    return report
