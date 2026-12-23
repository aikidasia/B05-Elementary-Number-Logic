import EventEmitter from 'eventemitter3';
import type { GameStateSnapshot, OperationMode, ValidationResult } from './types';

export interface GameEvents {
  'state:update': (snapshot: GameStateSnapshot) => void;
  'feedback': (payload: { text: string; kind: 'info' | 'warn' | 'success'; durationMs?: number }) => void;
  'order:validated': (result: ValidationResult) => void;
  'shift:complete': (snapshot: GameStateSnapshot) => void;
  'ui:start': () => void;
  'ui:choose-mode': (mode: OperationMode) => void;
  'ui:cut-all': () => void;
  'ui:to-pack': () => void;
  'ui:pack-next': () => void;
  'ui:validate': () => void;
  'ui:reset-cuts': () => void;
  'ui:next-order': () => void;
  'ui:endless': () => void;
  'ui:new-shift': () => void;
  'ui:toggle-mute': () => void;
}

export const gameBus = new EventEmitter<GameEvents>();
