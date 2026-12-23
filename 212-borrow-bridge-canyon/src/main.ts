import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { WorkshopScene } from './scenes/WorkshopScene';
import { SummaryScene } from './scenes/SummaryScene';
import { sharedState } from './state';
import { DifficultyMode } from './types';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#162230',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  fps: {
    target: 60,
    forceSetTimeOut: false,
  },
  scene: [BootScene, TitleScene, WorkshopScene, SummaryScene],
};

const game = new Phaser.Game(config);

// Handle WebGL context loss gracefully
game.events.once('ready', () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

// Expose deterministic window.game handle for playtesting and inspection
window.game = {
  get state() {
    return sharedState.gameState;
  },
  sim(seconds: number) {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = 1000 / 60;
    const workshop = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    if (workshop && workshop.scene.isActive()) {
      for (let i = 0; i < steps; i++) {
        workshop.stepSimulation(dt);
      }
    }
  },
  pause() {
    game.scene.scenes.forEach((s) => {
      if (s.scene.isActive()) s.scene.pause();
    });
  },
  resume() {
    game.scene.scenes.forEach((s) => {
      if (s.scene.isPaused()) s.scene.resume();
    });
  },
  startShift(mode?: DifficultyMode) {
    const title = game.scene.getScene('TitleScene') as TitleScene | undefined;
    if (title && title.scene.isActive()) {
      title.launchShift(mode);
      return;
    }
    const active = game.scene.getScenes(true)[0];
    if (active) {
      active.scene.start('WorkshopScene', { mode: mode ?? sharedState.selectedMode });
    }
  },
  unpackColumn(sourceCol: 0 | 1) {
    const ws = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    return ws && ws.scene.isActive() ? ws.performUnpack(sourceCol) : false;
  },
  setAnswerDigit(col: 0 | 1 | 2, value: number) {
    const ws = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    if (ws && ws.scene.isActive()) {
      ws.setDigitValue(col, value);
    }
  },
  lockActiveColumn() {
    const ws = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    return ws && ws.scene.isActive() ? ws.tryLockActiveColumn() : false;
  },
  useMagnet() {
    const ws = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    return ws && ws.scene.isActive() ? ws.triggerCraneMagnet() : false;
  },
  useRollerChute() {
    const ws = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    return ws && ws.scene.isActive() ? ws.triggerRollerChute() : false;
  },
  steadyGust() {
    const ws = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    return ws && ws.scene.isActive() ? ws.steadyStormGust() : false;
  },
};
