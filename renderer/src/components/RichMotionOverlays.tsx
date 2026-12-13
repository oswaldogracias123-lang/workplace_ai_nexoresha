import React from 'react';
import { Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Scissors, CheckCircle2, ArrowRight, ArrowUpRight, Link2, Braces, HardDrive, Sparkles, Zap, UploadCloud } from 'lucide-react';
import { GoogleMultiLayerOverlays } from './GoogleMultiLayerOverlays';

interface Props {
  variant: string;
  accentColor: string;
  secondaryColor: string;
  sceneStartFrame: number;
  durationFrames: number;
}

const AE_SNAP = Easing.bezier(0.16, 1, 0.3, 1);

const BigSticker: React.FC<{
  src: string;
  size?: number;
  x: number;
  y: number;
  tilt?: number;
  scale?: number;
  opacity?: number;
  label?: string;
}> = ({ src, size = 84, x, y, tilt = 0, scale = 1, opacity = 1, label }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) scale(${scale}) rotate(${tilt}deg)`,
      opacity,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
    }}
  >
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 22,
        background: '#FFFFFF',
        border: '5px solid #FFFFFF',
        boxShadow: '0 16px 36px rgba(0,0,0,0.58)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Math.round(size * 0.18),
      }}
    >
      <img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    </div>
    {label && (
      <span
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 15,
          fontWeight: 900,
          color: '#FFFFFF',
          background: 'rgba(10,13,20,0.9)',
          padding: '3px 10px',
          borderRadius: 8,
        }}
      >
        {label}
      </span>
    )}
  </div>
);

const PolaroidCard: React.FC<{
  img: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  scale: number;
  caption?: string;
  t: number;
}> = ({ img, x, y, w, h, rot, scale, caption, t }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      background: '#FFFFFF',
      borderRadius: 16,
      padding: 10,
      paddingBottom: caption ? 34 : 10,
      boxShadow: '0 20px 44px rgba(0,0,0,0.62)',
      transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
      overflow: 'hidden',
    }}
  >
    <div style={{ width: '100%', height: '100%', borderRadius: 10, overflow: 'hidden' }}>
      <img src={staticFile(`assets/images/${img}`)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + t * 0.04})` }} />
    </div>
    {caption && (
      <div style={{ position: 'absolute', bottom: 7, left: 0, right: 0, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 800, color: '#0F172A' }}>
        {caption}
      </div>
    )}
  </div>
);

export const RichMotionOverlays: React.FC<Props> = ({
  variant,
  accentColor,
  secondaryColor,
  sceneStartFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - sceneStartFrame);
  const t = localFrame / fps;

  const enter = interpolate(localFrame, [0, 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
  const exit = interpolate(localFrame, [Math.max(0, durationFrames - 3), durationFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const floatY = Math.sin(t * 2.8) * 7;

  // 1. POLAROID STACK DEAL
  if (variant === 'polaroid_stack_deal') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: exit, pointerEvents: 'none' }}>
        <PolaroidCard img="minimal_laptop.jpg" x={270} y={240 + floatY} w={230} h={210} rot={-12} scale={enter} caption="EDIT" t={t} />
        <PolaroidCard img="studio_gradient.jpg" x={810} y={240 - floatY} w={230} h={210} rot={12} scale={enter} caption="CREATE" t={t} />
        <PolaroidCard img="workspace_desk.jpg" x={540} y={220 + floatY * 0.4} w={265} h={240} rot={-2} scale={enter * 1.04} caption="ONE WEBSITE" t={t} />
        <BigSticker src="assets/icons/logo_googlechrome.svg" size={78} x={665} y={115} tilt={8} scale={enter} />
      </div>
    );
  }

  // 2. TOOLCHART BRAND CORE & ORBITING LOGOS
  if (variant === 'toolchart_brand_core') {
    const corePop = localFrame <= 5
      ? interpolate(localFrame, [0, 5], [0, 1.15], { extrapolateRight: 'clamp', easing: AE_SNAP })
      : interpolate(localFrame, [5, 9], [1.15, 1.0], { extrapolateRight: 'clamp', easing: AE_SNAP });
    const orbitLogos = [
      { src: 'assets/icons/logo_adobeacrobatreader.svg', angle: -148, r: 280, label: 'PDF' },
      { src: 'assets/icons/logo_figma.svg', angle: -110, r: 240, label: 'DESIGN' },
      { src: 'assets/icons/logo_notion.svg', angle: -70, r: 240, label: 'DOCS' },
      { src: 'assets/icons/logo_openai.svg', angle: -32, r: 280, label: 'AI' },
    ];
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: exit, pointerEvents: 'none' }}>
        <svg width={1080} height={500} style={{ position: 'absolute', inset: 0, opacity: 0.55 }}>
          <circle cx={540} cy={275} r={195} fill="none" stroke={secondaryColor} strokeWidth={3} strokeDasharray="22 14" transform={`rotate(${t * 42} 540 275)`} />
          <circle cx={540} cy={275} r={265} fill="none" stroke={accentColor} strokeWidth={2} strokeDasharray="44 20" transform={`rotate(${-t * 28} 540 275)`} />
        </svg>
        {orbitLogos.map((lg, i) => {
          const rad = ((lg.angle + Math.sin(t * 2.5 + i) * 6) * Math.PI) / 180;
          const dist = interpolate(enter, [0, 1], [lg.r + 140, lg.r]);
          return <BigSticker key={lg.src} src={lg.src} size={82} x={540 + Math.cos(rad) * dist} y={295 + Math.sin(rad) * dist * 0.72 + floatY} tilt={(i - 1.5) * 7} scale={enter} label={lg.label} />;
        })}
        <div style={{ position: 'absolute', left: '50%', top: 275 + floatY * 0.4, transform: `translate(-50%, -50%) scale(${corePop})`, display: 'flex', alignItems: 'center', gap: 18 }}>
          <svg width={90} height={90} viewBox="0 0 80 80" style={{ filter: `drop-shadow(0 12px 30px ${accentColor}AA)` }}>
            <rect x={8} y={38} width={16} height={34} rx={6} fill={accentColor} />
            <rect x={32} y={20} width={16} height={52} rx={6} fill={secondaryColor} />
            <rect x={56} y={8} width={16} height={64} rx={6} fill="#FFFFFF" />
          </svg>
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 80, fontWeight: 900, letterSpacing: '-0.04em', color: '#FFFFFF', textShadow: `0 8px 30px #000, 0 0 32px ${accentColor}` }}>
            Tool<span style={{ color: secondaryColor }}>Chart</span>
          </span>
        </div>
      </div>
    );
  }

  // 3. SPLIT-CARD PHOTO WIPE
  if (variant === 'split_photo_wipe') {
    const wipe = interpolate(localFrame, [3, 18], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: '50%', top: 240 + floatY * 0.4, width: 780, height: 260, transform: 'translate(-50%, -50%)', borderRadius: 26, overflow: 'hidden', border: `3px solid ${secondaryColor}`, boxShadow: '0 24px 60px rgba(0,0,0,0.7)' }}>
          <img src={staticFile('assets/images/web_links.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.4) contrast(1.1)' }} />
          <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - wipe}% 0 0)` }}>
            <img src={staticFile('assets/images/file_folder.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ position: 'absolute', left: `${wipe}%`, top: 0, bottom: 0, width: 5, background: secondaryColor, boxShadow: `0 0 18px ${secondaryColor}` }} />
          <div style={{ position: 'absolute', bottom: 16, right: 20, background: secondaryColor, color: '#050811', fontFamily: 'Inter, sans-serif', fontSize: 22, fontWeight: 900, padding: '6px 16px', borderRadius: 10 }}>
            1 HUB
          </div>
        </div>
      </div>
    );
  }

  // 4. GLASS BROWSER HERO
  if (variant === 'glass_browser_hero') {
    const msg = 'toolchart.com/workspace';
    const chars = Math.min(msg.length, Math.floor(localFrame * 1.1));
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: '50%', top: 235 + floatY * 0.4, width: 820, height: 250, transform: `translate(-50%, -50%) scale(${enter})`, borderRadius: 26, overflow: 'hidden', border: `3px solid ${accentColor}`, boxShadow: '0 24px 60px rgba(0,0,0,0.75)' }}>
          <img src={staticFile('assets/images/ai_abstract_dark.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
          <div style={{ position: 'relative', margin: '36px auto', width: '84%', background: 'rgba(6,9,19,0.86)', border: `2px solid ${secondaryColor}`, borderRadius: 99, padding: '14px 26px', fontFamily: 'monospace', fontSize: 26, fontWeight: 800, color: '#FFFFFF' }}>
            https://{msg.slice(0, chars)}|
          </div>
          <div style={{ position: 'relative', textAlign: 'center', fontFamily: 'Inter, sans-serif', fontSize: 28, fontWeight: 900, color: secondaryColor, textShadow: '0 4px 12px #000' }}>
            ALL-IN-ONE FILE ENGINE
          </div>
        </div>
      </div>
    );
  }

  // 5. WEBSITES COLLAPSE (5 STICKERS SLASHED -> 1)
  if (variant === 'websites_collapse') {
    const slash = interpolate(localFrame, [6, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
    const logos = [
      'assets/icons/logo_googlechrome.svg',
      'assets/icons/logo_adobeacrobatreader.svg',
      'assets/icons/logo_figma.svg',
      'assets/icons/logo_dropbox.svg',
      'assets/icons/logo_slack.svg',
    ];
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: exit, pointerEvents: 'none' }}>
        {logos.map((src, i) => (
          <BigSticker
            key={src}
            src={src}
            size={88}
            x={interpolate(slash, [0, 1], [160 + i * 190, 540])}
            y={interpolate(slash, [0, 1], [175 + Math.abs(i - 2) * 24 + floatY, 265])}
            tilt={(i - 2) * 9}
            scale={interpolate(slash, [0, 1], [enter, 0.3])}
            opacity={interpolate(slash, [0, 0.85, 1], [1, 0.7, 0])}
          />
        ))}
        <svg width={1080} height={500} style={{ position: 'absolute', inset: 0 }}>
          <line x1={110} y1={200} x2={970} y2={150} stroke="#E03A3E" strokeWidth={10} strokeLinecap="round" strokeDasharray={920} strokeDashoffset={interpolate(slash, [0, 0.7], [920, 0], { extrapolateRight: 'clamp' })} opacity={interpolate(slash, [0.7, 1], [1, 0], { extrapolateLeft: 'clamp' })} />
        </svg>
        <div style={{ position: 'absolute', left: '50%', top: 265, transform: `translate(-50%, -50%) scale(${interpolate(slash, [0.35, 1], [0.4, 1.08], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP })})`, opacity: interpolate(slash, [0.35, 0.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), display: 'flex', alignItems: 'center', gap: 18, background: `linear-gradient(135deg, ${accentColor}, ${secondaryColor})`, padding: '18px 42px', borderRadius: 99, boxShadow: `0 20px 50px ${accentColor}88` }}>
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 38, fontWeight: 900, color: '#050811' }}>5 APPS</span>
          <ArrowRight size={38} color="#050811" strokeWidth={3.5} />
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 38, fontWeight: 900, color: '#050811' }}>1 WORKSPACE</span>
        </div>
      </div>
    );
  }

  // 6. DRAG-DROP UPLOAD PORTAL
  if (variant === 'drag_drop_portal') {
    const drop = interpolate(localFrame, [4, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <PolaroidCard img="photo_edit.jpg" x={interpolate(drop, [0, 1], [220, 440])} y={interpolate(drop, [0, 1], [140, 230])} w={180} h={160} rot={-10} scale={enter} t={t} />
        <PolaroidCard img="pdf_docs.jpg" x={interpolate(drop, [0, 1], [860, 640])} y={interpolate(drop, [0, 1], [140, 230])} w={180} h={160} rot={10} scale={enter} t={t} />
        <div style={{ position: 'absolute', left: '50%', top: 340, transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(6,9,19,0.9)', border: `3px dashed ${secondaryColor}`, borderRadius: 20, padding: '14px 32px' }}>
          <UploadCloud size={34} color={secondaryColor} />
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 26, fontWeight: 900, color: '#FFFFFF' }}>DROP &amp; PROMPT</span>
        </div>
      </div>
    );
  }

  // 7. PROMPT WAVE CALLOUT
  if (variant === 'prompt_wave_callout') {
    const msg = 'Remove pages 2-4 from all PDFs';
    const chars = Math.min(msg.length, Math.floor(localFrame * 1.3));
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: '50%', top: 235 + floatY * 0.4, width: 840, height: 220, transform: `translate(-50%, -50%) scale(${enter})`, borderRadius: 28, overflow: 'hidden', border: `3px solid ${accentColor}`, boxShadow: '0 24px 60px rgba(0,0,0,0.75)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px 36px' }}>
          <img src={staticFile('assets/images/code_json.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45 }} />
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
            <Sparkles size={30} color={secondaryColor} />
            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 22, fontWeight: 900, color: secondaryColor }}>AI PROMPT ENGINE</span>
          </div>
          <div style={{ position: 'relative', fontFamily: 'monospace', fontSize: 28, fontWeight: 800, color: '#FFFFFF', textShadow: '0 2px 10px #000' }}>
            &quot;{msg.slice(0, chars)}|&quot;
          </div>
        </div>
        <BigSticker src="assets/icons/logo_openai.svg" size={84} x={115} y={135 - floatY} tilt={-8} scale={enter} />
        <BigSticker src="assets/icons/logo_anthropic.svg" size={84} x={965} y={325 + floatY} tilt={8} scale={enter} />
      </div>
    );
  }

  // 8. BATCH PDF POLAROID GRID
  if (variant === 'batch_pdf_grid') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <PolaroidCard img="pdf_docs.jpg" x={300} y={185 + floatY} w={210} h={175} rot={-8} scale={enter} caption="DOC_01.PDF" t={t} />
        <PolaroidCard img="file_folder.jpg" x={540} y={230 - floatY} w={210} h={175} rot={3} scale={enter} caption="DOC_02.PDF" t={t} />
        <PolaroidCard img="pdf_docs.jpg" x={780} y={185 + floatY} w={210} h={175} rot={9} scale={enter} caption="DOC_03.PDF" t={t} />
        <div style={{ position: 'absolute', left: '50%', top: 365, transform: 'translate(-50%, -50%)', background: '#E03A3E', color: '#FFFFFF', fontFamily: 'Inter, sans-serif', fontSize: 24, fontWeight: 900, padding: '10px 26px', borderRadius: 99, boxShadow: '0 12px 28px rgba(224,58,62,0.6)' }}>
          3 PDFs QUEUED
        </div>
      </div>
    );
  }

  // 9. PDF PAPER CASCADE
  if (variant === 'pdf_paper_cascade') {
    const eject = interpolate(localFrame, [8, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
    const sheets = [-22, -11, 0, 11, 22];
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <BigSticker src="assets/icons/logo_adobeacrobatreader.svg" size={86} x={135} y={200 + floatY} tilt={-10} scale={enter} />
        <BigSticker src="assets/icons/icon_scissors.svg" size={82} x={945} y={200 - floatY} tilt={12} scale={enter} />
        {sheets.map((deg, idx) => {
          const isEjected = idx === 1 || idx === 2;
          const flyY = isEjected ? interpolate(eject, [0, 1], [0, -220]) : 0;
          const flyOp = isEjected ? interpolate(eject, [0.3, 1], [1, 0], { extrapolateLeft: 'clamp' }) : 1;
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: 540 + (idx - 2) * 52,
                top: 235 + flyY + floatY * 0.4,
                width: 160,
                height: 210,
                background: '#FFFFFF',
                borderRadius: 14,
                boxShadow: '0 20px 42px rgba(0,0,0,0.55)',
                transform: `translate(-50%, -50%) rotate(${interpolate(eject, [0, 1], [deg, (idx - 2) * 4])}deg)`,
                opacity: flyOp,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ background: '#E03A3E', color: '#FFF', fontSize: 14, fontWeight: 900, padding: '3px 9px', borderRadius: 6 }}>PDF</span>
                <span style={{ fontSize: 14, fontWeight: 800, color: '#475569' }}>P.{idx + 1}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                <div style={{ height: 8, width: '88%', background: '#CBD5E1', borderRadius: 4 }} />
                <div style={{ height: 8, width: '68%', background: '#CBD5E1', borderRadius: 4 }} />
                <div style={{ height: 8, width: '92%', background: '#CBD5E1', borderRadius: 4 }} />
              </div>
              <div style={{ height: 12 }} />
            </div>
          );
        })}
      </div>
    );
  }

  // 10. GREEN CHECK CASCADE
  if (variant === 'green_check_cascade') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: '50%', top: 225 + floatY * 0.4, transform: `translate(-50%, -50%) scale(${enter})`, display: 'flex', alignItems: 'center', gap: 18, background: '#FFFFFF', padding: '22px 38px', borderRadius: 24, boxShadow: '0 24px 50px rgba(0,0,0,0.6)' }}>
          <CheckCircle2 size={52} color="#10B981" strokeWidth={3} />
          <div>
            <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 32, fontWeight: 900, color: '#0F172A' }}>OUTPUT.PDF READY</div>
            <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 18, fontWeight: 700, color: '#10B981' }}>ALL PAGES CLEANED AT ONCE</div>
          </div>
        </div>
      </div>
    );
  }

  // 11. COMPRESSION HYDRAULIC SQUEEZE
  if (variant === 'compression_squeeze') {
    const squeeze = interpolate(localFrame, [4, 20], [1.18, 0.78], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
    const mbVal = interpolate(localFrame, [4, 22], [48.2, 4.1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <PolaroidCard img="photo_edit.jpg" x={360} y={220 + floatY} w={250} h={210} rot={-3} scale={squeeze} caption="COMPRESSED" t={t} />
        <BigSticker src="assets/icons/icon_file-archive.svg" size={94} x={680} y={190 - floatY} scale={squeeze} />
        <div style={{ position: 'absolute', left: 680, top: 290, transform: 'translate(-50%, -50%)', fontFamily: 'monospace', fontSize: 36, fontWeight: 900, color: '#10B981', textShadow: '0 4px 16px #000' }}>
          48MB → {mbVal.toFixed(1)}MB
        </div>
      </div>
    );
  }

  // 12. ASPECT MORPH FRAME (VIDEO CAMERA PHOTO + 16:9->9:16 CROP)
  if (variant === 'aspect_morph_frame') {
    const w = interpolate(localFrame, [4, 18], [460, 220], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: '50%', top: 230 + floatY * 0.4, width: w, height: 260, transform: 'translate(-50%, -50%)', borderRadius: 20, overflow: 'hidden', border: '5px solid #FFD166', boxShadow: '0 0 36px rgba(255,209,102,0.55)' }}>
          <img src={staticFile('assets/images/video_camera.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', top: 12, left: 12, background: '#FFD166', color: '#050811', fontFamily: 'Inter, sans-serif', fontSize: 18, fontWeight: 900, padding: '4px 12px', borderRadius: 8 }}>
            9:16 CROP
          </div>
        </div>
        <BigSticker src="assets/icons/logo_ffmpeg.svg" size={84} x={180} y={220 - floatY} tilt={-8} scale={enter} label="CONVERT" />
        <BigSticker src="assets/icons/icon_refresh-cw.svg" size={84} x={900} y={220 + floatY} tilt={8} scale={enter} label="RESIZE" />
      </div>
    );
  }

  // 13. LIVE WAVEFORM + AUDIO STUDIO PHOTO
  if (variant === 'waveform_photo_pair') {
    const bars = Array.from({ length: 18 }, (_, i) => 22 + Math.abs(Math.sin(t * 7 + i * 0.8)) * 78);
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <PolaroidCard img="audio_studio.jpg" x={280} y={225 + floatY} w={250} h={210} rot={-5} scale={enter} caption="AUDIO & IMG" t={t} />
        <div style={{ position: 'absolute', left: 500, top: 225, transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: 9 }}>
          {bars.map((h, i) => (
            <div key={i} style={{ width: 10, height: h, borderRadius: 99, background: i > 12 ? '#E03A3E' : secondaryColor, boxShadow: `0 0 14px ${secondaryColor}66` }} />
          ))}
        </div>
        <BigSticker src="assets/icons/logo_spotify.svg" size={78} x={920} y={150 - floatY} tilt={8} scale={enter} />
      </div>
    );
  }

  // 14. NLE TIMELINE STRIP
  if (variant === 'nle_timeline_strip') {
    const playheadX = interpolate(localFrame, [0, Math.max(20, durationFrames)], [40, 740], { extrapolateRight: 'clamp' });
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: '50%', top: 230 + floatY * 0.4, width: 800, height: 240, transform: `translate(-50%, -50%) scale(${enter})`, borderRadius: 24, overflow: 'hidden', border: `3px solid ${accentColor}`, boxShadow: '0 24px 60px rgba(0,0,0,0.75)' }}>
          <img src={staticFile('assets/images/editing_timeline.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: playheadX, width: 5, background: '#E03A3E', boxShadow: '0 0 18px #E03A3E' }} />
        </div>
        <BigSticker src="assets/icons/logo_adobeaftereffects.svg" size={84} x={130} y={130 - floatY} tilt={-8} scale={enter} />
        <BigSticker src="assets/icons/logo_adobepremierepro.svg" size={84} x={950} y={320 + floatY} tilt={8} scale={enter} />
      </div>
    );
  }

  // 15. EPHEMERAL CLOUD VAULT
  if (variant === 'ephemeral_cloud_vault') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <PolaroidCard img="cloud_server.jpg" x={360} y={225 + floatY} w={280} h={220} rot={-3} scale={enter} caption="TEMP STORAGE" t={t} />
        <div style={{ position: 'absolute', left: 730, top: 225 - floatY, transform: 'translate(-50%, -50%)', background: '#FFFFFF', padding: '18px 28px', borderRadius: 22, boxShadow: '0 20px 44px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <HardDrive size={36} color="#4B9DFB" />
          <span style={{ fontFamily: 'monospace', fontSize: 30, fontWeight: 900, color: '#0F172A' }}>24:00:00</span>
        </div>
      </div>
    );
  }

  // 16. LINK SHRINK PILL
  if (variant === 'link_shrink_pill') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <PolaroidCard img="web_links.jpg" x={330} y={225 + floatY} w={270} h={210} rot={-4} scale={enter} caption="SHORT LINKS" t={t} />
        <div style={{ position: 'absolute', left: 730, top: 225 - floatY, transform: 'translate(-50%, -50%)', background: '#FFFFFF', padding: '18px 32px', borderRadius: 99, boxShadow: '0 20px 44px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <Link2 size={34} color="#0284C7" />
          <span style={{ fontFamily: 'monospace', fontSize: 32, fontWeight: 900, color: '#0F172A' }}>t.ch/x9k2</span>
        </div>
      </div>
    );
  }

  // 17. JSON DATA MATRIX
  if (variant === 'json_data_matrix') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <PolaroidCard img="code_json.jpg" x={330} y={225 + floatY} w={270} h={210} rot={4} scale={enter} caption="DUMMY JSON" t={t} />
        <div style={{ position: 'absolute', left: 730, top: 225 - floatY, transform: 'translate(-50%, -50%)', background: '#FFFFFF', padding: '18px 28px', borderRadius: 22, boxShadow: '0 20px 44px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Braces size={34} color="#10B981" />
          <span style={{ fontFamily: 'monospace', fontSize: 26, fontWeight: 900, color: '#0F172A' }}>{`{ "id": 104 }`}</span>
        </div>
      </div>
    );
  }

  // 18. SPLIT COMPARISON BARS
  if (variant === 'split_comparison_bars') {
    const fill = interpolate(localFrame, [4, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
    return (
      <div style={{ position: 'absolute', top: 90 + floatY * 0.4, left: 80, right: 80, opacity: enter * exit, display: 'flex', flexDirection: 'column', gap: 18, pointerEvents: 'none' }}>
        <div style={{ background: 'rgba(15,18,28,0.9)', border: '2px solid #E03A3E', borderRadius: 18, padding: '16px 24px', boxShadow: '0 18px 40px rgba(0,0,0,0.6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Inter, sans-serif', fontSize: 24, fontWeight: 800, color: '#FCA5A5', marginBottom: 10 }}>
            <span>5 SEPARATE WEBSITES</span>
            <span>12 MIN</span>
          </div>
          <div style={{ height: 14, background: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ width: `${fill * 92}%`, height: '100%', background: '#E03A3E', borderRadius: 99 }} />
          </div>
        </div>
        <div style={{ background: 'rgba(15,18,28,0.92)', border: `3px solid ${secondaryColor}`, borderRadius: 18, padding: '18px 24px', boxShadow: `0 18px 45px ${accentColor}55` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Inter, sans-serif', fontSize: 26, fontWeight: 900, color: '#FFFFFF', marginBottom: 10 }}>
            <span>TOOLCHART WORKSPACE</span>
            <span style={{ color: '#10B981' }}>4 SEC</span>
          </div>
          <div style={{ height: 14, background: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ width: `${fill * 18}%`, height: '100%', background: '#10B981', borderRadius: 99 }} />
          </div>
        </div>
      </div>
    );
  }

  // 19. MULTI-PHOTO IMPLOSION (5 PHOTOS -> 1)
  if (variant === 'multi_photo_implosion') {
    const pull = interpolate(localFrame, [6, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: AE_SNAP });
    const imgs = ['file_folder.jpg', 'pdf_docs.jpg', 'photo_edit.jpg', 'audio_studio.jpg', 'web_links.jpg'];
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: exit, pointerEvents: 'none' }}>
        {imgs.map((im, i) => (
          <PolaroidCard
            key={`${im}-${i}`}
            img={im}
            x={interpolate(pull, [0, 1], [150 + i * 195, 540])}
            y={interpolate(pull, [0, 1], [180 + Math.abs(i - 2) * 20, 235])}
            w={165}
            h={145}
            rot={(i - 2) * 10}
            scale={interpolate(pull, [0, 1], [enter, 0.25])}
            t={t}
          />
        ))}
        <div style={{ position: 'absolute', left: '50%', top: 240, transform: `translate(-50%, -50%) scale(${pull})`, fontFamily: 'Inter, sans-serif', fontSize: 48, fontWeight: 900, color: '#FFFFFF', background: `linear-gradient(135deg, ${accentColor}, ${secondaryColor})`, padding: '14px 36px', borderRadius: 99, boxShadow: `0 18px 44px ${accentColor}88` }}>
          5 → 1 HUB
        </div>
      </div>
    );
  }

  // 20. WORKFLOW BENTO DUO
  if (variant === 'workflow_bento_duo') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
        <PolaroidCard img="workspace_desk.jpg" x={330} y={225 + floatY} w={340} h={230} rot={-4} scale={enter} caption="WORK FASTER" t={t} />
        <PolaroidCard img="editing_timeline.jpg" x={750} y={225 - floatY} w={340} h={230} rot={4} scale={enter} caption="ZERO CLUTTER" t={t} />
      </div>
    );
  }

  // 21. FORMAT CAROUSEL ORBIT (BIG 100px STICKERS + CONNECTORS)
  if (variant === 'format_carousel_orbit') {
    const items = [
      { src: 'assets/icons/icon_file-text.svg', label: 'PDF' },
      { src: 'assets/icons/icon_file-video.svg', label: 'MP4' },
      { src: 'assets/icons/icon_file-image.svg', label: 'PNG' },
      { src: 'assets/icons/icon_file-audio.svg', label: 'MP3' },
      { src: 'assets/icons/icon_file-archive.svg', label: 'ZIP' },
    ];
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: exit, pointerEvents: 'none' }}>
        <svg width={1080} height={500} style={{ position: 'absolute', inset: 0 }}>
          <path d="M 140 240 Q 540 90 940 240" fill="none" stroke={secondaryColor} strokeWidth={5} strokeDasharray="14 10" opacity={0.8} />
        </svg>
        {items.map((it, i) => (
          <BigSticker key={it.label} src={it.src} size={96} x={140 + i * 200} y={220 + Math.sin(t * 3 + i * 1.1) * 24} tilt={(i - 2) * 5} scale={enter} label={it.label} />
        ))}
      </div>
    );
  }

  // 22. STICKER BURST (BIG 100px MULTI-BRAND LOGOS)
  if (variant === 'sticker_burst') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: exit, pointerEvents: 'none' }}>
        <BigSticker src="assets/icons/logo_adobeacrobatreader.svg" size={92} x={165} y={220 + floatY} tilt={-8} scale={enter} label="PDF" />
        <BigSticker src="assets/icons/logo_figma.svg" size={96} x={355} y={160 - floatY} tilt={5} scale={enter} label="DESIGN" />
        <BigSticker src="assets/icons/logo_openai.svg" size={106} x={540} y={200 + floatY * 0.5} tilt={-3} scale={enter} label="AI" />
        <BigSticker src="assets/icons/logo_notion.svg" size={94} x={725} y={160 - floatY} tilt={6} scale={enter} label="DOCS" />
        <BigSticker src="assets/icons/icon_zap.svg" size={92} x={915} y={220 + floatY} tilt={-6} scale={enter} label="FAST" />
      </div>
    );
  }

  const GOOGLE_VARIANTS = new Set([
    'google_ai_hook', 'google_time_saver', 'google_five_countdown',
    'pomelli_brand_card', 'pomelli_link_to_post', 'pomelli_social_cards',
    'stitch_ui_builder', 'stitch_wireframe_snap',
    'opal_workflow_nodes', 'opal_automation_card',
    'spark_background_agent', 'spark_focus_mode',
    'mixboard_moodboard', 'mixboard_palette_swatches', 'google_finale_lockup',
  ]);
  if (GOOGLE_VARIANTS.has(variant)) {
    return <GoogleMultiLayerOverlays variant={variant} sceneStartFrame={sceneStartFrame} durationFrames={durationFrames} />;
  }

  // 23. CTA FINALE LOCKUP
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 500, opacity: enter * exit, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: '50%', top: 215 + floatY * 0.4, transform: `translate(-50%, -50%) scale(${enter})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
        <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 82, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.04em', textShadow: `0 8px 30px ${accentColor}` }}>
          Tool<span style={{ color: secondaryColor }}>Chart</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: `linear-gradient(135deg, ${accentColor}, ${secondaryColor})`, padding: '16px 36px', borderRadius: 99, boxShadow: `0 16px 40px ${accentColor}88` }}>
          <Zap size={30} color="#050811" />
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 30, fontWeight: 900, color: '#050811' }}>TRY IT NOW</span>
          <ArrowUpRight size={30} color="#050811" strokeWidth={3} />
        </div>
      </div>
      <BigSticker src="assets/icons/logo_googlechrome.svg" size={86} x={150} y={210 - floatY} tilt={-8} scale={enter} />
      <BigSticker src="assets/icons/logo_openai.svg" size={86} x={930} y={210 + floatY} tilt={8} scale={enter} />
    </div>
  );
};
