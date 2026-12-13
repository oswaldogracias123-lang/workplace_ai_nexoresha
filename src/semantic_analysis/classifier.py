"""Semantic sentence classification, entity/keyword extraction, and visual metaphor mapping."""

from __future__ import annotations

import json
import os
import re
from dataclasses import asdict, dataclass, field
from typing import Any

TECH_KEYWORDS = {
    "ai", "agent", "agents", "model", "models", "llm", "workflow", "automation",
    "neural", "network", "code", "api", "data", "system", "pipeline", "render",
    "gpu", "cloud", "database", "algorithm", "software", "app", "tool", "tools",
    "prompt", "video", "editing", "motion", "3d", "ffmpeg", "python", "react",
}

CONTROVERSIAL_CUES = ("never", "wrong", "stop", "lie", "myth", "mistake", "fail", "nobody", "actually", "truth")
QUESTION_CUES = ("why", "how", "what", "when", "who", "ever wonder", "did you know", "?")
STAT_PATTERN = re.compile(r"\b(\d+(?:\.\d+)?%?|\d+x|million|billion|thousand|percent)\b", re.I)
CTA_CUES = ("follow", "subscribe", "comment", "share", "save", "link", "check out", "try", "start")
COMPARISON_CUES = ("vs", "versus", "instead of", "better than", "worse than", "unlike", "compared to")


@dataclass
class SemanticScene:
    scene_id: str
    start: float
    end: float
    text: str
    semantic_type: str  # hook, introduction, explanation, technical_concept, example, question, comparison, statistic, important_insight, controversial_statement, emotional_statement, conclusion, call_to_action
    emphasis_words: list[str] = field(default_factory=list)
    entities: list[str] = field(default_factory=list)
    numbers: list[str] = field(default_factory=list)
    visual_metaphor: str = ""
    emotional_intensity: float = 0.5  # 0..1
    words: list[dict[str, Any]] = field(default_factory=list)


def _extract_emphasis(text: str, numbers: list[str]) -> list[str]:
    tokens = re.findall(r"[A-Za-z0-9']+", text)
    stop = {"the", "a", "an", "is", "are", "was", "were", "in", "on", "at", "to", "for", "of", "and", "or", "but", "it", "this", "that", "you", "i", "we", "they"}
    emphasis: list[str] = []
    for n in numbers:
        if n not in emphasis:
            emphasis.append(n)
    for tok in tokens:
        low = tok.lower()
        if low in TECH_KEYWORDS or low in CONTROVERSIAL_CUES:
            if tok not in emphasis:
                emphasis.append(tok)
    if not emphasis:
        content_words = [t for t in tokens if t.lower() not in stop and len(t) > 3]
        content_words.sort(key=len, reverse=True)
        emphasis = content_words[:2]
    return emphasis[:3]


def _pick_metaphor(text: str, sem_type: str) -> str:
    low = text.lower()
    if any(k in low for k in ("ai", "neural", "brain", "intelligence", "model")):
        return "abstract_neural_network"
    if any(k in low for k in ("data", "chart", "percent", "growth", "metric", "number")) or sem_type == "statistic":
        return "animated_data_hud"
    if any(k in low for k in ("workflow", "pipeline", "step", "process", "system", "automate")):
        return "connected_workflow_nodes"
    if any(k in low for k in ("code", "software", "app", "interface", "tool")):
        return "floating_ui_hologram"
    if sem_type == "comparison":
        return "split_contrast_cards"
    if sem_type == "hook":
        return "kinetic_hook_burst"
    return "clean_editorial_depth"


def _split_sentence_into_beats(sent: dict[str, Any], max_beat_sec: float = 2.8, max_words: int = 8) -> list[dict[str, Any]]:
    """Split long spoken sentences into balanced 1.7-2.8s viral beats (never <1.4s stubs)."""
    words = sent.get("words", [])
    s_start = float(sent.get("start", 0.0))
    s_end = float(sent.get("end", 0.0))
    if not words or (s_end - s_start <= max_beat_sec and len(words) <= max_words):
        return [sent]

    beats: list[dict[str, Any]] = []
    cur_words: list[dict[str, Any]] = []
    beat_start = float(words[0].get("start", s_start))

    for idx, w in enumerate(words):
        cur_words.append(w)
        w_end = float(w.get("end", s_end))
        dur = w_end - beat_start
        remaining_dur = s_end - w_end
        remaining_words = len(words) - (idx + 1)
        if (dur >= 2.1 or len(cur_words) >= max_words) and remaining_words >= 4 and remaining_dur >= 1.5:
            beats.append({
                "text": " ".join(cw["word"] for cw in cur_words),
                "start": beat_start,
                "end": w_end,
                "words": cur_words,
            })
            cur_words = []
            beat_start = float(words[idx + 1].get("start", w_end))

    if cur_words:
        beats.append({
            "text": " ".join(cw["word"] for cw in cur_words),
            "start": beat_start,
            "end": max(s_end, float(cur_words[-1].get("end", s_end))),
            "words": cur_words,
        })
    return beats


def classify_transcript(transcript_data: dict[str, Any]) -> list[SemanticScene]:
    raw_sentences = transcript_data.get("sentences", [])
    sentences: list[dict[str, Any]] = []
    for rs in raw_sentences:
        sentences.extend(_split_sentence_into_beats(rs))

    total = len(sentences)
    scenes: list[SemanticScene] = []

    for idx, sent in enumerate(sentences):
        text = sent.get("text", "").strip()
        if not text:
            continue
        low = text.lower()
        numbers = STAT_PATTERN.findall(text)
        entities = [w for w in re.findall(r"\b[A-Z][a-zA-Z0-9]{1,}\b", text) if w.lower() not in {"The", "This", "That", "And", "But", "So", "If", "When", "Why", "How"}]

        # Semantic classification
        if idx == 0:
            sem_type = "hook"
            intensity = 0.92
        elif idx == total - 1 and any(c in low for c in CTA_CUES):
            sem_type = "call_to_action"
            intensity = 0.85
        elif idx == total - 1:
            sem_type = "conclusion"
            intensity = 0.80
        elif any(c in low for c in QUESTION_CUES):
            sem_type = "question"
            intensity = 0.78
        elif numbers:
            sem_type = "statistic"
            intensity = 0.84
        elif any(c in low for c in COMPARISON_CUES):
            sem_type = "comparison"
            intensity = 0.76
        elif any(c in low for c in CONTROVERSIAL_CUES):
            sem_type = "controversial_statement"
            intensity = 0.88
        elif any(k in low for k in TECH_KEYWORDS):
            sem_type = "technical_concept"
            intensity = 0.72
        elif idx == 1:
            sem_type = "introduction"
            intensity = 0.65
        else:
            sem_type = "explanation"
            intensity = 0.55

        emphasis = _extract_emphasis(text, numbers)
        metaphor = _pick_metaphor(text, sem_type)

        scenes.append(SemanticScene(
            scene_id=f"scene_{idx + 1:03d}",
            start=float(sent.get("start", 0.0)),
            end=float(sent.get("end", 0.0)),
            text=text,
            semantic_type=sem_type,
            emphasis_words=emphasis,
            entities=entities[:5],
            numbers=numbers[:4],
            visual_metaphor=metaphor,
            emotional_intensity=intensity,
            words=sent.get("words", []),
        ))

    return scenes
