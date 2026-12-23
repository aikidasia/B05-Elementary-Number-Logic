import * as THREE from 'three';
import { WorkshopAudio } from './audio';
import { MosaicController } from './mosaicMode';
import { loadSaveData, persistSaveData, registerAutoSave, DEFAULT_SAVE } from './platform';
import { ALL_PUZZLES, getPuzzleById, WORKBENCH_TOOLS } from './puzzles';
import { warmupShaders } from './shaderWarmup';
import { TowerController } from './towerMode';
import type { GameScreen, GameStateSnapshot, PuzzleDef, SaveData, ToolId } from './types';
import { WorkshopUI } from './ui';
import { WorkshopScene } from './workshopScene';

class ClockworkWoodshopGame {
  private readonly canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  private readonly sceneCtrl: WorkshopScene;
  private readonly audio: WorkshopAudio;
  private readonly mosaicCtrl: MosaicController;
  private readonly towerCtrl: TowerController;
  private readonly ui: WorkshopUI;

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private currentPuzzle: PuzzleDef = ALL_PUZZLES[0];
  private screen: GameScreen = 'title';
  private paused = false;
  private rafId = 0;
  private readonly timer = new THREE.Timer();
  private readonly ndc = new THREE.Vector2();
  private pointerDown = false;
  private prevGamepadButtons: boolean[] = [];
  private unsubscribeAutoSave: () => void = () => {};

  public readonly state: GameStateSnapshot = {
    screen: 'title',
    score: 0,
    lives: 3,
    gears: 0,
    puzzleId: ALL_PUZZLES[0].id,
    mode: ALL_PUZZLES[0].mode,
    placedCount: 0,
    totalCount: ALL_PUZZLES[0].slots.length,
    completedCount: 0,
    player: { x: -4.85, y: 0, z: -2.25 },
  };

  constructor() {
    this.sceneCtrl = new WorkshopScene(this.canvas);
    this.audio = new WorkshopAudio(false);

    this.mosaicCtrl = new MosaicController(this.sceneCtrl.textures, {
      onSelectPiece: (label, attrs) => {
        this.ui.updateSelected(label);
        if (this.screen === 'playing') {
          this.ui.showToast(`${label}: ${attrs}`, 'info');
        }
      },
      onPieceSnapped: (placed, total, pos) => {
        this.sceneCtrl.triggerArtisanNod();
        this.sceneCtrl.spawnSparkles(pos, 10);
        this.ui.updateProgress(placed, total);
        this.syncStateSnapshot();
      },
      onPuzzleSolved: (origin) => this.handlePuzzleSolved(origin),
      onPlaySfx: (name) => this.audio.play(name),
      onFeedback: (msg, tone) => this.ui.showToast(msg, tone),
    });

    this.towerCtrl = new TowerController(this.sceneCtrl.textures, {
      onSelectBlock: (label, orient) => {
        this.ui.updateSelected(`${label} (${orient.split(' ')[0]})`);
      },
      onBlockPlaced: (placed, total, pos) => {
        this.sceneCtrl.triggerArtisanNod();
        this.sceneCtrl.spawnSparkles(pos, 12);
        this.ui.updateProgress(placed, total);
        this.syncStateSnapshot();
      },
      onPuzzleSolved: (origin) => this.handlePuzzleSolved(origin),
      onPlaySfx: (name) => this.audio.play(name),
      onFeedback: (msg, tone) => this.ui.showToast(msg, tone),
    });

    this.sceneCtrl.scene.add(this.mosaicCtrl.group);
    this.sceneCtrl.scene.add(this.towerCtrl.group);

    this.ui = new WorkshopUI({
      onStartGame: () => this.startGame(),
      onSelectPuzzle: (id) => {
        this.audio.play('ui_click');
        this.loadPuzzleById(id);
      },
      onNextPuzzle: () => {
        this.audio.play('ui_click');
        const idx = ALL_PUZZLES.findIndex((p) => p.id === this.currentPuzzle.id);
        const next = ALL_PUZZLES[(idx + 1) % ALL_PUZZLES.length];
        this.loadPuzzleById(next.id);
      },
      onReplayPuzzle: () => {
        this.audio.play('ui_click');
        this.loadPuzzleById(this.currentPuzzle.id);
      },
      onRotate: () => {
        this.audio.unlock();
        if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.rotateSelected(1);
        else this.towerCtrl.toggleFaceSelected();
      },
      onFlip: () => {
        this.audio.unlock();
        if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.flipSelected();
      },
      onHint: () => {
        this.audio.unlock();
        this.audio.play('ui_click');
        if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.showHint();
        else this.towerCtrl.showHint();
      },
      onReset: () => {
        this.audio.unlock();
        this.audio.play('ui_click');
        this.ui.hideCelebration();
        if (this.screen === 'celebrating') this.screen = 'playing';
        if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.resetPuzzle();
        else this.towerCtrl.resetPuzzle();
        this.syncHeaderAndState();
      },
      onToggleMute: () => {
        this.audio.unlock();
        const next = !this.audio.isMuted();
        this.audio.setMuted(next);
        this.save.muted = next;
        this.ui.updateGearsAndMute(this.save);
        persistSaveData(this.save);
      },
      onBuyOrToggleTool: (toolId) => this.handleToolAction(toolId),
    });

    this.bindEvents();
    this.registerWindowHandle();
  }

  public async boot(): Promise<void> {
    // Hydrate saved state without blocking startup long
    const [loadedSave] = await Promise.all([
      loadSaveData(),
      this.sceneCtrl.loadModels(),
      this.towerCtrl.initPhysics(),
    ]);

    this.save = loadedSave;
    this.audio.setMuted(this.save.muted);
    this.applyPerksToControllers();

    // Load initial puzzle onto the live workbench behind the Title overlay
    this.loadPuzzleById(this.save.currentPuzzleId || ALL_PUZZLES[0].id, false);

    // Warm up WebGL2 shaders behind the loading Start gate
    await warmupShaders({
      renderer: this.sceneCtrl.renderer,
      scene: this.sceneCtrl.scene,
      camera: this.sceneCtrl.camera,
      textures: [
        this.sceneCtrl.textures.beech,
        this.sceneCtrl.textures.walnut,
        this.sceneCtrl.textures.brass,
      ],
    });

    this.unsubscribeAutoSave = registerAutoSave(() => ({ ...this.save }));
    this.ui.setReady();
    this.ui.renderModals(this.save, this.currentPuzzle.id);

    this.timer.reset();
    this.loop(performance.now());
  }

  private startGame(): void {
    this.audio.unlock();
    this.audio.play('ui_click');
    this.screen = 'playing';
    this.ui.showGameplay();
    this.syncHeaderAndState();
  }

  private applyPerksToControllers(): void {
    const a = this.save.activeTools;
    this.mosaicCtrl.setPerks(a.caliper_guide, a.auto_align, a.golden_finish);
    this.towerCtrl.setPerks(a.caliper_guide, a.auto_align, a.golden_finish);
  }

  private loadPuzzleById(puzzleId: string, switchToPlaying = true): void {
    const puzzle = getPuzzleById(puzzleId);
    this.currentPuzzle = puzzle;
    this.save.currentPuzzleId = puzzle.id;
    this.ui.hideCelebration();
    this.ui.hideToast();
    if (switchToPlaying && this.screen !== 'title') {
      this.screen = 'playing';
    }

    this.sceneCtrl.setModeCamera(puzzle.mode);
    if (puzzle.mode === 'mosaic') {
      this.towerCtrl.group.visible = false;
      this.mosaicCtrl.group.visible = true;
      this.mosaicCtrl.loadPuzzle(puzzle);
    } else {
      this.mosaicCtrl.group.visible = false;
      this.towerCtrl.group.visible = true;
      this.towerCtrl.loadPuzzle(puzzle);
    }

    this.applyPerksToControllers();
    this.ui.renderModals(this.save, puzzle.id);
    this.syncHeaderAndState();
    persistSaveData(this.save);
  }

  private handlePuzzleSolved(origin: THREE.Vector3): void {
    this.screen = 'celebrating';
    const firstClear = !this.save.completedIds.includes(this.currentPuzzle.id);
    const earned = firstClear ? this.currentPuzzle.rewardGears : 1;

    if (firstClear) {
      this.save.completedIds.push(this.currentPuzzle.id);
    }
    this.save.gears += earned;
    persistSaveData(this.save);

    this.audio.play('celebrate', 0.9, 0.01);
    this.sceneCtrl.triggerCelebration(origin);
    this.ui.renderModals(this.save, this.currentPuzzle.id);
    this.ui.showCelebration(this.currentPuzzle, earned);
    this.syncStateSnapshot();
  }

  private handleToolAction(toolId: ToolId): void {
    this.audio.unlock();
    const def = WORKBENCH_TOOLS.find((t) => t.id === toolId);
    if (!def) return;

    if (this.save.unlockedTools.includes(toolId)) {
      this.save.activeTools[toolId] = !this.save.activeTools[toolId];
      this.audio.play('ui_click');
      this.ui.showToast(
        `${def.name} ${this.save.activeTools[toolId] ? 'enabled!' : 'turned off.'}`,
        'info'
      );
    } else if (this.save.gears >= def.cost) {
      this.save.gears -= def.cost;
      this.save.unlockedTools.push(toolId);
      this.save.activeTools[toolId] = true;
      this.audio.play('gear_unlock');
      this.sceneCtrl.triggerArtisanNod();
      this.ui.showToast(`Unlocked ${def.name}!`, 'good');
    }

    this.applyPerksToControllers();
    this.ui.renderModals(this.save, this.currentPuzzle.id);
    persistSaveData(this.save);
    this.syncStateSnapshot();
  }

  private syncHeaderAndState(): void {
    const placed =
      this.currentPuzzle.mode === 'mosaic'
        ? this.mosaicCtrl.getPlacedCount()
        : this.towerCtrl.getPlacedCount();
    const total =
      this.currentPuzzle.mode === 'mosaic'
        ? this.mosaicCtrl.getTotalCount()
        : this.towerCtrl.getTotalCount();

    this.ui.syncPuzzleHeader(this.currentPuzzle, placed, total);
    this.syncStateSnapshot();
  }

  private syncStateSnapshot(): void {
    const placed =
      this.currentPuzzle.mode === 'mosaic'
        ? this.mosaicCtrl.getPlacedCount()
        : this.towerCtrl.getPlacedCount();
    const total =
      this.currentPuzzle.mode === 'mosaic'
        ? this.mosaicCtrl.getTotalCount()
        : this.towerCtrl.getTotalCount();

    this.state.screen = this.screen;
    this.state.gears = this.save.gears;
    this.state.score = this.save.gears * 10 + placed * 5;
    this.state.puzzleId = this.currentPuzzle.id;
    this.state.mode = this.currentPuzzle.mode;
    this.state.placedCount = placed;
    this.state.totalCount = total;
    this.state.completedCount = this.save.completedIds.length;
    this.state.player = this.sceneCtrl.getArtisanPosition();
  }

  private updateNdcFromClient(clientX: number, clientY: number): void {
    const rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.sceneCtrl.handleResize());

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.paused = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.paused = false;
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlock();
      if (this.screen !== 'playing' || this.ui.isModalOpen()) return;
      this.updateNdcFromClient(e.clientX, e.clientY);
      const picked =
        this.currentPuzzle.mode === 'mosaic'
          ? this.mosaicCtrl.onPointerDown(this.ndc, this.sceneCtrl.camera)
          : this.towerCtrl.onPointerDown(this.ndc, this.sceneCtrl.camera);
      if (picked) {
        this.pointerDown = true;
        this.canvas.classList.add('dragging');
        this.canvas.setPointerCapture(e.pointerId);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.pointerDown || this.screen !== 'playing') return;
      this.updateNdcFromClient(e.clientX, e.clientY);
      if (this.currentPuzzle.mode === 'mosaic') {
        this.mosaicCtrl.onPointerMove(this.ndc, this.sceneCtrl.camera);
      } else {
        this.towerCtrl.onPointerMove(this.ndc, this.sceneCtrl.camera);
      }
    });

    const releaseDrag = () => {
      if (!this.pointerDown) return;
      this.pointerDown = false;
      this.canvas.classList.remove('dragging');
      if (this.currentPuzzle.mode === 'mosaic') {
        this.mosaicCtrl.onPointerUp();
      } else {
        this.towerCtrl.onPointerUp();
      }
    };
    this.canvas.addEventListener('pointerup', releaseDrag);
    this.canvas.addEventListener('pointercancel', releaseDrag);

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        this.startGame();
        return;
      }
      if (this.screen !== 'playing' || this.ui.isModalOpen()) return;
      if (e.code === 'KeyR' || e.code === 'ArrowRight') {
        e.preventDefault();
        if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.rotateSelected(1);
        else this.towerCtrl.toggleFaceSelected();
      } else if (e.code === 'KeyQ' || e.code === 'ArrowLeft') {
        e.preventDefault();
        if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.rotateSelected(-1);
        else this.towerCtrl.toggleFaceSelected();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.flipSelected();
      } else if (e.code === 'KeyH') {
        e.preventDefault();
        if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.showHint();
        else this.towerCtrl.showHint();
      }
    });

    window.addEventListener('beforeunload', () => {
      this.unsubscribeAutoSave();
      persistSaveData(this.save);
    });
  }

  private pollGamepad(): void {
    if (this.screen !== 'playing' || this.ui.isModalOpen()) return;
    const pads = navigator.getGamepads?.();
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const now = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.prevGamepadButtons[idx]);
      this.prevGamepadButtons[idx] = now;
      return now && !prev;
    };

    if (pressed(0) || pressed(5)) {
      // A or RB: Rotate / Turn Face
      if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.rotateSelected(1);
      else this.towerCtrl.toggleFaceSelected();
    }
    if (pressed(2)) {
      // X: Flip
      if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.flipSelected();
    }
    if (pressed(3)) {
      // Y: Hint
      if (this.currentPuzzle.mode === 'mosaic') this.mosaicCtrl.showHint();
      else this.towerCtrl.showHint();
    }
  }

  private stepSimulation(dt: number): void {
    this.pollGamepad();
    this.sceneCtrl.update(dt);
    if (this.currentPuzzle.mode === 'mosaic') {
      this.mosaicCtrl.update(dt);
    } else {
      this.towerCtrl.update(dt);
    }
    this.syncStateSnapshot();
  }

  private loop = (now: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.paused) {
      this.stepSimulation(dt);
      this.sceneCtrl.render();
    }
  };

  private registerWindowHandle(): void {
    window.game = {
      state: this.state,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(1 / 60);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      selectPuzzle: (puzzleId: string) => {
        if (this.screen === 'title') {
          this.startGame();
        }
        this.loadPuzzleById(puzzleId, true);
      },
      solveCurrent: () => {
        if (this.screen === 'title') {
          this.startGame();
        }
        if (this.currentPuzzle.mode === 'mosaic') {
          this.mosaicCtrl.solveInstantly();
        } else {
          this.towerCtrl.solveInstantly();
        }
      },
    };
  }
}

const app = new ClockworkWoodshopGame();
void app.boot();
