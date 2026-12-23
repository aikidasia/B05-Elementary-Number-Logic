import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { ParkAudio } from './audio';
import { LEVELS } from './levels';
import { ParkScene } from './scenes/ParkScene';
import { ParkUI } from './ui';
import type {
  ConstraintStatus,
  EnclosureRect,
  GameStateSnapshot,
  LevelDef,
  SaveData,
  ScreenMode,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentLevelIndex: 0,
  clearedLevelIds: [],
  muted: false,
};

function boot(): void {
  const saveData: SaveData = {
    schemaVersion: 1,
    currentLevelIndex: 0,
    clearedLevelIds: [],
    muted: false,
  };

  const audio = new ParkAudio(saveData.muted);
  void audio.preload();

  const parkScene = new ParkScene();

  let latestState: GameStateSnapshot = {
    screen: 'title',
    score: saveData.clearedLevelIds.length * 100,
    lives: 3,
    levelIndex: saveData.currentLevelIndex,
    levelId: LEVELS[saveData.currentLevelIndex].id,
    levelName: LEVELS[saveData.currentLevelIndex].name,
    clearedCount: saveData.clearedLevelIds.length,
    totalLevels: LEVELS.length,
    rect: { ...LEVELS[saveData.currentLevelIndex].startRect },
    area: LEVELS[saveData.currentLevelIndex].startRect.w * LEVELS[saveData.currentLevelIndex].startRect.h,
    targetArea: LEVELS[saveData.currentLevelIndex].targetArea,
    perimeter:
      2 *
      (LEVELS[saveData.currentLevelIndex].startRect.w +
        LEVELS[saveData.currentLevelIndex].startRect.h),
    perimeterTarget: LEVELS[saveData.currentLevelIndex].perimeterTarget,
    perimeterGoalType: LEVELS[saveData.currentLevelIndex].perimeterGoalType,
    allValid: false,
    player: {
      x: LEVELS[saveData.currentLevelIndex].startRect.col,
      y: LEVELS[saveData.currentLevelIndex].startRect.row,
      w: LEVELS[saveData.currentLevelIndex].startRect.w,
      h: LEVELS[saveData.currentLevelIndex].startRect.h,
    },
  };

  const ui = new ParkUI({
    onStartGame: () => {
      audio.unlockAndStartBgm();
      audio.playClick();
      parkScene.loadLevel(saveData.currentLevelIndex, 'playing');
    },
    onSelectLevel: (idx) => {
      audio.unlockAndStartBgm();
      audio.playClick();
      saveData.currentLevelIndex = idx;
      void saveState('save_slot_1', saveData);
      parkScene.loadLevel(idx, 'playing');
    },
    onNextLevel: () => {
      audio.playClick();
      const next = (parkScene.getLevelIndex() + 1) % LEVELS.length;
      saveData.currentLevelIndex = next;
      void saveState('save_slot_1', saveData);
      parkScene.loadLevel(next, 'playing');
    },
    onReplayLevel: () => {
      audio.playClick();
      parkScene.resetLevel();
    },
    onReset: () => {
      parkScene.resetLevel();
    },
    onToggleMute: () => {
      const muted = audio.toggleMute();
      saveData.muted = muted;
      void saveState('save_slot_1', saveData);
      return muted;
    },
    onReplayAll: () => {
      audio.playClick();
      saveData.currentLevelIndex = 0;
      void saveState('save_slot_1', saveData);
      parkScene.loadLevel(0, 'playing');
    },
  });

  ui.setClearedIds(saveData.clearedLevelIds);
  ui.setMutedVisual(saveData.muted);

  const updateSnapshot = (
    level: LevelDef,
    levelIndex: number,
    rect: EnclosureRect,
    status: ConstraintStatus,
    screen: ScreenMode
  ): void => {
    latestState = {
      screen,
      score: saveData.clearedLevelIds.length * 100,
      lives: 3,
      levelIndex,
      levelId: level.id,
      levelName: level.name,
      clearedCount: saveData.clearedLevelIds.length,
      totalLevels: LEVELS.length,
      rect: { ...rect },
      area: status.area,
      targetArea: level.targetArea,
      perimeter: status.perimeter,
      perimeterTarget: level.perimeterTarget,
      perimeterGoalType: level.perimeterGoalType,
      allValid: status.allValid,
      player: { x: rect.col, y: rect.row, w: rect.w, h: rect.h },
    };
    if (window.game) {
      window.game.state = latestState;
    }
    ui.sync(level, levelIndex, rect, status, screen);
  };

  parkScene.configure(audio, {
    onStateChange: updateSnapshot,
    onLevelCleared: (level, levelIndex, rect, status) => {
      if (!saveData.clearedLevelIds.includes(level.id)) {
        saveData.clearedLevelIds.push(level.id);
        ui.setClearedIds(saveData.clearedLevelIds);
      }
      saveData.currentLevelIndex = Math.min(LEVELS.length - 1, levelIndex + 1);
      void saveState('save_slot_1', saveData);
      ui.showLevelClear(level, rect, status);
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#cfe8dc',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [parkScene],
  });

  // Handle WebGL context loss cleanly
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Hydrate saved progression asynchronously without delaying first-frame render
  void loadState<Partial<SaveData>>('save_slot_1', DEFAULT_SAVE).then((rawSave) => {
    if (!rawSave || typeof rawSave !== 'object') return;
    if (
      typeof rawSave.currentLevelIndex === 'number' &&
      rawSave.currentLevelIndex >= 0 &&
      rawSave.currentLevelIndex < LEVELS.length
    ) {
      saveData.currentLevelIndex = Math.floor(rawSave.currentLevelIndex);
    }
    if (Array.isArray(rawSave.clearedLevelIds)) {
      saveData.clearedLevelIds = rawSave.clearedLevelIds.filter((id) => typeof id === 'number');
      ui.setClearedIds(saveData.clearedLevelIds);
    }
    if (typeof rawSave.muted === 'boolean') {
      saveData.muted = rawSave.muted;
      audio.setMuted(rawSave.muted);
      ui.setMutedVisual(rawSave.muted);
    }
  });

  registerAutoSave(() => saveData, { intervalMs: 12000, key: 'save_slot_1' });

  window.game = {
    state: latestState,
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        parkScene.stepSimulation(dt);
      }
    },
    pause() {
      game.scene.pause('ParkScene');
    },
    resume() {
      game.scene.resume('ParkScene');
    },
    startGame() {
      audio.unlockAndStartBgm();
      parkScene.loadLevel(saveData.currentLevelIndex, 'playing');
    },
    loadLevel(index: number) {
      parkScene.loadLevel(index, 'playing');
    },
    setRect(col: number, row: number, w: number, h: number) {
      parkScene.setRect(col, row, w, h, true);
    },
  };
}

void boot();
