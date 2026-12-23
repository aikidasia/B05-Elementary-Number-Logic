import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/foundry_bgm.mp3',
  pour: 'assets/audio/sfx_pour.wav',
  lever: 'assets/audio/sfx_lever.wav',
  smelt: 'assets/audio/sfx_smelt.wav',
  alarm: 'assets/audio/sfx_alarm.wav',
  meltdown: 'assets/audio/sfx_meltdown.wav',
  tap: 'assets/audio/sfx_tap.wav',
  forge: 'assets/audio/sfx_forge.wav',
  error: 'assets/audio/sfx_error.wav',
};

export class FoundryAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'crystal_foundry_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(TRACKS);
    } catch {
      // Non-fatal in headless environments without audio device
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: keyof typeof TRACKS, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.audio.unlock();
    this.audio.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
