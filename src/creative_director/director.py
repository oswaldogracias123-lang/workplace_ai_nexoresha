"""AI Creative Director: selects visual identity, selective motion graphics, camera & SFX."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Any

from src.semantic_analysis.classifier import SemanticScene

PROFILES: dict[str, dict[str, Any]] = {
    "FUTURISTIC_TECHNOLOGY": {
        "name": "Futuristic Technology",
        "palette": {"bg": "#060913", "primary": "#F3F2F1", "accent": "#4B9DFB", "secondary": "#00E5FF"},
        "typography_presets": ["editorial_sans_serif_mix", "hud_callout_card", "kinetic_pyramid_stack"],
        "particles": "digital_nodes",
        "three_d_preferred": ["abstract_neural_network", "floating_ui_hologram"],
    },
    "EDITORIAL_TYPOGRAPHY": {
        "name": "Editorial Typography",
        "palette": {"bg": "#070303", "primary": "#F3F2F1", "accent": "#E03A3E", "secondary": "#DAD5C8"},
        "typography_presets": ["kinetic_pyramid_stack", "editorial_sans_serif_mix", "hook_dual_slant"],
        "particles": "subtle_dust",
        "three_d_preferred": [],
    },
    "CINEMATIC_EXPLAINER": {
        "name": "Cinematic Explainer",
        "palette": {"bg": "#1B1815", "primary": "#DAD5C8", "accent": "#D0AD3E", "secondary": "#4B9DFB"},
        "typography_presets": ["whisper_defocus_word", "editorial_sans_serif_mix", "occlusion_hero_word"],
        "particles": "warm_bokeh_dust",
        "three_d_preferred": ["connected_workflow_nodes", "abstract_neural_network"],
    },
    "MINIMAL_PREMIUM": {
        "name": "Minimal Premium",
        "palette": {"bg": "#090A0C", "primary": "#EAEAEA", "accent": "#CD9D79", "secondary": "#A6B2BB"},
        "typography_presets": ["whisper_defocus_word", "editorial_sans_serif_mix"],
        "particles": "none",
        "three_d_preferred": [],
    },
    "HIGH_ENERGY_CREATOR": {
        "name": "High-Energy Creator",
        "palette": {"bg": "#070303", "primary": "#FFFFFF", "accent": "#AB0723", "secondary": "#4B9DFB"},
        "typography_presets": ["hook_dual_slant", "kinetic_pyramid_stack", "occlusion_hero_word"],
        "particles": "digital_sparks",
        "three_d_preferred": ["kinetic_hook_burst"],
    },
    "DATA_AND_EDUCATION": {
        "name": "Data and Education",
        "palette": {"bg": "#060A29", "primary": "#F3F2F1", "accent": "#4B9DFB", "secondary": "#10B981"},
        "typography_presets": ["hud_callout_card", "editorial_sans_serif_mix", "kinetic_pyramid_stack"],
        "particles": "none",
        "three_d_preferred": ["animated_data_hud", "connected_workflow_nodes"],
    },
    "GOOGLE_EDITORIAL": {
        "name": "Google Editorial",
        "palette": {"bg": "#0B0D12", "primary": "#FAF7F2", "accent": "#FBBC04", "secondary": "#34D399"},
        "typography_presets": ["google_glass_pill", "google_serif_editorial"],
        "particles": "warm_bokeh_dust",
        "three_d_preferred": [],
    },
}


@dataclass
class CreativeProfile:
    id: str
    name: str
    palette: dict[str, str]
    typography_presets: list[str]
    particles: str
    three_d_preferred: list[str]


def choose_creative_profile(
    scenes: list[SemanticScene],
    video_analysis: dict[str, Any],
    requested_profile: str = "autonomous",
) -> CreativeProfile:
    if requested_profile != "autonomous" and requested_profile in PROFILES:
        p = PROFILES[requested_profile]
        return CreativeProfile(id=requested_profile, **p)

    # Autonomous selection from content & lighting
    full_blob = " ".join(s.text.lower() for s in scenes)
    if "google" in full_blob and ("stitch" in full_blob or "spark" in full_blob):
        p = PROFILES["GOOGLE_EDITORIAL"]
        return CreativeProfile(id="GOOGLE_EDITORIAL", **p)

    tech_count = sum(1 for s in scenes if s.semantic_type == "technical_concept")
    stat_count = sum(1 for s in scenes if s.semantic_type == "statistic")
    avg_intensity = sum(s.emotional_intensity for s in scenes) / max(1, len(scenes))
    lighting = video_analysis.get("lighting_style", "balanced")

    if tech_count >= 2:
        pid = "FUTURISTIC_TECHNOLOGY"
    elif stat_count >= 2:
        pid = "DATA_AND_EDUCATION"
    elif avg_intensity >= 0.78:
        pid = "HIGH_ENERGY_CREATOR"
    elif lighting == "dark_moody":
        pid = "CINEMATIC_EXPLAINER"
    else:
        pid = "EDITORIAL_TYPOGRAPHY"

    p = PROFILES[pid]
    return CreativeProfile(id=pid, **p)


def direct_scenes(
    scenes: list[SemanticScene],
    profile: CreativeProfile,
    video_analysis: dict[str, Any],
    intensity: str = "balanced",  # minimal, balanced, maximum
) -> list[dict[str, Any]]:
    """Produce per-scene creative direction decisions, respecting breathing room & face protection."""
    directed: list[dict[str, Any]] = []
    face_zone = video_analysis.get("protected_face_zone", {"x": 0.3, "y": 0.18, "w": 0.4, "h": 0.35})
    used_variants: set[str] = set()

    for idx, scene in enumerate(scenes):
        dur = max(0.4, scene.end - scene.start)
        is_hook = scene.semantic_type == "hook"
        is_climax = scene.semantic_type in {"controversial_statement", "statistic", "important_insight", "call_to_action"}

        # Selective pacing: leave occasional clean breathing moments on low-intensity explanations
        clean_breath = (
            intensity != "maximum"
            and not is_hook
            and not is_climax
            and scene.semantic_type == "explanation"
            and idx % 3 == 2
        )

        # Camera movement (Editor 3: snappy push-ins 1.00->1.15 & ease-out pull-backs 1.12->1.00)
        if is_hook:
            cam_move = "snappy_push_in"
            cam_zoom = [1.0, 1.14]
        elif is_climax:
            cam_move = "punch_in"
            cam_zoom = [1.04, 1.15]
        elif scene.semantic_type == "conclusion":
            cam_move = "ease_pull_out"
            cam_zoom = [1.12, 1.0]
        elif idx % 2 == 0:
            cam_move = "gentle_push"
            cam_zoom = [1.0, 1.08]
        else:
            cam_move = "gentle_pull"
            cam_zoom = [1.07, 1.0]

        # Typography preset selection (referencing Master Style Bible)
        if profile.id == "GOOGLE_EDITORIAL":
            typo_preset = "google_glass_pill" if idx % 2 == 0 else "google_serif_editorial"
        elif is_hook:
            typo_preset = "hook_dual_slant" if profile.id in {"HIGH_ENERGY_CREATOR", "EDITORIAL_TYPOGRAPHY"} else "kinetic_pyramid_stack"
        elif scene.semantic_type == "question":
            typo_preset = "editorial_sans_serif_mix"
        elif scene.semantic_type in {"statistic", "technical_concept"}:
            typo_preset = "hud_callout_card" if idx % 2 == 1 else "editorial_sans_serif_mix"
        elif clean_breath:
            typo_preset = "whisper_defocus_word"
        else:
            typo_preset = profile.typography_presets[idx % len(profile.typography_presets)]

        # 1-to-1 Content-Matched Non-Duplicated Multi-Photo / Multi-Asset 2D Scenes
        GOOGLE_POOL = [
            "google_ai_hook",
            "google_time_saver",
            "google_five_countdown",
            "pomelli_brand_card",
            "pomelli_link_to_post",
            "stitch_ui_builder",
            "stitch_wireframe_snap",
            "opal_workflow_nodes",
            "opal_automation_card",
            "spark_background_agent",
            "spark_focus_mode",
            "mixboard_moodboard",
            "mixboard_palette_swatches",
            "google_finale_lockup",
        ]
        FALLBACK_POOL = GOOGLE_POOL if profile.id == "GOOGLE_EDITORIAL" else [
            "polaroid_stack_deal",
            "format_carousel_orbit",
            "glass_browser_hero",
            "toolchart_brand_core",
            "sticker_burst",
            "websites_collapse",
            "drag_drop_portal",
            "prompt_wave_callout",
            "batch_pdf_grid",
            "pdf_paper_cascade",
            "green_check_cascade",
            "compression_squeeze",
            "waveform_photo_pair",
            "aspect_morph_frame",
            "ephemeral_cloud_vault",
            "link_shrink_pill",
            "json_data_matrix",
            "workflow_bento_duo",
            "multi_photo_implosion",
            "split_comparison_bars",
            "nle_timeline_strip",
            "split_photo_wipe",
            "cta_finale_lockup",
        ]
        visuals: list[dict[str, Any]] = []
        low_text = scene.text.lower()

        def pick_unique(preferred: str) -> str:
            if preferred not in used_variants:
                used_variants.add(preferred)
                return preferred
            for cand in FALLBACK_POOL:
                if cand not in used_variants:
                    used_variants.add(cand)
                    return cand
            return preferred

        if profile.id == "GOOGLE_EDITORIAL":
            if idx == len(scenes) - 1 or "has to offer" in low_text:
                chosen_var = "google_finale_lockup"
            elif "many tools" in low_text or "just 5" in low_text or "just five" in low_text:
                chosen_var = "google_five_countdown"
            elif "told you google" in low_text or "amazing free" in low_text:
                chosen_var = "google_ai_hook"
            elif "save you time" in low_text or "and money" in low_text:
                chosen_var = "google_time_saver"
            elif "here are 5" in low_text or "here are five" in low_text or "check out" in low_text:
                chosen_var = "google_five_countdown"
            elif "pomelli" in low_text or "family" in low_text:
                chosen_var = "pomelli_brand_card"
            elif "website link" in low_text or "paste your" in low_text:
                chosen_var = "pomelli_link_to_post"
            elif "social media" in low_text or "marketing ideas" in low_text or "for your brand" in low_text:
                chosen_var = "pomelli_social_cards"
            elif "stitch" in low_text or "app or website" in low_text:
                chosen_var = "stitch_ui_builder"
            elif "interface design" in low_text or "turn your idea" in low_text or "have in mind" in low_text:
                chosen_var = "stitch_wireframe_snap"
            elif "opal" in low_text or "op-ed" in low_text or "opath" in low_text:
                chosen_var = "opal_workflow_nodes"
            elif "complicated automations" in low_text or "build" in low_text or "workflow" in low_text:
                chosen_var = "opal_automation_card"
            elif "spark" in low_text or "personal ai assistant" in low_text:
                chosen_var = "spark_background_agent"
            elif "handle tasks" in low_text or "focus on other" in low_text:
                chosen_var = "spark_focus_mode"
            elif "mixboard" in low_text or "mixbook" in low_text or "generate images" in low_text:
                chosen_var = "mixboard_moodboard"
            elif "mood board" in low_text or "experiment with" in low_text or "in one place" in low_text:
                chosen_var = "mixboard_palette_swatches"
            else:
                chosen_var = "google_ai_hook"
        elif idx == len(scenes) - 1 or "has to offer" in low_text:
            chosen_var = pick_unique("google_finale_lockup" if "google" in low_text or profile.id == "GOOGLE_EDITORIAL" else "cta_finale_lockup")
        elif "told you google" in low_text or "amazing free ai" in low_text:
            chosen_var = pick_unique("google_ai_hook")
        elif "save you time" in low_text or "and money" in low_text:
            chosen_var = pick_unique("google_time_saver")
        elif "amazing free" in low_text:
            chosen_var = pick_unique("google_ai_hook")
        elif "here are 5" in low_text or "here are five" in low_text or "check out" in low_text:
            chosen_var = pick_unique("google_five_countdown")
        elif "family" in low_text or "pomelli" in low_text:
            chosen_var = pick_unique("pomelli_brand_card")
        elif "website link" in low_text or "marketing ideas" in low_text or "social media" in low_text or "for your brand" in low_text:
            chosen_var = pick_unique("pomelli_link_to_post")
        elif "stitch" in low_text or "app or website" in low_text:
            chosen_var = pick_unique("stitch_ui_builder")
        elif "interface design" in low_text or "turn your idea" in low_text or "have in mind" in low_text:
            chosen_var = pick_unique("stitch_wireframe_snap")
        elif "opath" in low_text or "op-ed" in low_text or "opal" in low_text:
            chosen_var = pick_unique("opal_workflow_nodes")
        elif "complicated automations" in low_text or "build a workflow" in low_text or "workflow for you" in low_text:
            chosen_var = pick_unique("opal_automation_card")
        elif "spark" in low_text or "personal ai assistant" in low_text:
            chosen_var = pick_unique("spark_background_agent")
        elif "handle tasks" in low_text or "focus on other" in low_text:
            chosen_var = pick_unique("spark_focus_mode")
        elif "mixbook" in low_text or "mixboard" in low_text or "generate images" in low_text:
            chosen_var = pick_unique("mixboard_moodboard")
        elif "mood board" in low_text or "experiment with" in low_text or "in one place" in low_text:
            chosen_var = pick_unique("mixboard_palette_swatches")
        elif "many tools" in low_text or "just 5" in low_text or "just five" in low_text:
            chosen_var = pick_unique("google_five_countdown")
        elif "one website" in low_text or "imagine having" in low_text:
            chosen_var = pick_unique("polaroid_stack_deal")
        elif "everything you need" in low_text or "your file" in low_text:
            chosen_var = pick_unique("format_carousel_orbit")
        elif "sounds crazy" in low_text:
            chosen_var = pick_unique("glass_browser_hero")
        elif ("tool chart" in low_text or "toolchart" in low_text or "toolchat" in low_text) and "prompt" not in low_text:
            chosen_var = pick_unique("toolchart_brand_core")
        elif "need to know" in low_text:
            chosen_var = pick_unique("sticker_burst")
        elif "switching between" in low_text or "multiple websites" in low_text:
            chosen_var = pick_unique("websites_collapse")
        elif "simply upload" in low_text or "edit your files" in low_text:
            chosen_var = pick_unique("drag_drop_portal")
        elif "prompt it" in low_text or "want to do" in low_text:
            chosen_var = pick_unique("prompt_wave_callout")
        elif "multiple pdf" in low_text:
            chosen_var = pick_unique("batch_pdf_grid")
        elif "specific pages" in low_text or "remove" in low_text:
            chosen_var = pick_unique("pdf_paper_cascade")
        elif "all at once" in low_text:
            chosen_var = pick_unique("green_check_cascade")
        elif "that's not all" in low_text:
            chosen_var = pick_unique("split_comparison_bars")
        elif "compress" in low_text or "merge" in low_text or "trim" in low_text:
            chosen_var = pick_unique("compression_squeeze")
        elif "convert" in low_text or "audio" in low_text or "images" in low_text:
            chosen_var = pick_unique("waveform_photo_pair")
        elif "videos" in low_text or "resize" in low_text:
            chosen_var = pick_unique("aspect_morph_frame")
        elif "temporary" in low_text or "extra features" in low_text:
            chosen_var = pick_unique("ephemeral_cloud_vault")
        elif "dummy data" in low_text:
            chosen_var = pick_unique("json_data_matrix")
        elif "url" in low_text or "storage" in low_text:
            chosen_var = pick_unique("link_shrink_pill")
        elif "all in one" in low_text or "workspace" in low_text:
            chosen_var = pick_unique("workflow_bento_duo")
        elif "five different" in low_text or "visiting" in low_text:
            chosen_var = pick_unique("multi_photo_implosion")
        elif "work with files" in low_text:
            chosen_var = pick_unique("nle_timeline_strip")
        else:
            chosen_var = pick_unique(FALLBACK_POOL[idx % len(FALLBACK_POOL)])

        visuals.append({"type": "ui_showcase", "variant": chosen_var, "placement": "upper_open"})

        if scene.semantic_type == "statistic":
            visuals.append({"type": "2d_infographic", "concept": "animated_data_hud", "values": scene.numbers, "placement": "lower_card"})

        if profile.particles != "none" and (is_hook or is_climax or idx % 2 == 0):
            visuals.append({"type": "particles", "style": profile.particles, "density": "low"})

        # Sound design
        sfx: list[str] = []
        if is_hook:
            sfx.append("sub_impact")
        elif is_climax:
            sfx.append("digital_accent")
        if idx > 0 and idx % 2 == 0 and not clean_breath:
            sfx.append("soft_whoosh")

        # Transition
        if idx == 0:
            transition = "none"
        elif scene.semantic_type in {"controversial_statement", "statistic"}:
            transition = "light_sweep"
        elif idx % 4 == 0:
            transition = "zoom_match_cut"
        else:
            transition = "clean_cut"

        directed.append({
            "scene_id": scene.scene_id,
            "start": round(scene.start, 3),
            "end": round(scene.end, 3),
            "duration": round(dur, 3),
            "type": scene.semantic_type,
            "spoken_content": scene.text,
            "creative_direction": profile.id.lower(),
            "clean_breathing_room": clean_breath,
            "camera": {
                "movement": cam_move,
                "zoom_range": cam_zoom,
            },
            "typography": {
                "preset": typo_preset,
                "text": scene.text,
                "emphasis": scene.emphasis_words,
                "words": scene.words,
                "anchor": "lower_chest_safe",
                "protected_face_zone": face_zone,
                "colors": profile.palette,
            },
            "visuals": visuals,
            "sound": {
                "effects": sfx,
            },
            "transition": transition,
        })

    return directed
