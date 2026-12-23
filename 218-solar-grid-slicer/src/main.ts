import Phaser from 'phaser';
import { audioManager } from './audio';
import { BlueprintScene } from './scenes/BlueprintScene';
import { HudController } from './ui/HudController';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas text renders with Chakra Petch & Space Mono
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  audioManager.init();
  const hud = new HudController();
  hud.init();

  const blueprintScene = new BlueprintScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#071426',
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
      postBoot: (bootedGame) => {
        enableTileSpriteHardwareRepeat(bootedGame);
        const canvas = bootedGame.canvas;
        canvas?.addEventListener('webglcontextlost', (ev) => {
          ev.preventDefault();
        });
      },
    },
    scene: [blueprintScene],
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return blueprintScene.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        blueprintScene.stepSim(dt);
      }
    },
    pause() {
      blueprintScene.setPaused(true);
    },
    resume() {
      blueprintScene.setPaused(false);
    },
    startShift() {
      blueprintScene.startShift();
    },
    lockSlice() {
      blueprintScene.lockSlice();
    },
    submitCombiner(a: number, b: number, total: number) {
      return blueprintScene.handleCombinerSubmit({ a, b, total });
    },
  };

  void game;
}

boot();
