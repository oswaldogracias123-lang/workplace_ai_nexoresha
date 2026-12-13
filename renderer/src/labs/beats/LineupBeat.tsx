import React from 'react';
import { AbsoluteFill, Img, interpolate } from 'remotion';
import { BeatProps, C, EASE, FONT, FPS, exitOut, float, labs, pop, prog, sec } from '../system';

interface ToolCard {
  name: string;
  src: string;
  dx: number;
  cy: number;
  angle: number;
  rotateY: number;
  scale: number;
  zIndex: number;
  staggerOrder: number; // 0 = center, 1 = inner pair, 2 = outer pair
}

const TOOLS: ToolCard[] = [
  {
    name: 'Pomelli',
    src: labs('shot_pomelli_1.jpg'),
    dx: -346,
    cy: 186,
    angle: -14,
    rotateY: 16,
    scale: 0.93,
    zIndex: 3,
    staggerOrder: 2,
  },
  {
    name: 'Stitch',
    src: labs('shot_stitch_2.jpg'),
    dx: -175,
    cy: 160,
    angle: -7,
    rotateY: 8,
    scale: 0.99,
    zIndex: 4,
    staggerOrder: 1,
  },
  {
    name: 'Opal',
    src: labs('shot_opal_1.png'),
    dx: 0,
    cy: 146,
    angle: 0,
    rotateY: 0,
    scale: 1.06,
    zIndex: 5,
    staggerOrder: 0,
  },
  {
    name: 'Spark',
    src: labs('shot_spark_1.png'),
    dx: 175,
    cy: 160,
    angle: 7,
    rotateY: -8,
    scale: 0.99,
    zIndex: 4,
    staggerOrder: 1,
  },
  {
    name: 'Mixboard',
    src: labs('shot_mixboard_1.jpg'),
    dx: 346,
    cy: 186,
    angle: 14,
    rotateY: -16,
    scale: 0.93,
    zIndex: 3,
    staggerOrder: 2,
  },
];

const CARD_W = 194;
const CARD_H = 132;
const CENTER_X = 540;
const STAGGER_FRAMES = 3;

export const LineupBeat: React.FC<BeatProps> = ({ frame, start, end }) => {
  if (frame < sec(start) - 2 || frame > sec(end) + 2) {
    return null;
  }

  const out = exitOut(frame, end, 0.24);
  const exitLift = (1 - out) * -22;

  // Layer 1 (Back): Oversized translucent white "5" springing in right on "5" (6.59s)
  const fivePop = pop(frame, 6.59, { damping: 12, stiffness: 185, mass: 0.9 });
  const fiveScale = interpolate(fivePop, [0, 1], [0.58, 1]) * interpolate(out, [0, 1], [0.92, 1]);
  const fiveY = interpolate(fivePop, [0, 1], [34, 0]) + float(frame, 0.35, 0.2) + exitLift * 0.6;
  const fiveOpacity = Math.max(0, Math.min(1, fivePop)) * 0.22 * out;

  // Soft ambient halo behind the fan for depth separation
  const haloOpacity = prog(frame, 6.35, 6.85, EASE.out) * 0.2 * out;

  // Subtle specular sheen sweeping across the fanned cards (7.10s–7.75s)
  const sheenP = prog(frame, 7.1, 7.75, EASE.inOut);

  // Layer 3 (Front): Crisp tilted warm-yellow editorial tape badge "5 you need to try ↓" at 7.4s
  const handPop = pop(frame, 7.4, { damping: 14, stiffness: 185, mass: 0.78 });
  const handY = interpolate(handPop, [0, 1], [18, 0]) + float(frame, 0.3, 2.4) + exitLift * 1.15;
  const handScale = interpolate(handPop, [0, 1], [0.84, 1]);
  const handRot = interpolate(handPop, [0, 1], [-5.2, -2.2]);
  const handOpacity = prog(frame, 7.38, 7.54, EASE.out) * out;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Top Stage container (y: 35–365, keeping face y: 380–860 completely clear) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 370,
          perspective: 1200,
          perspectiveOrigin: '540px 180px',
        }}
      >
        {/* Subtle depth halo behind the editorial "5" */}
        <div
          style={{
            position: 'absolute',
            left: CENTER_X - 240,
            top: 40,
            width: 480,
            height: 240,
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)',
            opacity: haloOpacity,
            transform: `translateY(${exitLift * 0.5}px)`,
          }}
        />

        {/* LAYER 1 (Back): Oversized translucent white editorial "5" */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 42,
            textAlign: 'center',
            fontFamily: FONT.display,
            fontSize: 240,
            fontWeight: 800,
            lineHeight: 0.85,
            letterSpacing: '-0.06em',
            color: C.white,
            opacity: fiveOpacity,
            transform: `translate3d(0, ${fiveY}px, 0) scale(${fiveScale})`,
            transformOrigin: 'center center',
            textShadow: '0 12px 36px rgba(10, 14, 24, 0.22)',
            zIndex: 1,
          }}
        >
          5
        </div>

        {/* LAYER 2 (Mid): 5 Real Tool Screenshots fanning out in a curved 3D editorial arc */}
        {TOOLS.map((tool, i) => {
          // Staggered 3-frame spring delays radiating smoothly from center
          const delaySec = (tool.staggerOrder * STAGGER_FRAMES) / FPS;
          const cardStart = 6.46 + delaySec;
          const cardPop = pop(frame, cardStart, {
            damping: 13.5,
            stiffness: 165,
            mass: 0.85,
          });
          const cardAlpha = prog(frame, cardStart, cardStart + 0.14, EASE.out) * out;

          // Fan out from center stack to curved arc position
          const curX = interpolate(cardPop, [0, 1], [0, tool.dx]);
          const curY =
            interpolate(cardPop, [0, 1], [170, tool.cy]) +
            float(frame, 0.55, i * 1.15) +
            exitLift * (0.9 + tool.staggerOrder * 0.12);
          const curAngle = interpolate(cardPop, [0, 1], [0, tool.angle]);
          const curRotateY = interpolate(cardPop, [0, 1], [0, tool.rotateY]);
          const curScale =
            interpolate(cardPop, [0, 1], [0.72, tool.scale]) *
            interpolate(out, [0, 1], [0.9, 1]);

          // Pill label settles right after its card
          const pillPop = pop(frame, cardStart + 0.08, {
            damping: 15,
            stiffness: 190,
            mass: 0.7,
          });
          const pillY = interpolate(pillPop, [0, 1], [8, 0]);
          const pillAlpha = prog(frame, cardStart + 0.06, cardStart + 0.2, EASE.out) * out;

          // Staggered sheen offset across the arc
          const localSheen = interpolate(sheenP, [i * 0.12, i * 0.12 + 0.45], [-120, 260], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          return (
            <div
              key={tool.name}
              style={{
                position: 'absolute',
                left: CENTER_X - CARD_W / 2,
                top: 0,
                width: CARD_W,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                zIndex: tool.zIndex,
                opacity: cardAlpha,
                transform: `translate3d(${curX}px, ${curY - CARD_H / 2}px, 0) rotateZ(${curAngle}deg) rotateY(${curRotateY}deg) scale(${curScale})`,
                transformOrigin: 'center center',
              }}
            >
              {/* Clean borderless real screenshot card */}
              <div
                style={{
                  position: 'relative',
                  width: CARD_W,
                  height: CARD_H,
                  borderRadius: 18,
                  overflow: 'hidden',
                  boxShadow:
                    '0 18px 36px rgba(10, 14, 24, 0.42), 0 4px 12px rgba(10, 14, 24, 0.22)',
                  backgroundColor: '#0E1117',
                }}
              >
                <Img
                  src={tool.src}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                {/* Subtle glass specular sweep */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.24) 50%, rgba(255,255,255,0) 65%)',
                    transform: `translateX(${localSheen}px)`,
                    pointerEvents: 'none',
                  }}
                />
              </div>

              {/* Tiny clean white pill label underneath */}
              <div
                style={{
                  marginTop: 8,
                  padding: '4px 13px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 255, 255, 0.96)',
                  color: C.ink,
                  fontFamily: FONT.display,
                  fontSize: 15,
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: '-0.01em',
                  boxShadow: '0 6px 16px rgba(10, 14, 24, 0.25)',
                  opacity: pillAlpha,
                  transform: `translateY(${pillY}px)`,
                  whiteSpace: 'nowrap',
                }}
              >
                {tool.name}
              </div>
            </div>
          );
        })}

        {/* LAYER 3 (Front): Crisp tilted yellow editorial tape badge "5 you need to try ↓" (strictly y <= 325) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 264,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 10,
            opacity: handOpacity,
            transform: `translate3d(0, ${handY}px, 0) rotate(${handRot}deg) scale(${handScale})`,
          }}
        >
          <div
            style={{
              background: '#FBBC04',
              color: '#111318',
              fontFamily: FONT.hand,
              fontSize: 40,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: '0.01em',
              padding: '4px 18px',
              borderRadius: 12,
              boxShadow: '0 10px 24px rgba(0,0,0,0.28)',
              whiteSpace: 'nowrap',
            }}
          >
            5 you need to try ↓
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
