import { createAudio } from '@pillowfort/web-kit/audio';

const SFX_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/mediterranean_bgm.mp3',
  gate_clank: 'assets/audio/gate_clank.wav',
  lever_pull: 'assets/audio/lever_pull.wav',
  water_cascade: 'assets/audio/water_cascade.wav',
  water_overflow: 'assets/audio/water_overflow.wav',
  pendulum_tick: 'assets/audio/pendulum_tick.wav',
  tool_click: 'assets/audio/tool_click.wav',
  fanfare: 'assets/audio/fanfare.wav',
};

export class AudioController {
  private audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: 'sunstone_aqueduct_muted',
    defaultSfxMinGapMs: 45,
  });
  private loaded = false;
  private bgmStarted = false;

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(SFX_TRACKS);
    } catch {
      // Non-fatal if audio decoding is deferred until gesture
    }
  }

  unlockAndStartBgm(): void {
    try {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    } catch {
      // Safe fallback in headless environments
    }
  }

  playSfx(
    key: 'gate_clank' | 'lever_pull' | 'water_cascade' | 'water_overflow' | 'pendulum_tick' | 'tool_click' | 'fanfare',
    opts?: { volume?: number; rate?: number; jitter?: number }
  ): void {
    try {
      this.audio.playSfx(key, opts);
    } catch {
      // Ignore audio playback issues when locked
    }
  }

  toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
