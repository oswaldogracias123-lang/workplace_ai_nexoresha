"""Structured Editing Plan generator & validator."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from src.creative_director.director import choose_creative_profile, direct_scenes
from src.semantic_analysis.classifier import classify_transcript


def validate_editing_plan(plan: dict[str, Any]) -> tuple[bool, list[str]]:
    errors: list[str] = []
    for key in ("project_id", "source_video", "output_spec", "creative_profile", "scenes"):
        if key not in plan:
            errors.append(f"Missing top-level key: {key}")
    scenes = plan.get("scenes", [])
    if not scenes:
        errors.append("Editing plan has 0 scenes.")
    prev_end = -0.1
    for s in scenes:
        if s["end"] <= s["start"]:
            errors.append(f"Scene {s.get('scene_id')} has invalid timestamps {s['start']}..{s['end']}")
        if s["start"] < prev_end - 0.05:
            errors.append(f"Scene {s.get('scene_id')} overlaps previous scene")
        prev_end = s["end"]
    return (len(errors) == 0, errors)


def build_editing_plan(
    project_id: str,
    video_analysis: dict[str, Any],
    transcript_data: dict[str, Any],
    requested_profile: str = "autonomous",
    intensity: str = "balanced",
    output_resolution: str = "1080x1920",
    out_json_path: str | Path | None = None,
) -> dict[str, Any]:
    semantic_scenes = classify_transcript(transcript_data)
    profile = choose_creative_profile(semantic_scenes, video_analysis, requested_profile)
    directed_scenes = direct_scenes(semantic_scenes, profile, video_analysis, intensity=intensity)

    w_str, h_str = output_resolution.split("x")
    plan: dict[str, Any] = {
        "schema_version": "2.0",
        "project_id": project_id,
        "source_video": video_analysis.get("source_path", ""),
        "duration": video_analysis.get("duration", 0.0),
        "output_spec": {
            "width": int(w_str),
            "height": int(h_str),
            "fps": 30,
            "codec": "h264",
            "aspect_ratio": "9:16",
        },
        "creative_profile": {
            "id": profile.id,
            "name": profile.name,
            "palette": profile.palette,
            "particles": profile.particles,
        },
        "face_protection": video_analysis.get("protected_face_zone", {}),
        "recommended_crop": video_analysis.get("recommended_crop", {}),
        "proposed_cuts": transcript_data.get("proposed_cuts", []),
        "scenes": directed_scenes,
    }

    ok, errs = validate_editing_plan(plan)
    plan["validation"] = {"valid": ok, "errors": errs}

    if out_json_path:
        out_p = Path(out_json_path)
        out_p.parent.mkdir(parents=True, exist_ok=True)
        out_p.write_text(json.dumps(plan, indent=2))

    return plan
