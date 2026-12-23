import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { AudioManager, SfxName } from './audio';
import { ROOM_LEVELS, TILE_SHOP_ITEMS, TRIM_SHOP_ITEMS } from './data';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from './platform';
import { StudioScene, StudioSceneStateEvent } from './scenes/StudioScene';
import { StudioUI } from './ui';
import { GameScreen, RoomPhase, SaveData, TileStyleId, WallTrimId } from './types';

class MosaicMastermindApp {
  private bus = new EventEmitter();
  private audio = new AudioManager(false);
  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private screen: GameScreen = 'title';
  private phase: RoomPhase = 'slicing';
  private currentLevelIndex = 0;
  private lastActualArea = 16;
  private lastAllValid = false;
  private lastRegionCount = 1;
  private lastOrderedTiles = 0;

  private scene: StudioScene;
  private phaserGame: Phaser.Game;
  private ui: StudioUI;
  private sceneReady = false;

  constructor() {
    this.scene = new StudioScene();
    this.scene.setEventBus(this.bus);

    this.ui = new StudioUI({
      onStart: () => this.startGame(),
      onUndo: () => this.scene.undoCut(),
      onClear: () => this.scene.clearCuts(),
      onToggleHint: () => {
        this.scene.toggleHint();
      },
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.save.muted = muted;
        this.ui.updateSaveHud(this.save, this.currentLevelIndex);
        void persistSaveData(this.save);
      },
      onSelectLevel: (idx) => this.selectLevel(idx),
      onInspect: (total) => this.runInspection(total),
      onAdjustOrder: () => {
        this.audio.play('click');
        this.scene.resetInspectionVisuals();
      },
      onNextLevel: () => {
        this.audio.play('click');
        const nextIdx = (this.currentLevelIndex + 1) % ROOM_LEVELS.length;
        this.selectLevel(nextIdx);
      },
      onBuyOrEquipTile: (id) => this.handleBuyOrEquipTile(id),
      onBuyOrEquipTrim: (id) => this.handleBuyOrEquipTrim(id),
      onUiClick: () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('click');
      },
    });

    this.bindBusEvents();

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#e6d3b3',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    };

    this.phaserGame = new Phaser.Game(config);

    // Handle WebGL context loss gracefully
    this.phaserGame.events.once('ready', () => {
      const canvas = this.phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener('webglcontextlost', (ev) => {
          ev.preventDefault();
        });
      }
    });

    this.exposeWindowHandle();
    void this.hydrateSave();
  }

  private bindBusEvents(): void {
    this.bus.on('scene-ready', () => {
      this.sceneReady = true;
      this.scene.setCosmetics(this.save.equippedTile, this.save.equippedTrim);
      this.scene.loadLevel(ROOM_LEVELS[this.currentLevelIndex], true);
      if (this.screen === 'playing') {
        this.scene.setGameActive(true);
      }
    });

    this.bus.on('studio-state', (state: StudioSceneStateEvent) => {
      this.phase = state.phase;
      this.lastActualArea = state.actualArea;
      this.lastAllValid = state.allValidRectangles;
      this.lastRegionCount = state.regions.length;
      this.ui.updateStudioState(state);
      this.syncWindowState();
    });

    this.bus.on('sfx', (name: SfxName, rate?: number) => {
      this.audio.play(name, rate ?? 1.0);
    });
  }

  private async hydrateSave(): Promise<void> {
    this.save = await loadSaveData();
    this.currentLevelIndex = this.save.currentLevelIndex;
    this.audio.setMuted(this.save.muted);
    this.ui.updateSaveHud(this.save, this.currentLevelIndex);

    if (this.sceneReady) {
      this.scene.setCosmetics(this.save.equippedTile, this.save.equippedTrim);
      this.scene.loadLevel(ROOM_LEVELS[this.currentLevelIndex], true);
    }

    registerAutoSave(() => ({
      ...this.save,
      currentLevelIndex: this.currentLevelIndex,
    }));
    this.syncWindowState();
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.screen = 'playing';
    this.ui.showGameplay();
    this.ui.updateSaveHud(this.save, this.currentLevelIndex);
    if (this.sceneReady) {
      this.scene.setGameActive(true);
      this.scene.loadLevel(ROOM_LEVELS[this.currentLevelIndex], true);
    }
    this.ui.resetOrderInputs();
    this.syncWindowState();
  }

  private selectLevel(index: number): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.currentLevelIndex = Math.max(0, Math.min(ROOM_LEVELS.length - 1, index));
    this.save.currentLevelIndex = this.currentLevelIndex;
    this.ui.hideInspectionModal();
    this.ui.resetOrderInputs();
    this.ui.updateSaveHud(this.save, this.currentLevelIndex);
    if (this.sceneReady) {
      this.scene.loadLevel(ROOM_LEVELS[this.currentLevelIndex], true);
    }
    void persistSaveData(this.save);
    this.syncWindowState();
  }

  private runInspection(totalTiles: number): void {
    this.audio.unlockAndStartBgm();
    this.lastOrderedTiles = totalTiles;
    const lvl = ROOM_LEVELS[this.currentLevelIndex];
    const alreadyCompleted = this.save.completedLevels.includes(lvl.id);

    this.scene.layTilesAndInspect(totalTiles, alreadyCompleted, (result) => {
      if (result.passed) {
        this.save.coins += result.coinsEarned;
        if (!this.save.completedLevels.includes(lvl.id)) {
          this.save.completedLevels.push(lvl.id);
        }
        this.audio.play('coin');
        this.ui.updateSaveHud(this.save, this.currentLevelIndex);
        void persistSaveData(this.save);
      }
      const snap = this.scene.getStateSnapshot();
      this.ui.showInspectionResult(result, this.currentLevelIndex, snap.regions);
      this.syncWindowState();
    });
    this.syncWindowState();
  }

  private handleBuyOrEquipTile(id: TileStyleId): void {
    this.audio.unlockAndStartBgm();
    const item = TILE_SHOP_ITEMS.find((t) => t.id === id);
    if (!item) return;

    if (!this.save.unlockedTiles.includes(id)) {
      if (this.save.coins < item.price) return;
      this.save.coins -= item.price;
      this.save.unlockedTiles.push(id);
      this.audio.play('coin');
    } else {
      this.audio.play('click');
    }

    this.save.equippedTile = id;
    this.scene.setCosmetics(this.save.equippedTile, this.save.equippedTrim);
    this.ui.updateSaveHud(this.save, this.currentLevelIndex);
    void persistSaveData(this.save);
    this.syncWindowState();
  }

  private handleBuyOrEquipTrim(id: WallTrimId): void {
    this.audio.unlockAndStartBgm();
    const item = TRIM_SHOP_ITEMS.find((t) => t.id === id);
    if (!item) return;

    if (!this.save.unlockedTrims.includes(id)) {
      if (this.save.coins < item.price) return;
      this.save.coins -= item.price;
      this.save.unlockedTrims.push(id);
      this.audio.play('coin');
    } else {
      this.audio.play('click');
    }

    this.save.equippedTrim = id;
    this.scene.setCosmetics(this.save.equippedTile, this.save.equippedTrim);
    this.ui.updateSaveHud(this.save, this.currentLevelIndex);
    void persistSaveData(this.save);
    this.syncWindowState();
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        phase: this.phase,
        score: this.save.coins,
        coins: this.save.coins,
        lives: 3,
        levelIndex: this.currentLevelIndex,
        levelName: ROOM_LEVELS[this.currentLevelIndex].name,
        actualArea: this.lastActualArea,
        allValidRectangles: this.lastAllValid,
        regionCount: this.lastRegionCount,
        orderedTiles: this.lastOrderedTiles,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepMs = 1000 / 60;
        for (let i = 0; i < steps; i++) {
          this.phaserGame.step(performance.now() + i * stepMs, stepMs);
        }
      },
      pause: () => {
        this.scene.scene.pause();
      },
      resume: () => {
        this.scene.scene.resume();
      },
      startNewGame: () => {
        this.startGame();
      },
      applyHintCut: () => {
        this.scene.applyHintCuts();
      },
      submitOrder: (total: number) => {
        this.ui.setTotalValue(total);
        this.runInspection(total);
      },
    };
  }

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.phase = this.phase;
    window.game.state.score = this.save.coins;
    window.game.state.coins = this.save.coins;
    window.game.state.levelIndex = this.currentLevelIndex;
    window.game.state.levelName = ROOM_LEVELS[this.currentLevelIndex].name;
    window.game.state.actualArea = this.lastActualArea;
    window.game.state.allValidRectangles = this.lastAllValid;
    window.game.state.regionCount = this.lastRegionCount;
    window.game.state.orderedTiles = this.lastOrderedTiles;
  }
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }
  new MosaicMastermindApp();
}

void boot();
