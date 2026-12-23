import Phaser from 'phaser';
import { ExpeditionAudio } from './audio';
import { FRIENDLY_MULTIPLIERS, MISSIONS } from './missions';
import { MapScene } from './scenes/MapScene';
import type {
  ChunkLogEntry,
  GameHandle,
  GameScreen,
  GameStateSnapshot,
  Mission,
  MissionBonusBreakdown,
  MissionStage,
  RemainderRule,
} from './types';
import { LedgerUI } from './ui/LedgerUI';

class SummitTransportGame {
  private phaserGame: Phaser.Game;
  private mapScene: MapScene;
  private audio: ExpeditionAudio;
  private ui: LedgerUI;

  private screen: GameScreen = 'title';
  private score = 0;
  private missionIndex = 0;
  private stage: MissionStage = 'chunks';

  private remaining = 0;
  private partialQuotient = 0;
  private chunkLog: ChunkLogEntry[] = [];
  private hintText: string | null = null;
  private wrongAttemptsThisMission = 0;

  private fogProgress = 0; // 0..1
  private mistTriggeredThisMission = false;
  private mistRemainingSec = 0;

  private clearRoutesCount = 0;
  private firstTryCount = 0;

  private paused = false;
  private lastTickMs = performance.now();
  private rafId = 0;

  constructor() {
    this.audio = new ExpeditionAudio();
    this.mapScene = new MapScene();

    this.ui = new LedgerUI({
      onStart: () => this.startGame(),
      onPlayAgain: () => this.startGame(),
      onToggleMute: () => this.audio.toggleMute(),
      onSelectChunk: (mult) => this.selectChunk(mult),
      onUndo: () => this.undoChunk(),
      onSelectRemainder: (action) => this.selectRemainderAction(action),
      onNextMission: () => this.nextMission(),
    });

    this.ui.setMuteLabel(this.audio.isMuted());

    // Preload audio assets in background (will unlock on first user gesture)
    void this.audio.preload();

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#22352c',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.mapScene],
    });

    // Handle WebGL context loss gracefully
    this.phaserGame.events.once('ready', () => {
      const canvas = this.phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }
    });

    this.mapScene.setOnReady(() => {
      this.ui.setReadyToStart();
    });

    // Keyboard shortcuts for fast Stage 1 chunk entry & Undo
    window.addEventListener('keydown', (e) => {
      if (this.screen !== 'playing' || this.paused) return;
      if (this.stage === 'chunks') {
        const keyMap: Record<string, number> = {
          '1': 20,
          '2': 10,
          '3': 5,
          '4': 2,
          '5': 1,
        };
        if (keyMap[e.key] !== undefined) {
          this.selectChunk(keyMap[e.key]);
        } else if (e.key === 'Backspace' || e.key === 'z' || e.key === 'Z') {
          this.undoChunk();
        }
      } else if (this.stage === 'cleared' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.nextMission();
      }
    });

    this.registerWindowHandle();
    this.startLogicLoop();
  }

  private getCurrentMission(): Mission {
    return MISSIONS[this.missionIndex] ?? MISSIONS[0];
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');

    this.screen = 'playing';
    this.score = 0;
    this.missionIndex = 0;
    this.clearRoutesCount = 0;
    this.firstTryCount = 0;

    this.mapScene.setLedgerOpen(true);
    this.ui.renderScreen('playing');
    this.loadMission(0);
    this.syncHandleState();
  }

  private loadMission(index: number): void {
    this.missionIndex = index;
    const mission = this.getCurrentMission();

    this.stage = 'chunks';
    this.remaining = mission.dividend;
    this.partialQuotient = 0;
    this.chunkLog = [];
    this.hintText = null;
    this.wrongAttemptsThisMission = 0;
    this.fogProgress = 0;
    this.mistTriggeredThisMission = false;
    this.mistRemainingSec = 0;

    this.mapScene.configurePass(index, mission.vehicle);
    this.ui.renderMissionHeader(mission, this.stage);
    this.ui.renderStage1(mission, this.remaining, this.partialQuotient, this.chunkLog);
    this.ui.renderHud(this.buildStateSnapshot());
    this.syncHandleState();
  }

  public selectChunk(multiplier: number): boolean {
    if (this.screen !== 'playing' || this.stage !== 'chunks') return false;
    if (!FRIENDLY_MULTIPLIERS.includes(multiplier as (typeof FRIENDLY_MULTIPLIERS)[number])) {
      return false;
    }

    const mission = this.getCurrentMission();
    const subtracted = multiplier * mission.divisor;
    if (subtracted > this.remaining) return false;

    const before = this.remaining;
    this.remaining -= subtracted;
    this.partialQuotient += multiplier;
    this.chunkLog.push({
      before,
      multiplier,
      subtracted,
      after: this.remaining,
    });

    this.audio.play('chunk', 0.96 + Math.min(0.28, this.chunkLog.length * 0.04));
    this.mapScene.pulseChunkLoad();

    if (this.remaining < mission.divisor) {
      // Automatically advance to Stage 2 — Remainder Routing!
      this.stage = 'remainder';
      this.hintText = null;
      this.audio.play('stage_ready');
      this.ui.renderMissionHeader(mission, this.stage);
      this.ui.renderStage2(mission, this.partialQuotient, this.remaining, null);
    } else {
      this.ui.renderStage1(mission, this.remaining, this.partialQuotient, this.chunkLog);
    }

    this.syncHandleState();
    return true;
  }

  public undoChunk(): boolean {
    if (this.screen !== 'playing' || this.stage !== 'chunks') return false;
    const last = this.chunkLog.pop();
    if (!last) return false;

    this.remaining = last.before;
    this.partialQuotient -= last.multiplier;
    this.audio.play('undo');

    const mission = this.getCurrentMission();
    this.ui.renderStage1(mission, this.remaining, this.partialQuotient, this.chunkLog);
    this.syncHandleState();
    return true;
  }

  public selectRemainderAction(action: RemainderRule): boolean {
    if (this.screen !== 'playing' || this.stage !== 'remainder') return false;
    const mission = this.getCurrentMission();

    if (action === mission.rule) {
      // Correct routing — launch the miniature convoy!
      this.stage = 'launching';
      this.hintText = null;
      this.audio.play('launch');
      this.ui.renderMissionHeader(mission, this.stage);
      this.ui.renderLaunching(mission, this.partialQuotient, this.remaining);
      this.ui.renderHud(this.buildStateSnapshot());

      this.mapScene.launchConvoy(() => {
        this.onConvoyArrived();
      });
      this.syncHandleState();
      return true;
    }

    // Wrong slot — gentle nudge + helpful mission-specific hint
    this.wrongAttemptsThisMission += 1;
    this.audio.play('wrong');

    if (action === 'round_up' || action === 'ignore' || action === 'exact_remainder') {
      this.hintText = mission.hints[action];
    } else {
      this.hintText = 'Check the mission story closely to see what the leftover means!';
    }

    this.ui.renderStage2(mission, this.partialQuotient, this.remaining, this.hintText);
    this.syncHandleState();
    return false;
  }

  private onConvoyArrived(): void {
    if (this.screen !== 'playing' || this.stage !== 'launching') return;

    const mission = this.getCurrentMission();
    this.stage = 'cleared';

    const wasClearRoute = this.fogProgress < 1.0;
    const basePoints = 200 + mission.id * 25;
    const clearRouteBonus = wasClearRoute ? Math.round(150 + (1 - this.fogProgress) * 100) : 0;
    const firstTryBonus = this.wrongAttemptsThisMission === 0 ? 100 : Math.max(25, 100 - this.wrongAttemptsThisMission * 35);
    const totalEarned = basePoints + clearRouteBonus + firstTryBonus;

    this.score += totalEarned;
    if (wasClearRoute) this.clearRoutesCount += 1;
    if (this.wrongAttemptsThisMission === 0) this.firstTryCount += 1;

    const breakdown: MissionBonusBreakdown = {
      basePoints,
      clearRouteBonus,
      firstTryBonus,
      totalEarned,
      wasClearRoute,
    };

    this.audio.play('success');
    this.ui.renderMissionHeader(mission, this.stage);
    this.ui.renderPassCleared(
      mission,
      this.partialQuotient,
      this.remaining,
      breakdown,
      this.missionIndex >= MISSIONS.length - 1
    );
    this.ui.renderHud(this.buildStateSnapshot());
    this.syncHandleState();
  }

  public nextMission(): void {
    if (this.screen !== 'playing' || this.stage !== 'cleared') return;
    this.audio.play('click');

    if (this.missionIndex + 1 >= MISSIONS.length) {
      this.screen = 'gameover';
      this.mapScene.setLedgerOpen(false);
      const snap = this.buildStateSnapshot();
      this.ui.renderScreen('gameover');
      this.ui.renderSummary(snap);
      this.syncHandleState();
      return;
    }

    this.loadMission(this.missionIndex + 1);
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return;

    // Advance Mountain Fog timer only during active calculation stages
    if (this.screen === 'playing' && (this.stage === 'chunks' || this.stage === 'remainder')) {
      const mission = this.getCurrentMission();

      // Trigger Gentle Mist once when fog enters the last 25% (75%+)
      if (!this.mistTriggeredThisMission && this.fogProgress >= 0.75) {
        this.mistTriggeredThisMission = true;
        this.mistRemainingSec = 10.0;
        this.audio.play('mist');
      }

      let fogRate = 1 / mission.fogDurationSec;
      if (this.mistRemainingSec > 0) {
        this.mistRemainingSec = Math.max(0, this.mistRemainingSec - dt);
        fogRate *= 0.38; // Gentle Mist slowdown gives breathing room
      }

      this.fogProgress = Math.min(1, this.fogProgress + fogRate * dt);
      this.mapScene.setFogState(this.fogProgress, this.mistRemainingSec > 0);
      this.ui.renderHud(this.buildStateSnapshot());
    }

    this.syncHandleState();
  }

  private startLogicLoop(): void {
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastTickMs) / 1000, 0.1);
      this.lastTickMs = now;
      this.stepSimulation(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remainingSec = Math.max(0, seconds);
    while (remainingSec > 0) {
      const dt = Math.min(step, remainingSec);
      this.stepSimulation(dt);
      this.mapScene.advanceSim(dt);
      remainingSec -= dt;
    }
    this.syncHandleState();
  }

  public pause(): void {
    this.paused = true;
    this.mapScene.setPaused(true);
  }

  public resume(): void {
    this.paused = false;
    this.lastTickMs = performance.now();
    this.mapScene.setPaused(false);
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const mission = this.getCurrentMission();
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      missionIndex: this.missionIndex,
      totalMissions: MISSIONS.length,
      passName: mission.passName,
      stage: this.stage,
      dividend: mission.dividend,
      divisor: mission.divisor,
      remaining: this.remaining,
      partialQuotient: this.partialQuotient,
      fogProgress: Number(this.fogProgress.toFixed(3)),
      mistActive: this.mistRemainingSec > 0,
      mistRemainingSec: Number(this.mistRemainingSec.toFixed(2)),
      clearRoutesCount: this.clearRoutesCount,
      firstTryCount: this.firstTryCount,
      wrongAttemptsThisMission: this.wrongAttemptsThisMission,
      player: {
        x: this.mapScene.leadPosition.x,
        y: this.mapScene.leadPosition.y,
        convoyProgress: Number(this.mapScene.getConvoyProgress().toFixed(3)),
      },
    };
  }

  private syncHandleState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => this.sim(seconds),
      pause: () => this.pause(),
      resume: () => this.resume(),
      selectChunk: (mult: number) => this.selectChunk(mult),
      undoChunk: () => this.undoChunk(),
      selectRemainderAction: (action: RemainderRule) => this.selectRemainderAction(action),
      nextMission: () => this.nextMission(),
      startGame: () => this.startGame(),
    };
    window.game = handle;
  }

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
    this.audio.dispose();
    this.phaserGame.destroy(true);
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading fails
    }
  }
  new SummitTransportGame();
}

void boot();
