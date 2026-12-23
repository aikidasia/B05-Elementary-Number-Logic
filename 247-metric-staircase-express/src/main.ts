import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { StationScene } from './scenes/StationScene';
import { stationAudio } from './audio';
import { initUi } from './ui';

async function bootstrap(): Promise<void> {
  // Wait for offline sci-fi fonts before drawing canvas typography
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if font loading rejects
    }
  }

  // Hydrate lifetime best score
  const savedBest = await loadState<number>('metric_staircase_high_score', 0);
  const initialBest = Number.isFinite(savedBest) ? savedBest : 0;

  // Kick off audio asset preloading in background
  void stationAudio.init();

  const stationScene = new StationScene();
  stationScene.setHighScore(initialBest, (newBest) => {
    void saveState('metric_staircase_high_score', newBest);
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#07101c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [stationScene],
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

  initUi({
    onStart: () => stationScene.startNewGame(),
    onNextBatch: () => stationScene.startNextBatch(),
    onLockIn: () => stationScene.triggerPrimaryAction(),
    onOpenResync: () => stationScene.openResyncPrompt(),
    onSubmitResync: (ok) => stationScene.submitResyncChoice(ok),
    onAutoScan: () => stationScene.triggerAutoScan(),
  });

  // Expose deterministic window.game debug/playtest handle
  window.game = {
    get state() {
      return stationScene.getDebugState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        stationScene.stepSimulation(dt);
      }
    },
    pause() {
      stationScene.pauseSim();
    },
    resume() {
      stationScene.resumeSim();
    },
    startGame() {
      stationScene.startNewGame();
    },
    nextBatch() {
      stationScene.startNextBatch();
    },
    moveToTier(tier: number) {
      stationScene.moveToTier(tier);
    },
    triggerAction() {
      stationScene.triggerPrimaryAction();
    },
    triggerAutoScan() {
      stationScene.triggerAutoScan();
    },
    submitResync(isCorrect: boolean) {
      stationScene.submitResyncChoice(isCorrect);
    },
  };
}

void bootstrap();
