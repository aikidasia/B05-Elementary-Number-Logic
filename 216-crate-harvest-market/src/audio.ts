import { Howl, Howler } from 'howler';

export type SfxKey = 'crate_drop' | 'crate_remove' | 'click' | 'bell' | 'success' | 'error';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private muted = false;
  private unlocked = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(this.muted);
  }

  private ensureLoaded(): void {
    if (this.bgm) return;

    this.bgm = new Howl({
      src: ['assets/audio/market_bgm.mp3'],
      loop: true,
      volume: 0.28,
      html5: false,
    });

    const sfxFiles: Record<SfxKey, { src: string; volume: number }> = {
      crate_drop: { src: 'assets/audio/sfx_crate_drop.wav', volume: 0.7 },
      crate_remove: { src: 'assets/audio/sfx_crate_remove.wav', volume: 0.6 },
      click: { src: 'assets/audio/sfx_click.wav', volume: 0.45 },
      bell: { src: 'assets/audio/sfx_bell.wav', volume: 0.65 },
      success: { src: 'assets/audio/sfx_success.wav', volume: 0.65 },
      error: { src: 'assets/audio/sfx_error.wav', volume: 0.55 },
    };

    (Object.keys(sfxFiles) as SfxKey[]).forEach((key) => {
      const cfg = sfxFiles[key];
      this.sfx[key] = new Howl({
        src: [cfg.src],
        volume: cfg.volume,
      });
    });
  }

  public unlockAndStartBgm(): void {
    this.ensureLoaded();
    if (!this.unlocked) {
      this.unlocked = true;
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume().catch(() => {});
      }
    }
    if (this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
  }

  public playSfx(key: SfxKey): void {
    if (this.muted) return;
    this.ensureLoaded();
    const sound = this.sfx[key];
    if (sound) {
      sound.play();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(this.muted);
  }
}
