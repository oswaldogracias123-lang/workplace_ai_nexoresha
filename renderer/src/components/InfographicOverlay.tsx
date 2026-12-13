import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  values?: string[];
  accentColor: string;
  sceneStartFrame: number;
  durationFrames: number;
}

export const InfographicOverlay: React.FC<Props> = ({
  values = [],
  accentColor,
  sceneStartFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - sceneStartFrame);

  const s = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 170 } });
  const fadeOut = interpolate(
    localFrame,
    [Math.max(0, durationFrames - 6), durationFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const metric = values[0] || '100%';
  const arcProgress = interpolate(s, [0, 1], [0, 220]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 150,
        left: 64,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        background: 'rgba(10, 14, 24, 0.78)',
        backdropFilter: 'blur(14px)',
        border: `1.5px solid ${accentColor}77`,
        borderRadius: 18,
        padding: '14px 24px',
        opacity: s * fadeOut,
        transform: `translateY(${interpolate(s, [0, 1], [-20, 0])}px)`,
        pointerEvents: 'none',
      }}
    >
      <svg width={56} height={56} viewBox="0 0 80 80">
        <circle cx={40} cy={40} r={32} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={7} />
        <circle
          cx={40}
          cy={40}
          r={32}
          fill="none"
          stroke={accentColor}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray="220"
          strokeDashoffset={220 - arcProgress}
          transform="rotate(-90 40 40)"
        />
      </svg>
      <div>
        <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: 'rgba(255,255,255,0.65)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Key Metric
        </div>
        <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 34, fontWeight: 800, color: '#FFFFFF' }}>
          {metric}
        </div>
      </div>
    </div>
  );
};
