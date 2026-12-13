import React from 'react';
import { AbsoluteFill, Img, interpolate } from 'remotion';
import { BeatProps, C, EASE, FONT, exitOut, float, labs, pop, prog, sec } from '../system';

/**
 * MixboardBeat — 34.80–42.16s (#5 · Mixboard)
 * Top Stage composition (y: 25–365). Face zone (y: 380–860) stays 100% clear.
 *
 * Phase 1 (34.80–36.00s): Oversized translucent "05" behind borderless shot_mixboard_1 + "#5 · Mixboard"
 * Phase 2 (36.00–39.20s): 3-card editorial pinboard fan (-6°, 0°, +6°) + floating white prompt pill
 * Phase 3 (39.20–42.16s): shot_mixboard_2 scales forward as centerpiece + shot_mixboard_4 peeks behind + "all in one canvas"
 */
export const MixboardBeat: React.FC<BeatProps> = ({ frame, start, end }) => {
  if (frame < sec(start) - 1 || frame > sec(end) + 1) {
    return null;
  }

  // Global exit envelope (smooth ease out at end of beat)
  const exit = exitOut(frame, end, 0.28);
  const exitY = (1 - exit) * -18;
  const exitScale = interpolate(exit, [0, 1], [0.96, 1]);

  // ── Phase 1 timings (34.80–36.00s: "And finally, Mixboard.") ──
  const numIn = pop(frame, 34.81, { damping: 16, stiffness: 140, mass: 0.9 });
  const numOut = 1 - prog(frame, 35.95, 36.32, EASE.inOut);
  const numOpacity = numIn * numOut * 0.26;

  const titleIn = pop(frame, 35.38, { damping: 14, stiffness: 180, mass: 0.75 });
  const titleOut = 1 - prog(frame, 35.95, 36.28, EASE.inOut);
  const titleStroke = prog(frame, 35.42, 35.85, EASE.out);

  // ── Card 1 (shot_mixboard_1.jpg): Hero in Phase 1 -> Left fan in Phase 2 -> Exits in Phase 3 ──
  const card1In = pop(frame, 34.98, { damping: 14, stiffness: 165, mass: 0.85 });
  const card1ToFan = prog(frame, 36.0, 36.55, EASE.inOut);
  const card1Out = 1 - prog(frame, 39.12, 39.58, EASE.inOut);

  const card1X = interpolate(card1ToFan, [0, 1], [595, 248]) - (1 - card1Out) * 110;
  const card1Y =
    interpolate(card1In, [0, 1], [238, 198]) +
    interpolate(card1ToFan, [0, 1], [0, 4]) +
    float(frame, 0.65, 1.1);
  const card1Scale =
    interpolate(card1In, [0, 1], [0.84, 1.0]) *
    interpolate(card1ToFan, [0, 1], [1.0, 0.87]) *
    interpolate(card1Out, [0, 1], [0.88, 1]);
  const card1RotZ = interpolate(card1ToFan, [0, 1], [-2.2, -6]) - (1 - card1Out) * 5;
  const card1RotY = interpolate(card1ToFan, [0, 1], [0, 9]);
  const card1Opacity = Math.min(1, card1In * 1.4) * card1Out;

  // ── Card 2 (shot_mixboard_2.jpg): Center fan in Phase 2 -> Centerpiece canvas in Phase 3 ──
  const card2In = pop(frame, 36.36, { damping: 14, stiffness: 160, mass: 0.85 });
  const card2ToHero = prog(frame, 39.16, 39.78, EASE.inOut);
  const card2Drift = prog(frame, 39.78, end, EASE.out);

  const card2X = interpolate(card2ToHero, [0, 1], [540, 520]);
  const card2Y =
    interpolate(card2In, [0, 1], [242, 186]) +
    interpolate(card2ToHero, [0, 1], [0, 8]) +
    float(frame, 0.9, 2.3);
  const card2Scale =
    interpolate(card2In, [0, 1], [0.82, 0.94]) *
    interpolate(card2ToHero, [0, 1], [1.0, 1.14]) *
    (1 + card2Drift * 0.025);
  const card2RotZ = interpolate(card2ToHero, [0, 1], [0, -1.2]);
  const card2Opacity = Math.min(1, card2In * 1.5);

  // ── Card 3 (shot_mixboard_3.jpg): Right fan in Phase 2 -> Exits in Phase 3 ──
  const card3In = pop(frame, 37.14, { damping: 14, stiffness: 165, mass: 0.85 });
  const card3Out = 1 - prog(frame, 39.12, 39.58, EASE.inOut);

  const card3X = interpolate(card3In, [0, 1], [760, 832]) + (1 - card3Out) * 110;
  const card3Y = interpolate(card3In, [0, 1], [234, 202]) + float(frame, 0.75, 3.7);
  const card3Scale =
    interpolate(card3In, [0, 1], [0.8, 0.87]) * interpolate(card3Out, [0, 1], [0.88, 1]);
  const card3RotZ = interpolate(card3In, [0, 1], [1, 6]) + (1 - card3Out) * 5;
  const card3RotY = interpolate(card3In, [0, 1], [0, -9]);
  const card3Opacity = Math.min(1, card3In * 1.5) * card3Out;

  // ── Phase 2 Prompt Pill ("Create moodboard →") ──
  const pillIn = pop(frame, 37.78, { damping: 13, stiffness: 195, mass: 0.75 });
  const pillOut = 1 - prog(frame, 39.06, 39.38, EASE.inOut);
  const arrowNudge = prog(frame, 38.55, 38.88, EASE.back) * 4;
  const pillY = interpolate(pillIn, [0, 1], [340, 308]) + (1 - pillOut) * 14 + float(frame, 0.85, 5.0);
  const pillScale = interpolate(pillIn, [0, 1], [0.82, 1]) * interpolate(pillOut, [0, 1], [0.92, 1]);
  const pillOpacity = Math.min(1, pillIn * 1.6) * pillOut;

  // ── Phase 3 Background Parallax Card (shot_mixboard_4.png) ──
  const card4In = pop(frame, 39.52, { damping: 15, stiffness: 145, mass: 0.9 });
  const card4X = interpolate(card4In, [0, 1], [630, 742]);
  const card4Y = interpolate(card4In, [0, 1], [212, 180]) + float(frame, 0.45, 4.4);
  const card4Scale = interpolate(card4In, [0, 1], [0.78, 0.88]);
  const card4RotZ = interpolate(card4In, [0, 1], [1.5, 4.8]);
  const card4Opacity = Math.min(1, card4In * 1.5) * 0.96;

  // ── Phase 3 Handwritten Annotation ("all in one canvas") ──
  const noteIn = pop(frame, 40.72, { damping: 13, stiffness: 185, mass: 0.75 });
  const noteArrowDraw = prog(frame, 40.82, 41.28, EASE.out);
  const noteY = interpolate(noteIn, [0, 1], [148, 126]) + float(frame, 0.6, 6.2);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        opacity: exit,
        transform: `translateY(${exitY}px) scale(${exitScale})`,
        transformOrigin: '540px 195px',
      }}
    >
      {/* Top Stage container — strictly within y: 0–375, keeping face (y: 380–860) 100% clear */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 375,
          perspective: 1150,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* LAYER 1 (Background): Oversized translucent "05" in Phase 1 */}
        {numOpacity > 0.004 && (
          <div
            style={{
              position: 'absolute',
              left: 78,
              top: 34 + float(frame, 0.35, 0.4),
              fontFamily: FONT.display,
              fontWeight: 800,
              fontSize: 256,
              lineHeight: 0.88,
              letterSpacing: '-0.05em',
              color: C.white,
              opacity: numOpacity,
              transform: `scale(${interpolate(numIn, [0, 1], [0.84, 1]) * interpolate(numOut, [0, 1], [0.92, 1])})`,
              transformOrigin: 'left center',
              textShadow: '0 14px 36px rgba(0, 0, 0, 0.22)',
              zIndex: 1,
            }}
          >
            05
          </div>
        )}

        {/* LAYER 2A (Mid): Card 1 — shot_mixboard_1.jpg (Phase 1 hero -> Phase 2 left fan) */}
        {card1Opacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: card1X,
              top: card1Y,
              width: 420,
              height: 236,
              transform: `translate(-50%, -50%) scale(${card1Scale}) rotateY(${card1RotY}deg) rotateZ(${card1RotZ}deg)`,
              opacity: card1Opacity,
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: '0 24px 48px rgba(17, 19, 24, 0.28), 0 6px 16px rgba(17, 19, 24, 0.16)',
              zIndex: 2,
            }}
          >
            <Img
              src={labs('shot_mixboard_1.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        {/* LAYER 2B (Mid): Card 3 — shot_mixboard_3.jpg (Phase 2 right fan) */}
        {card3Opacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: card3X,
              top: card3Y,
              width: 420,
              height: 236,
              transform: `translate(-50%, -50%) scale(${card3Scale}) rotateY(${card3RotY}deg) rotateZ(${card3RotZ}deg)`,
              opacity: card3Opacity,
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: '0 24px 48px rgba(17, 19, 24, 0.28), 0 6px 16px rgba(17, 19, 24, 0.16)',
              zIndex: 3,
            }}
          >
            <Img
              src={labs('shot_mixboard_3.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        {/* LAYER 2C (Mid-Back): Card 4 — shot_mixboard_4.png (Phase 3 parallax peek behind centerpiece) */}
        {card4Opacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: card4X,
              top: card4Y,
              width: 440,
              height: 248,
              transform: `translate(-50%, -50%) scale(${card4Scale}) rotateZ(${card4RotZ}deg)`,
              opacity: card4Opacity,
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: '0 20px 42px rgba(17, 19, 24, 0.26), 0 4px 12px rgba(17, 19, 24, 0.14)',
              zIndex: 3,
            }}
          >
            <Img
              src={labs('shot_mixboard_4.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        {/* LAYER 2D (Centerpiece): Card 2 — shot_mixboard_2.jpg (Phase 2 center -> Phase 3 hero canvas) */}
        {card2Opacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: card2X,
              top: card2Y,
              width: 480,
              height: 270,
              transform: `translate(-50%, -50%) scale(${card2Scale}) rotateZ(${card2RotZ}deg)`,
              opacity: card2Opacity,
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: '0 28px 60px rgba(17, 19, 24, 0.34), 0 8px 20px rgba(17, 19, 24, 0.18)',
              zIndex: 5,
            }}
          >
            <Img
              src={labs('shot_mixboard_2.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        {/* LAYER 3A (Foreground): Phase 1 editorial paper-tape "#5 · Mixboard" + flourish */}
        {titleIn * titleOut > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: 104,
              top: 48 + interpolate(titleIn, [0, 1], [18, 0]) + float(frame, 0.55, 1.9),
              opacity: Math.min(1, titleIn * 1.5) * titleOut,
              transform: `rotate(-3deg) scale(${interpolate(titleIn, [0, 1], [0.88, 1])})`,
              transformOrigin: 'left center',
              zIndex: 6,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                backgroundColor: '#FFFDF8',
                color: '#111318',
                padding: '5px 16px',
                borderRadius: 12,
                boxShadow: '0 10px 24px rgba(0,0,0,0.26)',
                fontFamily: FONT.hand,
                fontWeight: 700,
                fontSize: 48,
                lineHeight: 1.05,
                whiteSpace: 'nowrap',
              }}
            >
              #5 · Mixboard
            </div>
            <svg width="248" height="20" viewBox="0 0 248 20" style={{ display: 'block', marginTop: 4 }}>
              <path
                d="M 6 12 Q 112 2, 240 10"
                fill="none"
                stroke={C.violet}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="244"
                strokeDashoffset={244 * (1 - titleStroke)}
                style={{ filter: 'drop-shadow(0 2px 6px rgba(161, 66, 244, 0.45))' }}
              />
            </svg>
          </div>
        )}

        {/* LAYER 3B (Foreground): Phase 2 clean white Mixboard-style prompt pill */}
        {pillOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: 540,
              top: pillY,
              transform: `translate(-50%, 0) scale(${pillScale})`,
              opacity: pillOpacity,
              backgroundColor: 'rgba(255, 255, 255, 0.97)',
              borderRadius: 999,
              padding: '11px 22px 11px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              boxShadow: '0 16px 36px rgba(17, 19, 24, 0.24), 0 3px 10px rgba(17, 19, 24, 0.12)',
              zIndex: 7,
            }}
          >
            {/* Subtle Mixboard sparkle glyph */}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
                fill={C.violet}
              />
            </svg>
            <span
              style={{
                fontFamily: FONT.display,
                fontWeight: 700,
                fontSize: 22,
                letterSpacing: '-0.015em',
                color: C.ink,
                whiteSpace: 'nowrap',
              }}
            >
              Create moodboard
            </span>
            <span
              style={{
                fontFamily: FONT.display,
                fontWeight: 800,
                fontSize: 22,
                color: C.violet,
                display: 'inline-block',
                transform: `translateX(${arrowNudge}px)`,
                lineHeight: 1,
              }}
            >
              →
            </span>
          </div>
        )}

        {/* LAYER 3C (Foreground): Phase 3 editorial paper-tape "all in one canvas" + curved pointer */}
        {noteIn > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: 36,
              top: noteY,
              opacity: Math.min(1, noteIn * 1.5),
              transform: `rotate(-4deg) scale(${interpolate(noteIn, [0, 1], [0.86, 1])})`,
              transformOrigin: 'left center',
              zIndex: 7,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                backgroundColor: '#F3E8FF',
                color: '#111318',
                padding: '5px 16px',
                borderRadius: 12,
                boxShadow: '0 10px 24px rgba(0,0,0,0.26)',
                fontFamily: FONT.hand,
                fontWeight: 700,
                fontSize: 42,
                lineHeight: 1.02,
              }}
            >
              all in one
              <br />
              canvas
            </div>
            <svg
              width="120"
              height="44"
              viewBox="0 0 120 44"
              style={{ display: 'block', marginLeft: 76, marginTop: -2 }}
            >
              <path
                d="M 8 34 Q 58 38, 106 12"
                fill="none"
                stroke={C.violet}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="115"
                strokeDashoffset={115 * (1 - noteArrowDraw)}
                style={{ filter: 'drop-shadow(0 2px 6px rgba(17, 19, 24, 0.35))' }}
              />
              <path
                d="M 94 9 L 108 11 L 100 23"
                fill="none"
                stroke={C.violet}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={noteArrowDraw > 0.72 ? (noteArrowDraw - 0.72) / 0.28 : 0}
                style={{ filter: 'drop-shadow(0 2px 6px rgba(17, 19, 24, 0.35))' }}
              />
            </svg>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
