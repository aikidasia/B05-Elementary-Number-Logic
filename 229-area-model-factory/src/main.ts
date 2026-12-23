import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { FactoryScene } from './scenes/FactoryScene';
import { FactoryAudio } from './audioManager';
import { UIController } from './uiController';

/**
 * Phaser 4 TileSprite hardware-repeat UV patch so trilinear mipmapping
 * does not flash 1-2px seams across seamless tileable textures.
 */
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => Record<string, unknown> } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as { _renderOptions?: { wrapFrame?: boolean } } | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: { source?: { glTexture?: { wrapS?: number; wrapT?: number } }; u0: number; v0: number; u1: number; v1: number };
        uvMatrix?: { quad: number[] };
      }
    | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx, go, el) {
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
  try {
    await document.fonts.ready;
  } catch {
    // Proceed if fonts API is unavailable
  }

  const saved = await loadState<{ bestScore: number }>('area_model_factory_save', { bestScore: 0 });
  const audio = new FactoryAudio();
  void audio.preload();

  const factoryScene = new FactoryScene();
  factoryScene.attachAudio(audio, saved?.bestScore ?? 0);

  const ui = new UIController(factoryScene, audio);

  factoryScene.eventsBus.on('ready', () => {
    ui.enableStart();
  });

  factoryScene.eventsBus.on('bestScore', (bestScore: number) => {
    void saveState('area_model_factory_save', { bestScore });
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0b1320',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [factoryScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic debug/state handle for automated playtests
  window.game = {
    get state() {
      return factoryScene.getSnapshot();
    },
    sim(seconds: number) {
      factoryScene.stepSim(seconds);
    },
    pause() {
      factoryScene.setPaused(true);
    },
    resume() {
      factoryScene.setPaused(false);
    },
    startGame() {
      factoryScene.startNewShift();
    },
    triggerJamForTest() {
      factoryScene.triggerBeltJam();
    },
  };
}

void boot();
