import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from './platform';
import { DifficultyMode, GameHandleState, SaveData, ScreenName } from './types';
import { audio } from './audio';

export class SharedState {
  save: SaveData = { ...DEFAULT_SAVE };
  selectedMode: DifficultyMode = 'standard';
  gameState: GameHandleState = {
    screen: 'title',
    score: 0,
    lives: 3,
    orderIndex: 0,
    totalOrders: 8,
    activeCol: 2,
    topDigits: [0, 0, 0],
    bottomDigits: [0, 0, 0],
    answerDigits: [null, null, null],
    lockedCols: [false, false, false],
    gustActive: false,
    streak: 0,
    magnetCharges: 2,
    chuteCharges: 2,
    mode: 'standard',
    player: { x: 0, y: 0, score: 0, streak: 0 },
  };

  private hydrated = false;

  async hydrate(): Promise<void> {
    if (this.hydrated) return;
    this.hydrated = true;
    this.save = await loadSaveData();
    audio.setMuted(this.save.muted);
    registerAutoSave(() => this.save);
  }

  setScreen(screen: ScreenName): void {
    this.gameState.screen = screen;
  }

  async recordShiftResult(score: number, ordersCompleted: number, bestStreak: number): Promise<boolean> {
    const isNewHigh = score > this.save.highScore;
    if (isNewHigh) {
      this.save.highScore = score;
    }
    this.save.totalOrdersDispatched += ordersCompleted;
    if (bestStreak > this.save.bestStreak) {
      this.save.bestStreak = bestStreak;
    }
    await persistSaveData(this.save);
    return isNewHigh;
  }

  async setMuted(muted: boolean): Promise<void> {
    this.save.muted = muted;
    audio.setMuted(muted);
    await persistSaveData(this.save);
  }
}

export const sharedState = new SharedState();
