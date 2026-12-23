import Phaser from 'phaser';
import { KitchenAudio } from './audio';
import { gameBus } from './events';
import { KitchenScene } from './scenes/KitchenScene';
import type { GameHandle, GameStateSnapshot } from './types';
import { UIController } from './ui';

async function boot(): Promise<void> {
  // Wait for local OFL @font-face fonts before rendering Canvas text
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with fallback fonts if browser font API rejects
    }
  }

  const audio = new KitchenAudio();
  void audio.init();

  const ui = new UIController();
  ui.setMuteLabel(audio.isMuted());

  gameBus.on('ui:toggle-mute', () => {
    audio.unlockAndStartBgm();
    const muted = audio.toggleMute();
    ui.setMuteLabel(muted);
  });

  const kitchenScene = new KitchenScene();
  kitchenScene.setAudio(audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2b180c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [kitchenScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Keyboard shortcuts for desktop accessibility
  window.addEventListener('keydown', (e) => {
    const snap = kitchenScene.getSnapshot();
    if (e.key === 'm' || e.key === 'M') {
      gameBus.emit('ui:toggle-mute');
      return;
    }
    if (snap.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      kitchenScene.startGame();
      return;
    }
    if (snap.screen !== 'playing') return;

    if (snap.phase === 'choose_mode') {
      if (e.key === '1') kitchenScene.chooseMode('whole_by_unit');
      if (e.key === '2') kitchenScene.chooseMode('unit_by_whole');
    } else if (snap.phase === 'slicing') {
      if (e.key === 'r' || e.key === 'R') kitchenScene.resetCuts();
      if (e.key === ' ') {
        e.preventDefault();
        kitchenScene.sliceAllOnce();
      }
      if (e.key === 'Enter') kitchenScene.beginPacking();
    } else if (snap.phase === 'packing') {
      if (e.key === 'r' || e.key === 'R') kitchenScene.resetCuts();
      if (e.key === ' ') {
        e.preventDefault();
        kitchenScene.packNextPiece();
      }
    } else if (snap.phase === 'complete') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        kitchenScene.nextOrder();
      }
    }
  });

  // Expose typed window.game handle for deterministic playtest & inspection
  const handle: GameHandle = {
    get state(): GameStateSnapshot {
      return kitchenScene.getSnapshot();
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = (seconds * 1000) / steps;
      const now = performance.now();
      for (let i = 0; i < steps; i++) {
        game.step(now + i * dt, dt);
      }
    },
    pause(): void {
      game.scene.pause('KitchenScene');
    },
    resume(): void {
      game.scene.resume('KitchenScene');
    },
    startGame(): void {
      kitchenScene.startGame();
    },
    chooseMode(mode): void {
      kitchenScene.chooseMode(mode);
    },
    sliceAllOnce(): void {
      kitchenScene.sliceAllOnce();
    },
    beginPacking(): void {
      kitchenScene.beginPacking();
    },
    packNextPiece(): void {
      kitchenScene.packNextPiece();
    },
    resetCuts(): void {
      kitchenScene.resetCuts();
    },
    nextOrder(): void {
      kitchenScene.nextOrder();
    },
  };

  window.game = handle;
}

void boot();
