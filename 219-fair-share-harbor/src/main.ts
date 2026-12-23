import Phaser from 'phaser';
import { HarborScene } from './scenes/HarborScene';
import { HarborAudio } from './systems/audio';
import { attachHarborAutoSave, loadHarborSave, saveHarborProgress } from './systems/storage';
import { HarborHud } from './ui/hud';
import type { GameStateSnapshot, PaintJobId, SaveData } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => unknown } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions?: { wrapFrame?: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run?: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          u0: number;
          v0: number;
          u1: number;
          v1: number;
          source?: { glTexture?: { wrapS?: number; wrapT?: number } };
        };
        uvMatrix?: { quad: number[] };
      }
    | undefined;

  if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  // Wait for curated offline fonts so canvas text renders with LilitaOne & VarelaRound
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const audio = new HarborAudio();
  void audio.preload();

  const initialSave = await loadHarborSave();
  let scene: HarborScene | null = null;

  const persist = (nextSave: SaveData) => {
    void saveHarborProgress(nextSave);
  };

  const hud = new HarborHud({
    onStart: () => scene?.startGame(),
    onSetSail: () => scene?.triggerSetSail(),
    onResetRound: () => scene?.resetCurrentRound(),
    onBatchChange: (size) => scene?.setBatchSize(size),
    onToggleMute: () => audio.toggleMute(),
    onOpenShop: () => {
      if (!scene) return;
      audio.unlockAndStartBgm();
      audio.playSfx('click');
      hud.openShop(scene.getSaveSnapshot());
    },
    onCloseShop: () => {
      audio.playSfx('click');
      hud.closeShop();
    },
    onBuyOrEquipPaint: (id: PaintJobId) => scene?.buyOrEquipPaint(id),
    onBuyPier: (tier: number) => scene?.buyPierTier(tier),
    onFeedSeabirds: () => scene?.feedSeabirds(),
    onFeedbackPrimary: (wasSuccess: boolean) => scene?.handleFeedbackContinue(wasSuccess),
  });

  scene = new HarborScene();
  scene.configure({
    audio,
    hud,
    initialSave,
    onSaveChanged: persist,
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1a9fb0',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scene: [scene],
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Register seamless tab-close & periodic auto-save
  attachHarborAutoSave(() => scene?.getSaveSnapshot() ?? initialSave);

  // Expose deterministic window.game handle for playtesting & inspection
  const defaultState = (): GameStateSnapshot =>
    scene?.getStateSnapshot() ?? {
      screen: 'title',
      score: 0,
      lives: 3,
      coins: initialSave.coins,
      round: 1,
      mode: 'equal_groups',
      totalBarrels: 12,
      boatCount: 3,
      boatCapacity: 0,
      dockBarrels: 12,
      overflowBarrels: 0,
      boatLoads: [0, 0, 0],
      carriedCount: 0,
      batchSize: 1,
      pierTier: initialSave.pierTier,
      equippedPaint: initialSave.equippedPaint,
      slipperyActive: false,
      lastOutcome: 'none',
      player: { x: 300, y: 240 },
    };

  window.game = {
    get state(): GameStateSnapshot {
      return defaultState();
    },
    sim(seconds: number): void {
      if (!scene) return;
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause(): void {
      game.scene.pause('HarborScene');
    },
    resume(): void {
      game.scene.resume('HarborScene');
    },
    startGame(): void {
      scene?.startGame();
    },
    setSail(): void {
      scene?.triggerSetSail();
    },
    resetRound(): void {
      scene?.resetCurrentRound();
    },
    openShop(): void {
      if (scene) hud.openShop(scene.getSaveSnapshot());
    },
    closeShop(): void {
      hud.closeShop();
    },
  };
}

void boot();
