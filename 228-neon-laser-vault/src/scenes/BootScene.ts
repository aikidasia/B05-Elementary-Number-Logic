import Phaser from 'phaser';
import { vaultAudio } from '../sfx';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    this.load.image('vault_bg', 'assets/backgrounds/vault_bg.png');
    this.load.image('tester', 'assets/sprites/tester.png');
    this.load.image('drone', 'assets/sprites/drone.png');
    this.load.image('jewel', 'assets/sprites/jewel.png');
    this.load.image('exit_portal', 'assets/sprites/exit_portal.png');
    this.load.image('prism_bridge', 'assets/sprites/prism_bridge.png');
  }

  public create(): void {
    void vaultAudio.preloadBgm();

    const startVault = () => {
      this.scene.start('VaultScene');
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400)),
      ]).then(startVault);
    } else {
      startVault();
    }
  }
}
