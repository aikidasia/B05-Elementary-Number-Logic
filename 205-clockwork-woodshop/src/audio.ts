export type SfxName =
  | 'wood_pick'
  | 'wood_snap'
  | 'wood_rotate'
  | 'wood_flip'
  | 'block_place'
  | 'block_wobble'
  | 'celebrate'
  | 'gear_unlock'
  | 'ui_click';

const SFX_FILES: Record<SfxName, string> = {
  wood_pick: 'assets/audio/wood_pick.wav',
  wood_snap: 'assets/audio/wood_snap.wav',
  wood_rotate: 'assets/audio/wood_rotate.wav',
  wood_flip: 'assets/audio/wood_flip.wav',
  block_place: 'assets/audio/block_place.wav',
  block_wobble: 'assets/audio/block_wobble.wav',
  celebrate: 'assets/audio/celebrate.wav',
  gear_unlock: 'assets/audio/gear_unlock.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class WorkshopAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxBuffers = new Map<SfxName, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.85;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadSfx();
    }
    if (!this.bgmEl) {
      const audio = new Audio('assets/audio/bgm_woodshop.mp3');
      audio.loop = true;
      audio.volume = this.muted ? 0 : 0.28;
      this.bgmEl = audio;
    }
    if (!this.unlocked) {
      this.unlocked = true;
      if (!this.muted) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  private async preloadSfx(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_FILES) as Array<[SfxName, string]>;
    await Promise.all(
      entries.map(async ([name, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.sfxBuffers.set(name, decoded);
        } catch {
          // Ignore individual audio fetch errors in headless environments
        }
      })
    );
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain) {
      this.masterGain.gain.value = muted ? 0 : 0.85;
    }
    if (this.bgmEl) {
      this.bgmEl.volume = muted ? 0 : 0.28;
      if (muted) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  public play(name: SfxName, volume = 0.85, pitchJitter = 0.04): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const buf = this.sfxBuffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitchJitter;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.masterGain);
      src.start();
    } catch {
      // Safe no-op if audio context is unavailable
    }
  }
}
