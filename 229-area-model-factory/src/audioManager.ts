import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'snap'
  | 'weld_ok'
  | 'weld_fail'
  | 'launch'
  | 'jam_alarm'
  | 'jam_tap'
  | 'jam_clear'
  | 'powerup';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_factory.mp3',
  click: 'assets/audio/sfx_click.wav',
  snap: 'assets/audio/sfx_snap.wav',
  weld_ok: 'assets/audio/sfx_weld_ok.wav',
  weld_fail: 'assets/audio/sfx_weld_fail.wav',
  launch: 'assets/audio/sfx_launch.wav',
  jam_alarm: 'assets/audio/sfx_jam_alarm.wav',
  jam_tap: 'assets/audio/sfx_jam_tap.wav',
  jam_clear: 'assets/audio/sfx_jam_clear.wav',
  powerup: 'assets/audio/sfx_powerup.wav',
};

export class FactoryAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'area_model_factory_mute',
      defaultSfxMinGapMs: 35,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(TRACKS);
    } catch {
      // Non-fatal in headless environments without audio codec support
    }
  }

  public unlockAndStartBgm(): void {
    void this.audio.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
      }
    });
  }

  public play(key: SfxKey, rate = 1.0): void {
    this.audio.playSfx(key, {
      volume: key === 'click' ? 0.5 : 0.75,
      rate,
      jitter: key === 'jam_tap' || key === 'click' ? 0.06 : 0,
    });
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
