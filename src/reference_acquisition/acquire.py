"""Automated Pinterest Reference Acquisition module.

Resolves pin.it short URLs, inspects pin pages via Playwright (or HTTP fallback),
extracts public metadata and media URLs without bypassing access controls,
and records accessibility status honestly.
"""

from __future__ import annotations

import asyncio
import json
import os
import re
import subprocess
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import httpx

ROOT_DIR = Path(__file__).resolve().parents[2]
REF_DIR = ROOT_DIR / "reference_analysis"
URLS_FILE = REF_DIR / "original_urls" / "urls.json"
DOWNLOAD_DIR = REF_DIR / "downloaded_references"
REPORTS_DIR = REF_DIR / "reference_reports"

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)


@dataclass
class ReferenceResult:
    id: str
    short_url: str
    resolved_url: str = ""
    pin_id: str = ""
    accessible: bool = False
    requires_login: bool = False
    media_type: str = "unknown"  # video, image, carousel, external_link, unknown
    title: str = ""
    description: str = ""
    creator: str = ""
    media_urls: list[str] = field(default_factory=list)
    local_media_paths: list[str] = field(default_factory=list)
    thumbnail_url: str = ""
    local_thumbnail_path: str = ""
    error: str = ""
    raw_meta: dict[str, Any] = field(default_factory=dict)


def _extract_pin_id(url: str) -> str:
    match = re.search(r"/pin/(\d+)", url)
    return match.group(1) if match else ""


async def _resolve_short_url(short_url: str) -> str:
    async with httpx.AsyncClient(
        follow_redirects=True,
        timeout=20.0,
        headers={"User-Agent": USER_AGENT},
    ) as client:
        resp = await client.get(short_url)
        return str(resp.url)


def _inspect_with_node_playwright(url: str) -> dict[str, Any]:
    """Use globally installed Playwright in Node to inspect a public Pinterest pin page."""
    script = r"""
const { chromium } = require('/opt/homebrew/lib/node_modules/playwright');
(async () => {
  const url = process.argv[1];
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      viewport: { width: 1280, height: 900 }
    });
    const page = await context.newPage();
    const videoRequests = [];
    page.on('response', (res) => {
      const u = res.url();
      const ct = res.headers()['content-type'] || '';
      if (ct.includes('video/') || u.includes('.mp4') || u.includes('v1.pinimg.com/videos')) {
        videoRequests.push({ url: u, contentType: ct });
      }
    });
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3500);

    const data = await page.evaluate(() => {
      const getMeta = (prop) => {
        const el = document.querySelector(`meta[property="${prop}"], meta[name="${prop}"]`);
        return el ? el.getAttribute('content') || '' : '';
      };
      const title = getMeta('og:title') || document.title || '';
      const description = getMeta('og:description') || getMeta('description') || '';
      const ogImage = getMeta('og:image') || '';
      const ogVideo = getMeta('og:video') || getMeta('og:video:url') || getMeta('og:video:secure_url') || '';
      const ogType = getMeta('og:type') || '';

      const videos = Array.from(document.querySelectorAll('video, video source'))
        .map(v => v.src || v.getAttribute('src') || '')
        .filter(Boolean);
      const imgs = Array.from(document.querySelectorAll('img'))
        .map(img => ({ src: img.src || '', alt: img.alt || '', w: img.naturalWidth, h: img.naturalHeight }))
        .filter(i => i.src.includes('pinimg.com') && (i.w >= 200 || i.src.includes('originals') || i.src.includes('736x')));

      const bodyText = (document.body && document.body.innerText) ? document.body.innerText.slice(0, 1500) : '';
      const hasLoginWall = /log in|sign up to see more|continue with google/i.test(bodyText) && imgs.length === 0 && videos.length === 0;
      const hasCaptcha = /captcha|verify you are human|challenge/i.test(bodyText);

      // Extract JSON-LD if present
      const jsonLd = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
        .map(s => { try { return JSON.parse(s.textContent); } catch { return null; } })
        .filter(Boolean);

      return {
        finalUrl: window.location.href,
        title,
        description,
        ogImage,
        ogVideo,
        ogType,
        videos,
        imgs,
        hasLoginWall,
        hasCaptcha,
        jsonLd
      };
    });
    data.videoRequests = videoRequests;
    console.log(JSON.stringify(data));
  } catch (err) {
    console.log(JSON.stringify({ error: String(err) }));
  } finally {
    if (browser) await browser.close();
  }
})();
"""
    proc = subprocess.run(
        ["node", "-e", script, url],
        capture_output=True,
        text=True,
        timeout=45,
    )
    out = proc.stdout.strip().splitlines()
    if not out:
        return {"error": proc.stderr.strip() or "No output from Playwright"}
    try:
        return json.loads(out[-1])
    except json.JSONDecodeError:
        return {"error": f"Invalid JSON from Playwright: {out[-1][:200]}"}


async def _download_file(url: str, dest: Path) -> bool:
    try:
        async with httpx.AsyncClient(
            follow_redirects=True,
            timeout=30.0,
            headers={"User-Agent": USER_AGENT},
        ) as client:
            resp = await client.get(url)
            if resp.status_code == 200 and len(resp.content) > 1024:
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(resp.content)
                return True
    except Exception:
        return False
    return False


async def acquire_reference(ref_id: str, short_url: str) -> ReferenceResult:
    result = ReferenceResult(id=ref_id, short_url=short_url)
    try:
        resolved = await _resolve_short_url(short_url)
        result.resolved_url = resolved
        result.pin_id = _extract_pin_id(resolved)
    except Exception as exc:
        result.error = f"Failed to resolve short URL: {exc}"
        return result

    page_data = await asyncio.to_thread(_inspect_with_node_playwright, result.resolved_url)
    if "error" in page_data:
        result.error = page_data["error"]
        return result

    result.raw_meta = {
        "finalUrl": page_data.get("finalUrl", ""),
        "ogType": page_data.get("ogType", ""),
        "hasLoginWall": page_data.get("hasLoginWall", False),
        "hasCaptcha": page_data.get("hasCaptcha", False),
    }

    if page_data.get("hasCaptcha"):
        result.error = "Blocked by anti-bot / CAPTCHA gate."
        return result

    if page_data.get("hasLoginWall"):
        result.requires_login = True
        result.error = "Pin requires login to view media."
        return result

    result.title = page_data.get("title", "").strip()
    result.description = page_data.get("description", "").strip()
    result.thumbnail_url = page_data.get("ogImage", "").strip()

    # Collect video URLs (prefer mp4 over m3u8)
    video_urls: list[str] = []
    for v in page_data.get("videos", []):
        if v and not v.startswith("blob:"):
            video_urls.append(v)
    if page_data.get("ogVideo"):
        video_urls.append(page_data["ogVideo"])
    for req in page_data.get("videoRequests", []):
        u = req.get("url", "")
        if u and ".mp4" in u:
            video_urls.append(u)

    # Deduplicate while preserving order, prefer .mp4
    seen = set()
    clean_videos = []
    for u in video_urls:
        if u not in seen:
            seen.add(u)
            clean_videos.append(u)
    mp4_videos = [u for u in clean_videos if ".mp4" in u]

    img_urls = [i["src"] for i in page_data.get("imgs", []) if i.get("src")]
    if result.thumbnail_url and result.thumbnail_url not in img_urls:
        img_urls.append(result.thumbnail_url)

    if mp4_videos or clean_videos:
        result.media_type = "video"
        result.media_urls = mp4_videos or clean_videos
        result.accessible = True
    elif len(img_urls) > 1 and any("carousel" in str(j).lower() for j in page_data.get("jsonLd", [])):
        result.media_type = "carousel"
        result.media_urls = img_urls[:5]
        result.accessible = True
    elif img_urls:
        result.media_type = "image"
        result.media_urls = [img_urls[0]]
        result.accessible = True
    else:
        result.media_type = "unknown"
        result.accessible = False
        result.error = "No publicly accessible image or video media found."

    # Download accessible media
    ref_dl_dir = DOWNLOAD_DIR / ref_id
    ref_dl_dir.mkdir(parents=True, exist_ok=True)

    for idx, media_url in enumerate(result.media_urls[:3]):
        parsed = urlparse(media_url)
        ext = Path(parsed.path).suffix or (".mp4" if result.media_type == "video" else ".jpg")
        if ext not in {".mp4", ".mov", ".webm", ".jpg", ".jpeg", ".png", ".webp"}:
            ext = ".mp4" if ".mp4" in media_url else ".jpg"
        dest = ref_dl_dir / f"{ref_id}_{idx + 1}{ext}"
        if await _download_file(media_url, dest):
            result.local_media_paths.append(str(dest.relative_to(ROOT_DIR)))

    if result.thumbnail_url:
        thumb_ext = Path(urlparse(result.thumbnail_url).path).suffix or ".jpg"
        thumb_dest = ref_dl_dir / f"{ref_id}_thumb{thumb_ext}"
        if await _download_file(result.thumbnail_url, thumb_dest):
            result.local_thumbnail_path = str(thumb_dest.relative_to(ROOT_DIR))

    return result


async def acquire_all_references() -> list[ReferenceResult]:
    data = json.loads(URLS_FILE.read_text())
    results = []
    for item in data["references"]:
        res = await acquire_reference(item["id"], item["short_url"])
        results.append(res)
    manifest_path = REF_DIR / "reference_manifest.json"
    manifest_path.write_text(
        json.dumps([asdict(r) for r in results], indent=2)
    )
    return results


if __name__ == "__main__":
    res_list = asyncio.run(acquire_all_references())
    for r in res_list:
        print(
            f"{r.id}: type={r.media_type} accessible={r.accessible} "
            f"files={r.local_media_paths} err={r.error}"
        )
