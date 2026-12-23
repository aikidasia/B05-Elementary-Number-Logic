import { Howl, Howler } from 'howler';

export type SfxName = 'chalk' | 'tileClack' | 'coin' | 'pass' | 'fail' | 'click' | 'erase';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private muted = false;
  private unlocked = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(this.muted);
  }

  public init(): void {
    if (this.bgm) return;

    this.bgm = new Howl({
      src: ['assets/audio/bgm_mediterranean.mp3'],
      loop: true,
      volume: 0.32,
      preload: true,
    });

    this.sfx.chalk = new Howl({ src: ['assets/audio/sfx_chalk.wav'], volume: 0.55 });
    this.sfx.tileClack = new Howl({ src: ['assets/audio/sfx_tile_clack.wav'], volume: 0.45 });
    this.sfx.coin = new Howl({ src: ['assets/audio/sfx_coin.wav'], volume: 0.55 });
    this.sfx.pass = new Howl({ src: ['assets/audio/sfx_pass.wav'], volume: 0.6 });
    this.sfx.fail = new Howl({ src: ['assets/audio/sfx_fail.wav'], volume: 0.55 });
    this.sfx.click = new Howl({ src: ['assets/audio/sfx_click.wav'], volume: 0.4 });
    this.sfx.erase = new Howl({ src: ['assets/audio/sfx_erase.wav'], volume: 0.45 });
  }

  public unlockAndStartBgm(): void {
    this.init();
    if (!this.unlocked) {
      this.unlocked = true;
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
    }
    if (this.bgm && !this.bgmStarted) {
      this.bgmStarted = true;
      if (!this.bgm.playing()) {
        this.bgm.play();
      }
    }
  }

  public play(name: SfxName, rate = 1.0): void {
    if (this.muted || !this.unlocked) return;
    const sound = this.sfx[name];
    if (!sound) return;
    const id = sound.play();
    if (rate !== 1.0) {
      sound.rate(rate, id);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}
