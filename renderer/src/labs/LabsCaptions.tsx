import React from 'react';
import { interpolate, spring } from 'remotion';
import { C, EASE, FONT, FPS } from './system';
import { WORDS, type Word } from './words';

const TOOL_COLORS: Record<string, string> = {
  google: C.yellow,
  free: '#34D399',
  '5': C.yellow,
  pomelli: '#60A5FA',
  stitch: '#F472B6',
  opal: '#C084FC',
  spark: '#34D399',
  mixboard: C.yellow,
  follow: C.yellow,
  more: '#34D399',
};

const KEY_WORDS = new Set(Object.keys(TOOL_COLORS));

interface Chunk {
  words: Word[];
  start: number;
  end: number;
  holdUntil: number;
}

const normalizeKey = (raw: string): string =>
  raw.toLowerCase().replace(/[^a-z0-9]/g, '');

const formatDisplayWord = (raw: string): string => {
  // Strip trailing periods/commas for clean modern viral reel typography
  let w = raw.replace(/[.,]+$/, '');
  const key = normalizeKey(w);
  if (key === 'stitch') return 'Stitch';
  if (key === 'pomelli') return 'Pomelli';
  if (key === 'opal') return 'Opal';
  if (key === 'spark') return 'Spark';
  if (key === 'mixboard') return 'Mixboard';
  if (key === 'google') return 'Google';
  if (key === 'ai') return 'AI';
  return w;
};

const endsSentence = (w: string): boolean => /[.!?]$/.test(w);
const endsClause = (w: string): boolean => /[,;:]$/.test(w);

const buildChunks = (words: Word[]): Chunk[] => {
  const phrases: Word[][] = [];
  let current: Word[] = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    current.push(word);
    const next = words[i + 1];
    const bigPause = next ? next.s - word.e > 0.5 : false;
    if (endsSentence(word.w) || bigPause || !next) {
      phrases.push(current);
      current = [];
    }
  }

  const rawChunks: Word[][] = [];

  for (const phrase of phrases) {
    let i = 0;
    while (i < phrase.length) {
      const remaining = phrase.length - i;
      if (remaining <= 3) {
        rawChunks.push(phrase.slice(i));
        break;
      }
      if (remaining === 4) {
        rawChunks.push(phrase.slice(i, i + 2));
        rawChunks.push(phrase.slice(i + 2, i + 4));
        break;
      }
      const w0 = phrase[i].w;
      const w1 = phrase[i + 1].w;
      const w2 = phrase[i + 2].w;
      const threeChars = w0.length + w1.length + w2.length + 2;
      if (endsClause(w1) || threeChars > 20) {
        rawChunks.push(phrase.slice(i, i + 2));
        i += 2;
      } else {
        rawChunks.push(phrase.slice(i, i + 3));
        i += 3;
      }
    }
  }

  return rawChunks.map((chunkWords, idx) => {
    const start = chunkWords[0].s;
    const end = chunkWords[chunkWords.length - 1].e;
    const nextChunk = rawChunks[idx + 1];
    // Seamlessly bridge normal breath pauses up to 0.9s so captions never flicker off
    const holdUntil = nextChunk
      ? nextChunk[0].s - end <= 0.9
        ? nextChunk[0].s
        : end + 0.45
      : end + 0.95;

    return { words: chunkWords, start, end, holdUntil };
  });
};

const CHUNKS: Chunk[] = [
  ...buildChunks(WORDS).map((c, idx, arr) =>
    idx === arr.length - 1 ? { ...c, holdUntil: Math.min(c.holdUntil, 45.2) } : c
  ),
  {
    words: [
      { w: 'Follow', s: 45.25, e: 45.65 },
      { w: 'for', s: 45.65, e: 45.95 },
      { w: 'more', s: 45.95, e: 46.5 },
    ],
    start: 45.25,
    end: 46.5,
    holdUntil: 46.55,
  },
];

const BRUSH_PATH = 'M 4 12 Q 52 3, 102 10 T 196 6';
const BRUSH_LENGTH = 218;

export const LabsCaptions: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;

  const activeChunk = CHUNKS.find((c) => t >= c.start && t < c.holdUntil);
  if (!activeChunk) return null;

  const entryFrames = frame - activeChunk.start * FPS;
  const entryPop = spring({
    frame: entryFrames,
    fps: FPS,
    config: { damping: 16, stiffness: 260, mass: 0.6 },
  });
  const chunkOpacity = interpolate(entryFrames, [0, 3], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE.out,
  });
  const chunkY = interpolate(entryPop, [0, 1], [18, 0]);

  // Exact active word index from DTW timestamps
  let activeWordIdx = 0;
  for (let i = 0; i < activeChunk.words.length; i++) {
    if (t >= activeChunk.words[i].s) {
      activeWordIdx = i;
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 1495,
        left: 56,
        right: 56,
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        columnGap: 20,
        rowGap: 10,
        opacity: chunkOpacity,
        transform: `translateY(${chunkY}px)`,
        pointerEvents: 'none',
      }}
    >
      {activeChunk.words.map((word, idx) => {
        const key = normalizeKey(word.w);
        const isKey = KEY_WORDS.has(key);
        const isActive = idx === activeWordIdx;
        const isUpcoming = idx > activeWordIdx;
        const accentColor = TOOL_COLORS[key] || C.yellow;

        const wordFrames = Math.max(0, frame - word.s * FPS);
        const popSpring = isActive
          ? spring({
              frame: wordFrames,
              fps: FPS,
              config: { damping: 13, stiffness: 320, mass: 0.55 },
            })
          : 0;

        const scale = isActive ? interpolate(popSpring, [0, 1], [0.94, 1.11]) : 1;
        const liftY = isActive ? interpolate(popSpring, [0, 1], [4, -7]) : 0;

        const underlineProgress = isKey && !isUpcoming
          ? interpolate(wordFrames, [0, 8], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: EASE.out,
            })
          : 0;

        const color = isActive
          ? accentColor
          : isKey && !isUpcoming
          ? accentColor
          : isUpcoming
          ? 'rgba(255, 255, 255, 0.80)'
          : C.white;

        return (
          <span
            key={`${word.s}-${idx}`}
            style={{
              position: 'relative',
              display: 'inline-block',
              fontFamily: FONT.display,
              fontWeight: 800,
              fontSize: isKey ? 78 : 70,
              lineHeight: 1.08,
              letterSpacing: '-0.025em',
              color,
              WebkitTextStroke: '11px #0B0D14',
              paintOrder: 'stroke fill',
              textShadow: isActive
                ? '0 8px 28px rgba(0,0,0,0.92), 0 3px 10px rgba(0,0,0,0.98)'
                : '0 6px 20px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.95)',
              transform: `translateY(${liftY}px) scale(${scale})`,
              transformOrigin: 'center bottom',
            }}
          >
            {formatDisplayWord(word.w)}
            {isKey && underlineProgress > 0 && (
              <svg
                viewBox="0 0 200 18"
                preserveAspectRatio="none"
                style={{
                  position: 'absolute',
                  left: -4,
                  right: -4,
                  bottom: -10,
                  width: 'calc(100% + 8px)',
                  height: 15,
                  overflow: 'visible',
                  filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.85))',
                }}
              >
                <path
                  d={BRUSH_PATH}
                  fill="none"
                  stroke="#0B0D14"
                  strokeWidth={11}
                  strokeLinecap="round"
                  strokeDasharray={BRUSH_LENGTH}
                  strokeDashoffset={BRUSH_LENGTH * (1 - underlineProgress)}
                />
                <path
                  d={BRUSH_PATH}
                  fill="none"
                  stroke={accentColor}
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={BRUSH_LENGTH}
                  strokeDashoffset={BRUSH_LENGTH * (1 - underlineProgress)}
                />
              </svg>
            )}
          </span>
        );
      })}
    </div>
  );
};
