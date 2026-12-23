import Phaser from 'phaser';
import { WorkshopAudio } from './audio';
import { SHIFTS, UPGRADE_SPECS } from './jobs';
import { BridgeScene } from './scenes/BridgeScene';
import { bindAutoSave, clearRunSave, DEFAULT_SAVE, loadProgress, persistProgress } from './storage';
import type { GameStateSnapshot, HazardType, SaveData, ScreenMode, TestOutcome } from './types';
import { WorkbenchUI } from './ui/WorkbenchUI';

class PrecisionBridgeGame {
  private phaserGame: Phaser.Game;
  private scene!: BridgeScene;
  private audio = new WorkshopAudio();
  private ui: WorkbenchUI;

  private screen: ScreenMode = 'title';
  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private loadedSave: SaveData | null = null;
  private highScore = 0;

  private lives = 3;
  private spanIndex = 0; // 0..2 within current shift
  private activeHazard: HazardType | null = null;
  private thermalTimeout: number | null = null;
  private resultTimeout: number | null = null;
  private paused = false;

  constructor() {
    this.ui = new WorkbenchUI({
      onStartNew: () => this.startNewContract(),
      onContinue: () => this.continueSavedContract(),
      onSubmitAnswer: (playerH, targetH) => this.evaluateSubmission(playerH, targetH),
      onBuyUpgrade: (key) => this.buyUpgrade(key),
      onNextShift: () => this.advanceToNextShift(),
      onRestart: () => this.startNewContract(),
      onToggleMute: () => this.audio.toggleMute(),
      onSfx: (name) => {
        void this.audio.unlockAndStartBgm();
        if (name === 'snap') this.audio.playSnap();
        else if (name === 'annex') this.audio.playAnnex();
        else if (name === 'click') this.audio.playClick();
        else if (name === 'alert') this.audio.playHazardAlert();
      },
    });

    this.ui.updateMuteLabel(this.audio.isMuted());

    const bridgeScene = new BridgeScene();
    this.scene = bridgeScene;

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#0B1D3A',
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      scene: [bridgeScene],
    });

    bridgeScene.setCallbacks({
      onFreightShock: () => {
        if (this.screen === 'playing') {
          this.ui.triggerVibrationShock(this.getVibrationDamping());
        }
      },
      onAudioEvent: (ev) => {
        if (ev === 'laser') this.audio.playLaserWeld();
        else if (ev === 'rumble') this.audio.playTruckRumble();
        else if (ev === 'success') this.audio.playSuccess();
        else if (ev === 'buckle') this.audio.playBuckle();
      },
    });

    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    this.registerWindowHandle();
    void this.hydrateAndShowTitle();
  }

  private async hydrateAndShowTitle(): Promise<void> {
    const { save, highScore } = await loadProgress();
    this.loadedSave = save;
    this.highScore = highScore;

    bindAutoSave(() => ({
      save: this.save,
      highScore: Math.max(this.highScore, this.save.score),
    }));

    const canContinue = Boolean(save && save.shiftIndex > 0);
    this.ui.showTitle(canContinue, (save?.shiftIndex ?? 0) + 1);
  }

  private getToleranceHundredths(): number {
    return this.save.upgrades.calibration; // 0, 1, 2, 3 hundredths (0.00m .. 0.03m)
  }

  private getVibrationDamping(): number {
    const table = [0, 0.35, 0.65, 0.9];
    return table[this.save.upgrades.workbench] ?? 0;
  }

  private startNewContract(): void {
    void this.audio.unlockAndStartBgm();
    this.clearTimers();
    this.save = structuredClone(DEFAULT_SAVE);
    void clearRunSave();
    this.lives = 3;
    this.spanIndex = 0;
    this.beginCurrentSpan();
  }

  private continueSavedContract(): void {
    void this.audio.unlockAndStartBgm();
    this.clearTimers();
    if (this.loadedSave) {
      this.save = structuredClone(this.loadedSave);
    } else {
      this.save = structuredClone(DEFAULT_SAVE);
    }
    this.lives = 3;
    this.spanIndex = 0;
    this.beginCurrentSpan();
  }

  private beginCurrentSpan(): void {
    this.clearTimers();
    const shift = SHIFTS[this.save.shiftIndex] ?? SHIFTS[0];
    const job = shift.jobs[this.spanIndex] ?? shift.jobs[0];

    this.screen = 'playing';
    this.activeHazard = shift.hazards[0] ?? null;

    const hazardText =
      shift.hazards.length === 0
        ? null
        : shift.hazards
            .map((h) =>
              h === 'thermal'
                ? 'THERMAL'
                : h === 'vibration'
                  ? 'VIBRATION'
                  : h === 'surge'
                    ? 'POWER SURGE'
                    : 'HIGH WIND',
            )
            .join(' · ');

    this.ui.updateHud(shift.shiftNumber, this.spanIndex + 1, this.save.credits, this.lives, hazardText);
    this.ui.loadJob(job, this.save.upgrades);
    this.scene.configureShift(this.spanIndex, shift.hazards, this.getVibrationDamping());

    // Schedule mid-job Thermal Expansion drift if present on this job
    if (job.thermalDriftHundredths && job.thermalTempLabel) {
      this.thermalTimeout = window.setTimeout(() => {
        if (this.screen !== 'playing') return;
        this.ui.applyThermalShift(job.thermalDriftHundredths!, job.thermalTempLabel!);
        this.scene.triggerThermalVisual(job.thermalDriftHundredths!);
      }, 3200);
    }
  }

  private evaluateSubmission(playerHundredths: number, targetHundredths: number): void {
    if (this.screen !== 'playing') return;
    this.clearTimers();

    const shift = SHIFTS[this.save.shiftIndex] ?? SHIFTS[0];
    const job = shift.jobs[this.spanIndex] ?? shift.jobs[0];

    const diffH = playerHundredths - targetHundredths;
    const absDiffH = Math.abs(diffH);
    const toleranceH = this.getToleranceHundredths();
    const passed = absDiffH <= toleranceH;
    const perfect = absDiffH === 0;

    const earnedCredits = passed ? Math.round(job.baseReward * (perfect ? 1.25 : 1.0)) : 0;
    const earnedScore = passed ? (perfect ? 250 : 180) + shift.shiftNumber * 40 : 0;

    const outcome: TestOutcome = {
      passed,
      perfect,
      playerMeters: playerHundredths / 100,
      targetMeters: targetHundredths / 100,
      diffMeters: diffH / 100,
      earnedCredits,
      earnedScore,
    };

    this.screen = 'testing';
    this.ui.setInputLocked(true);

    this.scene.playFabricationAndTest(outcome, () => {
      this.handleTestComplete(outcome);
    });
  }

  private handleTestComplete(outcome: TestOutcome): void {
    this.ui.showResultBanner(outcome);

    if (outcome.passed) {
      this.save.credits += outcome.earnedCredits;
      this.save.score += outcome.earnedScore;
      if (outcome.perfect) this.save.perfectWelds += 1;
      this.highScore = Math.max(this.highScore, this.save.score);
      this.spanIndex += 1;

      const shift = SHIFTS[this.save.shiftIndex] ?? SHIFTS[0];
      this.ui.updateHud(shift.shiftNumber, Math.min(3, this.spanIndex + 1), this.save.credits, this.lives, null);
      void persistProgress(this.save, this.highScore);

      this.resultTimeout = window.setTimeout(() => {
        this.ui.hideResultBanner();
        if (this.spanIndex >= shift.jobs.length) {
          this.handleShiftComplete();
        } else {
          this.beginCurrentSpan();
        }
      }, 1750);
    } else {
      this.lives = Math.max(0, this.lives - 1);
      const shift = SHIFTS[this.save.shiftIndex] ?? SHIFTS[0];
      this.ui.updateHud(shift.shiftNumber, this.spanIndex + 1, this.save.credits, this.lives, null);

      this.resultTimeout = window.setTimeout(() => {
        this.ui.hideResultBanner();
        if (this.lives <= 0) {
          this.screen = 'gameover';
          this.highScore = Math.max(this.highScore, this.save.score);
          void persistProgress(this.save, this.highScore);
          this.ui.showReport(false, this.save.score, this.save.perfectWelds, this.highScore);
        } else {
          // Retry same span cleanly
          this.beginCurrentSpan();
        }
      }, 2100);
    }
  }

  private handleShiftComplete(): void {
    const completedShiftNum = this.save.shiftIndex + 1;
    if (this.save.shiftIndex >= SHIFTS.length - 1) {
      this.screen = 'victory';
      this.highScore = Math.max(this.highScore, this.save.score);
      void clearRunSave();
      void persistProgress(this.save, this.highScore);
      this.ui.showReport(true, this.save.score, this.save.perfectWelds, this.highScore);
      return;
    }

    this.screen = 'shop';
    this.save.shiftIndex += 1;
    this.spanIndex = 0;
    this.lives = 3; // Fresh structural inspection kit for next shift
    void persistProgress(this.save, this.highScore);

    const nextShift = SHIFTS[this.save.shiftIndex];
    this.ui.showShop(completedShiftNum, this.save.credits, this.save.upgrades, `${nextShift.name} — ${nextShift.subtitle}`);
  }

  private buyUpgrade(key: 'calibration' | 'clamps' | 'workbench'): void {
    const spec = UPGRADE_SPECS.find((u) => u.key === key);
    if (!spec) return;
    const lvl = this.save.upgrades[key];
    if (lvl >= 3) return;
    const cost = spec.costs[lvl];
    if (this.save.credits < cost) return;

    this.save.credits -= cost;
    this.save.upgrades[key] = lvl + 1;
    void persistProgress(this.save, this.highScore);

    const nextShift = SHIFTS[this.save.shiftIndex];
    this.ui.showShop(this.save.shiftIndex, this.save.credits, this.save.upgrades, `${nextShift.name} — ${nextShift.subtitle}`);
  }

  private advanceToNextShift(): void {
    this.beginCurrentSpan();
  }

  private clearTimers(): void {
    if (this.thermalTimeout !== null) {
      window.clearTimeout(this.thermalTimeout);
      this.thermalTimeout = null;
    }
    if (this.resultTimeout !== null) {
      window.clearTimeout(this.resultTimeout);
      this.resultTimeout = null;
    }
  }

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.save.score,
      lives: this.lives,
      credits: this.save.credits,
      shift: this.save.shiftIndex + 1,
      span: this.spanIndex + 1,
      perfectWelds: this.save.perfectWelds,
      upgrades: { ...this.save.upgrades },
      activeHazard: this.activeHazard,
      player: this.scene ? this.scene.getPlayerPosition() : { x: 0, y: 0 },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.scene?.stepSimulation(dt);
        }
      },
      pause() {
        self.paused = true;
        self.phaserGame.scene.pause('BridgeScene');
      },
      resume() {
        self.paused = false;
        self.phaserGame.scene.resume('BridgeScene');
      },
      debugAlignAndSolve() {
        self.ui.debugAlignAndSolve();
      },
    };
  }
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }
  new PrecisionBridgeGame();
}

void boot();
