/**
 * LABS DESIGN SYSTEM — IMG_4554 "5 Free Google AI Tools"
 * Shared by every beat component. Read .agents/rules/reel-design-rules.md first.
 *
 * Canvas: 1080 x 1920 @ 30fps. Footage is shown RAW (no grading) at scale 1.00–1.03.
 *
 * FACE-SAFE LAYOUT CONTRACT (px, canvas space)
 *   FACE (never cover):        x 250–800, y 380–860
 *   TOP STAGE (hero layer):    x 0–1080,  y 0–370   (may overlap hair, not eyes)
 *   SIDE WINGS (small accents):x 0–230 and 850–1080, y 380–1000
 *   CHEST STAGE (2nd layer):   x 0–1080,  y 960–1400
 *   CAPTION BAND (reserved):   y 1420–1720  (only LabsCaptions draws here)
 */
import { loadFont as loadBricolage } from '@remotion/google-fonts/BricolageGrotesque';
import { loadFont as loadCaveat } from '@remotion/google-fonts/Caveat';
import { Easing, interpolate, spring, staticFile } from 'remotion';

const bricolage = loadBricolage('normal', { weights: ['500', '700', '800'], subsets: ['latin'] });
const caveat = loadCaveat('normal', { weights: ['600', '700'], subsets: ['latin'] });

export const FONT = {
  display: bricolage.fontFamily, // headlines, captions (700/800)
  hand: caveat.fontFamily, // hand-written annotations, arrows labels
};

export const C = {
  white: '#FFFFFF',
  ink: '#111318',
  blue: '#4285F4',
  red: '#EA4335',
  yellow: '#FBBC04',
  green: '#34A853',
  violet: '#A142F4',
  cream: '#FFF8EC',
};

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const ZONES = {
  face: { x: 250, y: 380, w: 550, h: 480 },
  top: { x: 0, y: 0, w: 1080, h: 370 },
  wingL: { x: 0, y: 380, w: 230, h: 620 },
  wingR: { x: 850, y: 380, w: 230, h: 620 },
  chest: { x: 0, y: 960, w: 1080, h: 440 },
  caption: { x: 0, y: 1420, w: 1080, h: 300 },
};

/** Asset path helpers */
export const labs = (file: string) => staticFile(`assets/labs/${file}`);
export const icon = (file: string) => staticFile(`assets/icons/${file}`);
export const img = (file: string) => staticFile(`assets/images/${file}`);

/** Signature easings */
export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};

/** Seconds -> frames */
export const sec = (s: number) => Math.round(s * FPS);

/** Spring progress (0→1) starting at absolute-second `atSec` given the absolute frame. */
export const pop = (frame: number, atSec: number, cfg: { damping?: number; stiffness?: number; mass?: number } = {}) =>
  spring({ frame: frame - sec(atSec), fps: FPS, config: { damping: cfg.damping ?? 14, stiffness: cfg.stiffness ?? 170, mass: cfg.mass ?? 0.8 } });

/** Eased linear progress between two absolute seconds. */
export const prog = (frame: number, fromSec: number, toSec: number, ease = EASE.out) =>
  interpolate(frame, [sec(fromSec), sec(toSec)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

/** Exit envelope: 1 until (endSec - dur), then eases to 0 at endSec. */
export const exitOut = (frame: number, endSec: number, durSec = 0.25) =>
  1 - prog(frame, endSec - durSec, endSec, EASE.inOut);

/** Gentle idle float (px) for layered parallax. depth 0..1 */
export const float = (frame: number, depth = 1, seed = 0) => Math.sin((frame / FPS) * 2.2 + seed) * 6 * depth;

export interface BeatProps {
  /** absolute composition frame (useCurrentFrame() of the reel) */
  frame: number;
  start: number; // seconds
  end: number; // seconds
}
