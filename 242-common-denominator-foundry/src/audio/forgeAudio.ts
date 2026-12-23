import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'slice'
  | 'reset_cut'
  | 'mismatch'
  | 'bond_chime'
  | 'unit_slide'
  | 'level_complete'
  | 'ui_click';

export class ForgeAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'cdf_muted_v1',
      defaultSfxMinGapMs: 35,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/forge_bgm.mp3',
        slice: 'assets/audio/slice.wav',
        reset_cut: 'assets/audio/reset_cut.wav',
        mismatch: 'assets/audio/mismatch.wav',
        bond_chime: 'assets/audio/bond_chime.wav',
        unit_slide: 'assets/audio/unit_slide.wav',
        level_complete: 'assets/audio/level_complete.wav',
        ui_click: 'assets/audio/ui_click.wav',
      });
    } catch {
      // Gracefully continue if audio decoding is unavailable in headless mode
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 650 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.78,
      rate: opts?.rate ?? 1.0,
      jitter: opts?.jitter ?? 0.04,
      minGapMs: key === 'unit_slide' ? 28 : 40,
    });
  }

  toggleMute(): boolean {
    const next = this.audio.toggleMute();
    if (!next && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
