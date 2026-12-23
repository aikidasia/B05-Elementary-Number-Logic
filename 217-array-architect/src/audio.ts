import Phaser from 'phaser';
import { getProgress, saveProgress } from './platform';

export type SfxKey =
  | 'trowel_tick'
  | 'bloom_pop'
  | 'rotate_whoosh'
  | 'uproot'
  | 'error_thud'
  | 'fountain_rush'
  | 'ui_click';

class AudioManager {
  private bgm: Phaser.Sound.BaseSound | null = null;
  private unlocked = false;
  private muted = false;

  public initFromProgress(): void {
    this.muted = getProgress().muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlockAndStartBgm(scene: Phaser.Scene): void {
    this.unlocked = true;
    const soundMgr = scene.sound as Phaser.Sound.WebAudioSoundManager;
    if (soundMgr?.context && soundMgr.context.state === 'suspended') {
      soundMgr.context.resume().catch(() => {});
    }
    if (!this.bgm && scene.cache.audio.exists('garden_theme')) {
      this.bgm = scene.sound.add('garden_theme', {
        loop: true,
        volume: this.muted ? 0 : 0.28,
      });
    }
    if (this.bgm && !this.bgm.isPlaying && !this.muted) {
      try {
        this.bgm.play();
      } catch {
        // Ignore autoplay restrictions before gesture
      }
    }
  }

  public toggleMute(scene: Phaser.Scene): boolean {
    this.muted = !this.muted;
    const prog = getProgress();
    saveProgress({ ...prog, muted: this.muted });
    if (this.bgm) {
      if (this.muted) {
        this.bgm.pause();
      } else if (this.unlocked) {
        if (this.bgm.isPaused) {
          this.bgm.resume();
        } else {
          this.bgm.play();
        }
        (this.bgm as Phaser.Sound.WebAudioSound).setVolume?.(0.28);
      }
    } else if (!this.muted && this.unlocked) {
      this.unlockAndStartBgm(scene);
    }
    return this.muted;
  }

  public playSfx(scene: Phaser.Scene, key: SfxKey, volume = 0.65, detune = 0): void {
    if (this.muted || !this.unlocked) return;
    if (!scene.cache.audio.exists(key)) return;
    try {
      scene.sound.play(key, { volume, detune });
    } catch {
      // Safe no-op if audio context is unavailable
    }
  }
}

export const audioManager = new AudioManager();
