import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_jump'
  | 'sfx_jump_back'
  | 'sfx_land'
  | 'sfx_flag'
  | 'sfx_ice'
  | 'sfx_wind'
  | 'sfx_portal'
  | 'sfx_bridge'
  | 'sfx_goat'
  | 'sfx_summit'
  | 'sfx_click'
  | 'sfx_wrong';

export class AudioManager {
  private sound: Phaser.Sound.BaseSoundManager;
  private bgm?: Phaser.Sound.BaseSound;
  private muted = false;
  private unlocked = false;

  constructor(scene: Phaser.Scene, initialMuted: boolean) {
    this.sound = scene.sound;
    this.muted = initialMuted;
    this.sound.mute = initialMuted;
  }

  public unlockAndStartBgm(): void {
    this.unlocked = true;
    const mgr = this.sound as Phaser.Sound.WebAudioSoundManager;
    if (mgr.context && mgr.context.state === 'suspended') {
      void mgr.context.resume().catch(() => {});
    }
    if (!this.bgm && this.sound.game.cache.audio.exists('bgm_adventure')) {
      this.bgm = this.sound.add('bgm_adventure', {
        loop: true,
        volume: 0.28,
      });
    }
    if (this.bgm && !this.bgm.isPlaying && !this.muted) {
      try {
        this.bgm.play();
      } catch {
        // Autoplay may still be gated until next pointer event
      }
    }
  }

  public playSfx(key: SfxKey, volume = 0.65): void {
    if (this.muted || !this.unlocked) return;
    if (!this.sound.game.cache.audio.exists(key)) return;
    try {
      this.sound.play(key, { volume });
    } catch {
      // Ignore WebAudio transient errors
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.sound.mute = mute;
    if (!mute && this.unlocked && this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Ignore
      }
    }
  }

  public isMuted(): boolean {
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
