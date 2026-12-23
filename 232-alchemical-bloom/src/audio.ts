import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

export class GreenhouseAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'alchemical_bloom_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/greenhouse_bgm.mp3',
        pickup: 'assets/audio/sfx_pickup.wav',
        place: 'assets/audio/sfx_place.wav',
        swap: 'assets/audio/sfx_swap.wav',
        tool: 'assets/audio/sfx_tool.wav',
        snap: 'assets/audio/sfx_snap.wav',
        bloom: 'assets/audio/sfx_bloom.wav',
        tilt: 'assets/audio/sfx_tilt.wav',
        click: 'assets/audio/sfx_click.wav',
      });
    } catch {
      // Non-fatal if audio fails in headless environment
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playPickup(): void {
    this.audio.playSfx('pickup', { volume: 0.6, jitter: 0.06 });
  }

  playPlace(): void {
    this.audio.playSfx('place', { volume: 0.68, jitter: 0.05 });
  }

  playSwap(): void {
    this.audio.playSfx('swap', { volume: 0.68, jitter: 0.05 });
  }

  playTool(): void {
    this.audio.playSfx('tool', { volume: 0.58, jitter: 0.04 });
  }

  playSnap(): void {
    this.audio.playSfx('snap', { volume: 0.62 });
  }

  playBloom(): void {
    this.audio.playSfx('bloom', { volume: 0.85 });
  }

  playTilt(): void {
    this.audio.playSfx('tilt', { volume: 0.72 });
  }

  playClick(): void {
    this.audio.playSfx('click', { volume: 0.5, jitter: 0.04 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
