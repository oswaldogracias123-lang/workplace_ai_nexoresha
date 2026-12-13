import React from 'react';
import { AbsoluteFill, Img, interpolate } from 'remotion';
import {
  BeatProps,
  C,
  EASE,
  FONT,
  exitOut,
  float,
  labs,
  pop,
  prog,
  sec,
} from '../system';

interface Pt {
  x: number;
  y: number;
}

/** Exact point on a cubic Bezier curve for t in [0, 1]. */
const cubicBezier = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt => {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
};

// Bezier anchors for Phase 3 node connectors (canvas Top Stage coordinates)
const C1_P0: Pt = { x: 286, y: 204 };
const C1_P1: Pt = { x: 356, y: 204 };
const C1_P2: Pt = { x: 354, y: 155 };
const C1_P3: Pt = { x: 418, y: 155 };

const C2_P0: Pt = { x: 662, y: 155 };
const C2_P1: Pt = { x: 724, y: 155 };
const C2_P2: Pt = { x: 716, y: 208 };
const C2_P3: Pt = { x: 774, y: 208 };

export const OpalBeat: React.FC<BeatProps> = ({ frame, start, end }) => {
  if (frame < sec(start) - 1 || frame > sec(end) + 1) {
    return null;
  }

  const exit = exitOut(frame, end, 0.28);
  const exitY = (1 - exit) * -18;

  // =========================================================================
  // PHASE 1 (21.04–22.20s): Oversized "03" + borderless shot_opal_1 + "#3 · Opal"
  // =========================================================================
  const numIn = pop(frame, 21.06, { damping: 16, stiffness: 150 });
  const shotIn = pop(frame, 21.24, { damping: 15, stiffness: 165 });
  const labelIn = pop(frame, 21.62, { damping: 14, stiffness: 185 });
  const underlineDraw = prog(frame, 21.66, 22.08, EASE.out);

  // Smooth staging transitions across phases
  const toPhase2 = prog(frame, 22.18, 22.62, EASE.inOut);
  const toPhase3 = prog(frame, 24.92, 25.38, EASE.inOut);

  // Numeral dims softly during Phase 2 chaos, returns slightly in Phase 3
  const numOpacity =
    Math.min(1, numIn) *
    interpolate(toPhase2, [0, 1], [1, 0.45]) *
    interpolate(toPhase3, [0, 1], [1, 1.45]);

  // Shot shifts slightly right & recedes during Phase 2, then centers as clean backdrop in Phase 3
  const shotX =
    296 +
    interpolate(toPhase2, [0, 1], [0, 148]) +
    interpolate(toPhase3, [0, 1], [0, -158]);
  const shotY =
    50 +
    (1 - shotIn) * 28 +
    interpolate(toPhase2, [0, 1], [0, 6]) +
    interpolate(toPhase3, [0, 1], [0, -8]) +
    float(frame, 0.75, 1.1);
  const shotScale =
    interpolate(shotIn, [0, 1], [0.86, 1]) *
    interpolate(toPhase2, [0, 1], [1, 0.84]) *
    interpolate(toPhase3, [0, 1], [1, 1.13]);
  const shotOpacity =
    Math.min(1, shotIn) *
    interpolate(toPhase2, [0, 1], [1, 0.42]) *
    interpolate(toPhase3, [0, 1], [1, 2.05]);

  // Label stays crisp in top-left, gently tucks up in Phase 3
  const labelY = 34 + (1 - labelIn) * 18 + interpolate(toPhase3, [0, 1], [0, -6]);
  const labelOpacity = Math.min(1, labelIn) * interpolate(toPhase2, [0, 1], [1, 0.88]);

  // =========================================================================
  // PHASE 2 (22.20–25.00s): Tangled wireframe SVG paths + bold red "✕" slash
  // =========================================================================
  const tangleIn = prog(frame, 22.20, 22.55, EASE.out);
  const wireDraw1 = prog(frame, 22.24, 23.10, EASE.out);
  const wireDraw2 = prog(frame, 22.52, 23.42, EASE.out);
  const wireDraw3 = prog(frame, 22.78, 23.56, EASE.out);

  // Red hand-drawn "✕" slashes at 23.60s ("complicated")
  const slash1 = prog(frame, 23.60, 23.82, EASE.out);
  const slash2 = prog(frame, 23.76, 23.98, EASE.out);

  // Impact micro-shake right when the X completes
  const shakeEnv =
    prog(frame, 23.74, 23.79, EASE.out) * (1 - prog(frame, 23.79, 24.08, EASE.out));
  const shakeX = Math.sin(frame * 1.9) * 6 * shakeEnv;
  const shakeY = Math.cos(frame * 2.3) * 4 * shakeEnv;

  // Sweep away at 24.28–24.94s ("automations," -> "just")
  const sweep = prog(frame, 24.28, 24.94, EASE.inOut);
  const phase2Visible = frame >= sec(22.15) && frame <= sec(25.02);
  const phase2Opacity = tangleIn * (1 - sweep);
  const phase2X = -260 * sweep + shakeX;
  const phase2Rot = -9 * sweep;
  const phase2Scale = 1 - 0.16 * sweep;

  // =========================================================================
  // PHASE 3 (25.00–28.18s): Interactive Google-Opal-style node graph
  // =========================================================================
  const phase3Visible = frame >= sec(24.95);
  const node1In = pop(frame, 25.02, { damping: 14, stiffness: 185 });
  const node2In = pop(frame, 25.85, { damping: 14, stiffness: 175 });
  const node3In = pop(frame, 26.82, { damping: 13, stiffness: 180 });

  // Sub-text typing reveal inside "Prompt" node on "describe what you want"
  const promptChars = Math.floor(prog(frame, 25.25, 25.85, EASE.out) * 18);
  const promptPreview = 'Describe your app…'.slice(0, promptChars);

  // Bezier connector draw-on
  const curve1Draw = prog(frame, 25.55, 26.15, EASE.out);
  const curve2Draw = prog(frame, 26.52, 27.12, EASE.out);

  // Glowing blue/violet dot traveling along Curve 1 -> Curve 2
  const dot1T = prog(frame, 26.02, 26.66, EASE.inOut);
  const dot2T = prog(frame, 26.96, 27.62, EASE.inOut);
  const dot1Active = frame >= sec(26.00) && frame <= sec(26.72);
  const dot2Active = frame >= sec(26.94) && frame <= sec(27.72);
  const dotPos = dot2Active
    ? cubicBezier(C2_P0, C2_P1, C2_P2, C2_P3, dot2T)
    : cubicBezier(C1_P0, C1_P1, C1_P2, C1_P3, dot1T);
  const dotOpacity = dot2Active
    ? Math.sin(Math.min(1, Math.max(0, dot2T)) * Math.PI)
    : dot1Active
      ? Math.sin(Math.min(1, Math.max(0, dot1T)) * Math.PI)
      : 0;

  // Checkmark pop on "Live Workflow" ("for you")
  const checkPop = pop(frame, 27.46, { damping: 12, stiffness: 220 });

  // Gemini icon gentle rotation inside "Opal AI" node
  const geminiSpin = interpolate(prog(frame, 25.85, 28.18, EASE.inOut), [0, 1], [0, 90]);

  // Crisp animated SVG pointer cursor path: enters -> Prompt -> Opal AI -> Live Workflow
  const cursorIn = prog(frame, 25.22, 25.52, EASE.out);
  const cursorMove1 = prog(frame, 26.08, 26.52, EASE.inOut);
  const cursorMove2 = prog(frame, 27.02, 27.44, EASE.inOut);

  const cursorX =
    interpolate(cursorIn, [0, 1], [140, 232]) +
    interpolate(cursorMove1, [0, 1], [0, 324]) +
    interpolate(cursorMove2, [0, 1], [0, 362]);
  const cursorY =
    interpolate(cursorIn, [0, 1], [295, 224]) +
    interpolate(cursorMove1, [0, 1], [0, -42]) +
    interpolate(cursorMove2, [0, 1], [0, 52]);

  // Subtle click press & ripple at Prompt (25.54s), Opal AI (26.56s), Live Workflow (27.46s)
  const clickPulse = (at: number) => {
    const p = prog(frame, at, at + 0.24, EASE.out);
    return p > 0 && p < 1 ? Math.sin(p * Math.PI) : 0;
  };
  const click1 = clickPulse(25.54);
  const click2 = clickPulse(26.56);
  const click3 = clickPulse(27.46);
  const cursorScale = 1 - 0.14 * Math.max(click1, click2, click3);

  const rippleProgress = (at: number) => prog(frame, at, at + 0.42, EASE.out);
  const r1 = rippleProgress(25.54);
  const r2 = rippleProgress(26.56);
  const r3 = rippleProgress(27.46);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        opacity: exit,
        transform: `translateY(${exitY}px)`,
      }}
    >
      {/* TOP STAGE CONTAINER (y: 0–370, keeping face y: 380–860 100% clear) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 370,
        }}
      >
        {/* =============================================================== */}
        {/* LAYER 1 (Background): Oversized translucent "03"                */}
        {/* =============================================================== */}
        <div
          style={{
            position: 'absolute',
            left: 44,
            top: 22 + float(frame, 0.45, 0.3),
            fontFamily: FONT.display,
            fontWeight: 800,
            fontSize: 248,
            lineHeight: 0.9,
            letterSpacing: '-0.05em',
            color: 'rgba(255, 255, 255, 0.22)',
            textShadow: '0 8px 32px rgba(17, 19, 24, 0.16)',
            opacity: Math.max(0, Math.min(1, numOpacity)),
            transform: `translateY(${(1 - numIn) * 32}px) scale(${interpolate(numIn, [0, 1], [0.88, 1])})`,
            transformOrigin: 'left top',
            userSelect: 'none',
          }}
        >
          03
        </div>

        {/* =============================================================== */}
        {/* LAYER 2 (Mid): Floating borderless shot_opal_1.png              */}
        {/* =============================================================== */}
        <div
          style={{
            position: 'absolute',
            left: shotX,
            top: shotY,
            width: 508,
            height: 286,
            borderRadius: 22,
            overflow: 'hidden',
            opacity: Math.max(0, Math.min(0.96, shotOpacity)),
            transform: `scale(${shotScale})`,
            transformOrigin: 'center center',
            boxShadow: '0 20px 54px rgba(17, 19, 24, 0.24)',
          }}
        >
          <Img
            src={labs('shot_opal_1.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>

        {/* =============================================================== */}
        {/* LAYER 3 (Foreground Accent): Editorial paper-tape "#3 · Opal"   */}
        {/* =============================================================== */}
        <div
          style={{
            position: 'absolute',
            left: 64,
            top: labelY,
            zIndex: 3,
            opacity: labelOpacity,
            transform: `rotate(-3deg) scale(${interpolate(labelIn, [0, 1], [0.8, 1])})`,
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
              fontSize: 50,
              lineHeight: 1.05,
              color: '#111318',
              whiteSpace: 'nowrap',
            }}
          >
            #3 · Opal
          </div>
          <svg
            width={190}
            height={16}
            viewBox="0 0 190 16"
            style={{ display: 'block', marginTop: 4, overflow: 'visible' }}
          >
            <path
              d="M 4 11 Q 92 2 184 9"
              fill="none"
              stroke="#635BFF"
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeDasharray={200}
              strokeDashoffset={200 * (1 - underlineDraw)}
              style={{ filter: 'drop-shadow(0 2px 6px rgba(17,19,24,0.35))' }}
            />
          </svg>
        </div>

        {/* =============================================================== */}
        {/* PHASE 2: Tangled Wireframe SVG + Animated Red Hand-Drawn "✕"    */}
        {/* =============================================================== */}
        {phase2Visible && (
          <div
            style={{
              position: 'absolute',
              left: 52,
              top: 46,
              width: 580,
              height: 300,
              opacity: phase2Opacity,
              transform: `translate(${phase2X}px, ${shakeY}px) rotate(${phase2Rot}deg) scale(${phase2Scale})`,
              transformOrigin: 'center center',
            }}
          >
            <svg
              width={580}
              height={300}
              viewBox="0 0 580 300"
              style={{ overflow: 'visible', filter: 'drop-shadow(0 6px 18px rgba(17,19,24,0.38))' }}
            >
              {/* Tangled wireframe paths (layer 1) */}
              <path
                d="M 42 96 C 140 20, 110 230, 238 118 C 310 54, 240 250, 376 176 C 455 132, 410 48, 524 104"
                fill="none"
                stroke="rgba(255,255,255,0.92)"
                strokeWidth={3.2}
                strokeLinecap="round"
                strokeDasharray={920}
                strokeDashoffset={920 * (1 - wireDraw1)}
              />
              {/* Tangled wireframe paths (layer 2 — crisscrossing loops) */}
              <path
                d="M 76 232 C 165 256, 180 62, 274 74 C 362 84, 290 252, 428 238 C 495 230, 470 142, 536 192"
                fill="none"
                stroke="rgba(220,232,255,0.88)"
                strokeWidth={2.8}
                strokeDasharray="10 7"
                strokeDashoffset={680 * (1 - wireDraw2)}
                strokeLinecap="round"
              />
              {/* Tangled wireframe paths (layer 3 — knotted feedback loop) */}
              <path
                d="M 122 148 C 195 210, 325 22, 344 134 C 362 246, 172 246, 198 142 C 218 62, 430 72, 466 164"
                fill="none"
                stroke="rgba(255,255,255,0.78)"
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeDasharray={960}
                strokeDashoffset={960 * (1 - wireDraw3)}
              />

              {/* Minimal wireframe nodes (clean light outlines, no dark boxes) */}
              {[
                { x: 30, y: 78, w: 68, h: 36, d: wireDraw1 },
                { x: 204, y: 98, w: 72, h: 38, d: wireDraw1 },
                { x: 342, y: 158, w: 72, h: 38, d: wireDraw2 },
                { x: 486, y: 86, w: 68, h: 36, d: wireDraw2 },
                { x: 84, y: 210, w: 66, h: 34, d: wireDraw3 },
                { x: 410, y: 214, w: 70, h: 34, d: wireDraw3 },
              ].map((b, idx) => (
                <g key={idx} opacity={Math.min(1, b.d * 1.6)}>
                  <rect
                    x={b.x}
                    y={b.y}
                    width={b.w}
                    height={b.h}
                    rx={9}
                    fill="rgba(255, 255, 255, 0.16)"
                    stroke="rgba(255, 255, 255, 0.92)"
                    strokeWidth={2.4}
                  />
                  <line
                    x1={b.x + 12}
                    y1={b.y + 13}
                    x2={b.x + b.w - 14}
                    y2={b.y + 13}
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                  />
                  <line
                    x1={b.x + 12}
                    y1={b.y + 23}
                    x2={b.x + b.w - 26}
                    y2={b.y + 23}
                    stroke="rgba(255,255,255,0.58)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                  />
                </g>
              ))}

              {/* Bold Red Hand-Drawn "✕" Slash at 23.60s */}
              <path
                d="M 118 46 C 215 112, 345 186, 468 258"
                fill="none"
                stroke={C.red}
                strokeWidth={18}
                strokeLinecap="round"
                strokeDasharray={460}
                strokeDashoffset={460 * (1 - slash1)}
                style={{ filter: 'drop-shadow(0 6px 14px rgba(234, 67, 53, 0.45))' }}
              />
              <path
                d="M 464 42 C 354 118, 232 190, 114 260"
                fill="none"
                stroke={C.red}
                strokeWidth={18}
                strokeLinecap="round"
                strokeDasharray={460}
                strokeDashoffset={460 * (1 - slash2)}
                style={{ filter: 'drop-shadow(0 6px 14px rgba(234, 67, 53, 0.45))' }}
              />
            </svg>
          </div>
        )}

        {/* =============================================================== */}
        {/* PHASE 3: Clean Light-Mode Interactive Node Graph + Cursor       */}
        {/* =============================================================== */}
        {phase3Visible && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1080,
              height: 365,
            }}
          >
            {/* Animated SVG Bezier Curves & Traveling Glowing Dot */}
            <svg
              width={1080}
              height={365}
              viewBox="0 0 1080 365"
              style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}
            >
              <defs>
                <linearGradient id="opalFlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={C.blue} />
                  <stop offset="55%" stopColor="#6C5CE7" />
                  <stop offset="100%" stopColor={C.violet} />
                </linearGradient>
                <radialGradient id="opalDotGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="40%" stopColor="#6C5CE7" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#4285F4" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft white backing glow behind Bezier curves for legibility */}
              <path
                d={`M ${C1_P0.x} ${C1_P0.y} C ${C1_P1.x} ${C1_P1.y}, ${C1_P2.x} ${C1_P2.y}, ${C1_P3.x} ${C1_P3.y}`}
                fill="none"
                stroke="rgba(255,255,255,0.75)"
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={220}
                strokeDashoffset={220 * (1 - curve1Draw)}
              />
              <path
                d={`M ${C1_P0.x} ${C1_P0.y} C ${C1_P1.x} ${C1_P1.y}, ${C1_P2.x} ${C1_P2.y}, ${C1_P3.x} ${C1_P3.y}`}
                fill="none"
                stroke="url(#opalFlowGrad)"
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeDasharray={220}
                strokeDashoffset={220 * (1 - curve1Draw)}
              />

              <path
                d={`M ${C2_P0.x} ${C2_P0.y} C ${C2_P1.x} ${C2_P1.y}, ${C2_P2.x} ${C2_P2.y}, ${C2_P3.x} ${C2_P3.y}`}
                fill="none"
                stroke="rgba(255,255,255,0.75)"
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={220}
                strokeDashoffset={220 * (1 - curve2Draw)}
              />
              <path
                d={`M ${C2_P0.x} ${C2_P0.y} C ${C2_P1.x} ${C2_P1.y}, ${C2_P2.x} ${C2_P2.y}, ${C2_P3.x} ${C2_P3.y}`}
                fill="none"
                stroke="url(#opalFlowGrad)"
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeDasharray={220}
                strokeDashoffset={220 * (1 - curve2Draw)}
              />

              {/* Port anchor dots */}
              {curve1Draw > 0.05 && (
                <circle cx={C1_P0.x} cy={C1_P0.y} r={5.5} fill={C.blue} stroke={C.white} strokeWidth={2.5} />
              )}
              {curve1Draw > 0.92 && (
                <circle cx={C1_P3.x} cy={C1_P3.y} r={5.5} fill="#6C5CE7" stroke={C.white} strokeWidth={2.5} />
              )}
              {curve2Draw > 0.05 && (
                <circle cx={C2_P0.x} cy={C2_P0.y} r={5.5} fill="#6C5CE7" stroke={C.white} strokeWidth={2.5} />
              )}
              {curve2Draw > 0.92 && (
                <circle cx={C2_P3.x} cy={C2_P3.y} r={5.5} fill={C.violet} stroke={C.white} strokeWidth={2.5} />
              )}

              {/* Traveling glowing blue/violet dot */}
              {dotOpacity > 0.01 && (
                <g opacity={dotOpacity}>
                  <circle cx={dotPos.x} cy={dotPos.y} r={22} fill="url(#opalDotGlow)" />
                  <circle cx={dotPos.x} cy={dotPos.y} r={7.5} fill="#635BFF" />
                  <circle cx={dotPos.x} cy={dotPos.y} r={3.6} fill={C.white} />
                </g>
              )}

              {/* Click ripple rings */}
              {[
                { r: r1, x: 232, y: 224, color: C.green },
                { r: r2, x: 556, y: 182, color: C.violet },
                { r: r3, x: 918, y: 234, color: C.blue },
              ].map((rip, i) =>
                rip.r > 0 && rip.r < 1 ? (
                  <circle
                    key={i}
                    cx={rip.x}
                    cy={rip.y}
                    r={10 + rip.r * 28}
                    fill="none"
                    stroke={rip.color}
                    strokeWidth={3 * (1 - rip.r)}
                    opacity={0.75 * (1 - rip.r)}
                  />
                ) : null,
              )}
            </svg>

            {/* NODE 1: "Prompt" (light-mode mint/white floating card) */}
            <div
              style={{
                position: 'absolute',
                left: 56,
                top: 162 + float(frame, 0.55, 0.2),
                width: 230,
                height: 84,
                borderRadius: 24,
                background: '#FFFFFF',
                boxShadow: '0 16px 38px rgba(17, 19, 24, 0.24)',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '0 20px',
                boxSizing: 'border-box',
                opacity: Math.min(1, node1In),
                transform: `translateY(${(1 - node1In) * 24}px) scale(${interpolate(node1In, [0, 1], [0.84, 1]) * (1 - click1 * 0.04)})`,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  background: '#A6F4C5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 7h16M4 12h11M4 17h7"
                    stroke={C.ink}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: FONT.display,
                    fontWeight: 800,
                    fontSize: 22,
                    lineHeight: 1.1,
                    color: C.ink,
                    letterSpacing: '-0.02em',
                  }}
                >
                  Prompt
                </div>
                <div
                  style={{
                    fontFamily: FONT.display,
                    fontWeight: 500,
                    fontSize: 13.5,
                    color: '#4B5563',
                    marginTop: 2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {promptPreview || ' '}
                </div>
              </div>
            </div>

            {/* NODE 2: "Opal AI" (light-mode lavender/white floating card with Gemini logo) */}
            <div
              style={{
                position: 'absolute',
                left: 418,
                top: 109 + float(frame, 0.65, 2.0),
                width: 244,
                height: 92,
                borderRadius: 26,
                background: '#FFFFFF',
                boxShadow: '0 18px 44px rgba(17, 19, 24, 0.26)',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '0 22px',
                boxSizing: 'border-box',
                opacity: Math.min(1, node2In),
                transform: `translateY(${(1 - node2In) * 26}px) scale(${interpolate(node2In, [0, 1], [0.82, 1]) * (1 - click2 * 0.04)})`,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: '#E8DEFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Img
                  src={labs('logo_gemini.svg')}
                  style={{
                    width: 28,
                    height: 28,
                    transform: `rotate(${geminiSpin}deg)`,
                  }}
                />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: FONT.display,
                    fontWeight: 800,
                    fontSize: 24,
                    lineHeight: 1.1,
                    color: C.ink,
                    letterSpacing: '-0.02em',
                  }}
                >
                  Opal AI
                </div>
                <div
                  style={{
                    fontFamily: FONT.display,
                    fontWeight: 500,
                    fontSize: 13.5,
                    color: '#635BFF',
                    marginTop: 2,
                  }}
                >
                  Auto-wires nodes
                </div>
              </div>
            </div>

            {/* NODE 3: "Live Workflow" (light-mode sky/white floating card) */}
            <div
              style={{
                position: 'absolute',
                left: 774,
                top: 166 + float(frame, 0.55, 3.8),
                width: 254,
                height: 84,
                borderRadius: 24,
                background: '#FFFFFF',
                boxShadow: '0 16px 40px rgba(17, 19, 24, 0.24)',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '0 20px',
                boxSizing: 'border-box',
                opacity: Math.min(1, node3In),
                transform: `translateY(${(1 - node3In) * 24}px) scale(${interpolate(node3In, [0, 1], [0.84, 1]) * (1 - click3 * 0.04)})`,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  background: checkPop > 0.05 ? '#DCFCE7' : '#DBEAFE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transform: `scale(${0.85 + 0.15 * checkPop})`,
                }}
              >
                <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 13l4 4L19 7"
                    stroke={checkPop > 0.05 ? C.green : C.blue}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <div
                  style={{
                    fontFamily: FONT.display,
                    fontWeight: 800,
                    fontSize: 21,
                    lineHeight: 1.1,
                    color: C.ink,
                    letterSpacing: '-0.02em',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Live Workflow
                </div>
                <div
                  style={{
                    fontFamily: FONT.display,
                    fontWeight: 500,
                    fontSize: 13.5,
                    color: '#2563EB',
                    marginTop: 2,
                  }}
                >
                  Ready to run
                </div>
              </div>
            </div>

            {/* Crisp Animated SVG Pointer Cursor */}
            <div
              style={{
                position: 'absolute',
                left: cursorX,
                top: cursorY,
                opacity: cursorIn,
                transform: `scale(${cursorScale})`,
                transformOrigin: '4px 4px',
                filter: 'drop-shadow(0 6px 12px rgba(17, 19, 24, 0.28))',
              }}
            >
              <svg width={34} height={38} viewBox="0 0 34 38" fill="none">
                <path
                  d="M4 3 L4 29 L11.5 22.5 L16.8 33.5 L21.4 31.3 L16.2 20.5 L26 20.5 Z"
                  fill={C.white}
                  stroke="#635BFF"
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
