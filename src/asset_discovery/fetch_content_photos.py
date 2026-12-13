"""Download content-matched stock photos for ToolChart reel beats (PDFs, photo, audio, video, cloud, web)."""

from __future__ import annotations

import asyncio
from pathlib import Path

import httpx

ROOT_DIR = Path(__file__).resolve().parents[2]
IMG_DIR = ROOT_DIR / "assets" / "images"
PUB_IMG_DIR = ROOT_DIR / "renderer" / "public" / "assets" / "images"

CONTENT_PHOTOS = {
    "pdf_docs.jpg": "https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=900&q=80",
    "photo_edit.jpg": "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=900&q=80",
    "audio_studio.jpg": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80",
    "video_camera.jpg": "https://images.unsplash.com/photo-1579566346927-c68383817a25?auto=format&fit=crop&w=900&q=80",
    "cloud_server.jpg": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80",
    "web_links.jpg": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
    "code_json.jpg": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80",
    "file_folder.jpg": "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=900&q=80",
}


async def fetch_content_photos() -> list[str]:
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    PUB_IMG_DIR.mkdir(parents=True, exist_ok=True)
    saved = []
    async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
        for fname, url in CONTENT_PHOTOS.items():
            try:
                r = await client.get(url)
                if r.status_code == 200 and len(r.content) > 5000:
                    (IMG_DIR / fname).write_bytes(r.content)
                    (PUB_IMG_DIR / fname).write_bytes(r.content)
                    saved.append(fname)
            except Exception:
                pass
    return saved


if __name__ == "__main__":
    res = asyncio.run(fetch_content_photos())
    print(f"Downloaded {len(res)} content-matched photos:", res)
