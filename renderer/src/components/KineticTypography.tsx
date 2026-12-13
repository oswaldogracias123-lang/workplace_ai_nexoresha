import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ScenePlan } from '../types';

interface Props {
  scene: ScenePlan;
  sceneStartFrame: number;
}

const cleanWord = (w: string) => w.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
const AE_SNAP = Easing.bezier(0.16, 1, 0.3, 1);

export const KineticTypography: React.FC<Props> = ({ scene, sceneStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - sceneStartFrame);
  const localTime = localFrame / fps;

  const { preset, text, emphasis, words, colors } = scene.typography;
  const emphasisSet = new Set(emphasis.map(cleanWord));

  // Chest-Up MCU Framing: Lower-Third Typography Band at Y: 1420..1620px
  // Keeps face (Y: 540..960) and gesture zone (Y: 960..1380) 100% clear.
  const safeTopPx = 1430;

  const sceneDurFrames = Math.max(10, Math.round(scene.duration * fps));
  const exitClip = interpolate(
    localFrame,
    [Math.max(0, sceneDurFrames - 3), sceneDurFrames],
    [0, 100],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP }
  );

  const wordList = words && words.length > 0
    ? words
    : text.split(/\s+/).filter(Boolean).map((w, i, arr) => ({
        word: w,
        start: scene.start + (i / arr.length) * scene.duration,
        end: scene.start + ((i + 1) / arr.length) * scene.duration,
      }));

  // 1-3 word cadence grouping (exact frame sync, zero +2 frame drift)
  const chunkSize = preset === 'whisper_defocus_word' ? 2 : 3;
  const relTime = scene.start + localTime;
  let activeIdx = wordList.findIndex((w) => relTime >= w.start && relTime <= w.end);
  if (activeIdx === -1) {
    activeIdx = wordList.findIndex((w) => w.start > relTime);
    if (activeIdx === -1) activeIdx = Math.max(0, wordList.length - 1);
  }
  const chunkIndex = Math.floor(activeIdx / chunkSize);
  const chunk = wordList.slice(chunkIndex * chunkSize, (chunkIndex + 1) * chunkSize);
  const chunkStartTime = chunk[0]?.start ?? scene.start;
  const chunkLocalFrame = Math.max(0, Math.round((relTime - chunkStartTime) * fps));

  const wipeProgress = interpolate(chunkLocalFrame, [0, 5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: AE_SNAP,
  });
  const trackVal = interpolate(chunkLocalFrame, [0, 5], [-0.05, -0.02], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: AE_SNAP,
  });
  const scalePunch = interpolate(chunkLocalFrame, [0, 5], [0.92, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: AE_SNAP,
  });
  const trimOffset = interpolate(chunkLocalFrame, [1, 7], [260, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: AE_SNAP,
  });

  const isGoogleStyle = preset === 'google_glass_pill' || preset === 'google_serif_editorial';

  return (
    <div
      style={{
        position: 'absolute',
        top: isGoogleStyle ? 1455 : safeTopPx,
        left: 48,
        right: 48,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        clipPath: `inset(0 0 ${exitClip}% 0)`,
        pointerEvents: 'none',
      }}
    >
      {isGoogleStyle && (
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@700;800&family=Plus+Jakarta+Sans:wght@600;800;900&display=swap');`}</style>
      )}
      <div
        style={{
          overflow: 'hidden',
          padding: isGoogleStyle ? '14px 28px' : '10px 14px',
          borderRadius: isGoogleStyle ? 26 : 0,
          background: isGoogleStyle ? 'rgba(11, 13, 18, 0.78)' : 'transparent',
          border: isGoogleStyle ? '1.5px solid rgba(255, 255, 255, 0.14)' : 'none',
          boxShadow: isGoogleStyle ? '0 18px 44px rgba(0, 0, 0, 0.58)' : 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'baseline',
            gap: isGoogleStyle ? '8px 18px' : '8px 22px',
            transform: `translateY(${interpolate(wipeProgress, [0, 1], [115, 0])}%) scale(${scalePunch})`,
          }}
        >
          {chunk.map((w, i) => {
            const isEmph = emphasisSet.has(cleanWord(w.word));
            const isSerif = !isEmph && i === chunk.length - 1 && chunk.length >= 2;
            const isActive = relTime >= w.start && relTime <= w.end;
            const isEditorialPill = preset === 'editorial_pill_highlight';

            if (isGoogleStyle) {
              const useSerifItalic = preset === 'google_serif_editorial' && (isEmph || isSerif);
              const highlightBg = isActive
                ? (isEmph ? colors.accent : 'rgba(52, 211, 153, 0.22)')
                : 'transparent';
              return (
                <span
                  key={`${w.word}-${i}`}
                  style={{
                    fontFamily: useSerifItalic
                      ? '"Instrument Serif", "New York", "Georgia", serif'
                      : '"Plus Jakarta Sans", "Avenir Next", sans-serif',
                    fontStyle: useSerifItalic ? 'italic' : 'normal',
                    fontWeight: useSerifItalic ? 400 : isEmph ? 900 : 700,
                    fontSize: useSerifItalic ? 78 : isEmph ? 66 : 58,
                    lineHeight: 1.05,
                    letterSpacing: useSerifItalic ? '-0.01em' : '-0.025em',
                    color: isActive && isEmph
                      ? '#0B0D12'
                      : isActive
                      ? '#34D399'
                      : isEmph
                      ? '#FBBC04'
                      : '#FAF7F2',
                    background: highlightBg,
                    padding: isActive ? '2px 14px' : '2px 4px',
                    borderRadius: 14,
                    border: isActive && !isEmph ? '1.5px solid rgba(52, 211, 153, 0.55)' : '1.5px solid transparent',
                    transform: isActive ? 'scale(1.06)' : 'scale(1)',
                    display: 'inline-block',
                    transition: 'transform 80ms ease-out',
                  }}
                >
                  {w.word}
                </span>
              );
            }

            const baseSize = isEmph ? (isEditorialPill ? 76 : 90) : (isEditorialPill ? 64 : 70);

            if (isEditorialPill) {
              return (
                <span
                  key={`${w.word}-${i}`}
                  style={{
                    fontFamily: isEmph
                      ? '"Inter", "SF Pro Display", sans-serif'
                      : isSerif
                      ? '"Georgia", "Playfair Display", serif'
                      : '"Inter", "SF Pro Display", sans-serif',
                    fontStyle: isSerif ? 'italic' : 'normal',
                    fontWeight: isEmph ? 900 : isSerif ? 600 : 700,
                    fontSize: baseSize,
                    lineHeight: 1.0,
                    letterSpacing: `${trackVal}em`,
                    color: isEmph ? '#050811' : '#FAF8F5',
                    background: isEmph ? colors.accent : 'transparent',
                    padding: isEmph ? '4px 18px' : '0',
                    borderRadius: isEmph ? 14 : 0,
                    boxShadow: isEmph ? `0 8px 24px ${colors.accent}66` : 'none',
                    textShadow: isEmph ? 'none' : '0 6px 26px rgba(0,0,0,0.92)',
                    transform: isActive ? 'scale(1.06)' : 'scale(1)',
                    display: 'inline-block',
                  }}
                >
                  {w.word}
                </span>
              );
            }

            return (
              <div key={`${w.word}-${i}`} style={{ position: 'relative', display: 'inline-block' }}>
                <span
                  style={{
                    fontFamily: isSerif
                      ? '"Georgia", "Playfair Display", serif'
                      : '"Inter", "SF Pro Display", sans-serif',
                    fontStyle: isSerif ? 'italic' : preset === 'hook_dual_slant' && isEmph ? 'italic' : 'normal',
                    fontWeight: isEmph ? 900 : isSerif ? 500 : 800,
                    fontSize: baseSize,
                    lineHeight: 0.94,
                    letterSpacing: `${trackVal}em`,
                    color: isEmph ? colors.secondary : '#FFFFFF',
                    textShadow: '0 6px 26px rgba(0,0,0,0.92), 0 2px 8px rgba(0,0,0,0.85)',
                    transform: isActive ? 'scale(1.06)' : 'scale(1)',
                    display: 'inline-block',
                  }}
                >
                  {w.word}
                </span>
                {isEmph && (
                  <svg
                    viewBox="0 0 260 18"
                    style={{
                      position: 'absolute',
                      left: 0,
                      bottom: -10,
                      width: '100%',
                      height: 14,
                      overflow: 'visible',
                    }}
                  >
                    <path
                      d="M 4 12 Q 130 2 256 10"
                      fill="none"
                      stroke={colors.accent}
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeDasharray={260}
                      strokeDashoffset={trimOffset}
                    />
                  </svg>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
