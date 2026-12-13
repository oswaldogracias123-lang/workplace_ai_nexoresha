import React from 'react';
import { AbsoluteFill, Img, interpolate } from 'remotion';
import { BeatProps, C, EASE, FONT, exitOut, float, labs, pop, prog, sec } from '../system';

/**
 * Beat 1 — HookBeat (0.05–2.08s)
 * Spoken: "What@0.05 if@0.31 I@0.52 told@0.61 you@0.84 Google@1.13 has@1.54 some@1.81"
 *
 * Face-safe top-stage editorial composition (strictly y: 30–360; face y: 380–860 untouched).
 * - Layer 1 (Back): Soft translucent Google-spectrum ambient glow + borderless shot_labs_hub.png at -3deg.
 * - Layer 2 (Mid): At 1.13s ("Google"), logo_google.svg + logo_google_labs.svg + editorial "Google Labs" headline.
 * - Layer 3 (Front): Hand-written Caveat annotation "hidden free AI tools" + animated curved SVG arrow.
 */
export const HookBeat: React.FC<BeatProps> = ({ frame, start, end }) => {
  if (frame < sec(start) - 1 || frame > sec(end) + 1) {
    return null;
  }

  // Master exit envelopes (staggered front -> mid -> back for crisp editorial peel-out)
  const exitBack = exitOut(frame, end, 0.28);
  const exitMid = exitOut(frame, end, 0.24);
  const exitFront = exitOut(frame, end, 0.20);

  // Layer 1 (Back): Ambient glow & floating Labs hub screenshot
  const glowIn = prog(frame, start, start + 0.55, EASE.out);
  const glowPulse = 0.92 + 0.08 * Math.sin((frame / 30) * 2.4);
  const shotSpring = pop(frame, start + 0.08, { damping: 16, stiffness: 125, mass: 0.9 });
  const shotY = interpolate(shotSpring, [0, 1], [34, 0]) + (1 - exitBack) * -18;
  const shotRot = interpolate(shotSpring, [0, 1], [-6.5, -3]);
  const shotScale = interpolate(shotSpring, [0, 1], [0.91, 1]) * interpolate(exitBack, [0, 1], [0.95, 1]);
  const backFloat = float(frame, 0.55, 0);

  // Layer 2 (Mid): Brand lockup & headline right on "Google" (1.13s)
  const googleLogoPop = pop(frame, 1.13, { damping: 13, stiffness: 195, mass: 0.75 });
  const labsLogoPop = pop(frame, 1.20, { damping: 13, stiffness: 195, mass: 0.75 });
  const headlinePop = pop(frame, 1.16, { damping: 14, stiffness: 165, mass: 0.85 });
  const midFloat = float(frame, 0.9, 1.4);

  // Layer 3 (Front): Hand-written annotation + animated curved SVG arrow
  const notePop = pop(frame, 1.34, { damping: 15, stiffness: 160, mass: 0.8 });
  const arrowShaftDraw = prog(frame, 1.38, 1.82, EASE.out);
  const arrowHeadDraw = prog(frame, 1.70, 1.90, EASE.out);
  const frontFloat = float(frame, 1.3, 2.7);

  const shaftLength = 210;
  const headLength = 48;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {/* ==================== LAYER 1 (BACK) ==================== */}
      {/* Soft translucent Google-spectrum ambient glow (y: 0–360) */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 0,
          width: 1000,
          height: 365,
          opacity: glowIn * exitBack * glowPulse,
          pointerEvents: 'none',
          background: [
            `radial-gradient(ellipse 36% 65% at 72% 48%, ${C.blue}48 0%, transparent 72%)`,
            `radial-gradient(ellipse 30% 60% at 32% 46%, ${C.violet}3A 0%, transparent 70%)`,
            `radial-gradient(ellipse 24% 50% at 54% 28%, ${C.yellow}2C 0%, transparent 68%)`,
            `radial-gradient(ellipse 26% 52% at 84% 62%, ${C.green}30 0%, transparent 70%)`,
          ].join(', '),
          filter: 'blur(26px)',
          transform: `translateY(${backFloat * 0.5}px)`,
        }}
      />

      {/* Floating borderless Labs Hub screenshot at -3deg */}
      <div
        style={{
          position: 'absolute',
          left: 516,
          top: 62,
          width: 492,
          height: 258,
          opacity: Math.min(1, shotSpring * 1.35) * exitBack,
          transform: `translate3d(0, ${shotY + backFloat}px, 0) rotate(${shotRot}deg) scale(${shotScale})`,
          transformOrigin: 'center center',
          borderRadius: 22,
          overflow: 'hidden',
          boxShadow: '0 28px 60px rgba(0, 0, 0, 0.44), 0 8px 22px rgba(0, 0, 0, 0.24)',
        }}
      >
        <Img
          src={labs('shot_labs_hub.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </div>

      {/* ==================== LAYER 2 (MID) ==================== */}
      {/* Light-mode editorial floating pill/ribbon with full-color Google + Labs logos & dark ink */}
      <div
        style={{
          position: 'absolute',
          left: 52,
          top: 94,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          padding: '16px 26px',
          borderRadius: 22,
          background: 'rgba(255, 253, 248, 0.96)',
          boxShadow: '0 14px 36px rgba(0,0,0,0.28)',
          opacity: Math.min(1, headlinePop * 1.35) * exitMid,
          transform: `translate3d(0, ${interpolate(headlinePop, [0, 1], [24, 0]) + midFloat + (1 - exitMid) * -14}px, 0) scale(${interpolate(
            headlinePop,
            [0, 1],
            [0.9, 1],
          )})`,
          transformOrigin: 'left center',
        }}
      >
        {/* Full-color Google G + Google Labs flask */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Img
            src={labs('logo_google.svg')}
            style={{
              width: 36,
              height: 36,
              display: 'block',
              opacity: Math.min(1, googleLogoPop * 1.4),
              transform: `translateY(${interpolate(googleLogoPop, [0, 1], [12, 0])}px) scale(${interpolate(
                googleLogoPop,
                [0, 1],
                [0.72, 1],
              )})`,
            }}
          />

          <div
            style={{
              width: 1.5,
              height: 26,
              backgroundColor: 'rgba(17, 19, 24, 0.16)',
              opacity: Math.min(1, labsLogoPop),
              transform: `scaleY(${labsLogoPop})`,
            }}
          />

          <Img
            src={labs('logo_google_labs.svg')}
            style={{
              width: 38,
              height: 38,
              display: 'block',
              opacity: Math.min(1, labsLogoPop * 1.4),
              transform: `translateY(${interpolate(labsLogoPop, [0, 1], [12, 0])}px) scale(${interpolate(
                labsLogoPop,
                [0, 1],
                [0.72, 1],
              )}) rotate(${interpolate(labsLogoPop, [0, 1], [-12, 0])}deg)`,
            }}
          />
        </div>

        {/* Bold dark-ink editorial headline "Google Labs" */}
        <div
          style={{
            fontFamily: FONT.display,
            fontWeight: 800,
            fontSize: 48,
            lineHeight: 1.0,
            letterSpacing: '-0.03em',
            color: '#111318',
            whiteSpace: 'nowrap',
          }}
        >
          Google Labs
        </div>
      </div>

      {/* ==================== LAYER 3 (FRONT) ==================== */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 214,
          width: 480,
          height: 112,
          opacity: exitFront,
          transform: `translate3d(0, ${frontFloat + (1 - exitFront) * -12}px, 0)`,
        }}
      >
        {/* Crisp tilted warm-yellow editorial highlighter tape */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 22,
            display: 'inline-block',
            background: '#FBBC04',
            color: '#111318',
            padding: '4px 16px',
            borderRadius: 10,
            boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
            fontFamily: FONT.hand,
            fontWeight: 700,
            fontSize: 38,
            lineHeight: 1.08,
            letterSpacing: '0.01em',
            whiteSpace: 'nowrap',
            opacity: Math.min(1, notePop * 1.4),
            transform: `translateY(${interpolate(notePop, [0, 1], [16, 0])}px) rotate(${interpolate(
              notePop,
              [0, 1],
              [-7, -3.2],
            )}deg) scale(${interpolate(notePop, [0, 1], [0.88, 1])})`,
            transformOrigin: 'left center',
          }}
        >
          hidden free AI tools
        </div>

        {/* Animated hand-drawn curved SVG arrow pointing toward shot_labs_hub.png */}
        <svg
          width="165"
          height="98"
          viewBox="0 0 175 98"
          fill="none"
          style={{
            position: 'absolute',
            left: 306,
            top: -4,
            overflow: 'visible',
            filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.45))',
          }}
        >
          <path
            d="M 10 74 C 54 88, 114 68, 156 20"
            stroke={C.yellow}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={shaftLength}
            strokeDashoffset={shaftLength * (1 - arrowShaftDraw)}
            opacity={arrowShaftDraw > 0.01 ? 1 : 0}
          />
          <path
            d="M 136 22 L 158 18 L 154 40"
            stroke={C.yellow}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={headLength}
            strokeDashoffset={headLength * (1 - arrowHeadDraw)}
            opacity={arrowHeadDraw > 0.01 ? 1 : 0}
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export default HookBeat;
