# VIRALFRAME AI — Master Style Bible
### Synthesized Visual DNA from 6 Pinterest Creative References

---

## 1. Core Creative Philosophy (What Unites All 6 References)

Across all 6 references (`reference_01` through `reference_06`), **zero** videos use generic bottom-bar karaoke subtitles. Instead, every single frame treats typography and graphics as **intentional editorial art direction** integrated into the physical space of the talking-head shot:

1. **Strict Face Protection Zone:** The speaker's face, eyes, and mouth occupy the upper 25%–52% of the 9:16 frame and are **100% protected**. Typography and graphics NEVER cover the face.
2. **Chest / Lower-Third Editorial Anchor (y = 48%–78%):** Primary kinetic typography sits over the speaker's torso/desk/microphone area, where dark clothing or controlled depth provides high contrast.
3. **Scale Hierarchy & Mixed-Font Contrast:** Every strong phrase uses **2 to 3 distinct visual weights/scales** — never uniform font size:
   - *Hero Keyword Scale:* 1.6× to 2.5× larger than supporting words (`"viral"`, `"Fail"`, `"create."`, `"7 HOOKS"`).
   - *Mixed Typeface Pairing (Ref 04):* Bold geometric sans-serif (`Montserrat` / `Inter` / `Space Grotesk`) paired with an **italic editorial serif** (`Playfair Display Italic` / `Instrument Serif`) for emotional or parenthetical contrast.
   - *Ultra-Tight Leading:* Line height `0.82`–`0.92` for stacked word blocks (Ref 03 & Ref 06) so the block reads as one cohesive graphic sculpture.
4. **Restrained Accent Colour Discipline:** 85% crisp white/warm-ivory (`#F3F2F1`, `#DAD5C8`), 15% single high-saturation semantic accent:
   - **Crimson / Coral Red** (`#E03A3E`, `#AB0723`) for urgency, warnings, negative hooks (`"TURN 1 IDEA"`, `"Fail"`).
   - **Electric Cyan / Cobalt** (`#4B9DFB`, `#00E5FF`) for tech, AI, future, action (`"abroad"`).
   - **Warm Amber / Gold** (`#D0AD3E`, `#CD9D79`) for authority, cinema highlights.
5. **HUD Callout & Micro-Geometry (Ref 04, Ref 03):** Crisp 1.5px hairline rules with circular target nodes (`o───`), dot-bullet accents, and subtle lens/glow orbs add editorial polish without clutter.
6. **Depth & Occlusion Layering (Ref 05):** Oversized background/hero words can sit *behind* the subject or foreground mic/desk silhouette when subject segmentation is active, creating true 3D spatial depth.

---

## 2. Reusable Animation & Motion Presets Derived from the Bible

| Preset ID | Inspired By | Behaviour | Easing |
|---|---|---|---|
| `kinetic_pyramid_stack` | Ref 03, Ref 06 | Words stack vertically with tight `0.85` leading; final punchline word scales `1.65×` with overshoot | `cubic-bezier(0.22, 1.28, 0.36, 1)` |
| `editorial_sans_serif_mix` | Ref 04 | Bold geometric sans + italic serif sub-phrase + animated `o───` HUD hairline rule | `power3.out` |
| `hook_dual_slant` | Ref 01 | Two-line staggered all-caps italic/bold hook; line 1 in accent crimson/cyan, line 2 in pure white with soft glow | `back.out(1.7)` |
| `occlusion_hero_word` | Ref 05 | Oversized hero keyword (180–240px) composited *behind* segmented foreground subject + tight sub-line in front | `expo.out` |
| `whisper_defocus_word` | Ref 02 | Single minimal lowercase word fading in from subtle Gaussian blur (`blur(10px) -> 0`) synced to gesture/pause | `sine.inOut` |
| `hud_callout_card` | Ref 04 + Tech | Frosted glassmorphic pill/card (`rgba(12,16,28,0.72)`) with `1px` luminous border and animated leader line | `power4.out` |

---

## 3. Colour & Grading Systems

- **Dark Cinema / Studio Tech (Ref 01, 02, 06):** Deep obsidian blacks (`#070303`–`#1B1815`), warm skin-tone preservation, subtle vignette, single crimson or cyan rim/accent.
- **Electric Editorial (Ref 04):** Cobalt/cyan highlights (`#1967D6`, `#4B9DFB`), crisp `#FFFFFF` type, clean shadow contrast.
- **Bright Authoritative (Ref 05):** Clean neutral studio (`#E3DDE5`), deep crimson (`#AB0723`) or slate accent, high-key clarity.

---

## 4. Pacing & Storytelling Rules

- **0.0s – 2.5s (Hook):** Immediate pattern interrupt — bold `hook_dual_slant` or `kinetic_pyramid_stack` + subtle camera push-in (`1.00 -> 1.07`) + clean sub-bass/digital impact SFX.
- **Body Explanations:** Alternate between clean breathing room (no clutter, just subtle reframing) and targeted visual moments (`editorial_sans_serif_mix`, 3D holographic concept, or animated diagram) on key insights/statistics.
- **Transitions:** Match-cut zoom, directional light sweep, or whip-blur synchronized with a `-18 dB` whoosh only at genuine topic shifts.
- **Closing:** Controlled camera pull-out + clean final takeaway statement + subtle fade/resolve.
