import { GameStateSnapshot, ScreenState } from './types';
import { getWaveConfig } from './waves';

export interface UICallbacks {
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onNextWave: () => void;
  onTogglePause: () => void;
  onToggleMute: () => boolean;
  onToggleParallel: () => void;
  onToggleSquare: () => void;
  onToggleBoost: () => void;
}

export class UIController {
  private hudTop: HTMLElement;
  private hudBottom: HTMLElement;
  private overlayTitle: HTMLElement;
  private overlayPause: HTMLElement;
  private overlayWave: HTMLElement;
  private overlayGameOver: HTMLElement;

  private hudWave: HTMLElement;
  private hudProgress: HTMLElement;
  private hudScore: HTMLElement;
  private hudStreak: HTMLElement;
  private hudShields: HTMLElement;
  private btnMute: HTMLButtonElement;
  private btnPause: HTMLButtonElement;
  private btnParallel: HTMLButtonElement;
  private btnSquare: HTMLButtonElement;
  private btnBoost: HTMLButtonElement;
  private boostFill: HTMLElement;
  private boostKeyLabel: HTMLElement;

  private bannerWind: HTMLElement;
  private bannerFeedback: HTMLElement;
  private stampBadge: HTMLElement;

  private waveKicker: HTMLElement;
  private waveTitle: HTMLElement;
  private waveNextDesc: HTMLElement;
  private waveStatScore: HTMLElement;
  private waveStatAcc: HTMLElement;
  private waveStatStreak: HTMLElement;

  private goStatScore: HTMLElement;
  private goStatWave: HTMLElement;
  private goStatSorted: HTMLElement;

  private feedbackTimer: number | null = null;
  private lastScreen: ScreenState | null = null;
  private lastShieldCount = -1;

  constructor(private cb: UICallbacks) {
    const q = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

    this.hudTop = q('hud-top');
    this.hudBottom = q('hud-bottom');
    this.overlayTitle = q('overlay-title');
    this.overlayPause = q('overlay-pause');
    this.overlayWave = q('overlay-wave');
    this.overlayGameOver = q('overlay-gameover');

    this.hudWave = q('hud-wave');
    this.hudProgress = q('hud-progress');
    this.hudScore = q('hud-score');
    this.hudStreak = q('hud-streak');
    this.hudShields = q('hud-shields');
    this.btnMute = q<HTMLButtonElement>('btn-mute');
    this.btnPause = q<HTMLButtonElement>('btn-pause');
    this.btnParallel = q<HTMLButtonElement>('btn-parallel');
    this.btnSquare = q<HTMLButtonElement>('btn-square');
    this.btnBoost = q<HTMLButtonElement>('btn-boost');
    this.boostFill = q('boost-fill');
    this.boostKeyLabel = q('boost-key-label');

    this.bannerWind = q('banner-wind');
    this.bannerFeedback = q('banner-feedback');
    this.stampBadge = q('stamp-badge');

    this.waveKicker = q('wave-kicker');
    this.waveTitle = q('wave-title');
    this.waveNextDesc = q('wave-next-desc');
    this.waveStatScore = q('wave-stat-score');
    this.waveStatAcc = q('wave-stat-acc');
    this.waveStatStreak = q('wave-stat-streak');

    this.goStatScore = q('go-stat-score');
    this.goStatWave = q('go-stat-wave');
    this.goStatSorted = q('go-stat-sorted');

    this.bindEvents();
    this.applyDeviceCopy();
  }

  private applyDeviceCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const hint = document.getElementById('title-controls-hint');
    if (isCoarse) {
      if (hint) {
        hint.textContent = 'Tap gates or hangars to route • Tap Scanner Boost to slow time';
      }
      this.boostKeyLabel.textContent = 'TAP';
    }
  }

  private bindEvents(): void {
    const on = (id: string, fn: () => void) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    on('btn-start', () => this.cb.onStart());
    on('btn-resume', () => this.cb.onResume());
    on('btn-restart-pause', () => this.cb.onRestart());
    on('btn-next-wave', () => this.cb.onNextWave());
    on('btn-restart-go', () => this.cb.onRestart());
    on('btn-pause', () => this.cb.onTogglePause());
    on('btn-parallel', () => this.cb.onToggleParallel());
    on('btn-square', () => this.cb.onToggleSquare());
    on('btn-boost', () => this.cb.onToggleBoost());

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMutedVisual(muted);
    });
  }

  setMutedVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  showStamp(text: string, isError = false): void {
    this.stampBadge.textContent = text;
    this.stampBadge.classList.remove('stamp-pop', 'stamp-err');
    if (isError) {
      this.stampBadge.classList.add('stamp-err');
    }
    // Trigger reflow for animation restart
    void this.stampBadge.offsetWidth;
    this.stampBadge.classList.add('stamp-pop');
  }

  showFeedbackBanner(message: string, durationMs = 3400): void {
    this.bannerFeedback.textContent = message;
    this.bannerFeedback.classList.remove('hidden');
    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
    }
    this.feedbackTimer = window.setTimeout(() => {
      this.bannerFeedback.classList.add('hidden');
      this.feedbackTimer = null;
    }, durationMs);
  }

  clearFeedbackBanner(): void {
    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
    this.bannerFeedback.classList.add('hidden');
  }

  sync(state: GameStateSnapshot): void {
    // Screen overlay switching
    if (state.screen !== this.lastScreen) {
      this.lastScreen = state.screen;
      const showHud = state.screen === 'playing' || state.screen === 'paused';
      this.hudTop.classList.toggle('hidden', !showHud);
      this.hudBottom.classList.toggle('hidden', !showHud);

      this.overlayTitle.classList.toggle('hidden', state.screen !== 'title');
      this.overlayPause.classList.toggle('hidden', state.screen !== 'paused');
      this.overlayWave.classList.toggle('hidden', state.screen !== 'wave_clear');
      this.overlayGameOver.classList.toggle('hidden', state.screen !== 'gameover');

      if (state.screen === 'wave_clear') {
        const nextCfg = getWaveConfig(state.wave + 1);
        const totalAttempts = state.totalSorted + state.totalMistakes;
        const acc = totalAttempts > 0 ? Math.round((state.totalSorted / totalAttempts) * 100) : 100;
        this.waveKicker.textContent = `Wave ${state.wave} Cleared`;
        this.waveTitle.textContent = 'Runway Log Stamped!';
        this.waveNextDesc.textContent = `Next: Wave ${nextCfg.wave} — ${nextCfg.title} (${nextCfg.subtitle})`;
        this.waveStatScore.textContent = String(state.score);
        this.waveStatAcc.textContent = `${acc}%`;
        this.waveStatStreak.textContent = `x${Math.max(1, state.bestStreak)}`;
      } else if (state.screen === 'gameover') {
        this.goStatScore.textContent = String(state.score);
        this.goStatWave.textContent = String(state.wave);
        this.goStatSorted.textContent = String(state.totalSorted);
      }
    }

    // HUD counters
    this.hudWave.textContent = String(state.wave);
    this.hudProgress.textContent = `${state.glidersSorted}/${state.waveTarget}`;
    this.hudScore.textContent = String(state.score);
    this.hudStreak.textContent = `x${Math.max(1, state.streak)}`;

    // Shield dots
    if (state.lives !== this.lastShieldCount) {
      this.lastShieldCount = state.lives;
      this.hudShields.innerHTML = '';
      for (let i = 0; i < state.maxLives; i++) {
        const dot = document.createElement('span');
        dot.className = 'shield-dot' + (i >= state.lives ? ' lost' : '');
        this.hudShields.appendChild(dot);
      }
    }

    // Tool toggle states
    this.btnParallel.classList.toggle('on', state.parallelScanOn);
    this.btnSquare.classList.toggle('on-gold', state.rightSquareOn);
    this.btnBoost.classList.toggle('active', state.boostActive);
    this.boostFill.style.width = `${Math.round(state.boost * 100)}%`;

    // Crosswind banner
    this.bannerWind.classList.toggle('hidden', !state.crosswindActive || state.screen !== 'playing');
  }
}
