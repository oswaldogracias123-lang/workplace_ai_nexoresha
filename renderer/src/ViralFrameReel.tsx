import React from 'react';
import {
  AbsoluteFill,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { EditingPlan, ScenePlan } from './types';
import { KineticTypography } from './components/KineticTypography';
import { ParticleOverlay } from './components/ParticleOverlay';
import { InfographicOverlay } from './components/InfographicOverlay';
import { RichMotionOverlays } from './components/RichMotionOverlays';
import { LabsReel } from './labs/LabsReel';

interface ReelProps {
  plan: EditingPlan;
}

const AE_WHIP = Easing.bezier(0.7, 0, 0.3, 1);

const SceneLayer: React.FC<{ scene: ScenePlan; nextStartSec?: number }> = ({ scene, nextStartSec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startFrame = Math.round(scene.start * fps);
  const rawEndFrame = nextStartSec !== undefined
    ? Math.max(startFrame + 1, Math.round(nextStartSec * fps))
    : Math.max(startFrame + 10, Math.round((scene.start + scene.duration) * fps));
  const durFrames = rawEndFrame - startFrame;
  const localFrame = frame - startFrame;

  if (localFrame < 0 || localFrame >= durFrames) return null;

  const { accent, secondary } = scene.typography.colors;
  const isGoogle = scene.creative_direction === 'google_editorial';

  // 8-frame Whip-Pan + Additive Light Leak on scene cuts
  const isWhip = localFrame < 8 && startFrame > 0;
  const whipBlur = isWhip ? interpolate(localFrame, [0, 4, 8], [0, 12, 0], { easing: AE_WHIP }) : 0;
  const leakOpacity = localFrame < 14 && startFrame > 0
    ? interpolate(localFrame, [0, 5, 14], [0, 0.28, 0], { easing: AE_WHIP })
    : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', filter: whipBlur > 0 ? `blur(${whipBlur}px)` : undefined }}>
      {scene.visuals.map((vis, idx) => {
        if (vis.type === 'ui_showcase') {
          return (
            <div
              key={`ui-${idx}`}
              style={{
                position: 'absolute',
                top: isGoogle ? 24 : 175,
                left: 0,
                width: 1080,
                height: isGoogle ? 420 : 500,
                pointerEvents: 'none',
              }}
            >
              <RichMotionOverlays
                variant={(vis as { variant?: string }).variant || 'toolchart_brand_core'}
                accentColor={accent}
                secondaryColor={secondary}
                sceneStartFrame={startFrame}
                durationFrames={durFrames}
              />
            </div>
          );
        }
        if (vis.type === 'particles') {
          return (
            <ParticleOverlay
              key={`pt-${idx}`}
              styleType={vis.style || 'digital_nodes'}
              accentColor={accent}
              density={vis.density}
            />
          );
        }
        if (vis.type === '2d_infographic') {
          return (
            <InfographicOverlay
              key={`info-${idx}`}
              values={vis.values}
              accentColor={accent}
              sceneStartFrame={startFrame}
              durationFrames={durFrames}
            />
          );
        }
        return null;
      })}

      <KineticTypography scene={scene} sceneStartFrame={startFrame} />

      {/* Additive Light Leak Sweep */}
      {leakOpacity > 0 && (
        <AbsoluteFill
          style={{
            background: isGoogle
              ? `radial-gradient(circle at 18% 18%, rgba(251,188,4,${leakOpacity}), transparent 55%), radial-gradient(circle at 82% 22%, rgba(52,211,153,${leakOpacity * 0.75}), transparent 55%)`
              : `radial-gradient(circle at 15% 20%, rgba(255,180,90,${leakOpacity}), transparent 55%), radial-gradient(circle at 85% 25%, rgba(0,229,255,${leakOpacity * 0.8}), transparent 55%)`,
            mixBlendMode: 'screen',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const ViralFrameReel: React.FC<ReelProps> = ({ plan }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  const activeScene =
    plan.scenes.find((s) => currentTime >= s.start && currentTime <= s.end) || plan.scenes[0];

  let zoom = 1.0;
  if (activeScene) {
    const [z0, z1] = activeScene.camera.zoom_range || [1.0, 1.0];
    const progress = Math.min(
      1,
      Math.max(0, (currentTime - activeScene.start) / Math.max(0.2, activeScene.duration))
    );
    zoom = interpolate(progress, [0, 1], [z0, z1], { easing: Easing.bezier(0.22, 1, 0.36, 1) });
  }

  const focusX = Math.round((plan.recommended_crop?.focus_x ?? 0.5) * 100);
  const isGoogle = plan.creative_profile?.id === 'GOOGLE_EDITORIAL';
  if (isGoogle) {
    return <LabsReel videoSrc={plan.video_src} />;
  }
  // Full-bleed edge-to-edge framing (zero black borders) with clean upper stage
  const mcuZoom = zoom * (isGoogle ? 1.04 : 1.42);
  const videoSrc = plan.video_src || staticFile('source_video.mp4');

  return (
    <AbsoluteFill style={{ backgroundColor: isGoogle ? '#0B0D12' : '#07080D', overflow: 'hidden' }}>
      {/* DaVinci Filmic Graded Talking-Head Plate */}
      <AbsoluteFill
        style={{
          transform: `translateY(${isGoogle ? 0 : 14}%) scale(${mcuZoom})`,
          transformOrigin: `${focusX}% ${isGoogle ? 15 : 34}%`,
        }}
      >
        <OffthreadVideo
          src={videoSrc}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: `${focusX}% ${isGoogle ? 14 : 22}%`,
            filter: isGoogle
              ? 'contrast(1.06) saturate(1.08) brightness(1.02)'
              : 'contrast(1.10) saturate(1.10) brightness(1.00)',
          }}
        />
      </AbsoluteFill>

      {/* Top Upper-Stage Vignette + Dot-Grid Atmosphere + Lower-Third Scrim (Y: 1320..1920) */}
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, transparent 34%)',
          WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, transparent 34%)',
          pointerEvents: 'none',
        }}
      />
      <AbsoluteFill
        style={{
          background: isGoogle
            ? 'linear-gradient(to bottom, rgba(11,13,18,0.42) 0%, rgba(11,13,18,0.10) 14%, transparent 24%, transparent 72%, rgba(11,13,18,0.68) 84%, rgba(11,13,18,0.90) 100%)'
            : 'linear-gradient(to bottom, rgba(6,9,19,0.72) 0%, rgba(6,9,19,0.22) 22%, transparent 34%, transparent 66%, rgba(6,9,19,0.78) 78%, rgba(6,9,19,0.94) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Per-scene Pure 2D AE Motion Graphics & Kinetic Typography */}
      {plan.scenes.map((scene, sIdx) => (
        <Sequence
          key={scene.scene_id}
          from={0}
          durationInFrames={Math.max(1, Math.round(plan.duration * fps))}
        >
          <SceneLayer scene={scene} nextStartSec={plan.scenes[sIdx + 1]?.start} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
