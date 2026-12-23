import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_pick'
  | 'sfx_place'
  | 'sfx_remove'
  | 'sfx_click'
  | 'sfx_cart_roll'
  | 'sfx_collapse'
  | 'sfx_bird_rescue'
  | 'sfx_hint'
  | 'sfx_success';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private unlocked = false;
  public muted = false;

  constructor(scene: Phaser.Scene, muted = false) {
    this.scene = scene;
    this.muted = muted;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (!this.muted && this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;
    try {
      const ctx = (this.scene.sound as unknown as { context?: AudioContext }).context;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // ignore
    }

    if (this.scene.cache.audio.exists('bgm_twilight')) {
      const existing = this.scene.sound.get('bgm_twilight');
      this.bgm = existing ?? this.scene.sound.add('bgm_twilight', {
        loop: true,
        volume: 0.34,
      });
      if (!this.muted && !this.bgm.isPlaying) {
        this.bgm.play();
      }
    }
  }

  public play(key: SfxKey, volume = 0.65): void {
    if (this.muted) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume });
    } catch {
      // ignore autoplay blocks before first gesture
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgm) {
      if (this.muted) {
        this.bgm.pause();
      } else if (this.bgm.isPaused) {
        this.bgm.resume();
      } else {
        this.bgm.play();
      }
    }
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgm) {
      if (this.muted && this.bgm.isPlaying) {
        this.bgm.pause();
      } else if (!this.muted && this.unlocked && !this.bgm.isPlaying) {
        if (this.bgm.isPaused) this.bgm.resume();
        else this.bgm.play();
      }
    }
  }
}
