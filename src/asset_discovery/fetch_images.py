"""Download real open-source/CC0 background & workspace photos for multi-layer 2D compositing."""

from __future__ import annotations

import asyncio
from pathlib import Path

import httpx

ROOT_DIR = Path(__file__).resolve().parents[2]
IMG_DIR = ROOT_DIR / "assets" / "images"
PUB_IMG_DIR = ROOT_DIR / "renderer" / "public" / "assets" / "images"

# Deterministic high-res Unsplash/Picsum photo URLs (tech workspace, laptop, code, abstract dark, studio)
PHOTO_URLS = {
    "workspace_desk.jpg": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1080&q=80",
    "ai_abstract_dark.jpg": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1080&q=80",
    "minimal_laptop.jpg": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1080&q=80",
    "studio_gradient.jpg": "https://images.unsplash.com/photo-1557682250-33bd709cbe85?auto=format&fit=crop&w=1080&q=80",
    "editing_timeline.jpg": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1080&q=80",
}


async def fetch_photos() -> list[str]:
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    PUB_IMG_DIR.mkdir(parents=True, exist_ok=True)
    saved = []
    async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
        for fname, url in PHOTO_URLS.items():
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
    res = asyncio.run(fetch_photos())
    print(f"Downloaded {len(res)} photos:", res)
