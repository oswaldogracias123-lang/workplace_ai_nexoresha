"""VIRALFRAME AI — Unified CLI for Autonomous Rendering, Studio UI, and Watch Folder."""

from __future__ import annotations

import argparse
import json
import time
from pathlib import Path

from src.automation.pipeline import run_pipeline

ROOT_DIR = Path(__file__).resolve().parent
VIDEOS_DIR = ROOT_DIR / "videos"
VIDEO_EXTS = {".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi"}


def cmd_render(args: argparse.Namespace) -> None:
    res = run_pipeline(
        video_path=args.video,
        creative_profile=args.profile,
        intensity=args.intensity,
        language=args.language,
        output_resolution=args.resolution,
    )
    print(json.dumps(res, indent=2))


def cmd_serve(args: argparse.Namespace) -> None:
    import uvicorn
    uvicorn.run("src.automation.server:app", host=args.host, port=args.port, reload=False)


def cmd_watch(args: argparse.Namespace) -> None:
    VIDEOS_DIR.mkdir(parents=True, exist_ok=True)
    processed: set[str] = set()
    print(f"Watching {VIDEOS_DIR} for new talking-head videos...")
    while True:
        for p in sorted(VIDEOS_DIR.rglob("*")):
            if p.is_file() and p.suffix.lower() in VIDEO_EXTS and str(p) not in processed:
                print(f"Detected new video: {p.name}")
                try:
                    run_pipeline(p, creative_profile=args.profile, intensity=args.intensity)
                    processed.add(str(p))
                except Exception as exc:
                    print(f"Error processing {p.name}: {exc}")
        time.sleep(5)


def main() -> None:
    parser = argparse.ArgumentParser(description="VIRALFRAME AI — Autonomous Creative Production System v2.0")
    sub = parser.add_subparsers(dest="command", required=True)

    p_render = sub.add_parser("render", help="Process a talking-head video into a finished 9:16 reel")
    p_render.add_argument("video", help="Path to source video file")
    p_render.add_argument("--profile", default="autonomous", help="Creative profile ID or 'autonomous'")
    p_render.add_argument("--intensity", default="balanced", choices=["minimal", "balanced", "maximum"])
    p_render.add_argument("--language", default="en")
    p_render.add_argument("--resolution", default="1080x1920")
    p_render.set_defaults(func=cmd_render)

    p_serve = sub.add_parser("serve", help="Launch the VIRALFRAME AI Studio web dashboard")
    p_serve.add_argument("--host", default="127.0.0.1")
    p_serve.add_argument("--port", type=int, default=8420)
    p_serve.set_defaults(func=cmd_serve)

    p_watch = sub.add_parser("watch", help="Watch videos/ folder and auto-produce reels")
    p_watch.add_argument("--profile", default="autonomous")
    p_watch.add_argument("--intensity", default="balanced")
    p_watch.set_defaults(func=cmd_watch)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
