import React from 'react';
import { Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ArrowRight, CheckCircle2, Link2, Sparkles, Zap } from 'lucide-react';

interface Props {
  variant: string;
  sceneStartFrame: number;
  durationFrames: number;
}

const AE_SNAP = Easing.bezier(0.16, 1, 0.3, 1);

const LayerBadge: React.FC<{
  src: string;
  x: number;
  y: number;
  size?: number;
  rot?: number;
  scale?: number;
  glow?: string;
}> = ({ src, x, y, size = 76, rot = 0, scale = 1, glow = 'rgba(251,188,4,0.45)' }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: size,
      height: size,
      borderRadius: Math.round(size * 0.28),
      background: 'linear-gradient(145deg, #FFFFFF 0%, #F1F5F9 100%)',
      border: '3px solid rgba(255,255,255,0.95)',
      boxShadow: `0 18px 38px rgba(0,0,0,0.55), 0 0 24px ${glow}`,
      transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: Math.round(size * 0.2),
    }}
  >
    <img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
  </div>
);

const PhotoLayer: React.FC<{
  img: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  scale?: number;
  t: number;
  ring?: string;
  tag?: string;
}> = ({ img, x, y, w, h, rot = 0, scale = 1, t, ring = '#FBBC04', tag }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 24,
      overflow: 'hidden',
      border: `2.5px solid ${ring}`,
      boxShadow: `0 22px 48px rgba(0,0,0,0.62), 0 0 28px ${ring}44`,
      transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
    }}
  >
    <img
      src={staticFile(`assets/images/${img}`)}
      style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + t * 0.05})` }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to top, rgba(11,13,18,0.72) 0%, transparent 50%)',
      }}
    />
    {tag && (
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          left: 12,
          background: ring,
          color: '#0B0D12',
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 13,
          fontWeight: 800,
          padding: '4px 10px',
          borderRadius: 99,
        }}
      >
        {tag}
      </div>
    )}
  </div>
);

export const GoogleMultiLayerOverlays: React.FC<Props> = ({
  variant,
  sceneStartFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - sceneStartFrame);
  const t = localFrame / fps;

  const enter = interpolate(localFrame, [0, 6], [0.75, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: AE_SNAP,
  });
  const enterAlpha = interpolate(localFrame, [0, 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exit = interpolate(localFrame, [Math.max(0, durationFrames - 3), durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = enterAlpha * exit;
  const floatY = Math.sin(t * 3.0) * 7;
  const dashFlow = -(localFrame * 3.5) % 44;

  // 1. GOOGLE AI HOOK
  if (variant === 'google_ai_hook') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        {/* Layer 1: Glow Halo */}
        <div style={{ position: 'absolute', left: 540, top: 175, width: 520, height: 150, transform: 'translate(-50%, -50%)', background: 'radial-gradient(ellipse, rgba(66,133,244,0.45), rgba(251,188,4,0.25), transparent 70%)', filter: 'blur(26px)' }} />
        {/* Layer 2: Floating Photo + Hero Pill */}
        <PhotoLayer img="g_3d_ai.jpg" x={285} y={175 + floatY * 0.5} w={210} h={155} rot={-6} scale={enter} t={t} ring="#4285F4" tag="GOOGLE LABS" />
        <div style={{ position: 'absolute', left: 650, top: 175 - floatY * 0.4, transform: `translate(-50%, -50%) scale(${enter})`, background: 'linear-gradient(135deg, #FBBC04 0%, #F59E0B 100%)', padding: '18px 34px', borderRadius: 26, boxShadow: '0 22px 48px rgba(251,188,4,0.48)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sparkles size={30} color="#0B0D12" />
          <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 34, fontWeight: 900, color: '#0B0D12', letterSpacing: '-0.03em' }}>5 FREE AI TOOLS</span>
        </div>
        {/* Layer 3: Foreground Glossy Logos */}
        <LayerBadge src="assets/icons/logo_google.svg" x={165} y={125 - floatY} size={74} rot={-10} scale={enter} glow="rgba(66,133,244,0.6)" />
        <LayerBadge src="assets/icons/logo_googlegemini.svg" x={910} y={125 + floatY} size={74} rot={10} scale={enter} glow="rgba(168,85,247,0.6)" />
      </div>
    );
  }

  // 2. TIME & MONEY SAVER
  if (variant === 'google_time_saver') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <PhotoLayer img="google_time.jpg" x={315} y={180 + floatY * 0.5} w={245} h={165} rot={-5} scale={enter} t={t} ring="#34D399" tag="SAVE TIME" />
        <PhotoLayer img="g_3d_ai.jpg" x={535} y={160 - floatY * 0.3} w={215} h={150} rot={4} scale={enter} t={t} ring="#FBBC04" tag="$0 FREE" />
        <div style={{ position: 'absolute', left: 790, top: 185 + floatY * 0.8, transform: `translate(-50%, -50%) scale(${enter})`, background: '#34D399', padding: '14px 26px', borderRadius: 99, boxShadow: '0 18px 38px rgba(52,211,153,0.5)', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 25, fontWeight: 900, color: '#0B0D12' }}>
          10× FASTER
        </div>
        <LayerBadge src="assets/icons/icon_zap.svg" x={915} y={120 - floatY} size={68} rot={12} scale={enter} glow="rgba(52,211,153,0.6)" />
      </div>
    );
  }

  // 3. FIVE TOOLS COUNTDOWN
  if (variant === 'google_five_countdown') {
    const items = [
      { n: '01', name: 'POMELLI', col: '#4285F4', icon: 'assets/icons/logo_instagram.svg' },
      { n: '02', name: 'STITCH', col: '#EA4335', icon: 'assets/icons/logo_figma.svg' },
      { n: '03', name: 'OPAL', col: '#FBBC04', icon: 'assets/icons/icon_zap.svg' },
      { n: '04', name: 'SPARK', col: '#34D399', icon: 'assets/icons/logo_googlegemini.svg' },
      { n: '05', name: 'MIXBOARD', col: '#A855F7', icon: 'assets/icons/icon_layers.svg' },
    ];
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: '50%', top: 175 + floatY * 0.4, transform: 'translate(-50%, -50%)', display: 'flex', gap: 16 }}>
          {items.map((it, i) => {
            const pop = interpolate(localFrame, [i * 2, i * 2 + 5], [0.65, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
            return (
              <div key={it.n} style={{ position: 'relative', width: 148, borderRadius: 24, background: 'rgba(15,18,28,0.88)', border: `2.5px solid ${it.col}`, padding: '16px 10px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transform: `scale(${pop}) translateY(${i % 2 === 0 ? -6 : 6}px)`, boxShadow: `0 18px 36px rgba(0,0,0,0.55), 0 0 22px ${it.col}44` }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: '#FFFFFF', padding: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={staticFile(it.icon)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 22, fontWeight: 800, color: it.col }}>{it.n}</span>
                <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 14, fontWeight: 900, color: '#FAF7F2' }}>{it.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. POMELLI BRAND CARD
  if (variant === 'pomelli_brand_card') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <PhotoLayer img="g_social_creator.jpg" x={315} y={185 + floatY * 0.5} w={235} h={165} rot={-6} scale={enter} t={t} ring="#4285F4" tag="01 · POMELLI" />
        <PhotoLayer img="google_social.jpg" x={540} y={165 - floatY * 0.4} w={225} h={155} rot={4} scale={enter} t={t} ring="#FBBC04" tag="MARKETING AI" />
        <LayerBadge src="assets/icons/logo_instagram.svg" x={785} y={135 + floatY} size={76} rot={8} scale={enter} glow="rgba(236,72,153,0.55)" />
        <LayerBadge src="assets/icons/logo_youtube.svg" x={885} y={215 - floatY} size={72} rot={-8} scale={enter} glow="rgba(239,68,68,0.55)" />
        <LayerBadge src="assets/icons/logo_tiktok.svg" x={765} y={245 + floatY * 0.6} size={64} rot={-5} scale={enter} glow="rgba(56,189,248,0.55)" />
      </div>
    );
  }

  // 5. POMELLI LINK TO POST
  if (variant === 'pomelli_link_to_post') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <svg width={1080} height={420} style={{ position: 'absolute', inset: 0 }}>
          <path d="M 330 175 Q 480 120 620 175" fill="none" stroke="#FBBC04" strokeWidth={5} strokeDasharray="10 8" strokeDashoffset={dashFlow} />
        </svg>
        <div style={{ position: 'absolute', left: 265, top: 175 + floatY * 0.4, transform: `translate(-50%, -50%) scale(${enter})`, background: '#FFFFFF', padding: '14px 24px', borderRadius: 20, boxShadow: '0 18px 38px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link2 size={24} color="#4285F4" />
          <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 22, fontWeight: 800, color: '#0B0D12' }}>yourbrand.com</span>
        </div>
        <PhotoLayer img="g_social_creator.jpg" x={715} y={175 - floatY * 0.5} w={230} h={160} rot={4} scale={enter} t={t} ring="#34D399" tag="VIRAL POSTS" />
        <LayerBadge src="assets/icons/logo_instagram.svg" x={865} y={115 + floatY} size={70} rot={10} scale={enter} glow="rgba(236,72,153,0.6)" />
      </div>
    );
  }

  // 6. POMELLI SOCIAL CARDS
  if (variant === 'pomelli_social_cards') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <PhotoLayer img="google_social.jpg" x={275} y={185 + floatY * 0.6} w={215} h={155} rot={-8} scale={enter} t={t} ring="#4285F4" tag="SOCIAL POSTS" />
        <PhotoLayer img="g_social_creator.jpg" x={540} y={160 - floatY * 0.4} w={235} h={165} rot={0} scale={enter * 1.04} t={t} ring="#FBBC04" tag="BRAND IDEAS" />
        <div style={{ position: 'absolute', left: 820, top: 185 + floatY * 0.6, transform: `translate(-50%, -50%) scale(${enter})`, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ background: '#4285F4', color: '#FFFFFF', padding: '10px 20px', borderRadius: 16, fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 18, fontWeight: 900 }}>REELS + CAPTIONS</div>
          <div style={{ background: '#FBBC04', color: '#0B0D12', padding: '10px 20px', borderRadius: 16, fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 18, fontWeight: 900 }}>AD CONCEPTS ✓</div>
        </div>
        <LayerBadge src="assets/icons/logo_youtube.svg" x={400} y={105 - floatY} size={64} rot={-10} scale={enter} />
      </div>
    );
  }

  // 7. STITCH UI BUILDER
  if (variant === 'stitch_ui_builder') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <PhotoLayer img="g_ui_screen.jpg" x={315} y={180 + floatY * 0.5} w={245} h={165} rot={-5} scale={enter} t={t} ring="#EA4335" tag="02 · STITCH" />
        <PhotoLayer img="google_ui_design.jpg" x={555} y={165 - floatY * 0.4} w={225} h={155} rot={5} scale={enter} t={t} ring="#4285F4" tag="UI DESIGN" />
        <LayerBadge src="assets/icons/logo_figma.svg" x={795} y={135 + floatY} size={78} rot={8} scale={enter} glow="rgba(234,67,53,0.6)" />
        <LayerBadge src="assets/icons/logo_framer.svg" x={885} y={220 - floatY} size={68} rot={-8} scale={enter} glow="rgba(66,133,244,0.6)" />
      </div>
    );
  }

  // 8. STITCH WIREFRAME SNAP
  if (variant === 'stitch_wireframe_snap') {
    const prog = interpolate(localFrame, [0, 16], [0.2, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: 325, top: 175 + floatY * 0.4, transform: `translate(-50%, -50%) scale(${enter})`, background: 'rgba(15,18,28,0.92)', border: '2px solid #4285F4', borderRadius: 22, padding: '14px 24px', boxShadow: '0 18px 38px rgba(0,0,0,0.55)' }}>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, color: '#34D399', fontWeight: 800 }}>PROMPT</div>
          <div style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 22, color: '#FAF7F2', fontWeight: 800 }}>"SaaS Dashboard App"</div>
        </div>
        <ArrowRight size={34} color="#FBBC04" style={{ position: 'absolute', left: 515, top: 175, transform: 'translate(-50%, -50%)' }} />
        <PhotoLayer img="g_ui_screen.jpg" x={720} y={175 - floatY * 0.4} w={260} h={175} rot={3} scale={enter * (0.9 + 0.1 * prog)} t={t} ring="#34D399" tag="FULL INTERFACE" />
        <LayerBadge src="assets/icons/logo_figma.svg" x={870} y={110 + floatY} size={68} rot={10} scale={enter} />
      </div>
    );
  }

  // 9. OPAL WORKFLOW NODES
  if (variant === 'opal_workflow_nodes') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <svg width={1080} height={420} style={{ position: 'absolute', inset: 0 }}>
          <path d="M 220 175 C 340 110, 420 230, 540 175 C 660 120, 740 230, 860 175" fill="none" stroke="#FBBC04" strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={dashFlow} />
        </svg>
        <div style={{ position: 'absolute', left: 215, top: 175 + floatY, transform: `translate(-50%, -50%) scale(${enter})`, background: '#FFFFFF', padding: '14px 24px', borderRadius: 20, fontFamily: '"JetBrains Mono", monospace', fontSize: 21, fontWeight: 800, color: '#0B0D12', boxShadow: '0 16px 36px rgba(0,0,0,0.5)' }}>DESCRIBE</div>
        <div style={{ position: 'absolute', left: 540, top: 175 - floatY, transform: `translate(-50%, -50%) scale(${enter})`, background: 'linear-gradient(135deg, #FBBC04, #F59E0B)', padding: '16px 30px', borderRadius: 22, fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 28, fontWeight: 900, color: '#0B0D12', boxShadow: '0 20px 44px rgba(251,188,4,0.5)' }}>03 · OPAL</div>
        <div style={{ position: 'absolute', left: 865, top: 175 + floatY, transform: `translate(-50%, -50%) scale(${enter})`, background: '#34D399', padding: '14px 24px', borderRadius: 20, fontFamily: '"JetBrains Mono", monospace', fontSize: 21, fontWeight: 800, color: '#0B0D12', boxShadow: '0 16px 36px rgba(52,211,153,0.45)' }}>WORKFLOW</div>
        <LayerBadge src="assets/icons/logo_googlegemini.svg" x={540} y={102 - floatY} size={60} rot={-6} scale={enter} />
      </div>
    );
  }

  // 10. OPAL AUTOMATION CARD
  if (variant === 'opal_automation_card') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <PhotoLayer img="google_workflow.jpg" x={335} y={180 + floatY * 0.5} w={250} h={168} rot={-4} scale={enter} t={t} ring="#FBBC04" tag="NO-CODE FLOW" />
        <div style={{ position: 'absolute', left: 725, top: 175 - floatY * 0.4, transform: `translate(-50%, -50%) scale(${enter})`, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {['1. PROMPT GOAL', '2. AUTO-CONNECT APIS', '3. WORKFLOW LIVE ✓'].map((step, i) => (
            <div key={step} style={{ background: i === 2 ? '#34D399' : 'rgba(15,18,28,0.9)', border: `2px solid ${i === 2 ? '#34D399' : '#FBBC04'}`, color: i === 2 ? '#0B0D12' : '#FAF7F2', padding: '9px 20px', borderRadius: 16, fontFamily: '"JetBrains Mono", monospace', fontSize: 17, fontWeight: 800 }}>
              {step}
            </div>
          ))}
        </div>
        <LayerBadge src="assets/icons/icon_zap.svg" x={910} y={115 + floatY} size={66} rot={10} scale={enter} />
      </div>
    );
  }

  // 11. SPARK BACKGROUND AGENT
  if (variant === 'spark_background_agent') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <PhotoLayer img="google_assistant.jpg" x={335} y={180 + floatY * 0.5} w={250} h={168} rot={-4} scale={enter} t={t} ring="#34D399" tag="04 · SPARK" />
        <div style={{ position: 'absolute', left: 725, top: 175 - floatY * 0.4, transform: `translate(-50%, -50%) scale(${enter})`, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {['PERSONAL AI AGENT', 'RUNS BACKGROUND TASKS', '24/7 AUTOPILOT'].map((lbl, i) => (
            <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: 10, background: i === 0 ? '#34D399' : 'rgba(15,18,28,0.9)', border: '2px solid #34D399', color: i === 0 ? '#0B0D12' : '#FAF7F2', padding: '9px 20px', borderRadius: 16, fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 18, fontWeight: 900 }}>
              <CheckCircle2 size={20} color={i === 0 ? '#0B0D12' : '#34D399'} />
              {lbl}
            </div>
          ))}
        </div>
        <LayerBadge src="assets/icons/logo_googlegemini.svg" x={200} y={115 - floatY} size={68} rot={-8} scale={enter} glow="rgba(52,211,153,0.6)" />
      </div>
    );
  }

  // 12. SPARK FOCUS MODE
  if (variant === 'spark_focus_mode') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: 540, top: 175, width: 560, height: 120, transform: 'translate(-50%, -50%)', background: 'radial-gradient(ellipse, rgba(52,211,153,0.45), transparent 70%)', filter: 'blur(24px)' }} />
        <div style={{ position: 'absolute', left: 540, top: 175 + floatY * 0.4, transform: `translate(-50%, -50%) scale(${enter})`, background: 'rgba(15,18,28,0.92)', border: '2.5px solid #34D399', padding: '18px 34px', borderRadius: 99, display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 22px 48px rgba(52,211,153,0.35)' }}>
          <div style={{ width: 16, height: 16, borderRadius: 99, background: '#34D399', boxShadow: '0 0 16px #34D399' }} />
          <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 28, fontWeight: 900, color: '#FAF7F2' }}>
            TASKS RUN · <span style={{ color: '#34D399' }}>YOU FOCUS</span>
          </span>
        </div>
        <LayerBadge src="assets/icons/icon_cpu.svg" x={190} y={175 - floatY} size={70} rot={-10} scale={enter} glow="rgba(52,211,153,0.6)" />
        <LayerBadge src="assets/icons/logo_googlegemini.svg" x={890} y={175 + floatY} size={70} rot={10} scale={enter} glow="rgba(168,85,247,0.6)" />
      </div>
    );
  }

  // 13. MIXBOARD MOODBOARD
  if (variant === 'mixboard_moodboard') {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <PhotoLayer img="google_moodboard.jpg" x={255} y={185 + floatY * 0.6} w={215} h={155} rot={-8} scale={enter} t={t} ring="#A855F7" tag="IMAGES" />
        <PhotoLayer img="g_moodboard_art.jpg" x={540} y={160 - floatY * 0.4} w={235} h={175} rot={0} scale={enter * 1.05} t={t} ring="#FBBC04" tag="05 · MIXBOARD" />
        <PhotoLayer img="g_3d_ai.jpg" x={825} y={185 + floatY * 0.6} w={215} h={155} rot={8} scale={enter} t={t} ring="#34D399" tag="IDEAS" />
        <LayerBadge src="assets/icons/icon_wand-2.svg" x={395} y={102 - floatY} size={64} rot={-10} scale={enter} glow="rgba(168,85,247,0.6)" />
        <LayerBadge src="assets/icons/icon_layers.svg" x={685} y={102 + floatY} size={64} rot={10} scale={enter} glow="rgba(251,188,4,0.6)" />
      </div>
    );
  }

  // 14. MIXBOARD PALETTE SWATCHES
  if (variant === 'mixboard_palette_swatches') {
    const swatches = [
      { hex: '#4285F4', tag: 'UI', rot: -8 },
      { hex: '#EA4335', tag: 'ART', rot: -3 },
      { hex: '#FBBC04', tag: 'MOOD', rot: 3 },
      { hex: '#34D399', tag: 'STYLE', rot: 8 },
    ];
    return (
      <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
        <PhotoLayer img="g_moodboard_art.jpg" x={255} y={180 + floatY * 0.4} w={210} h={160} rot={-6} scale={enter} t={t} ring="#FBBC04" tag="ALL IN ONE" />
        <div style={{ position: 'absolute', left: 685, top: 175 - floatY * 0.4, transform: `translate(-50%, -50%) scale(${enter})`, display: 'flex', gap: 14 }}>
          {swatches.map((sw) => (
            <div key={sw.hex} style={{ width: 96, height: 124, borderRadius: 20, background: '#FFFFFF', padding: 7, transform: `rotate(${sw.rot}deg)`, boxShadow: '0 18px 36px rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ flex: 1, background: sw.hex, borderRadius: 13 }} />
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, fontWeight: 800, color: '#0B0D12', textAlign: 'center', marginTop: 4 }}>{sw.tag}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 15. GOOGLE FINALE LOCKUP
  return (
    <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: 540, top: 175, width: 580, height: 150, transform: 'translate(-50%, -50%)', background: 'radial-gradient(ellipse, rgba(251,188,4,0.42), rgba(66,133,244,0.28), transparent 70%)', filter: 'blur(26px)' }} />
      <div style={{ position: 'absolute', left: 540, top: 175 + floatY * 0.4, transform: `translate(-50%, -50%) scale(${enter})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: 60, fontWeight: 900, color: '#FAF7F2', letterSpacing: '-0.04em', textShadow: '0 10px 30px rgba(0,0,0,0.85)' }}>
          Google <span style={{ color: '#FBBC04' }}>AI Tools</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'linear-gradient(135deg, #FBBC04, #34D399)', padding: '10px 26px', borderRadius: 99, boxShadow: '0 16px 38px rgba(251,188,4,0.45)' }}>
          <Zap size={22} color="#0B0D12" />
          <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 19, fontWeight: 800, color: '#0B0D12' }}>POMELLI · STITCH · OPAL · SPARK · MIXBOARD</span>
        </div>
      </div>
      <LayerBadge src="assets/icons/logo_google.svg" x={150} y={135 - floatY} size={78} rot={-10} scale={enter} glow="rgba(66,133,244,0.65)" />
      <LayerBadge src="assets/icons/logo_googlegemini.svg" x={930} y={135 + floatY} size={78} rot={10} scale={enter} glow="rgba(168,85,247,0.65)" />
    </div>
  );
};
