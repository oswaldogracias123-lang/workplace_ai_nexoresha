import React from 'react';
import { AbsoluteFill, Img, interpolate } from 'remotion';
import { BeatProps, C, EASE, FONT, exitOut, float, icon, labs, pop, prog } from '../system';

const URL_TEXT = 'https://yourbrand.com';

const CARD_SHADOW = '0 22px 48px rgba(0, 0, 0, 0.34), 0 6px 16px rgba(0, 0, 0, 0.18)';
const HERO_SHADOW = '0 28px 60px rgba(0, 0, 0, 0.40), 0 8px 20px rgba(0, 0, 0, 0.22)';

/**
 * Beat 01 — Pomelli (8.44s–14.68s)
 * 3-phase multi-layer sequence composed strictly in Top Stage (y: 25–365) + subtle wing sparkles.
 * Face zone (x: 250–800, y: 380–860) remains 100% unobstructed.
 */
export const PomelliBeat: React.FC<BeatProps> = ({ frame, end }) => {
  const out = exitOut(frame, end, 0.28);
  const beatExitY = (1 - out) * -18;
  const beatExitScale = 0.96 + 0.04 * out;

  // ── PHASE 1 (8.44–9.60s): "First is Pomelli." ──────────────────────────────
  const p1NumIn = pop(frame, 8.44, { damping: 16, stiffness: 150 });
  const p1CardIn = pop(frame, 8.76, { damping: 13, stiffness: 165 });
  const p1LabelIn = pop(frame, 9.02, { damping: 14, stiffness: 175 });
  const p1Swoosh = prog(frame, 9.06, 9.42, EASE.out);
  const p1Out = 1 - prog(frame, 9.52, 9.88, EASE.inOut);
  const showP1 = p1Out > 0.005 && frame >= 245;

  // ── PHASE 2 (9.60–11.50s): "Just paste your website link and it generates" ─
  const p2UrlIn = pop(frame, 9.60, { damping: 14, stiffness: 175 });
  const p2Type = prog(frame, 9.72, 10.36, EASE.out);
  const typedCount = Math.round(p2Type * URL_TEXT.length);
  const visibleUrl = URL_TEXT.slice(0, typedCount);

  // Paste highlight flash peaking right around "website link" (10.42s)
  const pasteFlashIn = prog(frame, 10.32, 10.48, EASE.out);
  const pasteFlashOut = 1 - prog(frame, 10.50, 10.78, EASE.inOut);
  const pasteFlash = pasteFlashIn * pasteFlashOut;

  // Submit button micro-press at 10.64s before arrow draws
  const submitPulse =
    prog(frame, 10.60, 10.69, EASE.out) * (1 - prog(frame, 10.69, 10.82, EASE.out));

  // Hand-drawn SVG arrow drawing from URL bar into Business DNA card
  const arrowDraw = prog(frame, 10.58, 10.98, EASE.out);
  const dnaTagIn = pop(frame, 10.86, { damping: 15, stiffness: 170 });
  const dnaCardIn = pop(frame, 10.88, { damping: 13, stiffness: 165 });

  // Phase 2 URL & arrow exit cleanly as Phase 3 fans out
  const p2ElementsOut = 1 - prog(frame, 11.42, 11.74, EASE.inOut);
  const showP2Elements = p2UrlIn > 0.005 && p2ElementsOut > 0.005;

  // ── PHASE 3 (11.50–14.68s): "social media content & marketing ideas" ───────
  // Morph Business DNA (shot_pomelli_2) smoothly from Phase 2 right slot into Phase 3 left fan slot
  const fanProgress = prog(frame, 11.48, 12.02, EASE.out);
  const p3CenterIn = pop(frame, 11.52, { damping: 13, stiffness: 155 });
  const p3RightIn = pop(frame, 11.68, { damping: 14, stiffness: 150 });
  const p3Drift = prog(frame, 11.60, 14.40, EASE.inOut);

  // Staggered circular social icons: Instagram (11.69s), YouTube (12.30s), TikTok (12.84s)
  const igPop = pop(frame, 11.69, { damping: 11, stiffness: 210 });
  const ytPop = pop(frame, 12.30, { damping: 11, stiffness: 210 });
  const ttPop = pop(frame, 12.84, { damping: 11, stiffness: 210 });

  // Subtle wing sparkle accents during Phase 3 (strictly inside wingL/wingR, far from face)
  const wingSparkIn = pop(frame, 11.95, { damping: 16, stiffness: 120 });

  // Shared shot_pomelli_2 interpolation (Phase 2 right -> Phase 3 left fan)
  const dnaX = interpolate(fanProgress, [0, 1], [608, 70 - p3Drift * 10]);
  const dnaY = interpolate(fanProgress, [0, 1], [56, 76]);
  const dnaW = interpolate(fanProgress, [0, 1], [416, 384]);
  const dnaH = interpolate(fanProgress, [0, 1], [234, 216]);
  const dnaRotZ = interpolate(fanProgress, [0, 1], [0, -6.5 - p3Drift * 1.2]);
  const dnaRotY = interpolate(fanProgress, [0, 1], [-2, 14]);
  const dnaScale = interpolate(dnaCardIn, [0, 1], [0.84, 1]) * interpolate(fanProgress, [0, 1], [1, 0.96]);

  const showDnaCard = dnaCardIn > 0.005;
  const showP3Others = p3CenterIn > 0.005;

  return (
    <AbsoluteFill
      style={{
        opacity: out,
        transform: `translateY(${beatExitY}px) scale(${beatExitScale})`,
        transformOrigin: '540px 190px',
      }}
    >
      {/* ═══════════════════════════════════════════════════════════════════════
          PHASE 1: Oversized translucent "01" + borderless shot_pomelli_1 + hand label
      ═══════════════════════════════════════════════════════════════════════ */}
      {showP1 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: p1Out,
            transform: `translateY(${(1 - p1Out) * -22}px)`,
          }}
        >
          {/* Background layer: Oversized translucent "01" */}
          <div
            style={{
              position: 'absolute',
              left: 62,
              top: 14,
              fontFamily: FONT.display,
              fontWeight: 800,
              fontSize: 295,
              lineHeight: 0.9,
              letterSpacing: '-0.06em',
              color: 'rgba(255, 255, 255, 0.24)',
              textShadow: '0 10px 36px rgba(0, 0, 0, 0.24)',
              transform: `translate3d(${(1 - p1NumIn) * -64}px, ${float(frame, 0.45, 0.2)}px, 0) scale(${
                0.88 + 0.12 * p1NumIn
              })`,
              opacity: p1NumIn,
              userSelect: 'none',
            }}
          >
            01
          </div>

          {/* Mid content layer: Borderless floating shot_pomelli_1 hero */}
          <div
            style={{
              position: 'absolute',
              left: 332,
              top: 50,
              width: 504,
              height: 284,
              borderRadius: 22,
              overflow: 'hidden',
              boxShadow: HERO_SHADOW,
              opacity: p1CardIn,
              transform: `perspective(1100px) translate3d(${(1 - p1CardIn) * 44}px, ${
                (1 - p1CardIn) * 34 + float(frame, 0.8, 1.3)
              }px, 0) rotateY(${interpolate(p1CardIn, [0, 1], [-10, -2.5])}deg) rotateX(${interpolate(
                p1CardIn,
                [0, 1],
                [5, 1]
              )}deg) scale(${0.9 + 0.1 * p1CardIn})`,
            }}
          >
            <Img
              src={labs('shot_pomelli_1.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>

          {/* Foreground accent layer: Editorial paper-tape "#1 · Pomelli" + animated underline */}
          <div
            style={{
              position: 'absolute',
              left: 88,
              top: 244,
              zIndex: 2,
              opacity: p1LabelIn,
              transform: `translate3d(0, ${(1 - p1LabelIn) * 20 + float(frame, 1.0, 2.7)}px, 0) rotate(-3deg) scale(${
                0.86 + 0.14 * p1LabelIn
              })`,
              transformOrigin: 'left center',
            }}
          >
            <div
              style={{
                display: 'inline-block',
                backgroundColor: '#FFFDF8',
                padding: '5px 16px',
                borderRadius: 12,
                boxShadow: '0 10px 24px rgba(0, 0, 0, 0.26)',
                fontFamily: FONT.hand,
                fontWeight: 700,
                fontSize: 52,
                lineHeight: 1.05,
                color: '#111318',
                whiteSpace: 'nowrap',
              }}
            >
              #1 · Pomelli
            </div>
            <svg
              width={248}
              height={22}
              viewBox="0 0 248 22"
              fill="none"
              style={{ display: 'block', marginTop: 4, overflow: 'visible' }}
            >
              <path
                d="M 4 14 Q 116 3 242 12"
                stroke={C.yellow}
                strokeWidth={5}
                strokeLinecap="round"
                strokeDasharray={250}
                strokeDashoffset={250 * (1 - p1Swoosh)}
                style={{ filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.45))' }}
              />
            </svg>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          PHASE 2: Apple/Safari light-mode URL bar + hand-drawn SVG arrow
      ═══════════════════════════════════════════════════════════════════════ */}
      {showP2Elements && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: p2ElementsOut,
            transform: `translate3d(${(1 - p2ElementsOut) * -46}px, 0, 0)`,
          }}
        >
          {/* Safari-style light-mode URL bar */}
          <div
            style={{
              position: 'absolute',
              left: 52,
              top: 138,
              width: 452,
              height: 68,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.96)',
              boxShadow: '0 18px 42px rgba(0, 0, 0, 0.26), 0 2px 6px rgba(0, 0, 0, 0.10)',
              display: 'flex',
              alignItems: 'center',
              padding: '0 12px 0 20px',
              gap: 12,
              opacity: p2UrlIn,
              transform: `translate3d(${(1 - p2UrlIn) * -70}px, ${float(frame, 0.6, 0.8)}px, 0) scale(${
                0.92 + 0.08 * p2UrlIn
              })`,
            }}
          >
            {/* Lock icon */}
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
              <rect x={4} y={11} width={16} height={10} rx={3} fill="#6B7280" />
              <path
                d="M8 11V7.5a4 4 0 0 1 8 0V11"
                stroke="#6B7280"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
            </svg>

            {/* URL text with typing + paste selection flash */}
            <div
              style={{
                flex: 1,
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
              }}
            >
              <span
                style={{
                  fontFamily: FONT.display,
                  fontWeight: 500,
                  fontSize: 25,
                  letterSpacing: '-0.015em',
                  color: C.ink,
                  padding: '3px 6px',
                  borderRadius: 8,
                  backgroundColor: `rgba(66, 133, 244, ${pasteFlash * 0.24})`,
                  whiteSpace: 'nowrap',
                }}
              >
                {visibleUrl}
              </span>
              {/* Blinking caret during typing */}
              {p2Type < 0.99 && (
                <span
                  style={{
                    display: 'inline-block',
                    width: 2.5,
                    height: 26,
                    backgroundColor: C.blue,
                    borderRadius: 2,
                    marginLeft: 1,
                    opacity: Math.sin(frame * 0.55) > -0.2 ? 1 : 0,
                  }}
                />
              )}
            </div>

            {/* Circular Go button */}
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: C.blue,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transform: `scale(${1 - submitPulse * 0.14})`,
                boxShadow: '0 4px 12px rgba(66, 133, 244, 0.36)',
              }}
            >
              <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  stroke={C.white}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Editorial paper-tape label above the URL bar */}
          <div
            style={{
              position: 'absolute',
              left: 72,
              top: 74,
              backgroundColor: '#FEF3C7',
              padding: '5px 16px',
              borderRadius: 12,
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.26)',
              fontFamily: FONT.hand,
              fontWeight: 700,
              fontSize: 36,
              lineHeight: 1.05,
              color: '#111318',
              whiteSpace: 'nowrap',
              opacity: p2UrlIn,
              transform: `translate3d(0, ${(1 - p2UrlIn) * 14 + float(frame, 0.75, 1.5)}px, 0) rotate(-2deg)`,
            }}
          >
            paste your link
          </div>

          {/* Hand-drawn SVG arrow curving into Business DNA card */}
          <svg
            width={112}
            height={90}
            viewBox="0 0 112 90"
            fill="none"
            style={{
              position: 'absolute',
              left: 504,
              top: 132,
              overflow: 'visible',
              transform: `translateY(${float(frame, 0.5, 2.0)}px)`,
            }}
          >
            <path
              d="M 8 44 C 34 22, 68 20, 96 38"
              stroke={C.cream}
              strokeWidth={4.2}
              strokeLinecap="round"
              strokeDasharray={110}
              strokeDashoffset={110 * (1 - arrowDraw)}
              style={{ filter: 'drop-shadow(0 3px 10px rgba(0,0,0,0.5))' }}
            />
            <path
              d="M 84 24 L 99 39 L 80 46"
              stroke={C.cream}
              strokeWidth={4.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={46}
              strokeDashoffset={46 * (1 - prog(frame, 10.84, 11.04, EASE.out))}
              style={{ filter: 'drop-shadow(0 3px 10px rgba(0,0,0,0.5))' }}
            />
          </svg>

          {/* Editorial paper-tape "Business DNA" caption below card */}
          <div
            style={{
              position: 'absolute',
              left: 620,
              top: 296,
              zIndex: 2,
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
              opacity: dnaTagIn,
              transform: `translateY(${(1 - dnaTagIn) * 14 + float(frame, 0.85, 2.9)}px) rotate(-1.5deg)`,
            }}
          >
            Business DNA
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          PHASE 2 -> PHASE 3 SHARED LAYER: shot_pomelli_2 (Business DNA)
          Enters on right in Phase 2, then glides seamlessly into Phase 3 left fan
      ═══════════════════════════════════════════════════════════════════════ */}
      {showDnaCard && (
        <div
          style={{
            position: 'absolute',
            left: dnaX,
            top: dnaY,
            width: dnaW,
            height: dnaH,
            borderRadius: 18,
            overflow: 'hidden',
            boxShadow: CARD_SHADOW,
            zIndex: 1,
            opacity: dnaCardIn,
            transform: `perspective(1100px) translate3d(0, ${
              (1 - dnaCardIn) * 28 + float(frame, 0.65, 0.6)
            }px, 0) rotateY(${dnaRotY}deg) rotateZ(${dnaRotZ}deg) scale(${dnaScale})`,
          }}
        >
          <Img
            src={labs('shot_pomelli_2.jpg')}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          PHASE 3: 3D Parallax Fan (shot_pomelli_3 + shot_pomelli_4) + Social Icons
      ═══════════════════════════════════════════════════════════════════════ */}
      {showP3Others && (
        <>
          {/* Right fan card: shot_pomelli_4 */}
          <div
            style={{
              position: 'absolute',
              left: interpolate(p3RightIn, [0, 1], [460, 626 + p3Drift * 10]),
              top: 76,
              width: 384,
              height: 216,
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: CARD_SHADOW,
              zIndex: 2,
              opacity: p3RightIn,
              transform: `perspective(1100px) translate3d(0, ${
                (1 - p3RightIn) * 26 + float(frame, 0.72, 2.2)
              }px, 0) rotateY(${interpolate(p3RightIn, [0, 1], [-4, -14])}deg) rotateZ(${
                interpolate(p3RightIn, [0, 1], [0, 6.5]) + p3Drift * 1.2
              }deg) scale(${0.86 + 0.1 * p3RightIn})`,
            }}
          >
            <Img
              src={labs('shot_pomelli_4.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>

          {/* Center hero card: shot_pomelli_3 */}
          <div
            style={{
              position: 'absolute',
              left: 332,
              top: 42,
              width: 416,
              height: 234,
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: HERO_SHADOW,
              zIndex: 3,
              opacity: p3CenterIn,
              transform: `perspective(1100px) translate3d(0, ${
                (1 - p3CenterIn) * 34 + float(frame, 0.95, 3.8)
              }px, 0) rotateZ(${-0.8 + p3Drift * 1.4}deg) scale(${0.86 + 0.16 * p3CenterIn})`,
            }}
          >
            <Img
              src={labs('shot_pomelli_3.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>

          {/* Foreground accent: Clean circular floating social icons (11.69s, 12.30s, 12.84s) */}
          {igPop > 0.005 && (
            <div
              style={{
                position: 'absolute',
                left: 192,
                top: 274,
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 55%, #8134AF 100%)',
                boxShadow: '0 14px 28px rgba(221, 42, 123, 0.38), 0 4px 10px rgba(0, 0, 0, 0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 4,
                opacity: igPop,
                transform: `translate3d(0, ${(1 - igPop) * 24 + float(frame, 1.0, 0.9)}px, 0) scale(${
                  0.45 + 0.55 * igPop
                })`,
              }}
            >
              <Img
                src={icon('logo_instagram.svg')}
                style={{ width: 32, height: 32, filter: 'brightness(0) invert(1)' }}
              />
            </div>
          )}

          {ytPop > 0.005 && (
            <div
              style={{
                position: 'absolute',
                left: 508,
                top: 282,
                width: 64,
                height: 64,
                borderRadius: '50%',
                backgroundColor: C.red,
                boxShadow: '0 14px 28px rgba(234, 67, 53, 0.38), 0 4px 10px rgba(0, 0, 0, 0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 4,
                opacity: ytPop,
                transform: `translate3d(0, ${(1 - ytPop) * 24 + float(frame, 1.0, 2.5)}px, 0) scale(${
                  0.45 + 0.55 * ytPop
                })`,
              }}
            >
              <Img
                src={icon('logo_youtube.svg')}
                style={{ width: 34, height: 34, filter: 'brightness(0) invert(1)' }}
              />
            </div>
          )}

          {ttPop > 0.005 && (
            <div
              style={{
                position: 'absolute',
                left: 824,
                top: 274,
                width: 64,
                height: 64,
                borderRadius: '50%',
                backgroundColor: C.ink,
                boxShadow:
                  '-2px -1px 0 rgba(37, 244, 238, 0.72), 2px 1px 0 rgba(254, 44, 85, 0.72), 0 14px 28px rgba(0, 0, 0, 0.36)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 4,
                opacity: ttPop,
                transform: `translate3d(0, ${(1 - ttPop) * 24 + float(frame, 1.0, 4.1)}px, 0) scale(${
                  0.45 + 0.55 * ttPop
                })`,
              }}
            >
              <Img
                src={icon('logo_tiktok.svg')}
                style={{ width: 30, height: 30, filter: 'brightness(0) invert(1)' }}
              />
            </div>
          )}

          {/* Subtle wing sparkle accents (strictly in wingL x:68 & wingR x:972, far from face) */}
          {wingSparkIn > 0.01 && (
            <>
              <svg
                width={34}
                height={34}
                viewBox="0 0 36 36"
                fill="none"
                style={{
                  position: 'absolute',
                  left: 68,
                  top: 470,
                  opacity: wingSparkIn * 0.78,
                  transform: `translateY(${float(frame, 0.9, 1.1)}px) scale(${0.5 + 0.5 * wingSparkIn}) rotate(${
                    p3Drift * 28
                  }deg)`,
                  filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.35))',
                }}
              >
                <path
                  d="M18 2 C19.5 13 23 16.5 34 18 C23 19.5 19.5 23 18 34 C16.5 23 13 19.5 2 18 C13 16.5 16.5 13 18 2 Z"
                  fill={C.yellow}
                />
              </svg>

              <svg
                width={28}
                height={28}
                viewBox="0 0 36 36"
                fill="none"
                style={{
                  position: 'absolute',
                  left: 974,
                  top: 512,
                  opacity: wingSparkIn * 0.72,
                  transform: `translateY(${float(frame, 0.85, 3.4)}px) scale(${0.5 + 0.5 * wingSparkIn}) rotate(${
                    -p3Drift * 24
                  }deg)`,
                  filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.35))',
                }}
              >
                <path
                  d="M18 2 C19.5 13 23 16.5 34 18 C23 19.5 19.5 23 18 34 C16.5 23 13 19.5 2 18 C13 16.5 16.5 13 18 2 Z"
                  fill={C.cream}
                />
              </svg>
            </>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
