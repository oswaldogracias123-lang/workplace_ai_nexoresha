import React, { useEffect, useRef } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  styleType: string;
  accentColor: string;
  density?: string;
}

export const ParticleOverlay: React.FC<Props> = ({ styleType, accentColor, density = 'low' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    const count = density === 'high' ? 42 : 22;

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random seed per particle
      const seed1 = ((i * 73856093) % 1000) / 1000;
      const seed2 = ((i * 19349663) % 1000) / 1000;
      const speed = 0.25 + seed1 * 0.55;

      const x = (seed1 * width + Math.sin(t * speed + i) * 45 + width) % width;
      const y = (seed2 * height - t * speed * 60 + height * 4) % height;

      // Keep center face zone clearer
      const inFaceZone = x > width * 0.25 && x < width * 0.75 && y > height * 0.18 && y < height * 0.52;
      const alpha = inFaceZone ? 0.12 : 0.45 + 0.35 * Math.sin(t * 2 + i);
      const r = styleType === 'warm_bokeh_dust' ? 4 + seed1 * 8 : 2 + seed1 * 3.5;

      ctx.beginPath();
      if (styleType === 'digital_nodes' && i % 3 === 0) {
        ctx.rect(x - r, y - r, r * 2, r * 2);
      } else {
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fillStyle = i % 4 === 0 ? accentColor : '#FFFFFF';
      ctx.globalAlpha = alpha;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, [t, styleType, accentColor, density, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    />
  );
};
