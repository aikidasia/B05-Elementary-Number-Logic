import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { GameScreen, GameStateSnapshot, SaveData, TankState } from './types';
import {
  ARCH_LEVELS,
  MAX_DENOMINATOR,
  MIN_DENOMINATOR,
  areEquivalent,
  gcd,
  isTankGoalMet,
} from './levels';
import { AqueductScene } from './scenes/AqueductScene';
import { AudioController } from './audio';
import { GameUI } from './ui';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedArch: 0,
  starsByArch: {},
  highScore: 0,
};

const SAVE_KEY = 'sunstone_aqueduct_save_v1';

class SunstoneAqueductApp {
  private game: Phaser.Game;
  private scene: AqueductScene;
  private ui: GameUI;
  private audio = new AudioController();

  private screen: GameScreen = 'title';
  private levelIndex = 0;
  private tanks: TankState[] = [];
  private score = 0;
  private lives = 3;
  private overflows = 0;
  private sluiceOpen = false;
  private tools = { calipers: false, pendulum: false, tablet: false };
  private saveData: SaveData = { ...DEFAULT_SAVE, starsByArch: {} };
  private completeTimeout?: number;

  constructor() {
    this.scene = new AqueductScene();
    this.scene.setCallbacks({
      onSluiceClick: () => this.pullSluice(),
      onPendulumTick: () => this.audio.playSfx('pendulum_tick', { volume: 0.25 }),
      onSceneReady: () => {
        this.ui.setPlayReady(true);
        this.syncScene();
      },
    });

    this.ui = new GameUI({
      onPlay: () => this.startGame(),
      onAdjustNumerator: (idx, delta) => this.adjustTankNumerator(idx, delta),
      onScaleTank: (idx, op) => this.scaleTank(idx, op),
      onPullSluice: () => this.pullSluice(),
      onToggleTool: (tool) => this.toggleTool(tool),
      onResetArch: () => this.loadLevel(this.levelIndex, true),
      onToggleMute: () => this.toggleMute(),
      onSelectArch: (idx) => this.selectLevel(idx),
      onNextArch: () => this.advanceLevel(),
    });
    this.ui.setPlayReady(false);

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#2c1e14',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
        antialias: true,
      },
      scene: [this.scene],
    });

    // Handle WebGL context loss gracefully
    this.game.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    this.loadLevel(0, false);
    this.bindKeyboard();
    this.registerWindowHandle();
    void this.initPersistenceAndAudio();
  }

  private async initPersistenceAndAudio(): Promise<void> {
    await this.audio.preload();
    const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      this.saveData = {
        schemaVersion: 1,
        unlockedArch: Number.isFinite(raw.unlockedArch)
          ? Math.max(0, Math.min(ARCH_LEVELS.length - 1, Number(raw.unlockedArch)))
          : 0,
        starsByArch:
          raw.starsByArch && typeof raw.starsByArch === 'object' ? { ...raw.starsByArch } : {},
        highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
      };
    }

    registerAutoSave(
      () => ({
        [SAVE_KEY]: {
          ...this.saveData,
          highScore: Math.max(this.saveData.highScore, this.score),
        },
      }),
      { intervalMs: 12000 }
    );

    this.renderUI();
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.pullSluice();
      } else if (e.key === '1') {
        this.toggleTool('calipers');
      } else if (e.key === '2') {
        this.toggleTool('pendulum');
      } else if (e.key === '3') {
        this.toggleTool('tablet');
      } else if (e.key.toLowerCase() === 'r') {
        this.loadLevel(this.levelIndex, true);
      } else if (e.key.toLowerCase() === 'm') {
        this.toggleMute();
      }
    });
  }

  startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('tool_click');
    this.screen = 'playing';
    this.ui.hideModals();
    const lvl = ARCH_LEVELS[this.levelIndex];
    this.ui.showFeedback(lvl.hint, 'info', 4200);
    this.syncScene();
    this.renderUI();
  }

  selectLevel(index: number): void {
    const clamped = Math.max(0, Math.min(ARCH_LEVELS.length - 1, index));
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('tool_click');
    this.screen = 'playing';
    this.loadLevel(clamped, true);
  }

  private advanceLevel(): void {
    const next = this.levelIndex + 1;
    if (next >= ARCH_LEVELS.length) {
      this.score = 0;
      this.selectLevel(0);
    } else {
      this.selectLevel(next);
    }
  }

  private loadLevel(index: number, showHint: boolean): void {
    if (this.completeTimeout) {
      window.clearTimeout(this.completeTimeout);
      this.completeTimeout = undefined;
    }
    this.levelIndex = index;
    const lvl = ARCH_LEVELS[this.levelIndex];
    this.lives = 3;
    this.overflows = 0;
    this.sluiceOpen = false;
    if (this.screen === 'gameover') {
      this.screen = 'playing';
    }

    this.tanks = lvl.tanks.map((spec) => ({
      id: spec.id,
      label: spec.label,
      numerator: spec.startNumerator,
      denominator: spec.startDenominator,
      goalType: spec.goalType,
      targetDenominator: spec.targetDenominator,
      displayRatio: spec.startNumerator / spec.startDenominator,
    }));

    this.ui.hideModals();
    this.syncScene();
    this.renderUI();

    if (showHint && this.screen === 'playing') {
      this.ui.showFeedback(lvl.hint, 'info', 4200);
    }
  }

  adjustTankNumerator(tankIndex: number, delta: number): void {
    if (this.screen !== 'playing' || this.sluiceOpen) return;
    const tank = this.tanks[tankIndex];
    if (!tank) return;
    const nextN = Math.max(1, Math.min(tank.denominator, tank.numerator + delta));
    if (nextN === tank.numerator) return;

    this.audio.unlockAndStartBgm();
    tank.numerator = nextN;
    this.audio.playSfx('gate_clank', { rate: delta > 0 ? 1.06 : 0.94, jitter: 0.03 });
    this.syncScene();
    this.renderUI();
  }

  scaleTank(tankIndex: number, op: 'mul2' | 'mul3' | 'div2' | 'div3'): void {
    if (this.screen !== 'playing' || this.sluiceOpen) return;
    const tank = this.tanks[tankIndex];
    if (!tank) return;

    let nextN = tank.numerator;
    let nextD = tank.denominator;
    if (op === 'mul2' && tank.denominator * 2 <= MAX_DENOMINATOR) {
      nextN *= 2;
      nextD *= 2;
    } else if (op === 'mul3' && tank.denominator * 3 <= MAX_DENOMINATOR) {
      nextN *= 3;
      nextD *= 3;
    } else if (
      op === 'div2' &&
      tank.numerator % 2 === 0 &&
      tank.denominator % 2 === 0 &&
      tank.denominator / 2 >= MIN_DENOMINATOR
    ) {
      nextN /= 2;
      nextD /= 2;
    } else if (
      op === 'div3' &&
      tank.numerator % 3 === 0 &&
      tank.denominator % 3 === 0 &&
      tank.denominator / 3 >= MIN_DENOMINATOR
    ) {
      nextN /= 3;
      nextD /= 3;
    } else {
      return;
    }

    this.audio.unlockAndStartBgm();
    tank.numerator = nextN;
    tank.denominator = nextD;
    tank.lastOp = op;
    this.audio.playSfx('gate_clank', { rate: op.startsWith('mul') ? 1.12 : 0.88 });
    this.syncScene();
    this.renderUI();
  }

  toggleTool(tool: 'calipers' | 'pendulum' | 'tablet'): void {
    this.audio.unlockAndStartBgm();
    this.tools[tool] = !this.tools[tool];
    this.audio.playSfx('tool_click', { rate: this.tools[tool] ? 1.08 : 0.92 });
    this.syncScene();
    this.renderUI();
  }

  toggleMute(): void {
    this.audio.toggleMute();
    this.renderUI();
  }

  pullSluice(): void {
    if (this.screen !== 'playing' || this.sluiceOpen) return;
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('lever_pull');

    const lvl = ARCH_LEVELS[this.levelIndex];
    const mismatchedIndices: number[] = [];
    let reason = '';

    this.tanks.forEach((tank, idx) => {
      const equiv = areEquivalent(
        tank.numerator,
        tank.denominator,
        lvl.reservoirNumerator,
        lvl.reservoirDenominator
      );
      const goalMet = isTankGoalMet(tank, lvl.reservoirNumerator, lvl.reservoirDenominator);

      if (!goalMet) {
        mismatchedIndices.push(idx);
        if (!reason) {
          if (!equiv) {
            const tankVal = tank.numerator / tank.denominator;
            const resVal = lvl.reservoirNumerator / lvl.reservoirDenominator;
            const dir = tankVal < resVal ? 'too low' : 'too high';
            reason = `Overflow! Tank ${idx + 1} (${tank.numerator}/${tank.denominator}) is ${dir} compared to ${lvl.reservoirNumerator}/${lvl.reservoirDenominator}.`;
          } else if (tank.goalType === 'lowest_terms') {
            const g = gcd(tank.numerator, tank.denominator);
            reason = `Water aligned, but simplify Tank ${idx + 1} (${tank.numerator}/${tank.denominator}) to lowest terms! Try ÷${g > 3 ? 2 : g}.`;
          } else if (tank.targetDenominator) {
            reason = `Water aligned, but Tank ${idx + 1} needs ${tank.targetDenominator} parts!`;
          }
        }
      }
    });

    if (mismatchedIndices.length === 0) {
      // SUCCESS! Pressure equalizes & water cascades to the oasis!
      this.sluiceOpen = true;
      const stars = this.overflows === 0 ? 3 : this.overflows === 1 ? 2 : 1;
      const earned = 150 + stars * 100;
      this.score += earned;

      const prevStars = this.saveData.starsByArch[lvl.id] ?? 0;
      this.saveData.starsByArch[lvl.id] = Math.max(prevStars, stars);
      if (this.levelIndex + 1 > this.saveData.unlockedArch && this.levelIndex + 1 < ARCH_LEVELS.length) {
        this.saveData.unlockedArch = this.levelIndex + 1;
      }
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      void saveState(SAVE_KEY, this.saveData);

      this.scene.triggerCascade();
      this.audio.playSfx('water_cascade');
      this.audio.playSfx('fanfare');
      this.ui.showFeedback('Pressure Equalized! Turquoise water cascades to the oasis!', 'success', 2400);
      this.syncScene();
      this.renderUI();

      const isFinal = this.levelIndex === ARCH_LEVELS.length - 1;
      this.completeTimeout = window.setTimeout(() => {
        this.ui.showArchComplete(lvl, stars, earned, isFinal);
      }, 1350);
    } else {
      // OVERFLOW!
      this.overflows += 1;
      this.lives = Math.max(0, this.lives - 1);
      this.scene.triggerOverflow(mismatchedIndices);
      this.audio.playSfx('water_overflow');
      this.ui.showFeedback(reason, 'warn', 4200);

      if (this.lives <= 0) {
        this.screen = 'gameover';
      }

      this.syncScene();
      this.renderUI();
    }
  }

  private syncScene(): void {
    const lvl = ARCH_LEVELS[this.levelIndex];
    this.scene.syncState(
      lvl,
      this.tanks,
      { calipers: this.tools.calipers, pendulum: this.tools.pendulum },
      this.sluiceOpen
    );
  }

  private renderUI(): void {
    const lvl = ARCH_LEVELS[this.levelIndex];
    this.ui.render(this.getSnapshot(), lvl);
  }

  getSnapshot(): GameStateSnapshot {
    const lvl = ARCH_LEVELS[this.levelIndex];
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      levelIndex: this.levelIndex,
      levelCount: ARCH_LEVELS.length,
      archName: lvl.name,
      reservoir: {
        numerator: lvl.reservoirNumerator,
        denominator: lvl.reservoirDenominator,
      },
      tanks: this.tanks.map((t) => ({
        id: t.id,
        numerator: t.numerator,
        denominator: t.denominator,
        goalType: t.goalType,
        targetDenominator: t.targetDenominator,
        aligned: areEquivalent(
          t.numerator,
          t.denominator,
          lvl.reservoirNumerator,
          lvl.reservoirDenominator
        ),
        goalMet: isTankGoalMet(t, lvl.reservoirNumerator, lvl.reservoirDenominator),
      })),
      tools: { ...this.tools },
      player: this.scene.getEngineerPosition(),
      sluiceOpen: this.sluiceOpen,
      overflows: this.overflows,
      unlockedArch: this.saveData.unlockedArch,
      starsByArch: { ...this.saveData.starsByArch },
      muted: this.audio.isMuted(),
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.scene.stepSimulation(dt);
        }
      },
      pause(): void {
        self.game.loop.sleep();
      },
      resume(): void {
        self.game.loop.wake();
      },
      startGame(): void {
        self.startGame();
      },
      selectLevel(index: number): void {
        self.selectLevel(index);
      },
      pullSluice(): void {
        self.pullSluice();
      },
      adjustTankNumerator(tankIndex: number, delta: number): void {
        self.adjustTankNumerator(tankIndex, delta);
      },
      scaleTank(tankIndex: number, op: 'mul2' | 'mul3' | 'div2' | 'div3'): void {
        self.scaleTank(tankIndex, op);
      },
      toggleTool(tool: 'calipers' | 'pendulum' | 'tablet'): void {
        self.toggleTool(tool);
      },
    };
  }
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Fallback if fonts API unavailable
  }
  new SunstoneAqueductApp();
}

void boot();
