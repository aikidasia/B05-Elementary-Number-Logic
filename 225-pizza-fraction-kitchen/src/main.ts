import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { KitchenScene } from './scenes/KitchenScene';
import { SHIFT_ORDERS } from './orders';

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
  backgroundColor: '#4e2412',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  callbacks: {
    postBoot: (game) => {
      enableTileSpriteHardwareRepeat(game);
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }
    },
  },
  scene: [BootScene, KitchenScene],
};

const phaserGame = new Phaser.Game(config);

function getKitchenScene(): KitchenScene | null {
  const s = phaserGame.scene.getScene('KitchenScene');
  return s && s.scene.isActive() ? (s as KitchenScene) : null;
}

window.game = {
  state: {
    screen: 'title',
    phase: 'cutting',
    score: 0,
    lives: 3,
    patience: 100,
    maxPatience: 100,
    orderIndex: 0,
    totalOrders: SHIFT_ORDERS.length,
    streak: 0,
    pristineCount: 0,
    servedSlices: 0,
    targetNumerator: 1,
    targetDenominator: 2,
    cutCount: 0,
    player: { x: 640, y: 360 },
  },
  sim(seconds: number): void {
    const kitchen = getKitchenScene();
    if (!kitchen) return;
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      kitchen.stepSimulation(dt);
    }
    window.game!.state = kitchen.getStateSnapshot();
  },
  pause(): void {
    const kitchen = getKitchenScene();
    kitchen?.scene.pause();
  },
  resume(): void {
    const kitchen = getKitchenScene();
    kitchen?.scene.resume();
  },
  startGame(): void {
    const kitchen = getKitchenScene();
    kitchen?.startNewGame();
  },
  placeDemoFairCuts(): void {
    const kitchen = getKitchenScene();
    kitchen?.placeDemoFairCuts();
  },
  serveDemoExact(): void {
    const kitchen = getKitchenScene();
    kitchen?.serveDemoExact();
  },
};
