import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/yard_bgm.mp3',
  plank_pickup: 'assets/audio/plank_pickup.wav',
  plank_thud: 'assets/audio/plank_thud.wav',
  car_couple: 'assets/audio/car_couple.wav',
  signal_bell: 'assets/audio/signal_bell.wav',
  whistle_warn: 'assets/audio/whistle_warn.wav',
  lamp_click: 'assets/audio/lamp_click.wav',
  train_depart: 'assets/audio/train_depart.wav',
  wind_gust: 'assets/audio/wind_gust.wav',
  frost_slide: 'assets/audio/frost_slide.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class YardAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'timber_train_yard_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load(TRACKS);
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 700 });
    }
  }

  public play(key: keyof typeof TRACKS, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (key === 'bgm') return;
    this.audio.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
