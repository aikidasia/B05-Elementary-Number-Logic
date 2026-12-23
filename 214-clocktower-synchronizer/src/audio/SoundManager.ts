import Phaser from 'phaser';

class SoundManager {
  private muted = false;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private unlocked = false;
  private lastTickAt = 0;

  public setMuted(muted: boolean, scene?: Phaser.Scene): void {
    this.muted = muted;
    if (scene?.sound) {
      scene.sound.mute = muted;
    }
    if (this.bgm) {
      if (muted) {
        if (this.bgm.isPlaying) this.bgm.pause();
      } else if (this.unlocked) {
        if (this.bgm.isPaused) this.bgm.resume();
        else if (!this.bgm.isPlaying) this.bgm.play();
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(scene?: Phaser.Scene): boolean {
    this.setMuted(!this.muted, scene);
    return this.muted;
  }

  public unlockAndStartBgm(scene: Phaser.Scene): void {
    this.unlocked = true;
    if (!scene?.sound) return;
    scene.sound.mute = this.muted;

    if (scene.sound.locked) {
      scene.sound.once('unlocked', () => {
        this.startBgmInternal(scene);
      });
      return;
    }
    this.startBgmInternal(scene);
  }

  private startBgmInternal(scene: Phaser.Scene): void {
    if (!scene.cache.audio.exists('bgm_railway')) return;
    if (!this.bgm || !this.bgm.manager) {
      const existing = scene.sound.get('bgm_railway');
      this.bgm =
        existing ??
        scene.sound.add('bgm_railway', {
          loop: true,
          volume: 0.28,
        });
    }
    if (!this.muted) {
      if (this.bgm.isPaused) {
        this.bgm.resume();
      } else if (!this.bgm.isPlaying) {
        this.bgm.play();
      }
    }
  }

  public playTick(scene: Phaser.Scene): void {
    if (this.muted || !this.unlocked) return;
    const now = performance.now();
    if (now - this.lastTickAt < 38) return;
    this.lastTickAt = now;
    if (scene.cache.audio.exists('sfx_tick')) {
      scene.sound.play('sfx_tick', {
        volume: 0.35,
        detune: Phaser.Math.Between(-40, 40),
      });
    }
  }

  public playHourChime(scene: Phaser.Scene): void {
    if (this.muted || !this.unlocked) return;
    if (scene.cache.audio.exists('sfx_hour_chime')) {
      scene.sound.play('sfx_hour_chime', { volume: 0.28 });
    }
  }

  public playSfx(
    scene: Phaser.Scene,
    key: 'sfx_bell' | 'sfx_whistle' | 'sfx_stamp' | 'sfx_rumble' | 'sfx_click' | 'sfx_gameover',
    volume = 0.55
  ): void {
    if (this.muted || !this.unlocked) return;
    if (scene.cache.audio.exists(key)) {
      scene.sound.play(key, { volume });
    }
  }
}

export const soundManager = new SoundManager();
