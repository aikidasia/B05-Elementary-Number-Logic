import Phaser from 'phaser';
import { pondAudio } from '../audio';

export class BootScene extends Phaser.Scene {
  private fontsReady = false;
  private assetsReady = false;
  private launched = false;

  constructor() {
    super('BootScene');
  }

  init(): void {
    this.fontsReady = false;
    this.assetsReady = false;
    this.launched = false;
  }

  preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#1b4f56');

    const barBg = this.add.rectangle(width / 2, height / 2, 260, 18, 0x0e2f34, 0.9);
    barBg.setStrokeStyle(2, 0x7fd8b4, 0.9);
    const barFill = this.add.rectangle(width / 2 - 126, height / 2, 4, 12, 0x6de39b).setOrigin(0, 0.5);
    const label = this.add.text(width / 2, height / 2 - 30, 'Preparing Pond...', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '18px',
      color: '#e8fbf2',
    }).setOrigin(0.5);

    this.load.on('progress', (p: number) => {
      barFill.width = Math.max(4, 252 * p);
    });
    this.load.on('complete', () => {
      label.setText('Ready!');
    });

    // Backgrounds
    this.load.image('pond_sky', 'assets/backgrounds/pond_sky.png');
    this.load.image('pond_mid', 'assets/backgrounds/pond_mid.png');
    this.load.image('water_tile', 'assets/backgrounds/water_tile.png');

    // Static sprites & props
    this.load.image('frog_fallback', 'assets/frog_idle.png');
    this.load.image('lily_pad', 'assets/sprites/lily_pad.png');
    this.load.image('moss_pad', 'assets/sprites/moss_pad.png');
    this.load.image('goal_pad', 'assets/sprites/goal_pad.png');
    this.load.image('lotus_blossom', 'assets/sprites/lotus_blossom.png');
    this.load.image('bubble_trap', 'assets/sprites/bubble_trap.png');

    // Frog video-generated animation packs
    this.load.pack('frog_idle_pack', 'assets/frog_idle/pack.json');
    this.load.pack('frog_hop_pack', 'assets/frog_hop/pack.json');
    this.load.pack('frog_jump_pack', 'assets/frog_jump/pack.json');
    this.load.pack('frog_hurt_pack', 'assets/frog_hurt/pack.json');
  }

  create(): void {
    this.assetsReady = true;
    // Start audio preload in background (non-blocking)
    void pondAudio.preload();

    const fontsPromise =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    void fontsPromise.then(() => {
      this.fontsReady = true;
      this.tryLaunch();
    });

    // Safety timeout in case font loading stalls in headless tests
    this.time.delayedCall(600, () => {
      this.fontsReady = true;
      this.tryLaunch();
    });
  }

  private tryLaunch(): void {
    if (this.launched || !this.assetsReady || !this.fontsReady) return;
    this.launched = true;
    this.scene.start('PondScene', { stageIndex: 0, startMode: 'title' });
  }
}
