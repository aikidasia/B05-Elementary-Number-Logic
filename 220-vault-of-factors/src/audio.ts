export type SfxKey =
  | 'ratchet'
  | 'tick'
  | 'unlock'
  | 'buzz'
  | 'relic'
  | 'mystery';

const SFX_PATHS: Record<SfxKey, string> = {
  ratchet: 'assets/audio/sfx_ratchet.wav',
  tick: 'assets/audio/sfx_tick.wav',
  unlock: 'assets/audio/sfx_unlock.wav',
  buzz: 'assets/audio/sfx_buzz.wav',
  relic: 'assets/audio/sfx_relic.wav',
  mystery: 'assets/audio/sfx_mystery.wav',
};

export class VaultAudio {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgm: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;
  private loadingStarted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgm) {
      this.bgm.muted = muted;
      if (!muted && this.unlocked && this.bgm.paused) {
        this.bgm.play().catch(() => {});
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      this.preloadSfx();
    }

    if (!this.bgm) {
      this.bgm = new Audio('assets/audio/vault_theme.mp3');
      this.bgm.loop = true;
      this.bgm.volume = 0.28;
      this.bgm.muted = this.muted;
    }

    this.unlocked = true;
    if (!this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    (Object.keys(SFX_PATHS) as SfxKey[]).forEach((key) => {
      fetch(SFX_PATHS[key])
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((ab) => (ab ? ctx.decodeAudioData(ab) : null))
        .then((buf) => {
          if (buf) this.buffers.set(key, buf);
        })
        .catch(() => {});
    });
  }

  public play(key: SfxKey, rate = 1.0, volume = 0.7): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      src.playbackRate.value = rate;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore transient audio playback failures
    }
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.pause();
      this.bgm = null;
    }
  }
}
