import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm_market: 'assets/audio/market_bgm.mp3',
  amb_rain: 'assets/audio/rain_ambient.mp3',
  coin_clink: 'assets/audio/sfx_coin_clink.wav',
  tray_tap: 'assets/audio/sfx_tray_tap.wav',
  bill_rustle: 'assets/audio/sfx_bill_rustle.wav',
  register_ding: 'assets/audio/sfx_register_ding.wav',
  mismatch: 'assets/audio/sfx_mismatch.wav',
  tip_clink: 'assets/audio/sfx_tip_clink.wav',
  ui_click: 'assets/audio/sfx_ui_click.wav',
  fanfare: 'assets/audio/sfx_fanfare.wav',
};

class BazaarAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private rainBuffer: AudioBuffer | null = null;
  private rainActive = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'bazaar_coin_rush_muted',
      defaultSfxMinGapMs: 35,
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
      this.mgr.playBgm('bgm_market', { loop: true, volume: 0.34, fadeMs: 600 });
    }
    if (this.rainActive) {
      this.startRainLoop();
    }
  }

  public playCoin(): void {
    this.mgr.playSfx('coin_clink', { volume: 0.65, jitter: 0.08 });
  }

  public playTrayTap(): void {
    this.mgr.playSfx('tray_tap', { volume: 0.72, jitter: 0.06 });
  }

  public playBill(): void {
    this.mgr.playSfx('bill_rustle', { volume: 0.7, jitter: 0.07 });
  }

  public playDing(): void {
    this.mgr.playSfx('register_ding', { volume: 0.85, jitter: 0.02 });
  }

  public playMismatch(): void {
    this.mgr.playSfx('mismatch', { volume: 0.78 });
  }

  public playTip(): void {
    this.mgr.playSfx('tip_clink', { volume: 0.75, jitter: 0.05 });
  }

  public playClick(): void {
    this.mgr.playSfx('ui_click', { volume: 0.55, jitter: 0.04 });
  }

  public playFanfare(): void {
    this.mgr.playSfx('fanfare', { volume: 0.78 });
  }

  public setRain(active: boolean): void {
    this.rainActive = active;
    if (active) {
      this.startRainLoop();
    } else {
      this.stopRainLoop();
    }
  }

  private async startRainLoop(): Promise<void> {
    const ctx = this.mgr.context;
    const bgmGain = this.mgr.bgmGain;
    if (!ctx || !bgmGain || this.rainSource) return;
    try {
      if (!this.rainBuffer) {
        const res = await fetch(TRACKS.amb_rain);
        const arr = await res.arrayBuffer();
        this.rainBuffer = await ctx.decodeAudioData(arr);
      }
      if (!this.rainActive || this.rainSource) return;
      const src = ctx.createBufferSource();
      src.buffer = this.rainBuffer;
      src.loop = true;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 0.8);
      src.connect(gain);
      gain.connect(bgmGain);
      src.start();
      this.rainSource = src;
      this.rainGain = gain;
    } catch {
      // Ignore audio decode errors in headless environments
    }
  }

  private stopRainLoop(): void {
    const ctx = this.mgr.context;
    if (this.rainSource && this.rainGain && ctx) {
      try {
        const src = this.rainSource;
        const g = this.rainGain;
        g.gain.cancelScheduledValues(ctx.currentTime);
        g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        setTimeout(() => {
          try {
            src.stop();
            src.disconnect();
            g.disconnect();
          } catch {
            // already stopped
          }
        }, 450);
      } catch {
        // ignore
      }
    }
    this.rainSource = null;
    this.rainGain = null;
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

export const bazaarAudio = new BazaarAudio();
