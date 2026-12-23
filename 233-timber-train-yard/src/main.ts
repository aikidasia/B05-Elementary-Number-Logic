import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { YardAudio } from './audio';
import { YardScene } from './scenes/YardScene';
import { SaveData, YardSnapshot } from './types';
import { YardUI } from './ui';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestShift: 0,
};

async function boot(): Promise<void> {
  // Ensure offline OFL fonts are ready before drawing Canvas/WebGL text
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const audio = new YardAudio();
  void audio.preload();

  const savedRaw = await loadState<Partial<SaveData>>('timber_train_yard_save', DEFAULT_SAVE);
  const save: SaveData = {
    schemaVersion: 1,
    highScore: Number.isFinite(savedRaw?.highScore) ? Number(savedRaw.highScore) : 0,
    bestShift: Number.isFinite(savedRaw?.bestShift) ? Number(savedRaw.bestShift) : 0,
  };

  const yardScene = new YardScene();

  let lastSnapshot: YardSnapshot = {
    screen: 'title',
    score: 0,
    highScore: save.highScore,
    lives: 3,
    shiftIndex: 0,
    shiftTotal: 8,
    shiftName: 'Morning Dispatch',
    stepIndex: 0,
    stepTotal: 1,
    mode: 'pack',
    weather: 'clear',
    special: 'standard',
    targetNum: 7,
    targetDenom: 4,
    trainPlanks: 0,
    dockPlanks: 7,
    carCounts: [0, 0],
    isExactMatch: false,
    lampsOn: true,
    timeRemaining: null,
    player: { x: 128, y: 600 },
  };

  const ui = new YardUI({
    onStart: () => yardScene.startNewGame(),
    onDispatch: () => yardScene.pullSignal(),
    onToggleLamps: () => yardScene.toggleLamps(),
    onResetShift: () => yardScene.resetCurrentStep(),
    onToggleMute: () => {
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      ui.setMuted(muted);
    },
    onPlayAgain: () => yardScene.startNewGame(),
    onContinueEndless: () => yardScene.continueEndless(),
  });
  ui.setMuted(audio.isMuted());

  // Global keyboard mute shortcut
  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      const muted = audio.toggleMute();
      ui.setMuted(muted);
    }
  });

  yardScene.configure(
    {
      audio,
      onStateChange: (snapshot, weatherLabel, stepLabel) => {
        lastSnapshot = snapshot;
        ui.update(snapshot, weatherLabel, stepLabel);
      },
      onToast: (msg, kind, ms) => ui.showToast(msg, kind, ms),
      onFlashManifest: (kind) => ui.flashManifest(kind),
      onWrongMatch: (snapshot, balanceError) => {
        const hint = ui.buildWrongMatchHint(snapshot, balanceError);
        ui.showToast(hint, 'error', 4200);
      },
      onHighScore: (score, shift) => {
        let changed = false;
        if (score > save.highScore) {
          save.highScore = score;
          changed = true;
        }
        if (shift > save.bestShift) {
          save.bestShift = shift;
          changed = true;
        }
        if (changed) {
          void saveState('timber_train_yard_save', save);
        }
      },
    },
    save.highScore,
  );

  registerAutoSave(() => ({ timber_train_yard_save: save }), { intervalMs: 15000 });

  const container = document.getElementById('game-container');
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container ?? 'game-container',
    backgroundColor: '#1b222a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [yardScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for pf-inspect / pf-playtest
  window.game = {
    get state() {
      return yardScene.scene?.isActive?.() ? yardScene.getSnapshot() : lastSnapshot;
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        yardScene.stepSim(dt);
      }
    },
    pause() {
      game.scene.pause('YardScene');
    },
    resume() {
      game.scene.resume('YardScene');
    },
    startGame() {
      yardScene.startNewGame();
    },
    pullSignal() {
      yardScene.pullSignal();
    },
    toggleLamps() {
      yardScene.toggleLamps();
    },
    loadOnePlank() {
      return yardScene.loadOnePlank();
    },
    unloadOnePlank() {
      return yardScene.unloadOnePlank();
    },
    solveStepForTest() {
      yardScene.solveStepForTest();
    },
  };
}

void boot();
