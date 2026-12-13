import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  concept: string;
  accentColor: string;
  secondaryColor: string;
  placement?: string;
  sceneStartFrame: number;
  durationFrames: number;
}

export const ThreeSceneOverlay: React.FC<Props> = ({
  concept,
  accentColor,
  secondaryColor,
  placement = 'side_callout',
  sceneStartFrame,
  durationFrames,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - sceneStartFrame);
  const t = localFrame / fps;

  const enter = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 140 } });
  const exit = interpolate(
    localFrame,
    [Math.max(0, durationFrames - 8), durationFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(420, 420, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 5.2;

    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);
    const point = new THREE.PointLight(accentColor, 2.5, 20);
    point.position.set(3, 3, 4);
    scene.add(point);

    const group = new THREE.Group();
    const matPrimary = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.45,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });
    const matSecondary = new THREE.MeshStandardMaterial({
      color: secondaryColor,
      emissive: secondaryColor,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.7,
    });

    if (concept === 'abstract_neural_network' || concept === 'connected_workflow_nodes') {
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), matPrimary);
      group.add(core);
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), matSecondary);
        node.position.set(Math.cos(angle) * 2.0, Math.sin(angle) * 1.4, Math.sin(angle * 2) * 0.6);
        group.add(node);
      }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.03, 12, 64), matSecondary);
      ring.rotation.x = Math.PI / 3;
      group.add(ring);
    } else if (concept === 'floating_ui_hologram') {
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.04, 16, 64), matPrimary);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.03, 16, 64), matSecondary);
      ring2.rotation.y = Math.PI / 4;
      const octa = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), matPrimary);
      group.add(ring1, ring2, octa);
    } else {
      const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.0, 0.25, 80, 16), matPrimary);
      group.add(knot);
    }

    group.rotation.y = t * 0.9;
    group.rotation.x = Math.sin(t * 0.7) * 0.35;
    scene.add(group);
    renderer.render(scene, camera);

    return () => {
      matPrimary.dispose();
      matSecondary.dispose();
      renderer.dispose();
    };
  }, [concept, accentColor, secondaryColor, t]);

  const posStyle: React.CSSProperties =
    placement === 'background_halo'
      ? { top: 140, left: '50%', transform: `translateX(-50%) scale(${enter})` }
      : { top: 210, right: 32, transform: `scale(${enter})` };

  return (
    <div
      style={{
        position: 'absolute',
        width: 360,
        height: 360,
        opacity: enter * exit * 0.9,
        pointerEvents: 'none',
        ...posStyle,
      }}
    >
      <canvas ref={canvasRef} width={420} height={420} style={{ width: '100%', height: '100%' }} />
    </div>
  );
};
