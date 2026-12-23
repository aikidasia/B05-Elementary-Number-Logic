import EventEmitter from 'eventemitter3';
import type { GameStateSnapshot, SlotId, SplitConfig, SplitOrientation, SurgeSummary } from './types';

export interface GameEvents {
  'scene:ready': () => void;
  'state:changed': (snapshot: GameStateSnapshot) => void;
  'split:preview': (split: SplitConfig) => void;
  'ui:start': () => void;
  'ui:replay': () => void;
  'ui:toggle-orientation': () => void;
  'ui:set-orientation': (orientation: SplitOrientation) => void;
  'ui:lock-slice': () => void;
  'ui:reslice': () => void;
  'ui:select-slot': (slot: SlotId) => void;
  'ui:submit-combiner': (values: { a: number | null; b: number | null; total: number | null }) => void;
  'ui:next-roof': () => void;
  'ui:toggle-mute': () => void;
  'combiner:feedback': (payload: {
    aOk: boolean;
    bOk: boolean;
    totalOk: boolean;
    hint: string;
    isError: boolean;
  }) => void;
  'surge:complete': (summary: SurgeSummary) => void;
  'audio:muted': (muted: boolean) => void;
}

export const gameEvents = new EventEmitter<GameEvents>();
