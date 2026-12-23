import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_pickup'
  | 'sfx_place'
  | 'sfx_exact10'
  | 'sfx_oven_ding'
  | 'sfx_overfill'
  | 'sfx_underfill'
  | 'sfx_star'
  | 'sfx_breathe'
  | 'sfx_click';

export class BakeryAudio {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private muted = false;
  private unlocked = false;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
    this.scene.sound.mute = initialMuted;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;

    const soundMgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
    if (soundMgr?.context && soundMgr.context.state === 'suspended') {
      void soundMgr.context.resume().catch(() => {});
    }

    if (this.scene.cache.audio.exists('bakery_bgm')) {
      if (!this.bgm) {
        this.bgm = this.scene.sound.add('bakery_bgm', {
          loop: true,
          volume: 0.28,
        });
      }
      if (!this.bgm.isPlaying) {
        this.bgm.play();
      }
    }
  }

  public playSfx(key: SfxKey, volume = 0.65): void {
    if (this.muted) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume });
    } catch {
      // Ignore if audio context not yet unlocked
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.scene.sound.mute = muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
  }
}
