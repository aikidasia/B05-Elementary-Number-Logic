import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GreenhouseAudio } from './audio';
import { LEVELS, validateAttempt } from './levels';
import { GreenhouseScene } from './scenes/GreenhouseScene';
import { HudController } from './ui/HudController';
import type {
  GameRuntimeState,
  GridState,
  PersistedProgress,
  ScreenMode,
  ValidationResult
} from './types';

const STORAGE_KEY = 'hydro_sprout_grid_v1';

class HydroSproutApp {
  private phaserGame!: Phaser.Game;
  private scene?: GreenhouseScene;
  private audio = new GreenhouseAudio();
  private hud!: HudController;

  private screen: ScreenMode = 'title';
  private levelIndex = 0;
  private score = 0;
  private streak = 0;
  private totalStars = 0;
  private attemptsThisLevel = 0;
  private sprinklersActive = false;
  private bestScore = 0;
  private lastValidation: ValidationResult | null = null;

  private grid: GridState = {
    vDen: 2,
    vNum: 1,
    hDen: 2,
    hNum: 1,
    predNum: 1,
    predDen: 4
  };

  async init(): Promise<void> {
    // Wait for curated OFL fonts before rendering canvas text
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if FontFaceSet check fails
    }

    // Load persisted best score
    const saved = await loadState<PersistedProgress>(STORAGE_KEY, {
      bestScore: 0,
      highestLevel: 0
    });
    this.bestScore = saved.bestScore || 0;

    // Preload audio buffers in background
    void this.audio.preload();

    this.hud = new HudController({
      onStart: () => this.startGame(),
      onReplay: () => this.startGame(),
      onToggleMute: () => this.toggleMute(),
      onAdjustGrid: (partial, kind) => this.applyGridChange(partial, kind),
      onActivateSprinklers: () => this.activateSprinklers(),
      onNextLevel: () => this.nextLevel()
    });
    this.hud.setMuted(this.audio.isMuted());

    const greenhouseScene = new GreenhouseScene();
    this.scene = greenhouseScene;

    const container = document.getElementById('game-container')!;
    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#dfe9d8',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
      },
      scene: [greenhouseScene]
    });

    // Handle WebGL context loss gracefully
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });

    // Pass scene callbacks once scene boots
    this.phaserGame.scene.start('GreenhouseScene', {
      callbacks: {
        onReady: () => {
          this.hud.setReady();
          this.syncAll();
        },
        onUserGridChange: (partial: Partial<GridState>, kind: 'herb' | 'water' | 'both') => {
          this.applyGridChange(partial, kind === 'both' ? 'herb' : kind);
        }
      }
    });

    this.registerWindowHandle();
  }

  private getCurrentLevel() {
    return LEVELS[Math.min(this.levelIndex, LEVELS.length - 1)];
  }

  private resetGridForLevel(idx: number): void {
    const lv = LEVELS[Math.min(idx, LEVELS.length - 1)];
    // Start with a clean neutral grid that requires the player to actively partition & predict
    const startVDen = lv.vDen === 2 ? 3 : 2;
    const startHDen = lv.hDen === 2 ? 3 : 2;
    this.grid = {
      vDen: startVDen,
      vNum: 1,
      hDen: startHDen,
      hNum: 1,
      predNum: 1,
      predDen: startVDen * startHDen
    };
    this.attemptsThisLevel = 0;
    this.sprinklersActive = false;
    this.lastValidation = null;
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.screen = 'playing';
    this.levelIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.totalStars = 0;
    this.resetGridForLevel(0);
    this.scene?.setInteractiveMode(true);
    this.syncAll();
  }

  public applyGridChange(partial: Partial<GridState>, soundKind: 'herb' | 'water' | 'click'): void {
    if (this.screen !== 'playing' || this.sprinklersActive) return;
    this.audio.unlockAndStartBgm();

    const nextVDen = Phaser.Math.Clamp(partial.vDen ?? this.grid.vDen, 2, 8);
    const nextHDen = Phaser.Math.Clamp(partial.hDen ?? this.grid.hDen, 2, 8);
    const nextVNum = Phaser.Math.Clamp(partial.vNum ?? this.grid.vNum, 1, nextVDen);
    const nextHNum = Phaser.Math.Clamp(partial.hNum ?? this.grid.hNum, 1, nextHDen);
    const nextPNum = Phaser.Math.Clamp(partial.predNum ?? this.grid.predNum, 1, 64);
    const nextPDen = Phaser.Math.Clamp(partial.predDen ?? this.grid.predDen, 1, 64);

    this.grid = {
      vDen: nextVDen,
      vNum: nextVNum,
      hDen: nextHDen,
      hNum: nextHNum,
      predNum: nextPNum,
      predDen: nextPDen
    };
    this.lastValidation = null;

    if (soundKind === 'herb') this.audio.playHerb();
    else if (soundKind === 'water') this.audio.playWater();
    else this.audio.playClick();

    this.syncAll();
  }

  public activateSprinklers(): ValidationResult {
    this.audio.unlockAndStartBgm();
    const lv = this.getCurrentLevel();
    const res = validateAttempt(lv, this.grid);
    this.lastValidation = res;

    if (res.ok) {
      this.sprinklersActive = true;
      this.screen = 'level_complete';
      const starsEarned = this.attemptsThisLevel === 0 ? 3 : this.attemptsThisLevel === 1 ? 2 : 1;
      this.totalStars += starsEarned;
      this.streak += 1;
      this.score += 100 * starsEarned + Math.min(this.streak * 25, 150);

      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        void saveState<PersistedProgress>(STORAGE_KEY, {
          bestScore: this.bestScore,
          highestLevel: this.levelIndex + 1
        });
      }

      this.audio.playSprinkler();
      this.audio.playSuccess();
      navigator.vibrate?.(20);
      this.scene?.triggerValidationFeedback(res);
    } else {
      this.attemptsThisLevel += 1;
      this.streak = 0;
      this.audio.playError();
      navigator.vibrate?.([12, 30, 12]);
      this.scene?.triggerValidationFeedback(res);
    }

    this.syncAll();
    return res;
  }

  public nextLevel(): void {
    this.audio.playClick();
    if (this.levelIndex < LEVELS.length - 1) {
      this.levelIndex += 1;
      this.screen = 'playing';
      this.resetGridForLevel(this.levelIndex);
      this.scene?.setInteractiveMode(true);
      this.syncAll();
    } else {
      this.screen = 'gameover';
      this.scene?.setInteractiveMode(false);
      this.syncAll();
    }
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.hud.setMuted(muted);
    this.syncStateHandle();
  }

  private syncAll(): void {
    const lv = this.getCurrentLevel();
    this.scene?.syncState(lv, this.grid, this.sprinklersActive);
    this.hud.render({
      screen: this.screen,
      level: lv,
      levelIndex: this.levelIndex,
      totalLevels: LEVELS.length,
      score: this.score,
      stars: this.totalStars,
      streak: this.streak,
      bestScore: this.bestScore,
      grid: this.grid,
      lastValidation: this.lastValidation
    });
    this.syncStateHandle();
  }

  private buildRuntimeState(): GameRuntimeState {
    const lv = this.getCurrentLevel();
    return {
      screen: this.screen === 'level_complete' ? 'playing' : this.screen,
      score: this.score,
      lives: 3,
      levelIndex: this.levelIndex,
      totalLevels: LEVELS.length,
      streak: this.streak,
      totalStars: this.totalStars,
      attemptsThisLevel: this.attemptsThisLevel,
      sprinklersActive: this.sprinklersActive,
      muted: this.audio.isMuted(),
      grid: { ...this.grid },
      target: {
        herbName: lv.herbName,
        vNum: lv.vNum,
        vDen: lv.vDen,
        hNum: lv.hNum,
        hDen: lv.hDen
      },
      player: {
        x: this.grid.vNum,
        y: this.grid.hNum
      }
    };
  }

  private syncStateHandle(): void {
    if (window.game) {
      window.game.state = this.buildRuntimeState();
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildRuntimeState(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene?.advanceSim(dt);
        }
        this.syncStateHandle();
      },
      pause: () => {
        this.phaserGame.scene.pause('GreenhouseScene');
      },
      resume: () => {
        this.phaserGame.scene.resume('GreenhouseScene');
      },
      startGame: () => this.startGame(),
      setGrid: (partial: Partial<GridState>) => this.applyGridChange(partial, 'click'),
      activateSprinklers: () => this.activateSprinklers(),
      nextLevel: () => this.nextLevel()
    };
  }
}

const app = new HydroSproutApp();
void app.init();
