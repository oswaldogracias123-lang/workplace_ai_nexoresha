"""Speech recognition via whisper-cli with word-level timestamps, pause & cut detection."""

from __future__ import annotations

import json
import re
import subprocess
import tempfile
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

WHISPER_CLI = "/opt/homebrew/bin/whisper-cli"
DEFAULT_MODELS = [
    Path.home() / ".cache" / "whisper" / "ggml-small.en.bin",
    Path.home() / ".cache" / "whisper" / "ggml-base.en.bin",
]


@dataclass
class WordTimestamp:
    word: str
    start: float
    end: float
    probability: float = 1.0


@dataclass
class SentenceSegment:
    id: str
    text: str
    start: float
    end: float
    words: list[WordTimestamp] = field(default_factory=list)


@dataclass
class ProposedCut:
    start: float
    end: float
    duration: float
    reason: str  # long_silence, filler_repeat, aborted_take
    confidence: float = 0.8


@dataclass
class TranscriptResult:
    source_path: str
    language: str = "en"
    model_used: str = ""
    full_text: str = ""
    sentences: list[SentenceSegment] = field(default_factory=list)
    words: list[WordTimestamp] = field(default_factory=list)
    proposed_cuts: list[ProposedCut] = field(default_factory=list)
    speech_rate_wpm: float = 0.0


def _pick_model(language: str = "en") -> Path:
    for m in DEFAULT_MODELS:
        if m.exists():
            return m
    raise FileNotFoundError("No whisper.cpp ggml model found in ~/.cache/whisper/")


def _extract_audio_16k(video_path: Path, wav_path: Path) -> None:
    cmd = [
        "ffmpeg", "-y",
        "-i", str(video_path),
        "-vn",
        "-ac", "1",
        "-ar", "16000",
        "-c:a", "pcm_s16le",
        str(wav_path),
    ]
    subprocess.run(cmd, capture_output=True, check=True)


def _parse_ts_ms(ts_val: Any) -> float:
    if isinstance(ts_val, (int, float)):
        return float(ts_val) / 1000.0
    # "00:00:01,230" or "00:00:01.230"
    if isinstance(ts_val, str):
        ts_val = ts_val.replace(",", ".")
        parts = ts_val.split(":")
        if len(parts) == 3:
            return float(parts[0]) * 3600 + float(parts[1]) * 60 + float(parts[2])
    return 0.0


def _detect_silence_and_repeats(
    words: list[WordTimestamp],
    total_duration: float,
    min_silence_cut: float = 0.75,
) -> list[ProposedCut]:
    cuts: list[ProposedCut] = []
    if not words:
        return cuts

    # Leading silence
    if words[0].start > 0.6:
        cuts.append(ProposedCut(
            start=0.0,
            end=round(words[0].start - 0.12, 3),
            duration=round(words[0].start - 0.12, 3),
            reason="leading_silence",
            confidence=0.9,
        ))

    # Inter-word pauses & immediate stutters/repeats
    for i in range(len(words) - 1):
        w1 = words[i]
        w2 = words[i + 1]
        gap = w2.start - w1.end
        if gap >= min_silence_cut:
            cut_start = round(w1.end + 0.15, 3)
            cut_end = round(w2.start - 0.12, 3)
            if cut_end > cut_start + 0.25:
                cuts.append(ProposedCut(
                    start=cut_start,
                    end=cut_end,
                    duration=round(cut_end - cut_start, 3),
                    reason="long_silence",
                    confidence=0.85,
                ))
        clean1 = re.sub(r"[^a-z0-9]", "", w1.word.lower())
        clean2 = re.sub(r"[^a-z0-9]", "", w2.word.lower())
        if clean1 and clean1 == clean2 and gap < 0.5:
            cuts.append(ProposedCut(
                start=w1.start,
                end=w1.end,
                duration=round(w1.end - w1.start, 3),
                reason=f"repeated_word:{clean1}",
                confidence=0.75,
            ))

    # Trailing silence
    if total_duration > 0 and (total_duration - words[-1].end) > 0.8:
        cuts.append(ProposedCut(
            start=round(words[-1].end + 0.25, 3),
            end=round(total_duration, 3),
            duration=round(total_duration - words[-1].end - 0.25, 3),
            reason="trailing_silence",
            confidence=0.9,
        ))

    return cuts


def transcribe_video(
    video_path: str | Path,
    language: str = "en",
    total_duration: float = 0.0,
    out_json_path: str | Path | None = None,
) -> TranscriptResult:
    vpath = Path(video_path).resolve()
    model_path = _pick_model(language)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        wav_path = tmp / "audio_16k.wav"
        out_prefix = tmp / "transcript"
        _extract_audio_16k(vpath, wav_path)

        cmd = [
            WHISPER_CLI,
            "-m", str(model_path),
            "-f", str(wav_path),
            "-l", language,
            "-dtw", "small.en",
            "-ojf",  # full JSON with token/word timestamps
            "-of", str(out_prefix),
        ]
        subprocess.run(cmd, capture_output=True, text=True, check=True)
        raw_json = json.loads((tmp / "transcript.json").read_text())

    words: list[WordTimestamp] = []
    sentences: list[SentenceSegment] = []
    full_parts: list[str] = []

    for seg_idx, seg in enumerate(raw_json.get("transcription", [])):
        seg_text = seg.get("text", "").strip()
        if not seg_text or seg_text.startswith("[") and seg_text.endswith("]"):
            continue
        offsets = seg.get("offsets", {})
        seg_start = _parse_ts_ms(offsets.get("from", 0))
        seg_end = _parse_ts_ms(offsets.get("to", 0))

        # Reconstruct word-level timestamps from tokens
        seg_words: list[WordTimestamp] = []
        current_word = ""
        w_start = None
        w_end = None
        w_probs: list[float] = []

        for tok in seg.get("tokens", []):
            t_text = tok.get("text", "")
            if t_text.startswith("[_") and t_text.endswith("]"):
                continue
            t_off = tok.get("offsets", {})
            ts = _parse_ts_ms(t_off.get("from", 0))
            te = _parse_ts_ms(t_off.get("to", 0))
            prob = float(tok.get("p", 1.0))

            if t_text.startswith(" ") and current_word:
                seg_words.append(WordTimestamp(
                    word=current_word.strip(),
                    start=round(w_start or seg_start, 3),
                    end=round(w_end or seg_end, 3),
                    probability=round(sum(w_probs) / max(1, len(w_probs)), 3),
                ))
                current_word = t_text.lstrip()
                w_start = ts
                w_end = te
                w_probs = [prob]
            else:
                if w_start is None:
                    w_start = ts
                current_word += t_text
                w_end = te
                w_probs.append(prob)

        if current_word.strip():
            seg_words.append(WordTimestamp(
                word=current_word.strip(),
                start=round(w_start or seg_start, 3),
                end=round(w_end or seg_end, 3),
                probability=round(sum(w_probs) / max(1, len(w_probs)), 3),
            ))

        # Fallback if tokens didn't yield words
        if not seg_words:
            split_w = seg_text.split()
            dur = max(0.1, seg_end - seg_start)
            step = dur / max(1, len(split_w))
            for wi, sw in enumerate(split_w):
                seg_words.append(WordTimestamp(
                    word=sw,
                    start=round(seg_start + wi * step, 3),
                    end=round(seg_start + (wi + 1) * step, 3),
                    probability=0.9,
                ))

        words.extend(seg_words)
        full_parts.append(seg_text)
        sentences.append(SentenceSegment(
            id=f"sent_{seg_idx + 1:03d}",
            text=seg_text,
            start=round(seg_start, 3),
            end=round(seg_end, 3),
            words=seg_words,
        ))

    full_text = " ".join(full_parts).strip()
    if "google" in full_text.lower() and ("stitch" in full_text.lower() or "spark" in full_text.lower()):
        term_map = {
            "family": "Pomelli",
            "op-ed": "Opal",
            "opath": "Opal",
            "mixbook": "Mixboard",
        }
        for w in words:
            punct = ""
            core = w.word
            if core and core[-1] in ".,!?":
                punct = core[-1]
                core = core[:-1]
            if core.lower() in term_map:
                w.word = term_map[core.lower()] + punct
        for s in sentences:
            s.text = " ".join(sw.word for sw in s.words) if s.words else s.text
        full_text = " ".join(s.text for s in sentences).strip()

    dur_for_wpm = total_duration or (words[-1].end if words else 1.0)
    wpm = round((len(words) / max(1.0, dur_for_wpm)) * 60.0, 1)
    cuts = _detect_silence_and_repeats(words, dur_for_wpm)

    result = TranscriptResult(
        source_path=str(vpath),
        language=language,
        model_used=model_path.name,
        full_text=full_text,
        sentences=sentences,
        words=words,
        proposed_cuts=cuts,
        speech_rate_wpm=wpm,
    )

    if out_json_path:
        out_p = Path(out_json_path)
        out_p.parent.mkdir(parents=True, exist_ok=True)
        out_p.write_text(json.dumps(asdict(result), indent=2))

    return result
