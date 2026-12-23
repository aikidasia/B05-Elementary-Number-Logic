import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/harbor_bgm.mp3',
  winch: 'assets/audio/sfx_winch.wav',
  thud: 'assets/audio/sfx_thud.wav',
  splash: 'assets/audio/sfx_splash.wav',
  coin: 'assets/audio/sfx_coin.wav',
  fanfare: 'assets/audio/sfx_fanfare.wav',
  seagull: 'assets/audio/sfx_seagull.wav',
  horn: 'assets/audio/sfx_horn.wav',
  slip: 'assets/audio/sfx_slip.wav',
  click: 'assets/audio/sfx_click.wav',
};

export class HarborAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'fair_share_harbor_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load(TRACKS);
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public playSfx(
    key: 'winch' | 'thud' | 'splash' | 'coin' | 'fanfare' | 'seagull' | 'horn' | 'slip' | 'click',
    opts?: { volume?: number; rate?: number; jitter?: number }
  ): void {
    this.mgr.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    const next = !this.mgr.isMuted();
    this.mgr.setMuted(next);
    return next;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
