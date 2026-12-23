import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export const AUDIO_TRACKS = {
  bgm: 'assets/audio/bgm_trattoria.mp3',
  dough: 'assets/audio/sfx_dough_slap.wav',
  cut: 'assets/audio/sfx_cut_slice.wav',
  fairPass: 'assets/audio/sfx_fair_pass.wav',
  fairFail: 'assets/audio/sfx_fair_fail.wav',
  pick: 'assets/audio/sfx_slice_pick.wav',
  drop: 'assets/audio/sfx_plate_drop.wav',
  bell: 'assets/audio/sfx_bell_ding.wav',
  stamp: 'assets/audio/sfx_stamp_slam.wav',
  click: 'assets/audio/sfx_ui_click.wav',
  cleanup: 'assets/audio/sfx_cleanup.wav',
} as const;

export type SfxKey = Exclude<keyof typeof AUDIO_TRACKS, 'bgm'>;

class KitchenAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.8,
      muteStorageKey: 'pizza_fraction_kitchen_mute',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load(AUDIO_TRACKS);
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const kitchenAudio = new KitchenAudio();
