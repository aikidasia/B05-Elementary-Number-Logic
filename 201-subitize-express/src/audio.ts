import Phaser from 'phaser';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
    this.scene.sound.mute = initialMuted;
  }

  public unlockAndStartBgm(): void {
    this.unlocked = true;
    const soundMgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
    if (soundMgr?.context && soundMgr.context.state === 'suspended') {
      soundMgr.context.resume().catch(() => {});
    }
    this.ensureBgmPlaying();
  }

  private ensureBgmPlaying(): void {
    if (!this.unlocked) return;
    if (!this.scene.cache.audio.exists('bgm_station')) return;
    if (!this.bgm) {
      this.bgm = this.scene.sound.add('bgm_station', {
        loop: true,
        volume: 0.34,
      });
    }
    if (!this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Autoplay gated until user gesture
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.scene.sound.mute = muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.unlockAndStartBgm();
      this.playUiTap();
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playClack(): void {
    this.playSfx('sfx_clack', 0.65);
  }

  public playWhistle(): void {
    this.playSfx('sfx_whistle', 0.52);
  }

  public playChime(streak = 0): void {
    const detune = Math.min(streak, 8) * 65;
    this.playSfx('sfx_chime', 0.6, detune);
  }

  public playRainbow(): void {
    this.playSfx('sfx_rainbow', 0.68);
  }

  public playDerail(): void {
    this.playSfx('sfx_derail', 0.55);
  }

  public playChug(): void {
    this.playSfx('sfx_chug', 0.55);
  }

  public playUiTap(): void {
    this.playSfx('sfx_ui_tap', 0.5);
  }

  public playLevelUp(): void {
    this.playSfx('sfx_level_up', 0.62);
  }

  private playSfx(key: string, volume: number, detune = 0): void {
    if (this.muted || !this.unlocked) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume, detune });
    } catch {
      // Ignore if audio context not yet unlocked
    }
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
  }
}
