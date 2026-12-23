import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

export class WorkshopAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'stained_glass_decimals_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/cathedral_bgm.mp3',
      hundredth: 'assets/audio/place_hundredth.wav',
      tenth: 'assets/audio/place_tenth.wav',
      scrape: 'assets/audio/scrape_erase.wav',
      crack: 'assets/audio/glass_crack.wav',
      win: 'assets/audio/sunlight_win.wav',
      gift: 'assets/audio/gift_unlock.wav',
      click: 'assets/audio/ui_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playHundredth(): void {
    this.audio.playSfx('hundredth', { volume: 0.65, jitter: 0.08, minGapMs: 40 });
  }

  playTenth(): void {
    this.audio.playSfx('tenth', { volume: 0.75, jitter: 0.05, minGapMs: 60 });
  }

  playScrape(): void {
    this.audio.playSfx('scrape', { volume: 0.55, jitter: 0.08, minGapMs: 50 });
  }

  playCrack(): void {
    this.audio.playSfx('crack', { volume: 0.8 });
  }

  playWin(): void {
    this.audio.playSfx('win', { volume: 0.85 });
  }

  playGift(): void {
    this.audio.playSfx('gift', { volume: 0.85 });
  }

  playClick(): void {
    this.audio.playSfx('click', { volume: 0.5, jitter: 0.04, minGapMs: 30 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
