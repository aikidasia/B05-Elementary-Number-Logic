import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    const bg = this.add.rectangle(w / 2, h / 2, w, h, 0x2f8dd6);
    const barBg = this.add.rectangle(w / 2, h / 2, Math.min(340, w * 0.7), 22, 0x1b4d78)
      .setStrokeStyle(3, 0x2b211a);
    const barFill = this.add.rectangle(
      w / 2 - barBg.width / 2 + 4,
      h / 2,
      0,
      14,
      0xffd43b
    ).setOrigin(0, 0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(0, (barBg.width - 8) * val);
    });

    // Backgrounds
    this.load.image('alpine_sky', 'assets/backgrounds/alpine_sky.png');
    this.load.image('mid_ridges', 'assets/backgrounds/mid_ridges.png');
    this.load.image('cliff_ledge', 'assets/backgrounds/cliff_ledge.png');

    // Static props & sheets
    this.load.spritesheet('flags_sheet', 'assets/sprites/flags_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.image('portal', 'assets/sprites/portal.png');

    // Static fallbacks for characters
    this.load.image('climber_idle_static', 'assets/climber_idle.png');
    this.load.image('goat_idle_static', 'assets/goat_idle.png');

    // Video-generated character animation packs
    this.load.pack('climber_idle_pack', 'assets/climber_idle/pack.json');
    this.load.pack('climber_jump_pack', 'assets/climber_jump/pack.json');
    this.load.pack('climber_celebrate_pack', 'assets/climber_celebrate/pack.json');
    this.load.pack('goat_idle_pack', 'assets/goat_idle/pack.json');

    // Audio
    this.load.audio('bgm_adventure', 'assets/audio/bgm_adventure.mp3');
    this.load.audio('sfx_jump', 'assets/audio/sfx_jump.wav');
    this.load.audio('sfx_jump_back', 'assets/audio/sfx_jump_back.wav');
    this.load.audio('sfx_land', 'assets/audio/sfx_land.wav');
    this.load.audio('sfx_flag', 'assets/audio/sfx_flag.wav');
    this.load.audio('sfx_ice', 'assets/audio/sfx_ice.wav');
    this.load.audio('sfx_wind', 'assets/audio/sfx_wind.wav');
    this.load.audio('sfx_portal', 'assets/audio/sfx_portal.wav');
    this.load.audio('sfx_bridge', 'assets/audio/sfx_bridge.wav');
    this.load.audio('sfx_goat', 'assets/audio/sfx_goat.wav');
    this.load.audio('sfx_summit', 'assets/audio/sfx_summit.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
    this.load.audio('sfx_wrong', 'assets/audio/sfx_wrong.wav');

    this.load.once('complete', () => {
      bg.destroy();
      barBg.destroy();
      barFill.destroy();
    });
  }

  create(): void {
    // Wait briefly for offline @font-face fonts so canvas text uses LilitaOne/VarelaRound
    const startNext = () => {
      this.scene.start('GameScene');
    };
    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 400)),
      ]).then(startNext);
    } else {
      startNext();
    }
  }
}
