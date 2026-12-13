import React from 'react';
import { Img, interpolate } from 'remotion';
import { BeatProps, C, EASE, FONT, FPS, W, exitOut, float, labs, pop, prog, sec } from '../system';

interface WorkspaceSlip {
  title: string;
  subtitle: string;
  atSec: number;
  accent: string;
  offsetX: number;
  tilt: number;
  seed: number;
  icon: 'mail' | 'doc' | 'cal';
}

const SLIPS: WorkspaceSlip[] = [
  {
    title: 'Inbox triaged',
    subtitle: 'Gmail · 12 prioritized',
    atSec: 31.2,
    accent: C.red,
    offsetX: 0,
    tilt: -0.9,
    seed: 0.4,
    icon: 'mail',
  },
  {
    title: 'Notes summarized',
    subtitle: 'Docs · 3 key actions',
    atSec: 31.7,
    accent: C.blue,
    offsetX: 16,
    tilt: 0.7,
    seed: 1.9,
    icon: 'doc',
  },
  {
    title: 'Calendar booked',
    subtitle: 'Calendar · Focus block set',
    atSec: 32.2,
    accent: C.yellow,
    offsetX: 6,
    tilt: -0.5,
    seed: 3.1,
    icon: 'cal',
  },
];

const SlipGlyph: React.FC<{ kind: WorkspaceSlip['icon']; color: string }> = ({ kind, color }) => {
  if (kind === 'mail') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="5" width="18" height="14" rx="3" stroke={color} strokeWidth="2.1" />
        <path d="M4.5 7.2L12 13L19.5 7.2" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'doc') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="4" y="3" width="16" height="18" rx="3" stroke={color} strokeWidth="2.1" />
        <path d="M8 9H16M8 13H16M8 17H12.5" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke={color} strokeWidth="2.1" />
      <path d="M8 3.2V6.5M16 3.2V6.5M3.5 10H20.5" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="12" cy="15" r="1.8" fill={color} />
    </svg>
  );
};

export const SparkBeat: React.FC<BeatProps> = ({ frame, start, end }) => {
  if (frame < sec(start) - 2 || frame > sec(end) + 2) {
    return null;
  }

  const t = frame / FPS;
  const exit = exitOut(frame, end, 0.28);
  if (exit <= 0.001) {
    return null;
  }

  // Phase 1 (28.18–30.80s): Hero screenshot, oversized "04", orbiting Spark star, hand label
  const numIn = pop(frame, 28.18, { damping: 16, stiffness: 130, mass: 0.9 });
  const shotIn = pop(frame, 28.23, { damping: 14, stiffness: 155, mass: 0.85 });
  const labelIn = pop(frame, 28.58, { damping: 14, stiffness: 170, mass: 0.75 });
  const starIn = pop(frame, 28.79, { damping: 11, stiffness: 195, mass: 0.7 });

  // Phase 2 (30.80–33.00s): Screenshot glides left to reveal 3 stacked Workspace slips
  const toPhase2 = prog(frame, 30.8, 31.35, EASE.out);

  // Phase 3 (33.00–34.80s): Slips exit, screenshot settles left, breathing status pill + hand note
  const slipsOut = prog(frame, 32.92, 33.28, EASE.inOut);
  const toPhase3 = prog(frame, 33.0, 33.48, EASE.inOut);
  const pillIn = pop(frame, 33.04, { damping: 15, stiffness: 150, mass: 0.85 });
  const focusNoteIn = pop(frame, 33.37, { damping: 13, stiffness: 165, mass: 0.75 });

  // Screenshot geometry (1215x684 -> 472x266, strictly inside Top Stage y: 25–365)
  const shotW = 472;
  const shotH = 266;
  const shotLeft = 304 - toPhase2 * 236 - toPhase3 * 12;
  const shotTop = 84;
  const shotScale = interpolate(shotIn, [0, 1], [0.86, 1]) * (1 - toPhase2 * 0.07 + toPhase3 * 0.02);
  const shotRotate = interpolate(shotIn, [0, 1], [2.4, -0.8]) - toPhase3 * 0.5;
  const shotFloatY = float(frame, 0.85, 1.1);

  // Orbiting Spark 4-color logo at screenshot top-right corner
  const orbitX = Math.cos(t * 2.2) * 8;
  const orbitY = Math.sin(t * 2.2) * 5.5;
  const starPulse = 1 + Math.sin(t * 3.4) * 0.07;
  const starRotate = Math.sin(t * 1.8) * 10;
  const starAnchorX = shotLeft + shotW * (1 - toPhase2 * 0.07 + toPhase3 * 0.02) - 24;
  const starAnchorY = shotTop - 22;

  // Oversized background "04"
  const numX = 148 - toPhase2 * 106 - toPhase3 * 10;
  const numFloatY = float(frame, 0.45, 0.2);

  // Phase 3 breathing pill + pulsing dot animation
  const pillBreath = 1 + Math.sin(t * 2.7) * 0.018;
  const pulsePhase = (t * 1.15) % 1;
  const rippleScale = interpolate(pulsePhase, [0, 1], [1, 2.5]);
  const rippleOpacity = interpolate(pulsePhase, [0, 0.25, 1], [0.55, 0.4, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: W,
        height: 370,
        pointerEvents: 'none',
        opacity: exit,
        transform: `translateY(${(1 - exit) * -22}px) scale(${0.97 + exit * 0.03})`,
        transformOrigin: '540px 180px',
      }}
    >
      {/* LAYER 1 (Background): Soft ambient aura + oversized translucent "04" */}
      <div
        style={{
          position: 'absolute',
          left: shotLeft - 36,
          top: 42,
          width: shotW + 72,
          height: 300,
          borderRadius: 999,
          background:
            'radial-gradient(ellipse at center, rgba(255,248,236,0.28) 0%, rgba(66,133,244,0.12) 48%, rgba(255,255,255,0) 74%)',
          opacity: shotIn * 0.9,
          transform: `translateY(${float(frame, 0.3, 2.4)}px)`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: numX,
          top: 24,
          fontFamily: FONT.display,
          fontWeight: 800,
          fontSize: 224,
          lineHeight: 0.88,
          letterSpacing: '-0.05em',
          color: 'rgba(255, 255, 255, 0.22)',
          textShadow: '0 10px 30px rgba(17, 19, 24, 0.16)',
          opacity: numIn,
          transform: `translateY(${interpolate(numIn, [0, 1], [28, 0]) + numFloatY}px) scale(${interpolate(
            numIn,
            [0, 1],
            [0.9, 1],
          )})`,
          userSelect: 'none',
        }}
      >
        04
      </div>

      {/* LAYER 2 (Mid Content): Floating borderless Spark product screenshot */}
      <div
        style={{
          position: 'absolute',
          left: shotLeft,
          top: shotTop,
          width: shotW,
          height: shotH,
          borderRadius: 20,
          overflow: 'hidden',
          backgroundColor: C.white,
          boxShadow:
            '0 22px 48px rgba(17, 19, 24, 0.26), 0 6px 16px rgba(17, 19, 24, 0.12)',
          opacity: shotIn,
          transformOrigin: 'left center',
          transform: `translateY(${interpolate(shotIn, [0, 1], [32, 0]) + shotFloatY}px) scale(${shotScale}) rotate(${shotRotate}deg)`,
        }}
      >
        <Img
          src={labs('shot_spark_1.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </div>

      {/* LAYER 3 (Foreground Accents): Editorial paper-tape pill + orbiting Spark 4c logo */}
      <div
        style={{
          position: 'absolute',
          left: shotLeft + 6,
          top: 20,
          backgroundColor: '#FFFDF8',
          color: '#111318',
          padding: '5px 16px',
          borderRadius: 12,
          boxShadow: '0 10px 24px rgba(0,0,0,0.26)',
          fontFamily: FONT.hand,
          fontWeight: 700,
          fontSize: 38,
          lineHeight: 1.05,
          opacity: labelIn,
          transform: `translateY(${interpolate(labelIn, [0, 1], [14, 0]) + float(frame, 0.4, 0.8)}px) rotate(-2.2deg)`,
          whiteSpace: 'nowrap',
        }}
      >
        #4 · Google Spark
      </div>

      <div
        style={{
          position: 'absolute',
          left: starAnchorX,
          top: starAnchorY,
          width: 60,
          height: 60,
          opacity: starIn,
          transform: `translate(${orbitX}px, ${orbitY + shotFloatY * 0.7}px) scale(${
            starIn * starPulse
          }) rotate(${starRotate}deg)`,
          filter: 'drop-shadow(0 8px 18px rgba(17, 19, 24, 0.24))',
        }}
      >
        <Img
          src={labs('logo_spark_4c.png')}
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        />
      </div>

      {/* PHASE 2 (30.80–33.00s): Multi-layer stack of 3 crisp white Workspace slips */}
      {slipsOut < 0.99 && (
        <div
          style={{
            position: 'absolute',
            left: 554,
            top: 78,
            width: 472,
            height: 274,
          }}
        >
          {SLIPS.map((slip, idx) => {
            const slipIn = pop(frame, slip.atSec, { damping: 14, stiffness: 180, mass: 0.78 });
            const checkDraw = prog(frame, slip.atSec + 0.16, slip.atSec + 0.46, EASE.out);
            const slipExit = prog(frame, 32.9 + idx * 0.06, 33.22 + idx * 0.06, EASE.inOut);
            const slipOpacity = slipIn * (1 - slipExit);

            if (slipOpacity <= 0.005) {
              return null;
            }

            const checkLength = 26;
            const dashOffset = checkLength * (1 - checkDraw);

            return (
              <div
                key={slip.title}
                style={{
                  position: 'absolute',
                  left: slip.offsetX,
                  top: idx * 88,
                  width: 444,
                  height: 76,
                  borderRadius: 18,
                  backgroundColor: C.white,
                  boxShadow:
                    '0 14px 32px rgba(17, 19, 24, 0.18), 0 3px 10px rgba(17, 19, 24, 0.09)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 18px',
                  boxSizing: 'border-box',
                  opacity: slipOpacity,
                  transform: `translate(${interpolate(slipIn, [0, 1], [54, 0]) + slipExit * 26}px, ${
                    interpolate(slipIn, [0, 1], [16, 0]) - slipExit * 14 + float(frame, 0.55 + idx * 0.12, slip.seed)
                  }px) scale(${interpolate(slipIn, [0, 1], [0.92, 1]) * (1 - slipExit * 0.05)}) rotate(${
                    slip.tilt
                  }deg)`,
                }}
              >
                {/* Left: Workspace icon + title/subtitle */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: 'rgba(17, 19, 24, 0.045)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <SlipGlyph kind={slip.icon} color={slip.accent} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span
                      style={{
                        fontFamily: FONT.display,
                        fontWeight: 700,
                        fontSize: 22,
                        lineHeight: 1.12,
                        color: C.ink,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {slip.title}
                    </span>
                    <span
                      style={{
                        fontFamily: FONT.display,
                        fontWeight: 500,
                        fontSize: 13.5,
                        lineHeight: 1.1,
                        color: 'rgba(17, 19, 24, 0.52)',
                      }}
                    >
                      {slip.subtitle}
                    </span>
                  </div>
                </div>

                {/* Right: Animated green SVG checkmark drawing itself */}
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 999,
                    backgroundColor: `rgba(52, 168, 83, ${0.13 * checkDraw})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transform: `scale(${0.85 + checkDraw * 0.15})`,
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5.5 12.6L10.1 17.1L18.8 7.6"
                      stroke={C.green}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={checkLength}
                      strokeDashoffset={dashOffset}
                    />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PHASE 3 (33.00–34.80s): Calm breathing "Spark is working..." pill + "you stay focused ✨" */}
      {pillIn > 0.005 && (
        <div
          style={{
            position: 'absolute',
            left: 552,
            top: 132,
            width: 470,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
          }}
        >
          {/* Breathing white status pill */}
          <div
            style={{
              height: 78,
              padding: '0 28px',
              borderRadius: 999,
              backgroundColor: C.white,
              boxShadow:
                '0 18px 42px rgba(17, 19, 24, 0.22), 0 4px 14px rgba(17, 19, 24, 0.10)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 15,
              opacity: pillIn,
              transform: `translateY(${interpolate(pillIn, [0, 1], [24, 0]) + float(frame, 0.65, 2.2)}px) scale(${
                interpolate(pillIn, [0, 1], [0.88, 1]) * pillBreath
              })`,
            }}
          >
            {/* Animated pulsing status dot */}
            <div
              style={{
                position: 'relative',
                width: 16,
                height: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: C.blue,
                  opacity: rippleOpacity,
                  transform: `scale(${rippleScale})`,
                }}
              />
              <div
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: 999,
                  backgroundColor: C.blue,
                  boxShadow: '0 0 8px rgba(66, 133, 244, 0.45)',
                }}
              />
            </div>

            {/* Real Spark 4-color glyph */}
            <Img
              src={labs('logo_spark_4c.png')}
              style={{
                width: 26,
                height: 26,
                objectFit: 'contain',
                display: 'block',
                transform: `rotate(${Math.sin(t * 2.4) * 8}deg)`,
              }}
            />

            {/* Status label */}
            <span
              style={{
                fontFamily: FONT.display,
                fontWeight: 700,
                fontSize: 27,
                lineHeight: 1,
                color: C.ink,
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
              }}
            >
              Spark is working
              <span style={{ opacity: 0.35 + 0.65 * Math.abs(Math.sin(t * 3.1)) }}>.</span>
              <span style={{ opacity: 0.35 + 0.65 * Math.abs(Math.sin(t * 3.1 - 0.7)) }}>.</span>
              <span style={{ opacity: 0.35 + 0.65 * Math.abs(Math.sin(t * 3.1 - 1.4)) }}>.</span>
            </span>
          </div>

          {/* Editorial paper-tape focus annotation */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              backgroundColor: '#E6F4EA',
              color: '#111318',
              padding: '5px 16px',
              borderRadius: 12,
              boxShadow: '0 10px 24px rgba(0,0,0,0.26)',
              fontFamily: FONT.hand,
              fontWeight: 700,
              fontSize: 40,
              lineHeight: 1.05,
              opacity: focusNoteIn,
              transform: `translateY(${
                interpolate(focusNoteIn, [0, 1], [16, 0]) + float(frame, 0.5, 4.1)
              }px) rotate(-1.8deg)`,
              whiteSpace: 'nowrap',
            }}
          >
            <span>you stay focused ✨</span>
            <Img
              src={labs('logo_gemini.svg')}
              style={{
                width: 24,
                height: 24,
                objectFit: 'contain',
                opacity: 0.95,
                transform: `scale(${0.92 + Math.sin(t * 3.0) * 0.1})`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
