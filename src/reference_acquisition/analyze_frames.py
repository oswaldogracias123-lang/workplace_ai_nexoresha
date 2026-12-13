"""Adaptive frame extraction, motion/color analysis, and contact sheet generator."""

from __future__ import annotations

import json
import subprocess
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = Path(__file__).resolve().parents[2]
REF_DIR = ROOT_DIR / "reference_analysis"
FRAMES_DIR = REF_DIR / "extracted_frames"
SHEETS_DIR = REF_DIR / "contact_sheets"


@dataclass
class FrameAnalysis:
    ref_id: str
    media_path: str
    is_video: bool = False
    width: int = 0
    height: int = 0
    fps: float = 0.0
    duration: float = 0.0
    total_frames_extracted: int = 0
    scene_change_timestamps: list[float] = field(default_factory=list)
    dominant_colors: list[str] = field(default_factory=list)
    avg_brightness: float = 0.0
    avg_contrast: float = 0.0
    avg_saturation: float = 0.0
    motion_profile: list[dict[str, float]] = field(default_factory=list)
    high_motion_segments: list[dict[str, float]] = field(default_factory=list)
    contact_sheet_path: str = ""
    frame_paths: list[str] = field(default_factory=list)


def _rgb_to_hex(rgb: tuple[int, int, int]) -> str:
    return "#{:02x}{:02x}{:02x}".format(int(rgb[0]), int(rgb[1]), int(rgb[2]))


def _extract_palette(bgr_img: np.ndarray, k: int = 5) -> list[str]:
    small = cv2.resize(bgr_img, (64, 64), interpolation=cv2.INTER_AREA)
    rgb = cv2.cvtColor(small, cv2.COLOR_BGR2RGB).reshape(-1, 3).astype(np.float32)
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 12, 1.0)
    _, labels, centers = cv2.kmeans(rgb, k, None, criteria, 3, cv2.KMEANS_PP_CENTERS)
    counts = np.bincount(labels.flatten())
    order = np.argsort(-counts)
    return [_rgb_to_hex(tuple(centers[i])) for i in order]


def _build_contact_sheet(
    image_paths: list[Path],
    timestamps: list[float],
    out_path: Path,
    cols: int = 4,
    thumb_w: int = 270,
    thumb_h: int = 480,
) -> None:
    if not image_paths:
        return
    rows = (len(image_paths) + cols - 1) // cols
    pad = 12
    header_h = 36
    sheet_w = cols * thumb_w + (cols + 1) * pad
    sheet_h = header_h + rows * thumb_h + (rows + 1) * pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (14, 15, 20))
    draw = ImageDraw.Draw(sheet)
    draw.text((pad, 10), f"VIRALFRAME AI — Reference Contact Sheet ({out_path.stem})", fill=(220, 225, 235))

    for idx, (img_p, ts) in enumerate(zip(image_paths, timestamps)):
        r = idx // cols
        c = idx % cols
        x = pad + c * (thumb_w + pad)
        y = header_h + pad + r * (thumb_h + pad)
        with Image.open(img_p) as im:
            im = im.convert("RGB")
            im.thumbnail((thumb_w, thumb_h), Image.Resampling.LANCZOS)
            ox = x + (thumb_w - im.width) // 2
            oy = y + (thumb_h - im.height) // 2
            sheet.paste(im, (ox, oy))
        draw.rectangle([x, y, x + 76, y + 22], fill=(0, 0, 0))
        draw.text((x + 6, y + 4), f"{ts:.2f}s", fill=(120, 230, 255))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, quality=92)


def analyze_media(ref_id: str, media_rel_path: str) -> FrameAnalysis:
    media_path = ROOT_DIR / media_rel_path
    result = FrameAnalysis(ref_id=ref_id, media_path=media_rel_path)
    out_frames_dir = FRAMES_DIR / ref_id
    out_frames_dir.mkdir(parents=True, exist_ok=True)

    if media_path.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
        img = cv2.imread(str(media_path))
        if img is None:
            return result
        h, w = img.shape[:2]
        result.width, result.height = w, h
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        result.avg_brightness = float(np.mean(hsv[:, :, 2]) / 255.0)
        result.avg_saturation = float(np.mean(hsv[:, :, 1]) / 255.0)
        result.avg_contrast = float(np.std(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)) / 128.0)
        result.dominant_colors = _extract_palette(img)
        dest = out_frames_dir / "frame_0000_0.00s.jpg"
        cv2.imwrite(str(dest), img)
        result.frame_paths = [str(dest.relative_to(ROOT_DIR))]
        result.total_frames_extracted = 1
        sheet_path = SHEETS_DIR / f"{ref_id}_sheet.jpg"
        _build_contact_sheet([dest], [0.0], sheet_path, cols=1, thumb_w=540, thumb_h=960)
        result.contact_sheet_path = str(sheet_path.relative_to(ROOT_DIR))
        return result

    # Video analysis with OpenCV adaptive sampling
    cap = cv2.VideoCapture(str(media_path))
    if not cap.isOpened():
        return result

    result.is_video = True
    result.width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    result.height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    result.fps = float(cap.get(cv2.CAP_PROP_FPS) or 30.0)
    frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    result.duration = frame_count / result.fps if result.fps > 0 else 0.0

    prev_gray = None
    prev_hist = None
    sampled_frames: list[tuple[float, np.ndarray]] = []
    brightness_vals: list[float] = []
    saturation_vals: list[float] = []
    contrast_vals: list[float] = []
    palette_samples: list[np.ndarray] = []

    step = max(1, int(result.fps // 6))  # ~6 samples/sec base scan for adaptive selection
    frame_idx = 0
    last_saved_ts = -1.0

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if frame_idx % step == 0:
            ts = frame_idx / result.fps
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
            hist = cv2.calcHist([hsv], [0, 1], None, [16, 16], [0, 180, 0, 256])
            cv2.normalize(hist, hist)

            brightness_vals.append(float(np.mean(hsv[:, :, 2]) / 255.0))
            saturation_vals.append(float(np.mean(hsv[:, :, 1]) / 255.0))
            contrast_vals.append(float(np.std(gray) / 128.0))

            motion_score = 0.0
            hist_diff = 0.0
            if prev_gray is not None:
                diff = cv2.absdiff(gray, prev_gray)
                motion_score = float(np.mean(diff) / 255.0)
                hist_diff = float(cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA))

            result.motion_profile.append({"t": round(ts, 2), "motion": round(motion_score, 4), "cut": round(hist_diff, 4)})

            is_scene_change = hist_diff > 0.32
            is_high_motion = motion_score > 0.075
            is_regular = (ts - last_saved_ts) >= 1.0

            if is_scene_change:
                result.scene_change_timestamps.append(round(ts, 2))
            if is_high_motion:
                result.high_motion_segments.append({"t": round(ts, 2), "intensity": round(motion_score, 4)})

            # Adaptive extraction: denser on scene changes & high motion, plus regular 1s intervals & start/end
            if frame_idx == 0 or is_scene_change or (is_high_motion and (ts - last_saved_ts) >= 0.35) or is_regular:
                sampled_frames.append((ts, frame.copy()))
                last_saved_ts = ts
                if len(palette_samples) < 6:
                    palette_samples.append(frame.copy())

            prev_gray = gray
            prev_hist = hist
        frame_idx += 1

    cap.release()

    # Cap contact sheet frames to 24 evenly distributed if very long
    if len(sampled_frames) > 24:
        indices = np.linspace(0, len(sampled_frames) - 1, 24, dtype=int)
        sampled_frames = [sampled_frames[i] for i in indices]

    saved_paths: list[Path] = []
    saved_ts: list[float] = []
    for idx, (ts, f_img) in enumerate(sampled_frames):
        dest = out_frames_dir / f"frame_{idx:03d}_{ts:.2f}s.jpg"
        cv2.imwrite(str(dest), f_img)
        saved_paths.append(dest)
        saved_ts.append(ts)

    result.frame_paths = [str(p.relative_to(ROOT_DIR)) for p in saved_paths]
    result.total_frames_extracted = len(saved_paths)
    if brightness_vals:
        result.avg_brightness = round(float(np.mean(brightness_vals)), 3)
        result.avg_saturation = round(float(np.mean(saturation_vals)), 3)
        result.avg_contrast = round(float(np.mean(contrast_vals)), 3)
    if palette_samples:
        stacked = np.vstack([cv2.resize(p, (64, 64)) for p in palette_samples])
        result.dominant_colors = _extract_palette(stacked, k=5)

    sheet_path = SHEETS_DIR / f"{ref_id}_sheet.jpg"
    _build_contact_sheet(saved_paths, saved_ts, sheet_path)
    result.contact_sheet_path = str(sheet_path.relative_to(ROOT_DIR))
    return result


def analyze_all_downloaded() -> list[FrameAnalysis]:
    manifest_path = REF_DIR / "reference_manifest.json"
    if not manifest_path.exists():
        return []
    manifest = json.loads(manifest_path.read_text())
    analyses: list[FrameAnalysis] = []
    for entry in manifest:
        ref_id = entry["id"]
        media_paths = entry.get("local_media_paths") or []
        thumb = entry.get("local_thumbnail_path")
        if entry.get("media_type") == "video" and media_paths:
            target = media_paths[0]
        elif thumb and (ROOT_DIR / thumb).exists():
            target = thumb
        else:
            target = media_paths[0] if media_paths else None
        if target:
            analyses.append(analyze_media(ref_id, target))
        else:
            analyses.append(FrameAnalysis(ref_id=ref_id, media_path=""))
    out_path = REF_DIR / "frame_analysis_summary.json"
    out_path.write_text(json.dumps([asdict(a) for a in analyses], indent=2))
    return analyses


if __name__ == "__main__":
    results = analyze_all_downloaded()
    for r in results:
        print(
            f"{r.ref_id}: video={r.is_video} {r.width}x{r.height} "
            f"dur={r.duration:.2f}s frames={r.total_frames_extracted} "
            f"cuts={len(r.scene_change_timestamps)} colors={r.dominant_colors}"
        )
