import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { VictoryScene } from './scenes/VictoryScene';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => Record<string, unknown> | undefined } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as { _renderOptions?: { wrapFrame?: boolean } } | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as {
    _hwRepeatPatched?: boolean;
    run?: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
    frame?: { u0: number; v0: number; u1: number; v1: number; source?: { glTexture?: { wrapS: number; wrapT: number } } };
    uvMatrix?: { quad: number[] };
  } | undefined;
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
      f &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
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

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#161d38',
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
    postBoot: (game) => {
      enableTileSpriteHardwareRepeat(game);
      if (game.canvas) {
        game.canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }
    },
  },
  scene: [BootScene, TitleScene, GameScene, VictoryScene],
};

const phaserGame = new Phaser.Game(config);

window.game = {
  state: {
    screen: 'title',
    level: 1,
    score: 0,
    stars: 0,
    lives: 3,
    gapsFilled: 0,
    totalGaps: 2,
    selectedTile: 0,
    selectedGap: -1,
    player: { x: 0, y: 0 },
  },
  sim(seconds: number) {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = (seconds * 1000) / steps;
    for (let i = 0; i < steps; i++) {
      phaserGame.step(performance.now() + i * dt, dt);
    }
  },
  pause() {
    phaserGame.loop.sleep();
  },
  resume() {
    phaserGame.loop.wake();
  },
};
