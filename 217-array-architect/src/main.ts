import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { EstateMapScene } from './scenes/EstateMapScene';
import { CourtyardScene } from './scenes/CourtyardScene';
import { gameState } from './stateBridge';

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

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#1b2e1e',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: true,
  },
  callbacks: {
    postBoot: (game: Phaser.Game) => {
      enableTileSpriteHardwareRepeat(game);
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }
    },
  },
  scene: [BootScene, TitleScene, EstateMapScene, CourtyardScene],
};

const phaserGame = new Phaser.Game(config);

window.game = {
  state: gameState,
  sim(seconds: number) {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = (seconds * 1000) / steps;
    let now = performance.now();
    for (let i = 0; i < steps; i++) {
      now += dt;
      phaserGame.step(now, dt);
    }
  },
  pause() {
    phaserGame.scene.scenes.forEach((s) => {
      if (s.scene.isActive()) s.scene.pause();
    });
  },
  resume() {
    phaserGame.scene.scenes.forEach((s) => {
      if (s.scene.isPaused()) s.scene.resume();
    });
  },
  startLevel(levelId: number) {
    phaserGame.scene.scenes.forEach((s) => {
      if (s.scene.isActive() && s.scene.key !== 'CourtyardScene') {
        s.scene.stop();
      }
    });
    phaserGame.scene.start('CourtyardScene', { levelId });
  },
  openMap() {
    phaserGame.scene.scenes.forEach((s) => {
      if (s.scene.isActive() && s.scene.key !== 'EstateMapScene') {
        s.scene.stop();
      }
    });
    phaserGame.scene.start('EstateMapScene');
  },
  solveCurrentLevel() {
    const cs = phaserGame.scene.getScene('CourtyardScene') as CourtyardScene | undefined;
    if (cs && cs.scene.isActive()) {
      cs.debugSolveLevel();
    }
  },
};
