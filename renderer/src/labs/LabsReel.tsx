import React from 'react';
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { BEATS } from './timeline';
import { LabsCaptions } from './LabsCaptions';
import { sec } from './system';

/**
 * Clean reel for IMG_4554:
 *  - RAW footage (no grading filter, no scrims, no particles, no light leaks)
 *  - Minimal camera drift 1.00 -> 1.03, never crops the face
 *  - One multi-layer graphic per beat + word-synced captions
 */
export const LabsReel: React.FC<{ videoSrc?: string; onlyBeat?: string }> = ({ videoSrc, onlyBeat }) => {
  const frame = useCurrentFrame();

  // Very gentle drift: slow 1.00 -> 1.03 breathing over each beat
  let scale = 1.0;
  const beat = BEATS.find((b) => frame >= sec(b.start) && frame < sec(b.end));
  if (beat) {
    scale = interpolate(frame, [sec(beat.start), sec(beat.end)], [1.0, 1.03], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', overflow: 'hidden' }}>
      {/* LAYER 1 (BACK): Raw background video — no grading, minimal zoom */}
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '50% 34%' }}>
        <OffthreadVideo
          src={videoSrc || staticFile('source_video.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>

      {/* LAYER 2 (MID): Multi-layer panels & motion graphics — sandwiched BEHIND the character */}
      {BEATS.filter((b) => !onlyBeat || b.id === onlyBeat).map((b) => {
        if (frame < sec(b.start) - 2 || frame > sec(b.end) + 2) return null;
        const Comp = b.Comp;
        return (
          <AbsoluteFill key={b.id} style={{ pointerEvents: 'none' }}>
            <Comp frame={frame} start={b.start} end={b.end} />
          </AbsoluteFill>
        );
      })}

      {/* LAYER 3 (FOREGROUND): Extracted speaker cutout with alpha — naturally occludes panels */}
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '50% 34%', pointerEvents: 'none' }}>
        <OffthreadVideo
          src={staticFile('fg_character.webm')}
          transparent
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>

      {/* LAYER 4 (TOP): Word-synced captions — always crisp and readable above everything */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <LabsCaptions frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
