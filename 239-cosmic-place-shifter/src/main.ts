import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import {
  canShift,
  computeParMoves,
  formatDecimal,
  getShiftDelta,
  isExactMatch,
  parseDecimal,
  shiftDecimal,
} from './math/decimal';
import { MISSIONS } from './data/missions';
import { SoundManager } from './audio/sound';
import { StarportScene } from './scenes/StarportScene';
import { ConsoleUI } from './ui/ConsoleUI';
import type { DecimalValue, GameScreen, GameStateSnapshot, MissionDef, SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestCargo: 0,
  bestStreak: 0,
};

const SAVE_KEY = 'cosmic_place_shifter_records';

class CosmicPlaceShifterApp {
  private bus = new EventEmitter();
  private sound = new SoundManager();
  private ui!: ConsoleUI;
  private phaserGame!: Phaser.Game;
  private starportScene: StarportScene | null = null;

  private save: SaveData = { ...DEFAULT_SAVE };
  private screen: GameScreen = 'title';
  private score = 0;
  private lives = 3;
  private streak = 0;
  private bestStreak = 0;
  private cargoCount = 0;

  private missionIndex = 0;
  private currentMission: MissionDef = MISSIONS[0];
  private currentVal: DecimalValue = parseDecimal(MISSIONS[0].startStr);
  private targetVal: DecimalValue = parseDecimal(MISSIONS[0].targetStr);
  private parMoves = 1;
  private fuelLeft = 6;
  private movesUsed = 0;
  private overshot = false;
  private docking = false;
  private nextMissionTimer = 0;
  private paused = false;

  // Gamepad polling state
  private gpCooldown = 0;

  async init(): Promise<void> {
    await this.hydrateSave();

    this.ui = new ConsoleUI({
      onStart: () => this.startGame(),
      onRestart: () => this.startGame(),
      onFireThruster: (delta) => this.fireThruster(delta),
      onToggleMute: () => this.sound.toggleMute(),
    });
    this.ui.setMutedVisual(this.sound.isMuted());

    // Wait briefly for offline fonts to register before rendering Phaser text
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }

    this.bootPhaser();
    this.bindKeyboard();
    this.registerWindowHandle();
    this.setupAutoSave();

    this.ui.showTitle(this.save);
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    this.save = {
      ...DEFAULT_SAVE,
      ...(raw && typeof raw === 'object' ? raw : {}),
      highScore: Number.isFinite(raw?.highScore) ? Number(raw.highScore) : 0,
      bestCargo: Number.isFinite(raw?.bestCargo) ? Number(raw.bestCargo) : 0,
      bestStreak: Number.isFinite(raw?.bestStreak) ? Number(raw.bestStreak) : 0,
    };
  }

  private persistRecords(): void {
    this.save.highScore = Math.max(this.save.highScore, this.score);
    this.save.bestCargo = Math.max(this.save.bestCargo, this.cargoCount);
    this.save.bestStreak = Math.max(this.save.bestStreak, this.bestStreak);
    void saveState(SAVE_KEY, this.save);
  }

  private setupAutoSave(): void {
    registerAutoSave(
      () => {
        this.save.highScore = Math.max(this.save.highScore, this.score);
        this.save.bestCargo = Math.max(this.save.bestCargo, this.cargoCount);
        this.save.bestStreak = Math.max(this.save.bestStreak, this.bestStreak);
        return { [SAVE_KEY]: this.save };
      },
      { intervalMs: 12000 }
    );
  }

  private bootPhaser(): void {
    const container = document.getElementById('phaser-container')!;
    const scene = new StarportScene();
    this.starportScene = scene;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: container,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: '#0B0E24',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [scene],
    };

    this.phaserGame = new Phaser.Game(config);
    this.phaserGame.scene.start('StarportScene', { bus: this.bus });

    // Handle WebGL context loss gracefully
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Tick mission auto-advance & hardware gamepad polling on Phaser step
    this.phaserGame.events.on(Phaser.Core.Events.STEP, (_time: number, delta: number) => {
      const dt = Math.min(0.05, delta / 1000);
      this.tick(dt);
    });
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing' || this.docking) return;

      switch (e.key) {
        case '1':
          this.fireThruster(3);
          break;
        case '2':
          this.fireThruster(2);
          break;
        case '3':
        case 'ArrowLeft':
          e.preventDefault();
          this.fireThruster(1);
          break;
        case '4':
        case 'ArrowRight':
          e.preventDefault();
          this.fireThruster(-1);
          break;
        case '5':
          this.fireThruster(-2);
          break;
        case '6':
          this.fireThruster(-3);
          break;
        case 'm':
        case 'M': {
          const muted = this.sound.toggleMute();
          this.ui.setMutedVisual(muted);
          break;
        }
      }
    });
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || this.docking) return;
    if (this.gpCooldown > 0) {
      this.gpCooldown = Math.max(0, this.gpCooldown - dt);
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const axisX = pad.axes[0] ?? 0;
    const dLeft = pad.buttons[14]?.pressed;
    const dRight = pad.buttons[15]?.pressed;
    const lb = pad.buttons[4]?.pressed;
    const rb = pad.buttons[5]?.pressed;

    if (lb) {
      this.fireThruster(2);
      this.gpCooldown = 0.28;
    } else if (rb) {
      this.fireThruster(-2);
      this.gpCooldown = 0.28;
    } else if (dLeft || axisX < -0.6) {
      this.fireThruster(1);
      this.gpCooldown = 0.25;
    } else if (dRight || axisX > 0.6) {
      this.fireThruster(-1);
      this.gpCooldown = 0.25;
    }
  }

  public startGame(): void {
    void this.sound.unlockAndStart();
    this.sound.playClick();

    this.screen = 'playing';
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.bestStreak = 0;
    this.cargoCount = 0;
    this.missionIndex = 0;
    this.docking = false;
    this.nextMissionTimer = 0;

    this.ui.showPlaying();
    this.loadMission(0);
  }

  private loadMission(index: number): void {
    this.missionIndex = index;
    this.currentMission = MISSIONS[index];
    this.currentVal = parseDecimal(this.currentMission.startStr);
    this.targetVal = parseDecimal(this.currentMission.targetStr);

    const delta = getShiftDelta(this.currentVal, this.targetVal);
    this.parMoves = Math.max(1, computeParMoves(delta));
    this.fuelLeft = this.parMoves + 5;
    this.movesUsed = 0;
    this.overshot = false;
    this.docking = false;
    this.nextMissionTimer = 0;

    this.ui.updateHud({
      mission: this.currentMission,
      missionIndex: this.missionIndex,
      totalMissions: MISSIONS.length,
      score: this.score,
      streak: this.streak,
      lives: this.lives,
      cargoCount: this.cargoCount,
      fuelLeft: this.fuelLeft,
      parMoves: this.parMoves,
      targetVal: this.targetVal,
    });

    this.ui.initMissionTiles(this.currentVal);
    this.updateAlignmentStatus(delta, false);

    this.bus.emit('mission:start', {
      shiftDelta: delta,
      sectorColor: this.currentMission.sectorColor,
      shipName: this.currentMission.shipName,
    });
  }

  public fireThruster(deltaPower: number): boolean {
    if (this.screen !== 'playing' || this.docking || this.paused) return false;
    void this.sound.unlockAndStart();

    if (!canShift(this.currentVal, deltaPower)) {
      this.sound.playOvershoot();
      this.bus.emit('thruster:blocked');
      this.ui.setStatus('CONSOLE BOUNDARY REACHED — TRY REVERSE THRUSTERS', 'overshoot');
      return false;
    }

    const prevDelta = getShiftDelta(this.currentVal, this.targetVal);
    this.currentVal = shiftDecimal(this.currentVal, deltaPower);
    this.movesUsed += 1;
    this.fuelLeft = Math.max(0, this.fuelLeft - 1);

    const newDelta = getShiftDelta(this.currentVal, this.targetVal);
    const matched = isExactMatch(this.currentVal, this.targetVal);

    // Detect overshoot (crossed past the target magnitude to the opposite side) or drifting further away
    const crossedTarget =
      !matched && ((prevDelta > 0 && newDelta < 0) || (prevDelta < 0 && newDelta > 0));
    const driftedAway = !matched && Math.abs(newDelta) > Math.abs(prevDelta);
    this.overshot = crossedTarget || driftedAway;

    // Play thruster & tile slide SFX
    this.sound.playThruster(deltaPower > 0 ? 'up' : 'down');
    this.sound.playTileSlide();

    const annexedZero = this.ui.updateValue(this.currentVal, matched);
    if (annexedZero) {
      setTimeout(() => this.sound.playZeroChime(), 160);
    }

    this.bus.emit('thruster:fired', {
      deltaPower,
      newShiftDelta: newDelta,
      overshot: this.overshot,
    });

    if (matched) {
      this.handleDocked();
    } else if (this.fuelLeft <= 0) {
      this.handleFuelDepleted();
    } else {
      if (this.overshot) {
        this.sound.playOvershoot();
        this.streak = 0;
      }
      this.updateAlignmentStatus(newDelta, this.overshot);
      this.ui.updateHud({
        mission: this.currentMission,
        missionIndex: this.missionIndex,
        totalMissions: MISSIONS.length,
        score: this.score,
        streak: this.streak,
        lives: this.lives,
        cargoCount: this.cargoCount,
        fuelLeft: this.fuelLeft,
        parMoves: this.parMoves,
        targetVal: this.targetVal,
      });
    }

    return true;
  }

  private updateAlignmentStatus(delta: number, isOvershot: boolean): void {
    if (isOvershot) {
      const hint = delta > 0 ? 'ENGAGE ×10ⁿ THRUSTERS' : 'ENGAGE ÷10ⁿ THRUSTERS';
      this.ui.setStatus(`OVERSHOT BAY DOORS! DRIFT DETECTED — ${hint}`, 'overshoot');
    } else if (delta > 0) {
      this.ui.setStatus(
        `${this.currentMission.shipName.toUpperCase()} • SHIFT DIGITS LEFT (×10ⁿ) TO DOCK`,
        'normal'
      );
    } else if (delta < 0) {
      this.ui.setStatus(
        `${this.currentMission.shipName.toUpperCase()} • SHIFT DIGITS RIGHT (÷10ⁿ) TO DOCK`,
        'normal'
      );
    }
  }

  private handleDocked(): void {
    this.docking = true;
    this.overshot = false;
    this.cargoCount += 1;

    const perfect = this.movesUsed <= this.parMoves;
    if (perfect) {
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
    } else {
      this.streak = 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
    }

    const basePts = 300;
    const parBonus = perfect ? 200 : 0;
    const streakBonus = this.streak * 50;
    const earned = basePts + parBonus + streakBonus;
    this.score += earned;

    this.sound.playDockLock();
    this.persistRecords();

    const tag = perfect ? 'PERFECT DOCK!' : 'DOCKED!';
    this.ui.setStatus(
      `${tag} +${earned} PTS • CARGO: ${this.currentMission.cargoName.toUpperCase()}`,
      'docked'
    );

    this.ui.updateHud({
      mission: this.currentMission,
      missionIndex: this.missionIndex,
      totalMissions: MISSIONS.length,
      score: this.score,
      streak: this.streak,
      lives: this.lives,
      cargoCount: this.cargoCount,
      fuelLeft: this.fuelLeft,
      parMoves: this.parMoves,
      targetVal: this.targetVal,
    });

    this.bus.emit('mission:docked', {
      cargoName: this.currentMission.cargoName,
    });

    this.nextMissionTimer = 1.65;
  }

  private handleFuelDepleted(): void {
    this.lives = Math.max(0, this.lives - 1);
    this.streak = 0;
    this.sound.playOvershoot();

    if (this.lives <= 0) {
      this.screen = 'gameover';
      this.persistRecords();
      this.ui.showEndModal({
        victory: false,
        score: this.score,
        cargo: this.cargoCount,
        bestStreak: this.bestStreak,
      });
      return;
    }

    // Reset current mission with fresh fuel
    this.ui.setStatus('FUEL DEPLETED — SHIELD CELL SPENT, RE-ALIGNING CRAFT', 'overshoot');
    this.loadMission(this.missionIndex);
  }

  private tick(dt: number): void {
    if (this.paused) return;

    this.pollGamepad(dt);

    if (this.docking && this.nextMissionTimer > 0) {
      this.nextMissionTimer -= dt;
      if (this.nextMissionTimer <= 0) {
        if (this.missionIndex + 1 < MISSIONS.length) {
          this.loadMission(this.missionIndex + 1);
        } else {
          this.screen = 'gameover';
          this.docking = false;
          this.persistRecords();
          this.ui.showEndModal({
            victory: true,
            score: this.score,
            cargo: this.cargoCount,
            bestStreak: this.bestStreak,
          });
        }
      }
    }
  }

  private getSnapshot(): GameStateSnapshot {
    const telemetry = this.starportScene?.getShipTelemetry() ?? {
      x: 640,
      y: 230,
      aligned: false,
    };
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      streak: this.streak,
      bestStreak: this.bestStreak,
      cargoCount: this.cargoCount,
      missionIndex: this.missionIndex,
      totalMissions: MISSIONS.length,
      sector: this.currentMission.sector,
      currentValue: formatDecimal(this.currentVal),
      targetValue: formatDecimal(this.targetVal),
      shiftDelta: getShiftDelta(this.currentVal, this.targetVal),
      fuelLeft: this.fuelLeft,
      parMoves: this.parMoves,
      movesUsed: this.movesUsed,
      overshot: this.overshot,
      docking: this.docking,
      player: telemetry,
    };
  }

  private registerWindowHandle(): void {
    const app = this;
    window.game = {
      get state(): GameStateSnapshot {
        return app.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          app.tick(dt);
          app.starportScene?.stepSim(dt);
        }
      },
      pause(): void {
        app.paused = true;
        app.starportScene?.setPaused(true);
      },
      resume(): void {
        app.paused = false;
        app.starportScene?.setPaused(false);
      },
      fireThruster(deltaPower: number): boolean {
        return app.fireThruster(deltaPower);
      },
      startGame(): void {
        app.startGame();
      },
    };
  }
}

const app = new CosmicPlaceShifterApp();
void app.init();
