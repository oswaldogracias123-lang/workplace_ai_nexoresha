# Reel Design Rules (PERMANENT — user mandated, 2026-12-12)

These rules apply to EVERY future reel rendered in this workspace.

## BANNED forever (never use again)
- Dark rounded "glass card" / bento panels with a coloured outline border (the `GlassBento` / `rgba(14,17,26,0.9)` + 2px coloured border style).
- Small framed photo thumbnails with a mono tag pill in the corner (`PhotoLayer` style, polaroid cards, "badge" captions like `02 · STITCH`).
- Rows of equal outlined tiles (the `01 02 03 04 05` countdown tile row, colour swatch tiles).
- White rounded-square logo "stickers" scattered at random tilts.
- Dark pill/box backgrounds behind captions.
- Any letterbox / black bar / dark solid band at the top or bottom of the frame.
- Stock photos that do not literally depict the thing being said (e.g. Netflix/random laptop photos for a Google tool).
- Re-using photos, panels or components from a previous reel.

## REQUIRED
- No colour grading on the talking-head footage (no CSS `filter`, no contrast/saturation changes).
- Minimal zoom: base scale 1.0, camera moves within 1.00–1.04 only. Never crop the face or head.
- Graphics must never cover the speaker's face (keep the face zone clear).
- Use the real product logo / real product screenshot for every named tool or brand.
- Graphics are multi-layer (background shape layer, mid content layer, foreground accent layer) with staggered, eased animation in and out.
- **Behind-Character Depth Compositing (MANDATORY for every reel)**: Always extract the foreground speaker/character matte from the video and sandwich the graphics layer behind the character:
  1. Layer 1 (Back): Original raw video
  2. Layer 2 (Mid): Panel / motion graphics (keep panel position consistent — never shift it out of place)
  3. Layer 3 (Foreground): Extracted character cutout (so the speaker's head/hair/shoulders naturally occlude the panel like pro video edits)
  4. Layer 4 (Top): Word-synced captions (always readable above everything)
- Each new reel gets a new visual identity (new fonts, colours, motion language) — never copy-paste the previous reel.
- Captions are word-synced to DTW word timestamps (no fixed frame offsets).
