import EventEmitter from 'eventemitter3';
import { HudSnapshot, ResyncPromptData, SummarySnapshot } from './types';

export interface GameEvents {
  ready: () => void;
  hud: (snapshot: HudSnapshot) => void;
  feedback: (payload: { text: string; tone: 'info' | 'success' | 'warn' | 'error' }) => void;
  resyncOpen: (prompt: ResyncPromptData) => void;
  resyncClose: () => void;
  summary: (snapshot: SummarySnapshot) => void;
}

export const gameEvents = new EventEmitter<GameEvents>();
