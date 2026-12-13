"""Comprehensive video, audio-track, scene-change, and face-aware spatial analyzer."""

from __future__ import annotations

import json
import subprocess
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

import cv2
import numpy as np


@dataclass
class FaceBox:
    t: float
    x: float  # normalized 0..1
    y: float
    w: float
    h: float
    confidence: float = 0.0


@dataclass
class SafeZone:
    """Normalized [0..1] bounding box for placing graphics without occluding the face."""
    name: str
    x: float
    y: float
    w: float
    h: float


@dataclass
class VideoAnalysisResult:
    source_path: str
    width: int = 0
    height: int = 0
    fps: float = 30.0
    duration: float = 0.0
    video_codec: str = ""
    audio_codec: str = ""
    has_audio: bool = False
    sample_rate: int = 0
    bitrate: int = 0
    aspect_ratio: str = ""
    orientation: str = "landscape"  # landscape, portrait, square
    scene_changes: list[float] = field(default_factory=list)
    avg_brightness: float = 0.0
    lighting_style: str = "balanced"
    face_detected_ratio: float = 0.0
    face_timeline: list[FaceBox] = field(default_factory=list)
    protected_face_zone: dict[str, float] = field(default_factory=dict)
    safe_zones: list[SafeZone] = field(default_factory=list)
    recommended_crop: dict[str, Any] = field(default_factory=dict)
    head_movement_energy: float = 0.0


def _run_ffprobe(video_path: Path) -> dict[str, Any]:
    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_format",
        "-show_streams",
        "-of", "json",
        str(video_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return json.loads(proc.stdout)


def _parse_fps(rate_str: str) -> float:
    if "/" in rate_str:
        num, den = rate_str.split("/", 1)
        d = float(den)
        return float(num) / d if d > 0 else 30.0
    return float(rate_str or 30.0)


def _detect_faces_mp(frame_bgr: np.ndarray, mp_detector: Any | None) -> list[tuple[float, float, float, float, float]]:
    """Return list of (x, y, w, h, conf) normalized 0..1 using MediaPipe Tasks FaceDetector."""
    if mp_detector is None:
        return []
    h, w = frame_bgr.shape[:2]
    results = []
    try:
        import mediapipe as mp
        rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        det_res = mp_detector.detect(mp_image)
        for det in det_res.detections:
            bb = det.bounding_box
            conf = float(det.categories[0].score) if det.categories else 0.85
            results.append((
                max(0.0, bb.origin_x / w),
                max(0.0, bb.origin_y / h),
                min(1.0, bb.width / w),
                min(1.0, bb.height / h),
                conf,
            ))
    except Exception:
        pass
    return results


def analyze_video(video_path: str | Path, out_json_path: str | Path | None = None) -> VideoAnalysisResult:
    vpath = Path(video_path).resolve()
    probe = _run_ffprobe(vpath)
    fmt = probe.get("format", {})
    streams = probe.get("streams", [])

    v_stream = next((s for s in streams if s.get("codec_type") == "video"), {})
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    width = int(v_stream.get("width", 0))
    height = int(v_stream.get("height", 0))
    fps = round(_parse_fps(v_stream.get("r_frame_rate", "30/1")), 3)
    duration = float(fmt.get("duration") or v_stream.get("duration") or 0.0)

    orientation = "portrait" if height > width else ("square" if width == height else "landscape")
    res = VideoAnalysisResult(
        source_path=str(vpath),
        width=width,
        height=height,
        fps=fps,
        duration=round(duration, 3),
        video_codec=v_stream.get("codec_name", ""),
        audio_codec=a_stream.get("codec_name", "") if a_stream else "",
        has_audio=a_stream is not None,
        sample_rate=int(a_stream.get("sample_rate", 0)) if a_stream else 0,
        bitrate=int(fmt.get("bit_rate", 0) or 0),
        aspect_ratio=f"{width}:{height}",
        orientation=orientation,
    )

    # Initialize MediaPipe Tasks FaceDetector
    mp_detector = None
    model_path = Path(__file__).resolve().parents[2] / "config" / "models" / "blaze_face_short_range.tflite"
    if model_path.exists():
        try:
            import mediapipe as mp
            BaseOptions = mp.tasks.BaseOptions
            FaceDetector = mp.tasks.vision.FaceDetector
            FaceDetectorOptions = mp.tasks.vision.FaceDetectorOptions
            options = FaceDetectorOptions(
                base_options=BaseOptions(model_asset_path=str(model_path)),
                min_detection_confidence=0.5,
            )
            mp_detector = FaceDetector.create_from_options(options)
        except Exception:
            mp_detector = None

    cap = cv2.VideoCapture(str(vpath))
    if not cap.isOpened():
        return res

    sample_interval = max(1, int(round(fps / 2.0)))  # 2 samples/sec
    idx = 0
    prev_hist = None
    brightness_vals: list[float] = []
    face_hits = 0
    total_samples = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if idx % sample_interval == 0:
            t = round(idx / fps, 2)
            total_samples += 1
            hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
            brightness_vals.append(float(np.mean(hsv[:, :, 2]) / 255.0))

            hist = cv2.calcHist([hsv], [0, 1], None, [16, 16], [0, 180, 0, 256])
            cv2.normalize(hist, hist)
            if prev_hist is not None:
                diff = cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA)
                if diff > 0.35:
                    res.scene_changes.append(t)
            prev_hist = hist

            faces = _detect_faces_mp(frame, mp_detector)
            if faces:
                face_hits += 1
                # Pick primary (largest) face
                fx, fy, fw, fh, conf = max(faces, key=lambda b: b[2] * b[3])
                res.face_timeline.append(FaceBox(
                    t=t, x=round(fx, 4), y=round(fy, 4), w=round(fw, 4), h=round(fh, 4), confidence=round(conf, 3)
                ))
        idx += 1

    cap.release()
    if mp_detector is not None:
        try:
            mp_detector.close()
        except Exception:
            pass

    if brightness_vals:
        avg_b = float(np.mean(brightness_vals))
        res.avg_brightness = round(avg_b, 3)
        res.lighting_style = "dark_moody" if avg_b < 0.35 else ("bright_airy" if avg_b > 0.65 else "balanced")

    res.face_detected_ratio = round(face_hits / max(1, total_samples), 3)

    # Compute protected facial region & 9:16 crop center
    if res.face_timeline:
        xs = [f.x + f.w / 2 for f in res.face_timeline]
        ys = [f.y + f.h / 2 for f in res.face_timeline]
        ws = [f.w for f in res.face_timeline]
        hs = [f.h for f in res.face_timeline]
        cx = float(np.median(xs))
        cy = float(np.median(ys))
        mw = float(np.median(ws))
        mh = float(np.median(hs))

        if len(xs) > 1:
            res.head_movement_energy = round(float(np.std(xs) + np.std(ys)), 4)

        # Expand protected zone slightly for hair/chin margin
        pad_x = mw * 0.35
        pad_y = mh * 0.45
        res.protected_face_zone = {
            "cx": round(cx, 4),
            "cy": round(cy, 4),
            "x": round(max(0.0, cx - mw / 2 - pad_x), 4),
            "y": round(max(0.0, cy - mh / 2 - pad_y), 4),
            "w": round(min(1.0, mw + 2 * pad_x), 4),
            "h": round(min(1.0, mh + 2 * pad_y), 4),
        }

        # Safe zones in 9:16 vertical frame
        res.safe_zones = [
            SafeZone(name="top_banner", x=0.08, y=0.06, w=0.84, h=max(0.12, res.protected_face_zone["y"] - 0.08)),
            SafeZone(name="bottom_caption", x=0.08, y=0.70, w=0.84, h=0.22),
            SafeZone(name="left_callout", x=0.05, y=0.28, w=0.32, h=0.35),
            SafeZone(name="right_callout", x=0.63, y=0.28, w=0.32, h=0.35),
        ]
        res.recommended_crop = {
            "target_aspect": "9:16",
            "focus_x": round(cx, 4),
            "focus_y": round(cy, 4),
            "strategy": "face_centered_vertical_crop" if orientation == "landscape" else "native_vertical_reframe",
        }
    else:
        res.protected_face_zone = {"cx": 0.5, "cy": 0.35, "x": 0.3, "y": 0.18, "w": 0.4, "h": 0.35}
        res.safe_zones = [
            SafeZone(name="top_banner", x=0.08, y=0.06, w=0.84, h=0.14),
            SafeZone(name="bottom_caption", x=0.08, y=0.70, w=0.84, h=0.22),
        ]
        res.recommended_crop = {"target_aspect": "9:16", "focus_x": 0.5, "focus_y": 0.4, "strategy": "center_crop"}

    if out_json_path:
        out_p = Path(out_json_path)
        out_p.parent.mkdir(parents=True, exist_ok=True)
        out_p.write_text(json.dumps(asdict(res), indent=2))

    return res
