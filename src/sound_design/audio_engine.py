"""118-BPM Future-Garage Music Bed, Tactile Foley & Sidechain-Ducked Mastering (V04)."""

from __future__ import annotations

import subprocess
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf

ROOT_DIR = Path(__file__).resolve().parents[2]
AUDIO_ASSETS_DIR = ROOT_DIR / "assets" / "audio"
SR = 48000


def ensure_sfx_and_music_library() -> dict[str, Path]:
    """Generate 118-BPM future-garage tech bed + tactile AE foley SFX."""
    AUDIO_ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    files: dict[str, Path] = {}

    # 1. Sub impact (0.55s)
    p_sub = AUDIO_ASSETS_DIR / "sub_impact.wav"
    if not p_sub.exists():
        t = np.linspace(0, 0.55, int(SR * 0.55), endpoint=False)
        freq = 98 * np.exp(-5.5 * t) + 34
        env = np.exp(-6.0 * t) * np.minimum(1.0, t / 0.008)
        sig = 0.78 * np.sin(2 * np.pi * np.cumsum(freq) / SR) * env
        sf.write(p_sub, sig.astype(np.float32), SR)
    files["sub_impact"] = p_sub

    # 2. Tight zoom/whip whoosh (0.22s)
    p_whoosh = AUDIO_ASSETS_DIR / "soft_whoosh.wav"
    t_w = np.linspace(0, 0.24, int(SR * 0.24), endpoint=False)
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, len(t_w))
    filtered = np.convolve(noise, np.ones(24) / 24.0, mode="same")
    sig_w = 0.48 * filtered * (np.sin(np.pi * t_w / 0.24) ** 2.0)
    sf.write(p_whoosh, sig_w.astype(np.float32), SR)
    files["soft_whoosh"] = p_whoosh

    # 3. Tactile Pop / Bloop for stickers & badges (0.09s)
    p_pop = AUDIO_ASSETS_DIR / "sticker_pop.wav"
    t_p = np.linspace(0, 0.09, int(SR * 0.09), endpoint=False)
    f_p = 380 * np.exp(12.0 * t_p)
    env_p = np.exp(-38.0 * t_p) * np.minimum(1.0, t_p / 0.003)
    sig_p = 0.45 * np.sin(2 * np.pi * np.cumsum(f_p) / SR) * env_p
    sf.write(p_pop, sig_p.astype(np.float32), SR)
    files["sticker_pop"] = p_pop

    # 4. Paper whoosh for PDF sheets (0.28s)
    p_paper = AUDIO_ASSETS_DIR / "paper_whoosh.wav"
    t_pa = np.linspace(0, 0.28, int(SR * 0.28), endpoint=False)
    n_pa = rng.normal(0, 1, len(t_pa))
    filt_pa = np.convolve(n_pa, np.ones(12) / 12.0, mode="same")
    sig_pa = 0.38 * filt_pa * (np.sin(np.pi * t_pa / 0.28) ** 1.4)
    sf.write(p_paper, sig_pa.astype(np.float32), SR)
    files["paper_whoosh"] = p_paper

    # 5. Digital accent chime (0.22s)
    p_dig = AUDIO_ASSETS_DIR / "digital_accent.wav"
    t_d = np.linspace(0, 0.22, int(SR * 0.22), endpoint=False)
    sig_d = 0.32 * (np.sin(2 * np.pi * 880 * t_d) + 0.5 * np.sin(2 * np.pi * 1320 * t_d)) * np.exp(-14.0 * t_d)
    sf.write(p_dig, sig_d.astype(np.float32), SR)
    files["digital_accent"] = p_dig

    # 6. Crisp dry UI click (0.07s)
    p_click = AUDIO_ASSETS_DIR / "ui_click.wav"
    t_c = np.linspace(0, 0.07, int(SR * 0.07), endpoint=False)
    sig_c = 0.40 * (np.sin(2 * np.pi * 1850 * t_c) + 0.4 * np.sin(2 * np.pi * 3100 * t_c)) * np.exp(-55.0 * t_c)
    sf.write(p_click, sig_c.astype(np.float32), SR)
    files["ui_click"] = p_click

    # 7. 118-BPM Future-Garage / Tech-House-Lite Bed (60s)
    p_bed = AUDIO_ASSETS_DIR / "bg_tech_bed_118.wav"
    dur = 60.0
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    beat_hz = 118.0 / 60.0
    beat_phase = (t * beat_hz) % 1.0
    eighth_phase = (t * beat_hz * 2.0) % 1.0

    # Warm bassline + muted pluck arpeggio (Fm7 -> DbMaj7 -> AbMaj7 -> Eb6)
    chords = [
        [87.31, 174.61, 207.65, 261.63, 311.13],
        [69.30, 138.59, 174.61, 207.65, 261.63],
        [103.83, 207.65, 261.63, 311.13, 392.00],
        [77.78, 155.56, 196.00, 233.08, 311.13],
    ]
    bar_idx = ((t * beat_hz) / 4.0).astype(int) % len(chords)
    step_idx = ((t * beat_hz * 2.0).astype(int)) % 4 + 1
    bed_mel = np.zeros(n, dtype=np.float32)

    for ci, freqs in enumerate(chords):
        mask = (bar_idx == ci)
        # Warm sub/mid bass
        bass = np.sin(2 * np.pi * freqs[0] * t[mask]) * 0.22
        # Soft pad
        pad = sum(np.sin(2 * np.pi * f * t[mask]) for f in freqs[1:4]) * 0.08
        # Muted 8th-note pluck arpeggio
        pluck_env = np.exp(-14.0 * eighth_phase[mask])
        pluck_freqs = np.array([freqs[s] for s in step_idx[mask]])
        pluck = np.sin(2 * np.pi * pluck_freqs * t[mask]) * pluck_env * 0.14
        bed_mel[mask] = (bass + pad + pluck).astype(np.float32)

    # Punchy 4-on-the-floor soft kick + shuffled off-beat hat + crisp rimshot on 2 & 4
    kick_env = np.exp(-24.0 * beat_phase)
    kick_f = 135.0 * np.exp(-18.0 * beat_phase) + 54.0
    kick = 0.26 * np.sin(2 * np.pi * np.cumsum(kick_f) / SR) * kick_env

    hat_env = np.exp(-52.0 * ((t * beat_hz * 2.0 + 0.5) % 1.0))
    hat = 0.055 * rng.normal(0, 1, n) * hat_env

    rim_phase = (t * beat_hz / 2.0 + 0.5) % 1.0
    rim = 0.10 * np.sin(2 * np.pi * 1150 * t) * np.exp(-65.0 * rim_phase)

    intro_env = np.minimum(1.0, t / 0.8)
    bed = (bed_mel + kick + hat + rim) * intro_env
    sf.write(p_bed, bed.astype(np.float32), SR)
    files["bg_tech_bed"] = p_bed

    return files


def master_and_mix_audio(
    rendered_video: Path,
    editing_plan: dict[str, Any],
    output_video: Path,
) -> Path:
    """Master speech (-14 LUFS), sidechain-duck 118-BPM bed, and sync tactile foley."""
    sfx_map = ensure_sfx_and_music_library()
    internet_bed = AUDIO_ASSETS_DIR / "bg_internet_music.wav"
    bed_path = internet_bed if internet_bed.exists() else sfx_map["bg_tech_bed"]
    duration = float(editing_plan.get("duration", 42.75))

    sfx_events: list[tuple[float, Path, float]] = []
    for scene in editing_plan.get("scenes", []):
        t_start = float(scene.get("start", 0.0))
        for eff in scene.get("sound", {}).get("effects", []):
            if eff in sfx_map:
                vol = 0.28 if eff == "sub_impact" else 0.16
                sfx_events.append((t_start, sfx_map[eff], vol))
        for vis in scene.get("visuals", []):
            if vis.get("type") == "ui_showcase":
                var = vis.get("variant", "")
                if var == "pdf_paper_cascade":
                    sfx_events.append((t_start + 0.08, sfx_map["paper_whoosh"], 0.20))
                else:
                    sfx_events.append((t_start + 0.08, sfx_map["sticker_pop"], 0.18))

    sfx_events = sfx_events[:22]
    output_video.parent.mkdir(parents=True, exist_ok=True)

    inputs = ["-i", str(rendered_video), "-i", str(bed_path)]
    filters = [
        "[0:a]highpass=f=80,afftdn=nf=-25,acompressor=threshold=-18dB:ratio=3:attack=5:release=60,loudnorm=I=-14:TP=-1.5:LRA=9,asplit=2[voice][voice_sc]",
        f"[1:a]atrim=0:{duration:.3f},highpass=f=95,equalizer=f=2400:t=q:w=1.2:g=-4,volume=0.11[bed_raw]",
        "[bed_raw][voice_sc]sidechaincompress=threshold=0.025:ratio=4.5:attack=10:release=180[bed_ducked]",
    ]
    mix_labels = ["[voice]", "[bed_ducked]"]

    for idx, (ts, wav_p, vol) in enumerate(sfx_events, start=2):
        inputs.extend(["-i", str(wav_p)])
        delay_ms = max(0, int(round(ts * 1000)))
        lbl = f"[s{idx}]"
        filters.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms},volume={vol}{lbl}")
        mix_labels.append(lbl)

    mix_str = "".join(mix_labels)
    filters.append(f"{mix_str}amix=inputs={len(mix_labels)}:duration=first:normalize=0,alimiter=level=disabled:limit=0.79[aout]")

    cmd = [
        "ffmpeg", "-y",
        *inputs,
        "-filter_complex", ";".join(filters),
        "-map", "0:v",
        "-map", "[aout]",
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        str(output_video),
    ]
    subprocess.run(cmd, capture_output=True, check=True)
    return output_video
