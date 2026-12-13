import React from 'react';
import { BeatProps } from './system';
import { HookBeat } from './beats/HookBeat';
import { FreeToolsBeat } from './beats/FreeToolsBeat';
import { LineupBeat } from './beats/LineupBeat';
import { PomelliBeat } from './beats/PomelliBeat';
import { StitchBeat } from './beats/StitchBeat';
import { OpalBeat } from './beats/OpalBeat';
import { SparkBeat } from './beats/SparkBeat';
import { MixboardBeat } from './beats/MixboardBeat';
import { FinaleBeat } from './beats/FinaleBeat';

/**
 * Graphic beats (absolute seconds in the trimmed source). One continuous,
 * multi-phase graphic per topic — phases inside a beat are keyed to WORDS.
 */
export interface Beat {
  id: string;
  start: number;
  end: number;
  Comp: React.FC<BeatProps>;
}

export const BEATS: Beat[] = [
  { id: 'hook', start: 0.05, end: 2.08, Comp: HookBeat },
  { id: 'free_tools', start: 2.08, end: 6.06, Comp: FreeToolsBeat },
  { id: 'lineup', start: 6.1, end: 8.44, Comp: LineupBeat },
  { id: 'pomelli', start: 8.44, end: 14.68, Comp: PomelliBeat },
  { id: 'stitch', start: 14.68, end: 21.04, Comp: StitchBeat },
  { id: 'opal', start: 21.04, end: 28.18, Comp: OpalBeat },
  { id: 'spark', start: 28.18, end: 34.8, Comp: SparkBeat },
  { id: 'mixboard', start: 34.8, end: 42.16, Comp: MixboardBeat },
  { id: 'finale', start: 42.16, end: 46.5, Comp: FinaleBeat },
];
