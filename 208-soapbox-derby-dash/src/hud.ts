import type { LevelPuzzle } from './types';
import { getRacerById } from './data/racers';
import { formatOrdinal } from './data/puzzles';
import { isCoarsePointer } from './platform';

export interface HudCallbacks {
  onStartGame: () => void;
  onPhotoFinish: () => void;
  onSelectClueRacer: (racerId: number) => void;
  onToggleMute: () => void;
  onCycleHeat: () => void;
  onReplayLevel: () => void;
  onNextLevel: () => void;
}

export class DerbyHud {
  private titleScreen = document.getElementById('title-screen')!;
  private hudTop = document.getElementById('hud-top')!;
  private clueClipboard = document.getElementById('clue-clipboard')!;
  private clueList = document.getElementById('clue-list')!;
  private levelBadge = document.getElementById('hud-level-badge')!;
  private scoreBadge = document.getElementById('hud-score-badge')!;
  private timerBadge = document.getElementById('hud-timer-badge')!;
  private hintBadge = document.getElementById('hud-hint-badge')!;
  private placedCountEl = document.getElementById('hud-placed-count')!;
  private btnStart = document.getElementById('btn-start-game')!;
  private btnPhotoFinish = document.getElementById('btn-photo-finish')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnNextHeat = document.getElementById('btn-next-heat')!;
  private controlTip = document.getElementById('control-tip')!;
  private toastEl = document.getElementById('feedback-toast')!;
  private victoryModal = document.getElementById('victory-modal')!;
  private victoryTitle = document.getElementById('victory-title')!;
  private victoryStars = document.getElementById('victory-stars')!;
  private victoryMsg = document.getElementById('victory-msg')!;
  private victoryScore = document.getElementById('victory-score')!;
  private victoryMistakes = document.getElementById('victory-mistakes')!;
  private btnReplay = document.getElementById('btn-replay-level')!;
  private btnNextLevel = document.getElementById('btn-next-level')!;

  private toastTimer: number | null = null;
  private clueCardMap = new Map<number, HTMLButtonElement>();
  private callbacks: HudCallbacks;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;

    if (isCoarsePointer()) {
      this.controlTip.textContent = 'Drag a car or tap a car, then tap its numbered spot!';
    } else {
      this.controlTip.textContent = 'Drag cars or click a car, then click its numbered spot!';
    }

    this.btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onStartGame();
    });
    // Allow tapping anywhere on title screen to start for mobile ergonomics
    this.titleScreen.addEventListener('click', () => {
      this.callbacks.onStartGame();
    });

    this.btnPhotoFinish.addEventListener('click', () => this.callbacks.onPhotoFinish());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
    this.btnNextHeat.addEventListener('click', () => this.callbacks.onCycleHeat());
    this.levelBadge.addEventListener('click', () => this.callbacks.onCycleHeat());
    this.btnReplay.addEventListener('click', () => this.callbacks.onReplayLevel());
    this.btnNextLevel.addEventListener('click', () => this.callbacks.onNextLevel());
  }

  public showTitle(): void {
    this.titleScreen.classList.remove('hidden');
    this.hudTop.classList.add('hidden');
    this.clueClipboard.classList.add('hidden');
    this.victoryModal.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleScreen.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.clueClipboard.classList.remove('hidden');
    this.victoryModal.classList.add('hidden');
  }

  public getClipboardWidth(): number {
    if (this.clueClipboard.classList.contains('hidden')) return 0;
    const rect = this.clueClipboard.getBoundingClientRect();
    return rect.width > 0 ? rect.width + 18 : 260;
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public renderLevel(puzzle: LevelPuzzle): void {
    this.levelBadge.textContent = `HEAT ${puzzle.heatNumber} · ${puzzle.rangeLabel}`;
    this.clueList.innerHTML = '';
    this.clueCardMap.clear();

    for (const clue of puzzle.clues) {
      const racer = getRacerById(clue.racerId);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'clue-card interactive';
      card.dataset.racerId = String(clue.racerId);
      card.innerHTML = `
        <span class="clue-swatch" style="background:${racer.colorHex};">${racer.id}</span>
        <span class="clue-text-wrap">
          <span class="clue-racer-name">
            <span>${racer.name}</span>
            <span class="clue-status-tag" data-role="tag">Pit</span>
          </span>
          <span class="clue-body">${clue.clueHtml}</span>
        </span>
      `;
      card.addEventListener('click', () => this.callbacks.onSelectClueRacer(clue.racerId));
      this.clueList.appendChild(card);
      this.clueCardMap.set(clue.racerId, card);
    }
  }

  public updateStats(params: {
    score: number;
    elapsedSec: number;
    mistakes: number;
    hintActive: boolean;
    placedCount: number;
    requiredCount: number;
    penaltySlowdown: boolean;
  }): void {
    this.scoreBadge.textContent = `★ ${Math.max(0, Math.round(params.score))}`;
    const totalSec = Math.floor(params.elapsedSec);
    const mins = Math.floor(totalSec / 60);
    const secs = String(totalSec % 60).padStart(2, '0');
    this.timerBadge.textContent = params.penaltySlowdown ? `🐢 ${mins}:${secs}` : `⏱ ${mins}:${secs}`;
    const progressToHint = params.mistakes % 3;
    this.hintBadge.textContent = params.hintActive ? '🐦 HINT!' : `🐦 ${progressToHint}/3`;
    this.placedCountEl.textContent = `${params.placedCount} / ${params.requiredCount}`;

    if (params.placedCount >= params.requiredCount && params.requiredCount > 0) {
      this.btnPhotoFinish.classList.add('ready-pulse');
    } else {
      this.btnPhotoFinish.classList.remove('ready-pulse');
    }
  }

  public updateClueStates(
    placements: Map<number, number | null>,
    verifiedIds: Set<number>,
    selectedRacerId: number | null,
    errorIds: Set<number>,
  ): void {
    this.clueCardMap.forEach((card, racerId) => {
      const ord = placements.get(racerId) ?? null;
      const isVerified = verifiedIds.has(racerId);
      const isSelected = selectedRacerId === racerId;
      const isError = errorIds.has(racerId);

      card.classList.toggle('selected', isSelected);
      card.classList.toggle('placed', ord !== null && !isVerified);
      card.classList.toggle('verified', isVerified);
      card.classList.toggle('error', isError);

      const tag = card.querySelector('[data-role="tag"]') as HTMLElement | null;
      if (tag) {
        if (isVerified && ord !== null) {
          tag.textContent = `✓ ${formatOrdinal(ord)}`;
          tag.classList.add('done');
        } else if (ord !== null) {
          tag.textContent = formatOrdinal(ord);
          tag.classList.remove('done');
        } else {
          tag.textContent = 'Pit';
          tag.classList.remove('done');
        }
      }
    });
  }

  public showToast(message: string, kind: 'info' | 'error' | 'hint' | 'success' = 'info', durationMs = 2200): void {
    this.toastEl.textContent = message;
    this.toastEl.className = 'show';
    if (kind === 'error') this.toastEl.classList.add('toast-error');
    else if (kind === 'hint') this.toastEl.classList.add('toast-hint');
    else if (kind === 'success') this.toastEl.classList.add('toast-success');

    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
      this.toastTimer = null;
    }, durationMs);
  }

  public showVictory(params: {
    heatNumber: number;
    title: string;
    score: number;
    mistakes: number;
    stars: number;
  }): void {
    this.victoryTitle.textContent = `HEAT ${params.heatNumber} COMPLETE!`;
    this.victoryStars.textContent = '⭐'.repeat(params.stars) + '☆'.repeat(Math.max(0, 3 - params.stars));
    this.victoryMsg.textContent =
      params.mistakes === 0
        ? `Flawless Photo-Finish on ${params.title}! Every racer is in perfect order!`
        : `Awesome racing on ${params.title}! The trophies are awarded!`;
    this.victoryScore.textContent = String(Math.round(params.score));
    this.victoryMistakes.textContent = String(params.mistakes);
    this.victoryModal.classList.remove('hidden');
  }

  public hideVictory(): void {
    this.victoryModal.classList.add('hidden');
  }
}
