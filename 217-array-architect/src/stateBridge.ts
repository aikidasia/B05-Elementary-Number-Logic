import type { GameStateSnapshot } from './types';

export const gameState: GameStateSnapshot = {
  screen: 'title',
  score: 0,
  lives: 3,
  levelId: 1,
  levelName: 'Sunlit Terrace',
  placedBeds: 0,
  totalPackets: 2,
  filledTiles: 0,
  totalSoilTiles: 24,
  fountainActive: false,
  selectedPacketId: null,
  lastEquation: '',
  player: { x: 0, y: 0 },
};

export function syncGameState(partial: Partial<GameStateSnapshot>): void {
  Object.assign(gameState, partial);
}
