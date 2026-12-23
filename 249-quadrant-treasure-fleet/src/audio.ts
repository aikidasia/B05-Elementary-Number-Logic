import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'buoy_splash'
  | 'compass_chime'
  | 'shoal_crunch'
  | 'island_fanfare'
  | 'squall_wind'
  | 'tick_step'
  | 'upgrade_brass';

class NauticalAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'qtf_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/nautical_bgm.mp3',
      buoy_splash: 'assets/audio/buoy_splash.wav',
      compass_chime: 'assets/audio/compass_chime.wav',
      shoal_crunch: 'assets/audio/shoal_crunch.wav',
      island_fanfare: 'assets/audio/island_fanfare.wav',
      squall_wind: 'assets/audio/squall_wind.wav',
      tick_step: 'assets/audio/tick_step.wav',
      upgrade_brass: 'assets/audio/upgrade_brass.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}

export const nauticalAudio = new NauticalAudio();
