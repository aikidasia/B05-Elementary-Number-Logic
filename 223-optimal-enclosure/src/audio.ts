import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class ParkAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muted: initialMuted,
      muteStorageKey: 'optimal_enclosure_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_park.mp3',
      snap: 'assets/audio/sfx_snap.wav',
      area_match: 'assets/audio/sfx_area_match.wav',
      clear: 'assets/audio/sfx_clear.wav',
      click: 'assets/audio/sfx_click.wav',
      blocked: 'assets/audio/sfx_blocked.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  playSnap(pitchJitter = 0.08): void {
    this.audio.playSfx('snap', { volume: 0.6, jitter: pitchJitter, minGapMs: 30 });
  }

  playAreaMatch(): void {
    this.audio.playSfx('area_match', { volume: 0.75, minGapMs: 120 });
  }

  playClear(): void {
    this.audio.playSfx('clear', { volume: 0.85, minGapMs: 250 });
  }

  playClick(): void {
    this.audio.playSfx('click', { volume: 0.55, minGapMs: 40 });
  }

  playBlocked(): void {
    this.audio.playSfx('blocked', { volume: 0.55, minGapMs: 90 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  setMuted(muted: boolean): void {
    this.audio.setMuted(muted);
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
