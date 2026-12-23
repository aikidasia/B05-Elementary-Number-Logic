import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_crate_thud'
  | 'sfx_splitter_press'
  | 'sfx_scale_chime'
  | 'sfx_col_lock'
  | 'sfx_nudge_buzz'
  | 'sfx_storm_gust'
  | 'sfx_tick'
  | 'sfx_tool';

class AudioController {
  private soundMgr: Phaser.Sound.BaseSoundManager | null = null;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  attach(scene: Phaser.Scene): void {
    this.soundMgr = scene.sound;
    this.soundMgr.mute = this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.soundMgr) {
      this.soundMgr.mute = muted;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.ensureBgm();
    }
    return this.muted;
  }

  unlockAndStartBgm(): void {
    this.unlocked = true;
    if (!this.soundMgr) return;
    const webAudio = this.soundMgr as Phaser.Sound.WebAudioSoundManager;
    if (webAudio.context && webAudio.context.state === 'suspended') {
      webAudio.context.resume().catch(() => {});
    }
    this.ensureBgm();
  }

  private ensureBgm(): void {
    if (!this.unlocked || !this.soundMgr || this.muted) return;
    if (this.bgm && this.bgm.isPlaying) return;
    try {
      if (!this.bgm) {
        this.bgm = this.soundMgr.add('bgm_workshop', {
          loop: true,
          volume: 0.24,
        });
      }
      if (!this.bgm.isPlaying) {
        this.bgm.play();
      }
    } catch {
      // Ignore if audio context not yet unlocked
    }
  }

  play(key: SfxKey, volume = 0.65, rate = 1.0): void {
    if (this.muted || !this.soundMgr) return;
    try {
      this.soundMgr.play(key, { volume, rate });
    } catch {
      // Ignore if audio not ready
    }
  }
}

export const audio = new AudioController();
