import React from 'react';
import { AbsoluteFill, Img, interpolate } from 'remotion';
import { BeatProps, C, EASE, FONT, FPS, exitOut, float, labs, pop, prog, sec } from '../system';

/**
 * Beat: FreeToolsBeat (2.08–6.06s)
 * Spoken: "amazing@2.08 free@2.75 AI@3.05 tools@3.23 that@3.71 could@4.00 both@4.12 save@4.28 you@4.57 time@4.77 and@5.11 money.@5.67"
 *
 * Face-safe 2-phase multi-layer editorial composition (main stage y: 30–365, face y: 380–860 clear).
 * - Phase A (2.08–4.25s): Soft-blurred Google Labs hub backdrop + tactile cream/white "100% FREE" stamp
 *   (-4deg tilt) + rotating Gemini foreground star.
 * - Phase B (4.28–6.06s): Dual light-mode editorial micro-graphics — animated stopwatch dial ("HOURS SAVED")
 *   on "time" (4.77s) + paper price tag "$99/mo" slashed in red with "$0" popping in Google Green on "money" (5.50s).
 */
export const FreeToolsBeat: React.FC<BeatProps> = ({ frame, end }) => {
  const exit = exitOut(frame, end, 0.28);
  const exitY = interpolate(exit, [0, 1], [-26, 0]);
  const exitScale = interpolate(exit, [0, 1], [0.95, 1]);

  // ---------------- PHASE A (2.08–4.25s): "amazing free AI tools" ----------------
  const phaseAOut = 1 - prog(frame, 4.16, 4.5, EASE.inOut);
  const phaseAOutY = interpolate(phaseAOut, [0, 1], [-34, 0]);
  const phaseAOutScale = interpolate(phaseAOut, [0, 1], [0.92, 1]);

  // Layer 1 (BG): Soft-blurred Google Labs hub preview enters on "amazing" (2.08s)
  const bgIn = pop(frame, 2.08, { damping: 16, stiffness: 130, mass: 0.9 });
  const bgY = interpolate(bgIn, [0, 1], [32, 0]) + float(frame, 0.45, 0.3);
  const bgScale = interpolate(bgIn, [0, 1], [0.92, 1]);

  // Layer 2 (MID): Clean cream/white editorial stamp "100% FREE" springs in on "free" (2.75s)
  const stampIn = pop(frame, 2.75, { damping: 11, stiffness: 215, mass: 0.72 });
  const stampScale = interpolate(stampIn, [0, 1], [1.28, 1]);
  const stampY = interpolate(stampIn, [0, 1], [-28, 0]) + float(frame, 0.95, 1.6);
  const stampRot = interpolate(stampIn, [0, 1], [-10, -4]);

  // Sub-label ("AI TOOLS" + Google mark) settles in on "AI tools" (3.05s)
  const subIn = pop(frame, 3.05, { damping: 14, stiffness: 185, mass: 0.75 });
  const subY = interpolate(subIn, [0, 1], [14, 0]);

  // Layer 3 (FG): Gently rotating Gemini star springs in on "AI" (3.05s)
  const geminiIn = pop(frame, 3.05, { damping: 12, stiffness: 190, mass: 0.7 });
  const geminiScale = interpolate(geminiIn, [0, 1], [0.25, 1]);
  const geminiRot = ((frame - sec(3.05)) / FPS) * 34;
  const geminiY = float(frame, 1.45, 3.1);

  const miniStarIn = pop(frame, 3.23, { damping: 13, stiffness: 185, mass: 0.7 });
  const miniStarRot = -((frame - sec(3.23)) / FPS) * 26;
  const miniStarY = float(frame, 1.25, 4.8);

  // ---------------- PHASE B (4.28–6.06s): "save you time and money" ----------------
  const phaseBVisible = frame >= sec(4.2);

  // Soft paper backdrop aura behind Phase B cards enters on "save" (4.28s)
  const phaseBStageIn = prog(frame, 4.28, 4.62, EASE.out);

  // Left card ("time" @ 4.77s): Animated minimal stopwatch dial + "HOURS SAVED"
  const timeIn = pop(frame, 4.72, { damping: 12, stiffness: 190, mass: 0.78 });
  const timeY = interpolate(timeIn, [0, 1], [34, 0]) + float(frame, 0.85, 0.9);
  const timeScale = interpolate(timeIn, [0, 1], [0.88, 1]);
  const timeRot = interpolate(timeIn, [0, 1], [-5.5, -1.6]);

  // Stopwatch sweeping hand + progress arc (4.77s -> 5.75s)
  const sweepProg = prog(frame, 4.77, 5.75, EASE.out);
  const handDeg = interpolate(sweepProg, [0, 1], [-15, 275]);
  const dialRadius = 46;
  const dialCircumference = 2 * Math.PI * dialRadius;
  const sweepArcLen = dialCircumference * (275 / 360) * sweepProg;

  // Hand-drawn underline under "HOURS SAVED"
  const timeUnderlineProg = prog(frame, 4.95, 5.32, EASE.out);
  const timeUnderlineLen = 210;

  // Center connector ("&" sparkle) on "and" (5.11s)
  const andIn = pop(frame, 5.11, { damping: 12, stiffness: 200, mass: 0.7 });
  const andRot = ((frame - sec(5.11)) / FPS) * 22;

  // Right card ("money"): Paper price tag "$99/mo" slashed in red + "$0" clearly popped by 5.35s
  const moneyIn = pop(frame, 5.0, { damping: 12, stiffness: 210, mass: 0.74 });
  const moneyY = interpolate(moneyIn, [0, 1], [34, 0]) + float(frame, 0.95, 2.5);
  const moneyScale = interpolate(moneyIn, [0, 1], [0.88, 1]);
  const moneyRot = interpolate(moneyIn, [0, 1], [5.5, 1.8]);

  // Animated red hand-drawn strikethrough across "$99/mo"
  const slash1Prog = prog(frame, 5.1, 5.26, EASE.out);
  const slash2Prog = prog(frame, 5.16, 5.31, EASE.out);
  const slash1Len = 205;
  const slash2Len = 195;
  const oldPriceOpacity = interpolate(slash1Prog, [0, 1], [1, 0.48]);

  // "$0" pops cleanly in bold deep Google Green (#188038) by 5.35s
  const zeroIn = pop(frame, 5.16, { damping: 12, stiffness: 265, mass: 0.65 });
  const zeroScale = interpolate(zeroIn, [0, 1], [0.45, 1]);
  const zeroY = interpolate(zeroIn, [0, 1], [18, 0]);

  // Subtle side-wing foreground Gemini accent during Phase B (strictly x: 870–1060)
  const wingStarIn = pop(frame, 5.15, { damping: 14, stiffness: 170, mass: 0.8 });
  const wingStarY = float(frame, 1.35, 5.2);
  const wingStarRot = ((frame - sec(5.15)) / FPS) * 28;

  return (
    <AbsoluteFill
      style={{
        opacity: exit,
        transform: `translateY(${exitY}px) scale(${exitScale})`,
        transformOrigin: '50% 18%',
      }}
    >
      {/* ===================== PHASE A (2.08–4.25s) ===================== */}
      {phaseAOut > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: phaseAOut,
            transform: `translateY(${phaseAOutY}px) scale(${phaseAOutScale})`,
            transformOrigin: '50% 16%',
          }}
        >
          {/* Layer 1 (BG): Soft-blurred floating preview of Google Labs hub */}
          <div
            style={{
              position: 'absolute',
              left: 220,
              top: 42,
              width: 640,
              height: 266,
              borderRadius: 28,
              overflow: 'hidden',
              opacity: bgIn * 0.92,
              transform: `translateY(${bgY}px) scale(${bgScale})`,
              boxShadow: '0 24px 56px rgba(17, 19, 24, 0.22), 0 4px 14px rgba(17, 19, 24, 0.10)',
              border: '1.5px solid rgba(255, 255, 255, 0.72)',
              backgroundColor: C.cream,
            }}
          >
            <Img
              src={labs('shot_labs_hub.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '50% 24%',
                filter: 'blur(3.2px)',
                transform: 'scale(1.06)',
              }}
            />
            {/* Soft warm-white editorial wash so foreground stamp pops with high contrast */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(255,248,236,0.22) 0%, rgba(255,255,255,0.42) 100%)',
              }}
            />
          </div>

          {/* Layer 2 (MID): Clean cream/white editorial stamp "100% FREE" */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 96,
              display: 'flex',
              justifyContent: 'center',
              opacity: stampIn,
              transform: `translateY(${stampY}px) rotate(${stampRot}deg) scale(${stampScale})`,
            }}
          >
            <div
              style={{
                position: 'relative',
                padding: '24px 48px 22px',
                borderRadius: 22,
                background: 'linear-gradient(180deg, #FFFFFF 0%, #FFF8EC 100%)',
                boxShadow:
                  '0 24px 52px rgba(17, 19, 24, 0.24), 0 6px 16px rgba(17, 19, 24, 0.12), inset 0 1px 0 rgba(255,255,255,0.9)',
                border: '1.5px solid rgba(17, 19, 24, 0.10)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {/* Subtle inner editorial stamp hairline */}
              <div
                style={{
                  position: 'absolute',
                  inset: 9,
                  borderRadius: 15,
                  border: '1.5px dashed rgba(17, 19, 24, 0.14)',
                  pointerEvents: 'none',
                }}
              />

              {/* Headline */}
              <div
                style={{
                  fontFamily: FONT.display,
                  fontWeight: 800,
                  fontSize: 82,
                  lineHeight: 0.96,
                  letterSpacing: '-0.035em',
                  color: C.ink,
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 14,
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ color: C.green }}>100%</span>
                <span>FREE</span>
              </div>

              {/* Editorial sub-caption synced to "AI tools" */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  opacity: subIn,
                  transform: `translateY(${subY}px)`,
                }}
              >
                <Img
                  src={labs('logo_google.svg')}
                  style={{ width: 22, height: 22, objectFit: 'contain' }}
                />
                <span
                  style={{
                    fontFamily: FONT.hand,
                    fontWeight: 700,
                    fontSize: 32,
                    lineHeight: 1,
                    color: '#111318',
                    letterSpacing: '0.01em',
                  }}
                >
                  Google AI tools
                </span>
              </div>
            </div>
          </div>

          {/* Layer 3 (FG): Gently rotating Gemini star foreground accents */}
          <div
            style={{
              position: 'absolute',
              left: 782,
              top: 64,
              width: 78,
              height: 78,
              opacity: geminiIn,
              transform: `translateY(${geminiY}px) rotate(${geminiRot}deg) scale(${geminiScale})`,
              filter: 'drop-shadow(0 10px 20px rgba(66, 133, 244, 0.32))',
            }}
          >
            <Img src={labs('logo_gemini.svg')} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>

          <div
            style={{
              position: 'absolute',
              left: 212,
              top: 236,
              width: 40,
              height: 40,
              opacity: miniStarIn * 0.9,
              transform: `translateY(${miniStarY}px) rotate(${miniStarRot}deg) scale(${miniStarIn})`,
              filter: 'drop-shadow(0 6px 12px rgba(161, 66, 244, 0.28))',
            }}
          >
            <Img src={labs('logo_gemini.svg')} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
        </AbsoluteFill>
      )}

      {/* ===================== PHASE B (4.28–6.06s) ===================== */}
      {phaseBVisible && (
        <AbsoluteFill style={{ opacity: phaseBStageIn }}>
          {/* Left micro-graphic (4.77s on "time"): Minimal animated stopwatch + "HOURS SAVED" */}
          <div
            style={{
              position: 'absolute',
              left: 58,
              top: 56,
              width: 454,
              height: 278,
              borderRadius: 28,
              background: 'linear-gradient(180deg, #FFFFFF 0%, #FFF8EC 100%)',
              boxShadow:
                '0 22px 50px rgba(17, 19, 24, 0.20), 0 4px 14px rgba(17, 19, 24, 0.09), inset 0 1px 0 rgba(255,255,255,0.95)',
              border: '1.5px solid rgba(17, 19, 24, 0.08)',
              opacity: timeIn,
              transform: `translateY(${timeY}px) rotate(${timeRot}deg) scale(${timeScale})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '18px 24px 20px',
              gap: 10,
            }}
          >
            {/* Animated minimal SVG stopwatch dial */}
            <svg width="136" height="142" viewBox="0 0 136 142" fill="none">
              {/* Top stopwatch crown */}
              <rect x="57" y="6" width="22" height="8" rx="4" fill={C.ink} />
              <rect x="64" y="13" width="8" height="10" rx="2" fill={C.ink} />
              {/* Side pusher button */}
              <rect
                x="103"
                y="24"
                width="13"
                height="7"
                rx="3.5"
                transform="rotate(40 103 24)"
                fill={C.blue}
              />

              {/* Dial outer ring */}
              <circle cx="68" cy="80" r="54" fill={C.white} stroke={C.ink} strokeWidth="4.5" />

              {/* Swept blue progress arc */}
              <circle
                cx="68"
                cy="80"
                r={dialRadius}
                stroke={C.blue}
                strokeOpacity={0.22}
                strokeWidth="12"
                fill="none"
                strokeDasharray={`${sweepArcLen} ${dialCircumference}`}
                strokeLinecap="round"
                transform="rotate(-90 68 80)"
              />

              {/* 12 minimal dial tick marks */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const isMajor = i % 3 === 0;
                const rOuter = 47;
                const rInner = isMajor ? 39 : 43;
                const x1 = 68 + Math.sin(angle) * rInner;
                const y1 = 80 - Math.cos(angle) * rInner;
                const x2 = 68 + Math.sin(angle) * rOuter;
                const y2 = 80 - Math.cos(angle) * rOuter;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isMajor ? C.ink : 'rgba(17,19,24,0.32)'}
                    strokeWidth={isMajor ? 3 : 2}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Sweeping stopwatch hand */}
              <g transform={`rotate(${handDeg} 68 80)`}>
                <line
                  x1="68"
                  y1="88"
                  x2="68"
                  y2="40"
                  stroke={C.blue}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>

              {/* Center pin */}
              <circle cx="68" cy="80" r="6" fill={C.ink} />
              <circle cx="68" cy="80" r="2.2" fill={C.white} />
            </svg>

            {/* Hand-written "HOURS SAVED" label + drawn highlight underline */}
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div
                style={{
                  fontFamily: FONT.hand,
                  fontWeight: 700,
                  fontSize: 46,
                  lineHeight: 0.98,
                  color: C.ink,
                  letterSpacing: '0.01em',
                }}
              >
                HOURS SAVED
              </div>
              <svg
                width="216"
                height="14"
                viewBox="0 0 216 14"
                fill="none"
                style={{ marginTop: 2, overflow: 'visible' }}
              >
                <path
                  d="M 6 9 Q 108 2 210 8"
                  stroke={C.blue}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={timeUnderlineLen}
                  strokeDashoffset={timeUnderlineLen * (1 - timeUnderlineProg)}
                />
              </svg>
            </div>
          </div>

          {/* Center connector on "and" (5.11s) */}
          <div
            style={{
              position: 'absolute',
              left: 512,
              top: 164,
              width: 56,
              height: 56,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: andIn,
              transform: `scale(${andIn}) rotate(${andRot}deg)`,
            }}
          >
            <Img
              src={labs('logo_gemini.svg')}
              style={{
                width: 44,
                height: 44,
                objectFit: 'contain',
                filter: 'drop-shadow(0 6px 14px rgba(17,19,24,0.22))',
              }}
            />
          </div>

          {/* Right micro-graphic (5.50s on "money"): White paper price tag "$99/mo" slashed -> "$0" */}
          <div
            style={{
              position: 'absolute',
              left: 568,
              top: 56,
              width: 454,
              height: 278,
              borderRadius: 28,
              background: 'linear-gradient(180deg, #FFFFFF 0%, #FDFBF7 100%)',
              boxShadow:
                '0 22px 50px rgba(17, 19, 24, 0.20), 0 4px 14px rgba(17, 19, 24, 0.09), inset 0 1px 0 rgba(255,255,255,0.95)',
              border: '1.5px solid rgba(17, 19, 24, 0.08)',
              opacity: moneyIn,
              transform: `translateY(${moneyY}px) rotate(${moneyRot}deg) scale(${moneyScale})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '22px 26px',
            }}
          >
            {/* Paper price tag eyelet hole + subtle twine loop in top-right */}
            <div
              style={{
                position: 'absolute',
                top: 18,
                right: 20,
                width: 22,
                height: 22,
                borderRadius: '50%',
                backgroundColor: '#E8E3D8',
                boxShadow: 'inset 0 2px 4px rgba(17, 19, 24, 0.22)',
                border: '2px solid rgba(17, 19, 24, 0.14)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 20,
                left: 26,
                fontFamily: FONT.hand,
                fontWeight: 700,
                fontSize: 28,
                color: '#111318',
                letterSpacing: '0.01em',
              }}
            >
              monthly cost
            </div>

            {/* Price row: "$99/mo" with animated red SVG strikethrough + "$0" in Google Green */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
                marginTop: 22,
              }}
            >
              {/* Slashed "$99/mo" */}
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: FONT.display,
                    fontWeight: 700,
                    fontSize: 48,
                    lineHeight: 1,
                    letterSpacing: '-0.03em',
                    color: '#4A4F57',
                    opacity: oldPriceOpacity,
                  }}
                >
                  $99/mo
                </span>

                {/* Hand-drawn red SVG strikethrough */}
                <svg
                  width="196"
                  height="64"
                  viewBox="0 0 196 64"
                  fill="none"
                  style={{
                    position: 'absolute',
                    left: -10,
                    top: -8,
                    overflow: 'visible',
                    pointerEvents: 'none',
                  }}
                >
                  <path
                    d="M 8 50 Q 94 28 188 12"
                    stroke={C.red}
                    strokeWidth="7.5"
                    strokeLinecap="round"
                    strokeDasharray={slash1Len}
                    strokeDashoffset={slash1Len * (1 - slash1Prog)}
                  />
                  <path
                    d="M 16 18 Q 102 36 180 50"
                    stroke={C.red}
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeOpacity={0.82}
                    strokeDasharray={slash2Len}
                    strokeDashoffset={slash2Len * (1 - slash2Prog)}
                  />
                </svg>
              </div>

              {/* Clean "$0" pop in bold deep Google Green */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: zeroIn,
                  transform: `translateY(${zeroY}px) scale(${zeroScale})`,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT.display,
                    fontWeight: 800,
                    fontSize: 94,
                    lineHeight: 0.9,
                    letterSpacing: '-0.04em',
                    color: '#188038',
                    textShadow: '0 8px 22px rgba(24, 128, 56, 0.22)',
                  }}
                >
                  $0
                </span>
              </div>
            </div>

            {/* Subtle editorial kicker underneath */}
            <div
              style={{
                marginTop: 14,
                fontFamily: FONT.hand,
                fontWeight: 700,
                fontSize: 32,
                lineHeight: 1,
                color: '#111318',
                opacity: zeroIn,
                transform: `translateY(${interpolate(zeroIn, [0, 1], [10, 0])}px)`,
              }}
            >
              no subscription!
            </div>
          </div>

          {/* Subtle foreground Gemini accent in right wing (x: 870–1060, face-safe) */}
          <div
            style={{
              position: 'absolute',
              left: 938,
              top: 416,
              width: 44,
              height: 44,
              opacity: wingStarIn * 0.85,
              transform: `translateY(${wingStarY}px) rotate(${wingStarRot}deg) scale(${wingStarIn})`,
              filter: 'drop-shadow(0 8px 16px rgba(66, 133, 244, 0.28))',
            }}
          >
            <Img src={labs('logo_gemini.svg')} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
