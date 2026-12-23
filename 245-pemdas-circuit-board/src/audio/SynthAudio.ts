import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

/**
 * Retro Analog Synthesizer Web Audio Engine.
 * Uses @pillowfort/web-kit/audio for gesture unlock, mute persistence, and master buses,
 * while synthesizing all 6 progressive analog oscillator layers and tactile SFX natively
 * on audio.context -> audio.bgmGain / audio.sfxGain.
 */
export class SynthAudio {
  private audio: AudioManager;
  private musicTimer: number | null = null;
  private step = 0;
  private activeLayers = 1; // 1..6 progressive oscillator layers
  private filterCutoff = 1600; // Controlled by Bakelite CUTOFF knob (300..5200 Hz)
  private synthVolume = 0.75;  // Controlled by Bakelite GAIN knob (0.15..1.0)
  private masterFilter: BiquadFilterNode | null = null;
  private musicBus: GainNode | null = null;
  private isPlayingBgm = false;

  // Am9 -> Fmaj7 -> Cmaj7 -> G6 analog chord progression (in Hz)
  private readonly chords: number[][] = [
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [196.0, 246.94, 293.66, 329.63], // G6
  ];
  private readonly bassRoots: number[] = [55.0, 43.65, 65.41, 49.0]; // A1, F1, C2, G1
  private readonly arpPattern: number[] = [0, 1, 2, 3, 2, 1, 3, 2];
  private readonly leadNotes: number[] = [
    659.25, 0, 587.33, 523.25, 0, 440.0, 523.25, 0,
    523.25, 0, 587.33, 659.25, 0, 783.99, 659.25, 0,
  ];

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.72,
      muteStorageKey: 'pemdas_circuit_muted',
    });
  }

  public unlock(): void {
    this.audio.unlock();
    this.ensureSynthBus();
    if (!this.isPlayingBgm) {
      this.startSequencer();
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    return muted;
  }

  public setActiveLayers(count: number): void {
    this.activeLayers = Math.max(1, Math.min(6, count));
  }

  public getActiveLayers(): number {
    return this.activeLayers;
  }

  /** Normalized 0..1 knob value for analog lowpass filter cutoff */
  public setFilterKnob(norm: number): void {
    const t = Math.max(0, Math.min(1, norm));
    this.filterCutoff = 320 * Math.pow(16, t); // 320 Hz .. 5120 Hz
    if (this.masterFilter && this.audio.context) {
      this.masterFilter.frequency.setTargetAtTime(this.filterCutoff, this.audio.context.currentTime, 0.04);
    }
  }

  /** Normalized 0..1 knob value for synth gain */
  public setVolumeKnob(norm: number): void {
    const t = Math.max(0, Math.min(1, norm));
    this.synthVolume = 0.1 + t * 0.9;
    this.audio.setBgmVolume(0.42 * this.synthVolume);
  }

  private ensureSynthBus(): boolean {
    const ctx = this.audio.context;
    const bgmGain = this.audio.bgmGain;
    if (!ctx || !bgmGain) return false;
    if (!this.masterFilter) {
      this.masterFilter = ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.value = this.filterCutoff;
      this.masterFilter.Q.value = 1.6;

      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 0.85;
      this.musicBus.connect(this.masterFilter);
      this.masterFilter.connect(bgmGain);
    }
    return true;
  }

  public startSequencer(): void {
    if (this.isPlayingBgm) return;
    this.isPlayingBgm = true;
    const stepMs = 150; // ~100 BPM 16th-note groove
    this.musicTimer = window.setInterval(() => {
      this.tickSequencer();
    }, stepMs);
  }

  public stopSequencer(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.isPlayingBgm = false;
  }

  private tickSequencer(): void {
    if (this.audio.isMuted()) return;
    if (!this.ensureSynthBus()) return;
    const ctx = this.audio.context!;
    if (ctx.state !== 'running') return;

    const now = ctx.currentTime + 0.01;
    const bar = Math.floor(this.step / 16) % 4;
    const beatStep = this.step % 16;
    const chord = this.chords[bar];
    const root = this.bassRoots[bar];

    // Layer 1 (SUB): Deep analog sine sub-bass pulse on quarter notes
    if (this.activeLayers >= 1 && beatStep % 4 === 0) {
      this.playTone(root, 'sine', now, 0.36, 0.24, this.musicBus!);
    }

    // Layer 2 (SAW): Warm driving sawtooth bassline on 8th notes
    if (this.activeLayers >= 2 && beatStep % 2 === 0) {
      const oct = beatStep % 4 === 2 ? 2 : 1;
      this.playTone(root * oct * 2, 'sawtooth', now, 0.16, 0.09, this.musicBus!);
    }

    // Layer 3 (PAD): Warm detuned chord pad at start of each bar
    if (this.activeLayers >= 3 && beatStep === 0) {
      for (const freq of chord) {
        this.playTone(freq, 'triangle', now, 2.1, 0.055, this.musicBus!, 0.12);
      }
    }

    // Layer 4 (ARP): Crisp retro square arpeggiator pulse
    if (this.activeLayers >= 4 && beatStep % 2 === 0) {
      const arpIdx = this.arpPattern[(beatStep / 2) % this.arpPattern.length];
      const freq = chord[arpIdx % chord.length] * 2;
      this.playTone(freq, 'square', now, 0.11, 0.04, this.musicBus!);
    }

    // Layer 5 (LEAD): Shimmering retro triangle melody
    if (this.activeLayers >= 5) {
      const leadFreq = this.leadNotes[beatStep];
      if (leadFreq > 0) {
        this.playTone(leadFreq, 'triangle', now, 0.24, 0.065, this.musicBus!, 0.015);
      }
    }

    // Layer 6 (DRIVE): Crisp filtered hi-hat pulse + octave shimmer
    if (this.activeLayers >= 6 && beatStep % 2 === 1) {
      this.playNoiseTick(now, 0.035, 0.03, 6500, this.musicBus!);
    }

    this.step = (this.step + 1) % 64;
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    peakGain: number,
    dest: AudioNode,
    attack = 0.008
  ): void {
    const ctx = this.audio.context;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playNoiseTick(
    startTime: number,
    duration: number,
    peakGain: number,
    highpassHz: number,
    dest: AudioNode
  ): void {
    const ctx = this.audio.context;
    if (!ctx) return;
    const bufSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpassHz;
    const g = ctx.createGain();
    g.gain.setValueAtTime(peakGain, startTime);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(startTime);
  }

  // ==================== TACTILE SYNTH SFX ====================

  /** Tactile Bakelite switch click */
  public playClick(): void {
    this.unlock();
    const ctx = this.audio.context;
    const sfx = this.audio.sfxGain;
    if (!ctx || !sfx || this.audio.isMuted()) return;
    const now = ctx.currentTime;
    this.playTone(1200, 'triangle', now, 0.03, 0.18, sfx, 0.002);
    this.playTone(420, 'sine', now + 0.006, 0.035, 0.14, sfx, 0.002);
  }

  /** Metallic patch-clip snap when placing movable parentheses */
  public playBracketSnap(): void {
    this.unlock();
    const ctx = this.audio.context;
    const sfx = this.audio.sfxGain;
    if (!ctx || !sfx || this.audio.isMuted()) return;
    const now = ctx.currentTime;
    this.playTone(880, 'square', now, 0.04, 0.09, sfx, 0.002);
    this.playTone(1320, 'triangle', now + 0.025, 0.06, 0.13, sfx, 0.002);
  }

  /** Valid PEMDAS operation pulse + harmonic pitch climb */
  public playValidPulse(comboStep = 0): void {
    this.unlock();
    const ctx = this.audio.context;
    const sfx = this.audio.sfxGain;
    if (!ctx || !sfx || this.audio.isMuted()) return;
    const now = ctx.currentTime;
    const scale = [329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
    const base = scale[comboStep % scale.length];

    // Electric trace sweep
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base * 0.5, now);
    osc.frequency.exponentialRampToValueAtTime(base, now + 0.12);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2200;
    osc.connect(lp);
    lp.connect(g);
    g.connect(sfx);
    osc.start(now);
    osc.stop(now + 0.26);

    // Crisp harmonic ping
    this.playTone(base * 2, 'sine', now + 0.06, 0.22, 0.16, sfx, 0.005);
  }

  /** Short-circuit spark buzz + crackle */
  public playShortCircuit(): void {
    this.unlock();
    const ctx = this.audio.context;
    const sfx = this.audio.sfxGain;
    if (!ctx || !sfx || this.audio.isMuted()) return;
    const now = ctx.currentTime;

    // Harsh detuned buzz drop
    for (const detune of [-14, 17]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165 + detune, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.34);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      osc.connect(g);
      g.connect(sfx);
      osc.start(now);
      osc.stop(now + 0.38);
    }

    // Electric crackle burst
    this.playNoiseTick(now, 0.18, 0.22, 1800, sfx);
  }

  /** Voltage spike erratic flicker chirp */
  public playSpikeGlitch(): void {
    const ctx = this.audio.context;
    const sfx = this.audio.sfxGain;
    if (!ctx || !sfx || this.audio.isMuted() || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    this.playTone(1480, 'square', now, 0.035, 0.045, sfx, 0.001);
    this.playTone(990, 'square', now + 0.035, 0.04, 0.035, sfx, 0.001);
  }

  /** Clean Patch Bonus / Circuit Power-Up harmonic synth chime */
  public playCircuitComplete(cleanPatch: boolean): void {
    this.unlock();
    const ctx = this.audio.context;
    const sfx = this.audio.sfxGain;
    if (!ctx || !sfx || this.audio.isMuted()) return;
    const now = ctx.currentTime;
    const notes = cleanPatch
      ? [440.0, 554.37, 659.25, 880.0, 1108.73] // Bright A-major 9th arpeggio
      : [329.63, 392.0, 523.25, 659.25];

    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', now + idx * 0.065, 0.42, 0.18, sfx, 0.008);
      this.playTone(n * 0.5, 'sine', now + idx * 0.065, 0.38, 0.11, sfx, 0.01);
    });
  }

  public dispose(): void {
    this.stopSequencer();
    this.audio.dispose();
  }
}
