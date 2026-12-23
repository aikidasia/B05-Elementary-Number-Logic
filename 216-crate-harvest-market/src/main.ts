import Phaser from 'phaser';
import { AudioManager } from './audio';
import { loadSaveData, saveGameData } from './platform';
import { MarketScene } from './scenes/MarketScene';
import { HudController } from './ui/HudController';

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas text renders cleanly on first paint
  if (document.fonts && document.fonts.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
  }

  const audio = new AudioManager(false);
  const marketScene = new MarketScene();
  marketScene.setAudio(audio);

  const hud = new HudController(marketScene, audio);

  // Hydrate saved state asynchronously without blocking initial boot
  void loadSaveData().then((saved) => {
    marketScene.setBestScore(saved.bestScore);
    audio.setMuted(saved.muted);
    hud.syncMuteIcon();
  });

  marketScene.eventsBus.on('best_score', ({ bestScore, bestDay }: { bestScore: number; bestDay: number }) => {
    saveGameData({
      bestScore,
      bestDay,
      muted: audio.isMuted(),
    });
  });

  marketScene.eventsBus.on('mute_changed', (muted: boolean) => {
    saveGameData({
      bestScore: marketScene.bestScore,
      bestDay: marketScene.day,
      muted,
    });
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#f4d9a6',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [marketScene],
  };

  const game = new Phaser.Game(config);

  // WebGL context loss resilience
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        marketScene.isPaused = true;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        marketScene.isPaused = false;
      });
    }
  });

  // Expose typed window.game debug & playtest handle
  window.game = {
    get state() {
      return marketScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        marketScene.stepSimulation(dt);
      }
    },
    pause() {
      marketScene.isPaused = true;
    },
    resume() {
      marketScene.isPaused = false;
    },
    startGame() {
      marketScene.startNewGame();
    },
  };
}

void boot();
