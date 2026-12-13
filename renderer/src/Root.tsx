import React from 'react';
import { Composition } from 'remotion';
import { ViralFrameReel } from './ViralFrameReel';
import { EditingPlan } from './types';
import { LabsReel } from './labs/LabsReel';

const defaultPlan: EditingPlan = {
  schema_version: '2.0',
  project_id: 'demo',
  source_video: '',
  duration: 10,
  output_spec: { width: 1080, height: 1920, fps: 30, codec: 'h264', aspect_ratio: '9:16' },
  creative_profile: {
    id: 'FUTURISTIC_TECHNOLOGY',
    name: 'Futuristic Technology',
    palette: { bg: '#060913', primary: '#F3F2F1', accent: '#4B9DFB', secondary: '#00E5FF' },
    particles: 'digital_nodes',
  },
  face_protection: { cx: 0.5, cy: 0.35, x: 0.3, y: 0.18, w: 0.4, h: 0.35 },
  recommended_crop: { target_aspect: '9:16', focus_x: 0.5, focus_y: 0.35, strategy: 'face_centered' },
  scenes: [],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
    {/* Preview composition for design work: npx remotion still src/index.ts LabsReel out.png --frame=<sec*30> */}
    <Composition
      id="LabsReel"
      component={LabsReel as unknown as React.FC<Record<string, unknown>>}
      durationInFrames={1395}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{}}
    />
    <Composition
      id="ViralFrameReel"
      component={ViralFrameReel as unknown as React.FC<Record<string, unknown>>}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ plan: defaultPlan }}
      calculateMetadata={({ props }) => {
        const plan = (props as { plan: EditingPlan }).plan || defaultPlan;
        const fps = plan.output_spec?.fps || 30;
        const width = plan.output_spec?.width || 1080;
        const height = plan.output_spec?.height || 1920;
        const durationInFrames = Math.max(30, Math.round((plan.duration || 10) * fps));
        return { durationInFrames, fps, width, height };
      }}
    />
    </>
  );
};
