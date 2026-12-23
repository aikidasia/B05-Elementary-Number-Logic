import Phaser from 'phaser';

export type SfxKey =
  | 'fence_place'
  | 'fence_remove'
  | 'rope_stretch'
  | 'collie_bark'
  | 'collie_alert'
  | 'sheep_baa'
  | 'deduce_chime'
  | 'victory_fanfare'
  | 'ui_click';

export class AudioController {
  private scene: Phaser.Scene | null = null;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  attach(scene: Phaser.Scene, muted: boolean): void {
    this.scene = scene;
    this.muted = muted;
    if (scene.sound) {
      scene.sound.mute = muted;
    }
  }

  unlockAndStartBgm(): void {
    this.unlocked = true;
    if (!this.scene || !this.scene.sound) return;
    if (this.scene.sound.locked) {
      this.scene.sound.unlock();
    }
    this.scene.sound.mute = this.muted;
    if (!this.bgm && this.scene.cache.audio.exists('pastoral_bgm')) {
      this.bgm = this.scene.sound.add('pastoral_bgm', {
        loop: true,
        volume: 0.32,
      });
      this.bgm.play();
    } else if (this.bgm && !this.bgm.isPlaying) {
      this.bgm.play();
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.scene?.sound) {
      this.scene.sound.mute = muted;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  play(key: SfxKey, volume = 0.65): void {
    if (this.muted || !this.unlocked || !this.scene?.sound) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume });
    } catch {
      // Ignore autoplay blocks before gesture
    }
  }
}

export const audio = new AudioController();
