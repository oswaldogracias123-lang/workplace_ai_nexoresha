import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate } from 'remotion';
import {
  BeatProps,
  C,
  EASE,
  FONT,
  exitOut,
  float,
  icon,
  labs,
  pop,
  prog,
  sec,
} from '../system';

const PROMPT_TEXT = 'Wellness mobile app UI...';
const FIGMA_BLUE = '#0D99FF';

/**
 * StitchBeat (14.68–21.04s)
 * Spoken:
 *   "Next@14.73 is@14.94 stitch.@15.29 Describe@15.73 the@16.21 app@16.29 or@16.46
 *    website@16.59 you@16.94 have@17.10 in@17.32 mind@17.49 and@17.72 it@17.81
 *    will@17.92 turn@18.14 your@18.43 idea@18.58 into@18.80 a@19.05 complete@19.07
 *    interface@19.88 design.@20.33"
 *
 * All visuals live strictly in Top Stage (y: 25–365). Face (y: 380–860) stays 100% clear.
 */
export const StitchBeat: React.FC<BeatProps> = ({ frame, start, end }) => {
  if (frame < sec(start) - 1 || frame > sec(end) + 1) {
    return null;
  }

  const beatExit = exitOut(frame, end, 0.28);

  // =========================================================================
  // PHASE 1 (14.68–15.75s): "Next is Stitch"
  // Oversized translucent "02" + floating shot_stitch_1 + circular logo + hand label
  // =========================================================================
  const p1Exit = 1 - prog(frame, 15.62, 15.92, EASE.inOut);
  const p1Show = p1Exit > 0.005;

  const numIn = pop(frame, 14.70, { damping: 16, stiffness: 150, mass: 0.9 });
  const shot1In = pop(frame, 14.95, { damping: 14, stiffness: 175, mass: 0.8 });
  const logoIn = pop(frame, 15.18, { damping: 12, stiffness: 210, mass: 0.75 });
  const labelIn = pop(frame, 15.12, { damping: 15, stiffness: 185, mass: 0.8 });
  const arrowDraw = prog(frame, 15.22, 15.62, EASE.out);

  const p1DriftOut = interpolate(p1Exit, [0, 1], [-28, 0]);

  // =========================================================================
  // PHASE 2 (15.75–18.45s): "Describe the app or website you have in mind"
  // White frosted prompt bar typing out character-by-character + SVG cursor clicking Generate
  // =========================================================================
  const p2In = pop(frame, 15.75, { damping: 15, stiffness: 175, mass: 0.82 });
  const p2Exit = 1 - prog(frame, 18.30, 18.56, EASE.inOut);
  const p2Visible = frame >= sec(15.70) && p2Exit > 0.005;

  // Typewriter synced to "the app or website you have in mind"
  const typeProgress = prog(frame, 15.92, 17.65, Easing.linear);
  const visibleChars = Math.floor(typeProgress * PROMPT_TEXT.length);
  const typedText = PROMPT_TEXT.slice(0, visibleChars);
  const caretOpacity =
    frame < sec(18.08)
      ? Math.sin((frame / 30) * Math.PI * 3.2) > -0.15
        ? 1
        : 0.15
      : 0;

  // Mouse cursor slides from bottom-right of Top Stage onto the blue "Generate" button
  const cursorEnter = prog(frame, 17.35, 17.52, EASE.out);
  const cursorMove = prog(frame, 17.42, 18.04, EASE.out);
  const cursorX = interpolate(cursorMove, [0, 1], [955, 862]);
  // Gentle curved arc in Y
  const cursorArcY = -Math.sin(cursorMove * Math.PI) * 26;
  const cursorY = interpolate(cursorMove, [0, 1], [326, 214]) + cursorArcY;

  // Click press at 18.08s ("turn" @ 18.14s)
  const clickDown = prog(frame, 18.06, 18.13, EASE.out);
  const clickUp = prog(frame, 18.13, 18.24, EASE.back);
  const clickAmount = clickDown * (1 - clickUp);
  const btnScale = 1 - clickAmount * 0.09;
  const cursorScale = 1 - clickAmount * 0.16;

  // Expanding blue ripple ring emitted on click
  const rippleProg = prog(frame, 18.09, 18.44, EASE.out);
  const rippleScale = interpolate(rippleProg, [0, 1], [0.85, 1.55]);
  const rippleOpacity = interpolate(rippleProg, [0, 0.2, 1], [0, 0.65, 0]);

  const p2NoteIn = pop(frame, 16.35, { damping: 16, stiffness: 165 });
  const p2SlideOut = interpolate(p2Exit, [0, 1], [-24, 0]);

  // =========================================================================
  // PHASE 3 (18.45–21.04s): "turn your idea into a complete interface design"
  // Staggered depth parallax of shot_stitch_2 & shot_stitch_3 + Figma selection bounding box
  // =========================================================================
  const p3Visible = frame >= sec(18.40);
  const cardFrontIn = pop(frame, 18.48, { damping: 13, stiffness: 165, mass: 0.85 });
  const cardBackIn = pop(frame, 18.64, { damping: 14, stiffness: 150, mass: 0.9 });

  // Figma blue selection bounding box + 4 corner resize handles snapping onto shot_stitch_2
  const figmaSnap = pop(frame, 19.12, { damping: 13, stiffness: 225, mass: 0.72 });
  const figmaBadgeIn = pop(frame, 19.62, { damping: 14, stiffness: 190, mass: 0.78 });

  const p3ExitY = interpolate(beatExit, [0, 1], [-26, 0]);
  const p3ExitScale = interpolate(beatExit, [0, 1], [0.94, 1]);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* ===================================================================
          PHASE 1: "Next is Stitch" (14.68–15.75s)
         =================================================================== */}
      {p1Show && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 370,
            opacity: p1Exit * beatExit,
            transform: `translateY(${p1DriftOut}px)`,
          }}
        >
          {/* Background shape layer: soft radial bloom + oversized translucent "02" */}
          <div
            style={{
              position: 'absolute',
              left: 340,
              top: 26,
              width: 560,
              height: 310,
              borderRadius: '50%',
              background:
                'radial-gradient(ellipse at center, rgba(66,133,244,0.22) 0%, rgba(161,66,244,0.10) 45%, rgba(255,255,255,0) 75%)',
              opacity: shot1In,
            }}
          />

          <div
            style={{
              position: 'absolute',
              left: 44,
              top: 24,
              fontFamily: FONT.display,
              fontWeight: 800,
              fontSize: 270,
              lineHeight: 0.85,
              letterSpacing: '-0.05em',
              color: 'rgba(255, 255, 255, 0.26)',
              textShadow: '0 14px 36px rgba(17, 19, 24, 0.22)',
              opacity: numIn,
              transform: `translateY(${interpolate(numIn, [0, 1], [34, 0]) + float(frame, 0.45, 0.2)}px) scale(${interpolate(numIn, [0, 1], [0.88, 1])})`,
            }}
          >
            02
          </div>

          {/* Mid content layer: crisp floating shot_stitch_1.png */}
          <div
            style={{
              position: 'absolute',
              left: 368,
              top: 56,
              width: 520,
              height: 273,
              borderRadius: 22,
              overflow: 'hidden',
              boxShadow: '0 24px 54px rgba(17, 19, 24, 0.30), 0 6px 16px rgba(17, 19, 24, 0.16)',
              opacity: shot1In,
              transform: `translateY(${interpolate(shot1In, [0, 1], [44, 0]) + float(frame, 0.85, 1.1)}px) scale(${interpolate(shot1In, [0, 1], [0.88, 1])}) rotate(${interpolate(shot1In, [0, 1], [4.5, -1.2])}deg)`,
            }}
          >
            <Img
              src={labs('shot_stitch_1.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </div>

          {/* Foreground accent layer: circular logo_stitch.png with soft shadow */}
          <div
            style={{
              position: 'absolute',
              left: 312,
              top: 240,
              width: 96,
              height: 96,
              borderRadius: '50%',
              overflow: 'hidden',
              boxShadow: '0 14px 32px rgba(17, 19, 24, 0.32), 0 2px 8px rgba(17, 19, 24, 0.18)',
              opacity: logoIn,
              transform: `translateY(${interpolate(logoIn, [0, 1], [28, 0]) + float(frame, 1.15, 2.4)}px) scale(${interpolate(logoIn, [0, 1], [0.5, 1])})`,
            }}
          >
            <Img
              src={labs('logo_stitch.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </div>

          {/* Editorial paper-tape label "#2 · Stitch" + animated curved pointer */}
          <div
            style={{
              position: 'absolute',
              left: 64,
              top: 254,
              zIndex: 2,
              backgroundColor: '#FFFDF8',
              padding: '5px 16px',
              borderRadius: 12,
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.26)',
              fontFamily: FONT.hand,
              fontWeight: 700,
              fontSize: 48,
              lineHeight: 1.05,
              color: '#111318',
              whiteSpace: 'nowrap',
              opacity: labelIn,
              transform: `translateY(${interpolate(labelIn, [0, 1], [20, 0]) + float(frame, 0.65, 3.1)}px) rotate(-2.5deg)`,
            }}
          >
            #2 · Stitch
          </div>

          <svg
            width={110}
            height={56}
            viewBox="0 0 110 56"
            style={{
              position: 'absolute',
              left: 232,
              top: 256,
              overflow: 'visible',
              filter: 'drop-shadow(0 3px 8px rgba(17,19,24,0.55))',
            }}
          >
            <path
              d="M 6 38 Q 46 12, 84 26"
              fill="none"
              stroke={C.white}
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeDasharray={96}
              strokeDashoffset={96 * (1 - arrowDraw)}
            />
            <path
              d="M 73 17 L 86 26 L 74 35"
              fill="none"
              stroke={C.white}
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={arrowDraw > 0.72 ? (arrowDraw - 0.72) / 0.28 : 0}
            />
          </svg>
        </div>
      )}

      {/* ===================================================================
          PHASE 2: "Describe the app or website you have in mind" (15.75–18.45s)
         =================================================================== */}
      {p2Visible && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 370,
            opacity: p2Exit * beatExit,
            transform: `translateY(${p2SlideOut}px) scale(${interpolate(p2Exit, [0, 1], [0.95, 1])})`,
          }}
        >
          {/* Background layer: soft ambient bloom behind prompt bar */}
          <div
            style={{
              position: 'absolute',
              left: 90,
              top: 105,
              width: 900,
              height: 195,
              borderRadius: '50%',
              background:
                'radial-gradient(ellipse at center, rgba(66,133,244,0.20) 0%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0) 78%)',
              opacity: p2In,
            }}
          />

          {/* Editorial paper-tape lead-in note above bar */}
          <div
            style={{
              position: 'absolute',
              left: 96,
              top: 78,
              backgroundColor: '#FFFDF8',
              padding: '5px 16px',
              borderRadius: 12,
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.26)',
              fontFamily: FONT.hand,
              fontWeight: 700,
              fontSize: 40,
              lineHeight: 1.05,
              color: '#111318',
              whiteSpace: 'nowrap',
              opacity: p2In,
              transform: `translateY(${interpolate(p2In, [0, 1], [16, 0]) + float(frame, 0.45, 0.5)}px) rotate(-1.5deg)`,
            }}
          >
            Describe it →
          </div>

          {/* Mid content layer: clean white frosted prompt bar */}
          <div
            style={{
              position: 'absolute',
              left: 78,
              top: 148,
              width: 924,
              height: 108,
              borderRadius: 999,
              background: 'rgba(255, 255, 255, 0.93)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              boxShadow:
                '0 22px 54px rgba(17, 19, 24, 0.24), 0 4px 14px rgba(17, 19, 24, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingLeft: 24,
              paddingRight: 18,
              boxSizing: 'border-box',
              opacity: p2In,
              transform: `translateY(${interpolate(p2In, [0, 1], [34, 0]) + float(frame, 0.55, 1.4)}px) scale(${interpolate(p2In, [0, 1], [0.92, 1])})`,
            }}
          >
            {/* Left: circular Stitch icon + typed prompt text */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  flexShrink: 0,
                  boxShadow: '0 6px 16px rgba(17, 19, 24, 0.18)',
                }}
              >
                <Img
                  src={labs('logo_stitch.png')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontFamily: FONT.display,
                  fontWeight: 700,
                  fontSize: 33,
                  letterSpacing: '-0.02em',
                  color: C.ink,
                  whiteSpace: 'nowrap',
                }}
              >
                <span>{typedText}</span>
                <span
                  style={{
                    display: 'inline-block',
                    width: 3.5,
                    height: 36,
                    marginLeft: 3,
                    borderRadius: 2,
                    background: C.blue,
                    opacity: caretOpacity,
                  }}
                />
              </div>
            </div>

            {/* Right: blue "Generate" button + click ripple */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              {rippleProg > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: -6,
                    borderRadius: 999,
                    border: `3px solid ${C.blue}`,
                    opacity: rippleOpacity,
                    transform: `scale(${rippleScale})`,
                  }}
                />
              )}

              <div
                style={{
                  background: C.blue,
                  color: C.white,
                  borderRadius: 999,
                  padding: '18px 32px',
                  fontFamily: FONT.display,
                  fontWeight: 800,
                  fontSize: 26,
                  letterSpacing: '-0.01em',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  boxShadow: '0 10px 24px rgba(66, 133, 244, 0.42)',
                  transform: `scale(${btnScale})`,
                }}
              >
                <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
                    fill={C.white}
                  />
                </svg>
                <span>Generate</span>
              </div>
            </div>
          </div>

          {/* Editorial paper-tape caption below bar */}
          <div
            style={{
              position: 'absolute',
              left: 108,
              top: 278,
              backgroundColor: '#FFFDF8',
              padding: '5px 16px',
              borderRadius: 12,
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.26)',
              fontFamily: FONT.hand,
              fontWeight: 700,
              fontSize: 36,
              lineHeight: 1.05,
              color: '#111318',
              whiteSpace: 'nowrap',
              opacity: p2NoteIn,
              transform: `translateY(${interpolate(p2NoteIn, [0, 1], [14, 0]) + float(frame, 0.4, 2.7)}px) rotate(-1deg)`,
            }}
          >
            idea → live UI in seconds
          </div>

          {/* Foreground accent layer: animated SVG mouse cursor clicking "Generate" */}
          {cursorEnter > 0 && (
            <div
              style={{
                position: 'absolute',
                left: cursorX,
                top: cursorY + float(frame, 0.35, 1.4),
                opacity: cursorEnter,
                transform: `scale(${cursorScale})`,
                transformOrigin: '4px 4px',
                filter: 'drop-shadow(0 8px 16px rgba(17, 19, 24, 0.38))',
              }}
            >
              <svg width={44} height={48} viewBox="0 0 44 48" fill="none">
                <path
                  d="M6 4L38 22.5L23.5 26.2L17.2 41L6 4Z"
                  fill={C.white}
                  stroke={C.ink}
                  strokeWidth={3.2}
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================
          PHASE 3: "turn your idea into a complete interface design" (18.45–21.04s)
         =================================================================== */}
      {p3Visible && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1080,
            height: 370,
            opacity: beatExit,
            transform: `translateY(${p3ExitY}px) scale(${p3ExitScale})`,
          }}
        >
          {/* Background depth layer: shot_stitch_3.jpg gliding out left in staggered parallax */}
          <div
            style={{
              position: 'absolute',
              left: 56,
              top: 76,
              width: 448,
              height: 252,
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: '0 20px 46px rgba(17, 19, 24, 0.28)',
              opacity: cardBackIn,
              transform: `translateX(${interpolate(cardBackIn, [0, 1], [150, 0])}px) translateY(${interpolate(cardBackIn, [0, 1], [24, 0]) + float(frame, 0.55, 0.7)}px) scale(${interpolate(cardBackIn, [0, 1], [0.84, 1])}) rotate(${interpolate(cardBackIn, [0, 1], [2, -2.4])}deg)`,
            }}
          >
            <Img
              src={labs('shot_stitch_3.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>

          {/* Mid content layer: shot_stitch_2.jpg hero UI canvas gliding out right + Figma selection box */}
          <div
            style={{
              position: 'absolute',
              left: 484,
              top: 58,
              width: 512,
              height: 288,
              opacity: cardFrontIn,
              transform: `translateX(${interpolate(cardFrontIn, [0, 1], [-120, 0])}px) translateY(${interpolate(cardFrontIn, [0, 1], [28, 0]) + float(frame, 1.0, 1.9)}px) scale(${interpolate(cardFrontIn, [0, 1], [0.86, 1])})`,
            }}
          >
            {/* The crisp UI screenshot */}
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow:
                  '0 28px 62px rgba(17, 19, 24, 0.36), 0 6px 18px rgba(17, 19, 24, 0.20)',
              }}
            >
              <Img
                src={labs('shot_stitch_2.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>

            {/* Foreground accent layer: Figma-style blue selection bounding box + 4 corner handles */}
            {figmaSnap > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  inset: -4,
                  border: `2.5px solid ${FIGMA_BLUE}`,
                  borderRadius: 4,
                  opacity: figmaSnap,
                  transform: `scale(${interpolate(figmaSnap, [0, 1], [1.1, 1])})`,
                  boxSizing: 'border-box',
                }}
              >
                {/* Figma frame name pill above top-left edge */}
                <div
                  style={{
                    position: 'absolute',
                    left: -2,
                    top: -34,
                    backgroundColor: FIGMA_BLUE,
                    color: '#FFFFFF',
                    padding: '4px 12px',
                    borderRadius: 8,
                    boxShadow: '0 6px 16px rgba(13, 153, 255, 0.35), 0 2px 6px rgba(0, 0, 0, 0.22)',
                    fontFamily: FONT.display,
                    fontWeight: 700,
                    fontSize: 16,
                    lineHeight: 1.15,
                    letterSpacing: '0.01em',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Stitch UI · 1920 × 1080
                </div>

                {/* 4 crisp corner resize handles */}
                {[
                  { left: -7, top: -7 },
                  { right: -7, top: -7 },
                  { left: -7, bottom: -7 },
                  { right: -7, bottom: -7 },
                ].map((pos, idx) => (
                  <div
                    key={idx}
                    style={{
                      position: 'absolute',
                      width: 12,
                      height: 12,
                      background: C.white,
                      border: `2.5px solid ${FIGMA_BLUE}`,
                      boxSizing: 'border-box',
                      boxShadow: '0 2px 6px rgba(17, 19, 24, 0.28)',
                      ...pos,
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Foreground accent: Editorial paper-tape Figma logo + "export to Figma" */}
          {figmaBadgeIn > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: 178,
                top: 304,
                zIndex: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                backgroundColor: '#FFFDF8',
                padding: '5px 16px',
                borderRadius: 12,
                boxShadow: '0 10px 24px rgba(0, 0, 0, 0.26)',
                opacity: figmaBadgeIn,
                transform: `translateY(${interpolate(figmaBadgeIn, [0, 1], [16, 0]) + float(frame, 0.7, 3.2)}px) rotate(-1.5deg)`,
              }}
            >
              <Img
                src={icon('logo_figma.svg')}
                style={{
                  width: 30,
                  height: 30,
                  display: 'block',
                }}
              />
              <span
                style={{
                  fontFamily: FONT.hand,
                  fontWeight: 700,
                  fontSize: 36,
                  lineHeight: 1.05,
                  color: '#111318',
                  whiteSpace: 'nowrap',
                }}
              >
                export to Figma
              </span>
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
