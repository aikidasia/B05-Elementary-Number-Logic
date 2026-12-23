import { LEVELS } from '../levels';
import { GoatStop, JumpArcRecord, LevelConfig, SaveData, ScreenState } from '../types';

export interface HudCallbacks {
  onStartPeak: (levelIndex: number) => void;
  onJump: (delta: number, isBenchTen?: boolean) => void;
  onUndo: () => void;
  onResetAnchor: () => void;
  onToggleMute: () => void;
  onOpenTitle: () => void;
  onQuizAnswer: (correct: boolean) => void;
  onReplay: () => void;
  onNextPeak: () => void;
}

export class HudController {
  private cb: HudCallbacks;
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private titlePeakPills = document.getElementById('title-peak-pills')!;

  private hudTop = document.getElementById('hud-top')!;
  private jumpDock = document.getElementById('jump-dock')!;
  private btnPeakSelect = document.getElementById('btn-peak-select') as HTMLButtonElement;
  private hudCurrent = document.getElementById('hud-current')!;
  private hudTarget = document.getElementById('hud-target')!;
  private hudMoves = document.getElementById('hud-moves')!;
  private btnUndo = document.getElementById('btn-undo') as HTMLButtonElement;
  private btnAnchor = document.getElementById('btn-anchor') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private miniMin = document.getElementById('mini-min')!;
  private miniMax = document.getElementById('mini-max')!;
  private miniFill = document.getElementById('mini-fill')!;
  private miniMarkers = document.getElementById('mini-markers')!;
  private miniTarget = document.getElementById('mini-target')!;
  private miniPlayer = document.getElementById('mini-player')!;

  private windBanner = document.getElementById('wind-banner')!;
  private eventToast = document.getElementById('event-toast')!;

  private btnNeg100 = document.getElementById('btn-neg-100') as HTMLButtonElement;
  private btnPos100 = document.getElementById('btn-pos-100') as HTMLButtonElement;
  private btnBenchTen = document.getElementById('btn-bench-ten') as HTMLButtonElement;
  private tenLabel = document.getElementById('ten-label')!;
  private tenSub = document.getElementById('ten-sub')!;
  private jumpButtons: HTMLButtonElement[] = [];

  private quizModal = document.getElementById('quiz-modal')!;
  private quizQuestion = document.getElementById('quiz-question')!;
  private quizChoices = document.getElementById('quiz-choices')!;

  private victoryModal = document.getElementById('victory-modal')!;
  private victoryTitle = document.getElementById('victory-title')!;
  private victoryStars = document.getElementById('victory-stars')!;
  private victoryStats = document.getElementById('victory-stats')!;
  private victoryDecomp = document.getElementById('victory-decomp')!;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private btnNextPeak = document.getElementById('btn-next-peak') as HTMLButtonElement;

  private selectedTitlePeak = 0;
  private currentBenchDelta = 0;
  private toastTimer?: number;
  private screen: ScreenState = 'title';
  private keyListener: (e: KeyboardEvent) => void;

  constructor(callbacks: HudCallbacks) {
    this.cb = callbacks;
    this.jumpButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('#jump-dock .jump-btn'));

    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      this.cb.onStartPeak(this.selectedTitlePeak);
    });

    this.btnPeakSelect.addEventListener('click', () => this.cb.onOpenTitle());
    this.btnUndo.addEventListener('click', () => this.cb.onUndo());
    this.btnAnchor.addEventListener('click', () => this.cb.onResetAnchor());
    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());
    this.btnReplay.addEventListener('click', () => this.cb.onReplay());
    this.btnNextPeak.addEventListener('click', () => this.cb.onNextPeak());

    for (const btn of this.jumpButtons) {
      const deltaAttr = btn.getAttribute('data-delta');
      if (deltaAttr !== null) {
        const delta = Number(deltaAttr);
        btn.addEventListener('click', () => this.cb.onJump(delta, false));
      }
    }

    this.btnBenchTen.addEventListener('click', () => {
      if (this.currentBenchDelta !== 0) {
        this.cb.onJump(this.currentBenchDelta, true);
      }
    });

    this.keyListener = (e: KeyboardEvent) => this.handleKeyDown(e);
    window.addEventListener('keydown', this.keyListener);
  }

  public setReady(save: SaveData, activePeak: number): void {
    this.selectedTitlePeak = activePeak;
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'START CLIMB';
    this.renderPeakPills(save);
    this.setMuted(save.muted);
  }

  public renderPeakPills(save: SaveData): void {
    this.titlePeakPills.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const pill = document.createElement('button');
      pill.className = 'peak-pill' + (idx === this.selectedTitlePeak ? ' active' : '');
      const stars = save.bestStars[lvl.id] ?? 0;
      const starStr = stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
      pill.innerHTML = `<span>Peak ${idx + 1}</span>${starStr ? `<span class="stars">${starStr}</span>` : ''}`;
      pill.addEventListener('click', () => {
        this.selectedTitlePeak = idx;
        this.renderPeakPills(save);
      });
      this.titlePeakPills.appendChild(pill);
    });
  }

  public setScreen(screen: ScreenState, save?: SaveData): void {
    this.screen = screen;
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.hudTop.classList.toggle('hidden', screen === 'title');
    this.jumpDock.classList.toggle('hidden', screen !== 'playing');
    this.quizModal.classList.toggle('hidden', screen !== 'quiz');
    this.victoryModal.classList.toggle('hidden', screen !== 'victory');
    if (screen === 'title' && save) {
      this.renderPeakPills(save);
    }
  }

  public configureLevel(level: LevelConfig): void {
    this.btnPeakSelect.textContent = level.name;
    this.hudTarget.textContent = String(level.target);
    this.btnNeg100.classList.toggle('hidden', !level.allowHundreds);
    this.btnPos100.classList.toggle('hidden', !level.allowHundreds);

    this.miniMin.textContent = String(level.minLine);
    this.miniMax.textContent = String(level.maxLine);

    const span = Math.max(1, level.maxLine - level.minLine);
    const targetPct = Math.max(0, Math.min(100, ((level.target - level.minLine) / span) * 100));
    this.miniTarget.style.left = `${targetPct}%`;

    this.miniMarkers.innerHTML = '';
    for (const a of level.anchors) {
      const pct = Math.max(0, Math.min(100, ((a - level.minLine) / span) * 100));
      const dot = document.createElement('div');
      dot.className = 'mini-marker anchor';
      dot.style.left = `${pct}%`;
      dot.title = `Anchor at ${a}`;
      this.miniMarkers.appendChild(dot);
    }
  }

  public updateHud(
    level: LevelConfig,
    elevation: number,
    moves: number,
    isJumping: boolean,
    windMagnitude: number | null
  ): void {
    this.hudCurrent.textContent = String(elevation);
    this.hudMoves.textContent = `${moves} / ${level.par}`;

    const span = Math.max(1, level.maxLine - level.minLine);
    const curPct = Math.max(0, Math.min(100, ((elevation - level.minLine) / span) * 100));
    const startPct = Math.max(0, Math.min(100, ((level.start - level.minLine) / span) * 100));
    this.miniPlayer.style.left = `${curPct}%`;
    this.miniFill.style.left = `${Math.min(startPct, curPct)}%`;
    this.miniFill.style.width = `${Math.abs(curPct - startPct)}%`;

    // Smart Benchmark-Ten helper (jumps toward target's next/previous multiple of 10)
    const towardRight = level.target >= elevation;
    let benchTarget: number;
    if (towardRight) {
      benchTarget = elevation % 10 === 0 ? elevation + 10 : Math.ceil(elevation / 10) * 10;
    } else {
      benchTarget = elevation % 10 === 0 ? elevation - 10 : Math.floor(elevation / 10) * 10;
    }
    const delta = benchTarget - elevation;
    this.currentBenchDelta = delta;
    this.tenLabel.textContent = towardRight ? 'Next 10' : 'Prev 10';
    this.tenSub.textContent = `${delta > 0 ? '+' : ''}${delta} → ${benchTarget}`;

    for (const btn of this.jumpButtons) {
      btn.disabled = isJumping;
    }
    this.btnUndo.disabled = isJumping;
    this.btnAnchor.disabled = isJumping;

    if (windMagnitude !== null && windMagnitude !== 0) {
      const sign = windMagnitude > 0 ? '+' : '';
      this.windBanner.textContent = `WIND GUST: ${sign}${windMagnitude} on next jump!`;
      this.windBanner.classList.remove('hidden');
    } else {
      this.windBanner.classList.add('hidden');
    }
  }

  public showToast(message: string, durationMs = 2000): void {
    this.eventToast.textContent = message;
    this.eventToast.classList.remove('hidden');
    if (this.toastTimer !== undefined) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.eventToast.classList.add('hidden');
    }, durationMs);
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX ON';
  }

  public showQuiz(stop: GoatStop): void {
    this.quizQuestion.textContent = stop.question;
    this.quizChoices.innerHTML = '';
    for (const choice of stop.choices) {
      const btn = document.createElement('button');
      btn.className = 'quiz-choice-btn';
      btn.textContent = String(choice);
      btn.addEventListener('click', () => {
        this.cb.onQuizAnswer(choice === stop.answer);
      });
      this.quizChoices.appendChild(btn);
    }
    this.setScreen('quiz');
  }

  public showVictory(
    level: LevelConfig,
    moves: number,
    stars: number,
    arcs: JumpArcRecord[],
    hasNextPeak: boolean
  ): void {
    this.victoryTitle.textContent = `${level.name} Cleared!`;
    this.victoryStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    this.victoryStats.textContent = `Landed on ${level.target} in ${moves} moves (Par ${level.par})`;

    // Build decomposition equation string
    const parts: string[] = [String(level.start)];
    for (const a of arcs) {
      if (a.delta >= 0) {
        parts.push(`+ ${a.delta}`);
      } else {
        parts.push(`- ${Math.abs(a.delta)}`);
      }
    }
    parts.push(`= ${level.target}`);
    this.victoryDecomp.textContent = parts.join(' ');

    this.btnNextPeak.textContent = hasNextPeak ? 'Next Peak →' : 'Play Again ↺';
    this.setScreen('victory');
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (!this.btnStart.disabled) {
        this.cb.onStartPeak(this.selectedTitlePeak);
      }
      return;
    }
    if (this.screen !== 'playing') return;

    const neg = e.shiftKey;
    if (e.key === '1' || e.key === '!') {
      this.cb.onJump(neg ? -1 : 1, false);
    } else if (e.key === '2' || e.key === '@') {
      this.cb.onJump(neg ? -5 : 5, false);
    } else if (e.key === '3' || e.key === '#') {
      this.cb.onJump(neg ? -10 : 10, false);
    } else if ((e.key === '4' || e.key === '$') && !this.btnPos100.classList.contains('hidden')) {
      this.cb.onJump(neg ? -100 : 100, false);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.cb.onJump(10, false);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.cb.onJump(-10, false);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.cb.onJump(1, false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.cb.onJump(-1, false);
    } else if (e.key === ' ' || e.key === 'Tab') {
      e.preventDefault();
      if (this.currentBenchDelta !== 0) {
        this.cb.onJump(this.currentBenchDelta, true);
      }
    } else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') {
      e.preventDefault();
      this.cb.onUndo();
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      this.cb.onResetAnchor();
    }
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.keyListener);
    if (this.toastTimer !== undefined) {
      window.clearTimeout(this.toastTimer);
    }
  }
}
