"""VIRALFRAME AI Studio Server & Watch-Folder Background Worker."""

from __future__ import annotations

import json
import threading
import time
from pathlib import Path
from typing import Any

from fastapi import BackgroundTasks, FastAPI, HTTPException
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from src.automation.pipeline import run_pipeline

ROOT_DIR = Path(__file__).resolve().parents[2]
VIDEOS_DIRS = [ROOT_DIR / "videos", ROOT_DIR / "input" / "videos"]
PROJECTS_DIR = ROOT_DIR / "projects"
REF_DIR = ROOT_DIR / "reference_analysis"
EXPORTS_DIR = ROOT_DIR / "exports" / "final"
UI_DIR = ROOT_DIR / "ui"

VIDEO_EXTS = {".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi"}

app = FastAPI(title="VIRALFRAME AI Studio v2.0", version="2.0.0")

# In-memory job queue state
JOBS: dict[str, dict[str, Any]] = {}


class RenderRequest(BaseModel):
    video_path: str
    creative_profile: str = "autonomous"
    intensity: str = "balanced"
    language: str = "en"
    output_resolution: str = "1080x1920"


def _scan_videos() -> list[dict[str, Any]]:
    found: list[dict[str, Any]] = []
    for vdir in VIDEOS_DIRS:
        if not vdir.exists():
            continue
        for p in sorted(vdir.rglob("*")):
            if p.is_file() and p.suffix.lower() in VIDEO_EXTS:
                found.append({
                    "name": p.name,
                    "path": str(p),
                    "size_mb": round(p.stat().st_size / (1024 * 1024), 2),
                    "folder": str(vdir.relative_to(ROOT_DIR)),
                })
    return found


def _load_projects() -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    if not PROJECTS_DIR.exists():
        return items
    for pdir in sorted(PROJECTS_DIR.iterdir(), reverse=True):
        mfile = pdir / "project_manifest.json"
        if mfile.exists():
            try:
                items.append(json.loads(mfile.read_text()))
            except Exception:
                pass
    return items


def _run_job(job_id: str, req: RenderRequest) -> None:
    JOBS[job_id]["status"] = "running"
    JOBS[job_id]["phase"] = "INITIALIZING"
    try:
        def cb(phase: str, msg: str) -> None:
            JOBS[job_id]["phase"] = phase
            JOBS[job_id]["message"] = msg

        manifest = run_pipeline(
            video_path=req.video_path,
            creative_profile=req.creative_profile,
            intensity=req.intensity,
            language=req.language,
            output_resolution=req.output_resolution,
            progress_cb=cb,
        )
        JOBS[job_id]["status"] = "completed"
        JOBS[job_id]["manifest"] = manifest
    except Exception as exc:
        JOBS[job_id]["status"] = "failed"
        JOBS[job_id]["error"] = str(exc)


@app.get("/", response_class=HTMLResponse)
def index() -> HTMLResponse:
    html_file = UI_DIR / "index.html"
    return HTMLResponse(html_file.read_text())


@app.get("/api/overview")
def api_overview() -> dict[str, Any]:
    videos = _scan_videos()
    projects = _load_projects()
    exports = list(EXPORTS_DIR.glob("*.mp4")) if EXPORTS_DIR.exists() else []
    ref_manifest = REF_DIR / "reference_manifest.json"
    refs = json.loads(ref_manifest.read_text()) if ref_manifest.exists() else []
    return {
        "videos_count": len(videos),
        "projects_count": len(projects),
        "exports_count": len(exports),
        "references_count": len(refs),
        "accessible_references": sum(1 for r in refs if r.get("accessible")),
        "recent_projects": projects[:8],
        "jobs": list(JOBS.values())[-10:],
    }


@app.get("/api/videos")
def api_videos() -> list[dict[str, Any]]:
    return _scan_videos()


@app.get("/api/references")
def api_references() -> dict[str, Any]:
    manifest = json.loads((REF_DIR / "reference_manifest.json").read_text()) if (REF_DIR / "reference_manifest.json").exists() else []
    frames = json.loads((REF_DIR / "frame_analysis_summary.json").read_text()) if (REF_DIR / "frame_analysis_summary.json").exists() else []
    bible = (REF_DIR / "MASTER_STYLE_BIBLE.md").read_text() if (REF_DIR / "MASTER_STYLE_BIBLE.md").exists() else ""
    return {"manifest": manifest, "frame_analysis": frames, "style_bible": bible}


@app.get("/api/projects/{project_id}")
def api_project_detail(project_id: str) -> dict[str, Any]:
    pdir = PROJECTS_DIR / project_id
    if not pdir.exists():
        raise HTTPException(status_code=404, detail="Project not found")
    plan_f = pdir / "timeline" / "editing_plan.json"
    qc_f = pdir / "reports" / "qc" / "qc_report.json"
    tr_f = pdir / "analysis" / "transcript.json"
    return {
        "manifest": json.loads((pdir / "project_manifest.json").read_text()) if (pdir / "project_manifest.json").exists() else {},
        "editing_plan": json.loads(plan_f.read_text()) if plan_f.exists() else {},
        "qc_report": json.loads(qc_f.read_text()) if qc_f.exists() else {},
        "transcript": json.loads(tr_f.read_text()) if tr_f.exists() else {},
    }


@app.get("/api/exports")
def api_exports() -> list[dict[str, Any]]:
    if not EXPORTS_DIR.exists():
        return []
    return [
        {
            "name": p.name,
            "path": str(p),
            "size_mb": round(p.stat().st_size / (1024 * 1024), 2),
            "url": f"/exports/final/{p.name}",
        }
        for p in sorted(EXPORTS_DIR.glob("*.mp4"), reverse=True)
    ]


@app.post("/api/render")
def api_start_render(req: RenderRequest, bg: BackgroundTasks) -> dict[str, Any]:
    job_id = f"job_{int(time.time())}"
    JOBS[job_id] = {
        "job_id": job_id,
        "video_path": req.video_path,
        "status": "queued",
        "phase": "QUEUED",
        "message": "Waiting for worker",
    }
    bg.add_task(_run_job, job_id, req)
    return JOBS[job_id]


@app.get("/api/jobs")
def api_jobs() -> list[dict[str, Any]]:
    return list(JOBS.values())


# Mount static directories for UI media previews
if REF_DIR.exists():
    app.mount("/reference_analysis", StaticFiles(directory=str(REF_DIR)), name="reference_analysis")
if EXPORTS_DIR.parent.exists():
    app.mount("/exports", StaticFiles(directory=str(EXPORTS_DIR.parent)), name="exports")
if PROJECTS_DIR.exists():
    app.mount("/projects", StaticFiles(directory=str(PROJECTS_DIR)), name="projects")
