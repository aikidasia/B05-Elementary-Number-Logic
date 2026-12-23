import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS = {
  bgm: 'assets/audio/bgm_camp_kitchen.mp3',
  slice: 'assets/audio/sfx_slice.wav',
  pack: 'assets/audio/sfx_pack.wav',
  modeOk: 'assets/audio/sfx_mode_ok.wav',
  error: 'assets/audio/sfx_error.wav',
  complete: 'assets/audio/sfx_order_complete.wav',
  click: 'assets/audio/sfx_click.wav',
} as const;

export class KitchenAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'trail_ration_slicer_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load(TRACKS);
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  playSlice(): void {
    this.mgr.playSfx('slice', { volume: 0.8, jitter: 0.08 });
  }

  playPack(): void {
    this.mgr.playSfx('pack', { volume: 0.78, jitter: 0.1 });
  }

  playModeOk(): void {
    this.mgr.playSfx('modeOk', { volume: 0.75 });
  }

  playError(): void {
    this.mgr.playSfx('error', { volume: 0.7 });
  }

  playComplete(): void {
    this.mgr.playSfx('complete', { volume: 0.82 });
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.55, jitter: 0.06 });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
