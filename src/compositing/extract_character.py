"""Foreground speaker/character alpha extraction using MediaPipe Multiclass Selfie Segmenter.

Generates a frame-exact transparent WebM (VP9 yuva420p) cutout of the speaker so
motion graphics panels can be sandwiched behind the character (Video -> Panel -> Character -> Captions).
"""

from __future__ import annotations

import subprocess
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision

ROOT_DIR = Path(__file__).resolve().parents[2]
DEFAULT_MODEL = ROOT_DIR / "config" / "models" / "selfie_multiclass_256x256.tflite"


def extract_character_webm(
    source_mp4: str | Path,
    dest_webm: str | Path,
    model_path: str | Path = DEFAULT_MODEL,
) -> Path:
    src = Path(source_mp4).resolve()
    dst = Path(dest_webm).resolve()
    model = Path(model_path).resolve()

    if not src.exists():
        raise FileNotFoundError(f"Source video not found: {src}")
    if not model.exists():
        raise FileNotFoundError(f"Segmentation model not found: {model}")

    cap = cv2.VideoCapture(str(src))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    dst.parent.mkdir(parents=True, exist_ok=True)

    # Pipe raw RGBA frames directly into FFmpeg VP9 with alpha (yuva420p)
    ffmpeg_cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-pix_fmt", "rgba",
        "-s", f"{width}x{height}",
        "-r", f"{fps:.6f}",
        "-i", "-",
        "-an",
        "-c:v", "libvpx-vp9",
        "-pix_fmt", "yuva420p",
        "-deadline", "realtime",
        "-cpu-used", "6",
        "-row-mt", "1",
        "-threads", "8",
        "-crf", "26",
        "-b:v", "0",
        "-auto-alt-ref", "0",
        str(dst),
    ]
    proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)

    base_options = mp_python.BaseOptions(model_asset_path=str(model))
    options = vision.ImageSegmenterOptions(
        base_options=base_options,
        running_mode=vision.RunningMode.VIDEO,
        output_category_mask=False,
        output_confidence_masks=True,
    )

    prev_matte: np.ndarray | None = None
    frame_idx = 0

    try:
        with vision.ImageSegmenter.create_from_options(options) as segmenter:
            while True:
                ok, bgr = cap.read()
                if not ok:
                    break

                rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
                mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
                ts_ms = int(round((frame_idx / fps) * 1000))
                res = segmenter.segment_for_video(mp_img, ts_ms)

                # Channel 0 is background confidence; foreground = 1 - bg
                bg_conf = res.confidence_masks[0].numpy_view()
                fg = 1.0 - bg_conf

                # Clean alpha ramp: remove faint halo noise, preserve soft hair edges
                fg = np.clip((fg - 0.18) / 0.62, 0.0, 1.0)

                # Temporal EMA smoothing to eliminate mask flicker
                if prev_matte is not None and prev_matte.shape == fg.shape:
                    fg = 0.78 * fg + 0.22 * prev_matte
                prev_matte = fg

                # Resize matte to full frame and gently feather edges
                if fg.shape[0] != height or fg.shape[1] != width:
                    fg_full = cv2.resize(fg, (width, height), interpolation=cv2.INTER_LINEAR)
                else:
                    fg_full = fg
                fg_full = cv2.GaussianBlur(fg_full, (5, 5), 0)
                alpha_u8 = np.clip(fg_full * 255.0, 0, 255).astype(np.uint8)

                rgba = np.dstack((rgb, alpha_u8))
                assert proc.stdin is not None
                proc.stdin.write(rgba.tobytes())

                frame_idx += 1
                if frame_idx % 200 == 0 or frame_idx == total:
                    print(f"[CHARACTER_MATTE] {frame_idx}/{total} frames", flush=True)
    finally:
        cap.release()
        if proc.stdin:
            proc.stdin.close()
        ret = proc.wait()
        if ret != 0:
            raise RuntimeError(f"FFmpeg VP9 alpha encode failed with exit code {ret}")

    return dst


if __name__ == "__main__":
    import sys

    src_arg = sys.argv[1] if len(sys.argv) > 1 else str(ROOT_DIR / "renderer" / "public" / "source_video.mp4")
    dst_arg = sys.argv[2] if len(sys.argv) > 2 else str(ROOT_DIR / "renderer" / "public" / "fg_character.webm")
    out = extract_character_webm(src_arg, dst_arg)
    print(f"Extracted character matte -> {out}")
