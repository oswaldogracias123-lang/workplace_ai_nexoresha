"""Download 100 real open-source 2D SVG icons, tool logos, and UI stickers into assets/icons/."""

from __future__ import annotations

import asyncio
import json
from pathlib import Path

import httpx

ROOT_DIR = Path(__file__).resolve().parents[2]
ICONS_DIR = ROOT_DIR / "assets" / "icons"
PUBLIC_ICONS_DIR = ROOT_DIR / "renderer" / "public" / "assets" / "icons"
MANIFEST_PATH = ROOT_DIR / "assets" / "asset_manifest.json"

SIMPLE_ICONS = [
    "adobe", "adobeaftereffects", "adobepremierepro", "adobephotoshop", "adobeacrobatreader",
    "google", "googlechrome", "googledrive", "youtube", "instagram", "tiktok",
    "openai", "anthropic", "figma", "notion", "slack", "discord", "github",
    "vercel", "python", "react", "typescript", "javascript", "ffmpeg", "cloudflare",
    "dropbox", "canva", "spotify", "apple", "linkedin", "x", "whatsapp",
    "telegram", "stripe", "shopify", "wordpress", "webflow", "framer", "linear",
    "raycast", "arc", "brave", "safari", "firefox", "linux", "docker",
    "kubernetes", "amazonaws", "firebase", "supabase", "mongodb",
]

LUCIDE_ICONS = [
    "file-text", "file-video", "file-audio", "file-image", "file-code", "file-archive",
    "folder", "upload", "download", "scissors", "minimize-2", "maximize-2",
    "layers", "refresh-cw", "link-2", "sparkles", "wand-2", "zap",
    "cpu", "database", "hard-drive", "cloud", "globe", "lock",
    "shield-check", "check-circle-2", "arrow-right", "arrow-up-right", "mouse-pointer-click",
    "sliders", "settings", "terminal", "code-2", "braces", "search",
    "play", "pause", "volume-2", "music", "mic", "camera",
    "video", "image", "crop", "type", "bold", "italic",
    "layout", "grid", "columns", "panel-top", "monitor", "smartphone",
    "clock", "timer", "trending-up", "bar-chart-2", "pie-chart", "award",
]


async def _fetch_one(client: httpx.AsyncClient, url: str, name: str, category: str) -> dict | None:
    try:
        r = await client.get(url)
        if r.status_code == 200 and len(r.content) > 50:
            fname = f"{category}_{name}.svg"
            (ICONS_DIR / fname).write_bytes(r.content)
            (PUBLIC_ICONS_DIR / fname).write_bytes(r.content)
            return {
                "id": f"{category}_{name}",
                "category": category,
                "name": name,
                "source_url": url,
                "license": "CC0 / MIT / ISC Open Source",
                "file_type": "svg",
                "local_path": f"assets/icons/{fname}",
                "public_path": f"assets/icons/{fname}",
            }
    except Exception:
        pass
    return None


async def download_100_assets() -> list[dict]:
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_ICONS_DIR.mkdir(parents=True, exist_ok=True)

    tasks = []
    async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
        for s in SIMPLE_ICONS:
            url = f"https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/{s}.svg"
            tasks.append(_fetch_one(client, url, s, "logo"))
        for l in LUCIDE_ICONS:
            url = f"https://cdn.jsdelivr.net/npm/lucide-static@latest/icons/{l}.svg"
            tasks.append(_fetch_one(client, url, l, "icon"))
        results = await asyncio.gather(*tasks)

    valid = [r for r in results if r is not None][:100]
    MANIFEST_PATH.write_text(json.dumps({"total": len(valid), "assets": valid}, indent=2))
    return valid


if __name__ == "__main__":
    items = asyncio.run(download_100_assets())
    print(f"Downloaded {len(items)} 2D SVG assets to assets/icons/ and renderer/public/assets/icons/")
