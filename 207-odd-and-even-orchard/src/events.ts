import EventEmitter from 'eventemitter3';
import type { GameStateSnapshot, Parity, UpgradeId } from './types';

export interface OrchardEvents {
  'state:update': (snapshot: GameStateSnapshot) => void;
  'toast:show': (message: string, tone?: 'good' | 'warn' | 'vip') => void;
  'ui:start': () => void;
  'ui:sort': (choice: Parity) => void;
  'ui:pairTwo': () => void;
  'ui:pairAll': () => void;
  'ui:unjamTap': () => void;
  'ui:puzzleAnswer': (choice: Parity) => void;
  'ui:buyUpgrade': (id: UpgradeId) => void;
  'ui:nextRound': () => void;
  'ui:restart': () => void;
}

export const bus = new EventEmitter<OrchardEvents>();
