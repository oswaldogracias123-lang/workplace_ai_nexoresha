import React from 'react';
import { AbsoluteFill, Img, interpolate } from 'remotion';
import { BeatProps, C, EASE, exitOut, float, FONT, FPS, labs, pop, prog, sec } from '../system';

interface FanCard {
  file: string;
  dx: number;
  dy: number;
  rot: number;
  scale: number;
  zIndex: number;
  atSec: number;
  floatDepth: number;
  floatSeed: number;
}

const FAN_CARDS: FanCard[] = [
  {
    file: 'shot_pomelli_1.jpg',
    dx: -336,
    dy: 28,
    rot: -10.5,
    scale: 0.87,
    zIndex: 1,
    atSec: 42.66,
    floatDepth: 0.65,
    floatSeed: 0.4,
  },
  {
    file: 'shot_stitch_2.jpg',
    dx: -172,
    dy: 11,
    rot: -5.2,
    scale: 0.94,
    zIndex: 2,
    atSec: 42.42,
    floatDepth: 0.8,
    floatSeed: 1.7,
  },
  {
    file: 'shot_opal_1.png',
    dx: 0,
    dy: 0,
    rot: 0,
    scale: 1,
    zIndex: 3,
    atSec: 42.22,
    floatDepth: 0.95,
    floatSeed: 3.1,
  },
  {
    file: 'shot_spark_1.png',
    dx: 172,
    dy: 11,
    rot: 5.2,
    scale: 0.94,
    zIndex: 2,
    atSec: 42.48,
    floatDepth: 0.8,
    floatSeed: 4.4,
  },
  {
    file: 'shot_mixboard_2.jpg',
    dx: 336,
    dy: 28,
    rot: 10.5,
    scale: 0.87,
    zIndex: 1,
    atSec: 42.72,
    floatDepth: 0.65,
    floatSeed: 5.6,
  },
];

const CARD_W = 244;
const CARD_H = 150;

export const FinaleBeat: React.FC<BeatProps> = ({ frame, start, end }) => {
  if (frame < sec(start) - 1 || frame > sec(end) + 1) {
    return null;
  }

  const exit = exitOut(frame, end, 0.35);
  if (exit <= 0.001) {
    return null;
  }

  const t = frame / FPS;

  // Subtle fan bloom accent when speaker hits "5" (43.12s) and gentle settle when wordmark lands (43.89s)
  const fiveBloom = prog(frame, 43.1, 43.55, EASE.out);
  const fanRecede = prog(frame, 43.85, 44.22, EASE.out);

  // Layer 2 (Mid): Light-mode Google Keynote pill at 43.89s
  const pillSpring = pop(frame, 43.89, { damping: 14, stiffness: 175, mass: 0.8 });
  const logoSpring = pop(frame, 43.92, { damping: 13, stiffness: 190, mass: 0.75 });
  const titleOpacity = prog(frame, 43.89, 44.12, EASE.out);

  // Layer 2/3: 4-color Google accent underline sweep inside the Keynote pill (44.14s -> 44.68s)
  const underlineSweep = prog(frame, 44.14, 44.68, EASE.out);
  const underlineOpacity = prog(frame, 44.12, 44.26, EASE.out);

  // Layer 3 (Front): Warm-yellow editorial CTA ribbon "5 free tools · labs.google →" (44.40s)
  const ctaSpring = pop(frame, 44.4, { damping: 14, stiffness: 165, mass: 0.82 });
  const ctaOpacity = prog(frame, 44.38, 44.66, EASE.out);
  // Gentle pulse during the extended +2s outro (45.5–47.2s)
  const outroPulseEnv = prog(frame, 45.5, 45.8, EASE.out) * (1 - prog(frame, 46.95, 47.2, EASE.inOut));
  const ctaPulse = 1 + outroPulseEnv * Math.sin((t - 45.5) * Math.PI * 2.2) * 0.04;

  // Coordinated graceful exit motion
  const exitY = (1 - exit) * -18;
  const exitScale = 0.965 + 0.035 * exit;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        opacity: exit,
        transform: `translateY(${exitY}px) scale(${exitScale})`,
        transformOrigin: '540px 190px',
      }}
    >
      {/* Top Stage container strictly bounded above the face zone (y: 25–365) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 25,
          width: 1080,
          height: 340,
        }}
      >
        {/* LAYER 1 (BACK): Symmetrical overlapping fan of 5 real Google Labs screenshots */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 14,
            width: 1080,
            height: 210,
            transform: `translateY(${-fanRecede * 6}px)`,
          }}
        >
          {FAN_CARDS.map((card, idx) => {
            const p = pop(frame, card.atSec, { damping: 15, stiffness: 150, mass: 0.85 });
            const cardFade = prog(frame, card.atSec, card.atSec + 0.22, EASE.out);
            if (cardFade <= 0.001) return null;

            const spreadMult = 1 + fiveBloom * 0.045;
            const x = interpolate(p, [0, 1], [0, card.dx * spreadMult]);
            const y =
              interpolate(p, [0, 1], [28, card.dy]) +
              float(frame, card.floatDepth * 0.65, card.floatSeed);
            const rot = interpolate(p, [0, 1], [card.rot * 0.2, card.rot * spreadMult]);
            const sc = interpolate(p, [0, 1], [0.74, card.scale]);
            const depthOpacity = cardFade * (1 - fanRecede * (idx === 2 ? 0.08 : 0.14));

            return (
              <div
                key={card.file}
                style={{
                  position: 'absolute',
                  left: 540 - CARD_W / 2,
                  top: 6,
                  width: CARD_W,
                  height: CARD_H,
                  borderRadius: 14,
                  overflow: 'hidden',
                  zIndex: card.zIndex,
                  opacity: depthOpacity,
                  transform: `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${sc})`,
                  transformOrigin: 'center bottom',
                  boxShadow:
                    '0 18px 42px rgba(0, 0, 0, 0.44), 0 4px 12px rgba(0, 0, 0, 0.28)',
                }}
              >
                <Img
                  src={labs(card.file)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                {/* Subtle bottom-to-top vignette sheen for crisp foreground typography contrast */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 48%, rgba(10,12,18,0.28) 100%)',
                    pointerEvents: 'none',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* LAYER 2 (MID): Light-mode Google Keynote pill with full-color logo, dark ink wordmark & 4-color underline */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 158,
            width: 1080,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 10,
            opacity: titleOpacity,
            transform: `translateY(${
              interpolate(pillSpring, [0, 1], [24, 0]) + float(frame, 0.35, 2.2)
            }px) scale(${interpolate(pillSpring, [0, 1], [0.88, 1])})`,
          }}
        >
          <div
            style={{
              background: 'rgba(255, 253, 248, 0.96)',
              borderRadius: 26,
              padding: '14px 32px',
              boxShadow: '0 18px 42px rgba(0,0,0,0.32)',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 50,
                  height: 50,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${interpolate(logoSpring, [0, 1], [0.68, 1])})`,
                }}
              >
                <Img
                  src={labs('logo_google.svg')}
                  style={{
                    width: 48,
                    height: 48,
                    display: 'block',
                  }}
                />
              </div>

              <div
                style={{
                  fontFamily: FONT.display,
                  fontWeight: 800,
                  fontSize: 56,
                  lineHeight: 1.02,
                  letterSpacing: '-0.028em',
                  color: '#111318',
                  whiteSpace: 'nowrap',
                }}
              >
                Google Labs
              </div>
            </div>

            {/* Animated 4-color Google accent underline sweeping inside the Keynote pill */}
            <svg
              width={388}
              height={10}
              viewBox="0 0 388 10"
              fill="none"
              style={{
                display: 'block',
                opacity: underlineOpacity,
                overflow: 'visible',
              }}
            >
              <defs>
                <clipPath id="finale-underline-sweep">
                  <rect x={0} y={-4} width={388 * underlineSweep} height={18} />
                </clipPath>
              </defs>
              <g clipPath="url(#finale-underline-sweep)" strokeLinecap="round">
                <path d="M 4 6.5 Q 50 3.2 98 4.2" stroke={C.blue} strokeWidth={5} />
                <path d="M 102 4.2 Q 148 3.0 194 4.0" stroke={C.red} strokeWidth={5} />
                <path d="M 198 4.0 Q 244 3.2 290 4.4" stroke={C.yellow} strokeWidth={5} />
                <path d="M 294 4.4 Q 340 5.4 384 6.5" stroke={C.green} strokeWidth={5} />
              </g>
            </svg>
          </div>
        </div>

        {/* LAYER 3 (FRONT): Warm-yellow editorial CTA ribbon "5 free tools · labs.google →" */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 274,
            width: 1080,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 15,
            opacity: ctaOpacity,
            transform: `translateY(${
              interpolate(ctaSpring, [0, 1], [18, 0]) + float(frame, 0.28, 3.9)
            }px) scale(${interpolate(ctaSpring, [0, 1], [0.88, 1]) * ctaPulse})`,
          }}
        >
          <div
            style={{
              background: '#FBBC04',
              color: '#111318',
              fontFamily: FONT.hand,
              fontWeight: 700,
              fontSize: 38,
              lineHeight: 1.08,
              letterSpacing: '0.01em',
              padding: '6px 22px',
              borderRadius: 14,
              boxShadow: '0 12px 28px rgba(0,0,0,0.28)',
              whiteSpace: 'nowrap',
            }}
          >
            5 free tools · labs.google →
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export default FinaleBeat;
