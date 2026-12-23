import { gameBus } from './events';
import { getEquationPrompt, getTargetPartsPerBar } from './orders';
import type { GameStateSnapshot, ValidationResult } from './types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required DOM element: #${id}`);
  return el as T;
}

export class UIController {
  private topHud = byId<HTMLDivElement>('top-hud');
  private bottomDock = byId<HTMLDivElement>('bottom-dock');
  private hudOrder = byId<HTMLElement>('hud-order');
  private hudScore = byId<HTMLElement>('hud-score');
  private hudStreak = byId<HTMLElement>('hud-streak');
  private ticketCrew = byId<HTMLElement>('ticket-crew');
  private ticketEq = byId<HTMLElement>('ticket-eq');
  private ticketPrompt = byId<HTMLElement>('ticket-prompt');
  private btnResetCuts = byId<HTMLButtonElement>('btn-reset-cuts');
  private btnMute = byId<HTMLButtonElement>('btn-mute');

  private feedbackBanner = byId<HTMLDivElement>('feedback-banner');
  private feedbackTimer: number | null = null;

  private modePanel = byId<HTMLDivElement>('mode-panel');
  private btnModeWhole = byId<HTMLButtonElement>('btn-mode-whole');
  private btnModeUnit = byId<HTMLButtonElement>('btn-mode-unit');

  private sliceBar = byId<HTMLDivElement>('slice-bar');
  private sliceHint = byId<HTMLElement>('slice-hint');
  private btnCutAll = byId<HTMLButtonElement>('btn-cut-all');
  private btnToPack = byId<HTMLButtonElement>('btn-to-pack');

  private packBar = byId<HTMLDivElement>('pack-bar');
  private packHint = byId<HTMLElement>('pack-hint');
  private btnPackNext = byId<HTMLButtonElement>('btn-pack-next');
  private btnValidate = byId<HTMLButtonElement>('btn-validate');

  private titleModal = byId<HTMLDivElement>('title-modal');
  private btnStart = byId<HTMLButtonElement>('btn-start');
  private titleBest = byId<HTMLDivElement>('title-best');

  private completeModal = byId<HTMLDivElement>('complete-modal');
  private completeEq = byId<HTMLDivElement>('complete-eq');
  private completeNote = byId<HTMLParagraphElement>('complete-note');
  private btnNextOrder = byId<HTMLButtonElement>('btn-next-order');

  private summaryModal = byId<HTMLDivElement>('summary-modal');
  private sumScore = byId<HTMLElement>('sum-score');
  private sumStreak = byId<HTMLElement>('sum-streak');
  private sumHigh = byId<HTMLElement>('sum-high');
  private btnEndless = byId<HTMLButtonElement>('btn-endless');
  private btnNewShift = byId<HTMLButtonElement>('btn-new-shift');

  private isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  constructor() {
    this.bindControls();
    this.bindEvents();
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => gameBus.emit('ui:start'));
    this.btnModeWhole.addEventListener('click', () => gameBus.emit('ui:choose-mode', 'whole_by_unit'));
    this.btnModeUnit.addEventListener('click', () => gameBus.emit('ui:choose-mode', 'unit_by_whole'));
    this.btnCutAll.addEventListener('click', () => gameBus.emit('ui:cut-all'));
    this.btnToPack.addEventListener('click', () => gameBus.emit('ui:to-pack'));
    this.btnPackNext.addEventListener('click', () => gameBus.emit('ui:pack-next'));
    this.btnValidate.addEventListener('click', () => gameBus.emit('ui:validate'));
    this.btnResetCuts.addEventListener('click', () => gameBus.emit('ui:reset-cuts'));
    this.btnNextOrder.addEventListener('click', () => gameBus.emit('ui:next-order'));
    this.btnEndless.addEventListener('click', () => gameBus.emit('ui:endless'));
    this.btnNewShift.addEventListener('click', () => gameBus.emit('ui:new-shift'));
    this.btnMute.addEventListener('click', () => gameBus.emit('ui:toggle-mute'));
  }

  private bindEvents(): void {
    gameBus.on('state:update', (snap) => this.render(snap));
    gameBus.on('feedback', ({ text, kind, durationMs }) => {
      this.showFeedback(text, kind, durationMs ?? 3600);
    });
    gameBus.on('order:validated', (res) => this.showOrderComplete(res));
    gameBus.on('shift:complete', (snap) => this.showShiftSummary(snap));
  }

  setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'Sound On';
  }

  private showFeedback(text: string, kind: 'info' | 'warn' | 'success', durationMs: number): void {
    this.feedbackBanner.textContent = text;
    this.feedbackBanner.className = kind;
    this.feedbackBanner.classList.remove('hidden');

    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
    }
    this.feedbackTimer = window.setTimeout(() => {
      this.feedbackBanner.classList.add('hidden');
      this.feedbackTimer = null;
    }, durationMs);
  }

  private hideFeedback(): void {
    this.feedbackBanner.classList.add('hidden');
    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
  }

  private showOrderComplete(res: ValidationResult): void {
    this.hideFeedback();
    this.completeEq.textContent = res.equationText;
    this.completeNote.textContent = res.explanation;
    this.completeModal.classList.remove('hidden');
  }

  private showShiftSummary(snap: GameStateSnapshot): void {
    this.hideFeedback();
    this.completeModal.classList.add('hidden');
    this.sumScore.textContent = String(snap.score);
    this.sumStreak.textContent = String(snap.bestStreak);
    this.sumHigh.textContent = String(snap.highScore);
    this.summaryModal.classList.remove('hidden');
  }

  private render(snap: GameStateSnapshot): void {
    // Enable Start button once scene is ready
    if (snap.ready && this.btnStart.disabled) {
      this.btnStart.disabled = false;
      this.btnStart.innerHTML = '<span class="btn-title">Start Packing</span>';
    }

    if (snap.highScore > 0) {
      this.titleBest.textContent = `Best Score: ${snap.highScore}  •  Best Streak: ${snap.bestStreak}`;
      this.titleBest.classList.remove('hidden');
    }

    // Screen visibility
    const isTitle = snap.screen === 'title';
    const isPlaying = snap.screen === 'playing';
    const isOver = snap.screen === 'gameover';

    this.titleModal.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', !isPlaying);
    this.bottomDock.classList.toggle('hidden', !isPlaying || snap.phase === 'complete');
    if (!isOver) {
      this.summaryModal.classList.add('hidden');
    }
    if (snap.phase !== 'complete') {
      this.completeModal.classList.add('hidden');
    }

    if (!isPlaying || !snap.currentOrder) return;

    const order = snap.currentOrder;
    this.hudOrder.textContent = snap.endless
      ? `#${snap.orderIndex + 1}`
      : `${Math.min(snap.orderIndex + 1, snap.totalShiftOrders)} / ${snap.totalShiftOrders}`;
    this.hudScore.textContent = String(snap.score);
    this.hudStreak.textContent = String(snap.streak);

    this.ticketCrew.textContent = order.crewName;
    this.ticketPrompt.textContent = order.prompt;

    if (snap.phase === 'choose_mode') {
      this.ticketEq.textContent = 'Step 1: Pick Mode';
    } else {
      this.ticketEq.textContent = getEquationPrompt(order);
    }

    const canReset = snap.phase === 'slicing' || snap.phase === 'packing';
    this.btnResetCuts.classList.toggle('hidden', !canReset);

    // Bottom Dock phase panels
    this.modePanel.classList.toggle('hidden', snap.phase !== 'choose_mode');
    this.sliceBar.classList.toggle('hidden', snap.phase !== 'slicing');
    this.packBar.classList.toggle('hidden', snap.phase !== 'packing');

    if (snap.phase === 'slicing') {
      const verb = this.isCoarse ? 'Swipe or tap' : 'Swipe or click';
      const anyCut = snap.cutsPerLoaf.some((p) => p > 1);
      const targetParts = getTargetPartsPerBar(order);
      const allAtTarget = snap.cutsPerLoaf.every((p) => p === targetParts);

      this.sliceHint.textContent =
        order.mode === 'whole_by_unit'
          ? `${verb} each loaf to slice into 1/${order.unitDenom} pieces.`
          : `${verb} the 1/${order.unitDenom} loaf to divide among ${order.hikerCount} hikers.`;

      this.btnToPack.disabled = !anyCut;
      this.btnToPack.classList.toggle('btn-pulse', allAtTarget);
    }

    if (snap.phase === 'packing') {
      const remaining = Math.max(0, snap.totalSlices - snap.packedCount);
      const verb = this.isCoarse ? 'Drag or tap' : 'Drag or click';
      this.packHint.textContent =
        remaining > 0
          ? `${verb} each piece into the kraft pouches (${snap.packedCount} / ${snap.totalSlices} packed).`
          : 'All pieces packed! Checking trail ration order...';

      this.btnPackNext.classList.toggle('hidden', remaining === 0);
      this.btnValidate.classList.toggle('hidden', remaining > 0);
    }
  }
}
