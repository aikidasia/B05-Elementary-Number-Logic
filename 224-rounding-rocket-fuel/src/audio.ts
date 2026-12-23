import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'slide_tick'
  | 'crest_ping'
  | 'roll_snap'
  | 'launch'
  | 'orbit_success'
  | 'sputter_fail'
  | 'overshoot_fail'
  | 'comms_beep';

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_launchpad.mp3',
  click: 'assets/audio/sfx_click.wav',
  slide_tick: 'assets/audio/sfx_slide_tick.wav',
  crest_ping: 'assets/audio/sfx_crest_ping.wav',
  roll_snap: 'assets/audio/sfx_roll_snap.wav',
  launch: 'assets/audio/sfx_launch.wav',
  orbit_success: 'assets/audio/sfx_orbit_success.wav',
  sputter_fail: 'assets/audio/sfx_sputter_fail.wav',
  overshoot_fail: 'assets/audio/sfx_overshoot_fail.wav',
  comms_beep: 'assets/audio/sfx_comms_beep.wav',
};

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'rounding_rocket_fuel_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load(AUDIO_TRACKS);
    } catch {
      // Non-fatal if browser defers audio decode until first gesture
    }
  }

  unlockAndStartBgm(): void {
    void this.mgr.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 450 });
      }
    });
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
}
