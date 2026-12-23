import { audioManager } from '../audio';
import { gameEvents } from '../events';
import type { GameStateSnapshot, SlotId, SplitConfig, SurgeSummary } from '../types';

export class HudController {
  private hudTop = document.getElementById('hud-top')!;
  private hudRoof = document.getElementById('hud-roof')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudChain = document.getElementById('hud-chain')!;
  private hudFuses = document.getElementById('hud-fuses')!;
  private stabilityPill = document.getElementById('stability-pill')!;
  private stabilityFill = document.getElementById('stability-fill')!;
  private hudTimer = document.getElementById('hud-timer')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private consoleDock = document.getElementById('console-dock')!;
  private consoleTitle = document.getElementById('console-title')!;
  private consoleArrayTag = document.getElementById('console-array-tag')!;

  private sliceView = document.getElementById('slice-view')!;
  private sliceInstruction = document.getElementById('slice-instruction')!;
  private previewA = document.getElementById('preview-a')!;
  private previewB = document.getElementById('preview-b')!;
  private precisionBanner = document.getElementById('precision-banner')!;
  private btnRotateCut = document.getElementById('btn-rotate-cut') as HTMLButtonElement;
  private btnLockSlice = document.getElementById('btn-lock-slice') as HTMLButtonElement;

  private combineView = document.getElementById('combine-view')!;
  private slotEls: Record<SlotId, HTMLElement> = {
    a: document.getElementById('slot-a')!,
    b: document.getElementById('slot-b')!,
    total: document.getElementById('slot-total')!,
  };
  private exprA = document.getElementById('expr-a')!;
  private exprB = document.getElementById('expr-b')!;
  private exprTotal = document.getElementById('expr-total')!;
  private valEls: Record<SlotId, HTMLElement> = {
    a: document.getElementById('val-a')!,
    b: document.getElementById('val-b')!,
    total: document.getElementById('val-total')!,
  };
  private hintBar = document.getElementById('hint-bar')!;
  private numpad = document.getElementById('numpad')!;
  private btnReslice = document.getElementById('btn-reslice') as HTMLButtonElement;
  private btnEnergize = document.getElementById('btn-energize') as HTMLButtonElement;

  private surgeView = document.getElementById('surge-view')!;
  private surgePoints = document.getElementById('surge-points')!;
  private surgeDetail = document.getElementById('surge-detail')!;
  private btnNextRoof = document.getElementById('btn-next-roof') as HTMLButtonElement;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private summaryOverlay = document.getElementById('summary-overlay')!;
  private summaryKicker = document.getElementById('summary-kicker')!;
  private summaryTitle = document.getElementById('summary-title')!;
  private sumScore = document.getElementById('sum-score')!;
  private sumBest = document.getElementById('sum-best')!;
  private sumRoofs = document.getElementById('sum-roofs')!;
  private sumChain = document.getElementById('sum-chain')!;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

  private activeSlot: SlotId = 'a';
  private inputs: Record<SlotId, string> = { a: '', b: '', total: '' };
  private lockedCorrect: Record<SlotId, boolean> = { a: false, b: false, total: false };
  private currentScreen: GameStateSnapshot['screen'] = 'title';
  private currentPhase: GameStateSnapshot['phase'] = 'slice';
  private sceneReady = false;

  public init(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.sliceInstruction.textContent = isCoarse
      ? 'Drag across the solar grid to slice into two friendly sub-arrays.'
      : 'Drag across the solar grid (or click a seam) to slice into two friendly sub-arrays.';

    this.bindDomEvents();
    this.bindGameEvents();
  }

  private bindDomEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (!this.sceneReady) return;
      audioManager.unlockAndStartMusic();
      audioManager.playSfx('tap');
      gameEvents.emit('ui:start');
    });

    this.btnReplay.addEventListener('click', () => {
      audioManager.unlockAndStartMusic();
      audioManager.playSfx('tap');
      gameEvents.emit('ui:replay');
    });

    this.btnMute.addEventListener('click', () => {
      audioManager.unlockAndStartMusic();
      gameEvents.emit('ui:toggle-mute');
    });

    this.btnRotateCut.addEventListener('click', () => {
      audioManager.unlockAndStartMusic();
      audioManager.playSfx('tap');
      gameEvents.emit('ui:toggle-orientation');
    });

    this.btnLockSlice.addEventListener('click', () => {
      audioManager.unlockAndStartMusic();
      gameEvents.emit('ui:lock-slice');
    });

    this.btnReslice.addEventListener('click', () => {
      audioManager.unlockAndStartMusic();
      audioManager.playSfx('tap');
      gameEvents.emit('ui:reslice');
    });

    this.btnEnergize.addEventListener('click', () => {
      audioManager.unlockAndStartMusic();
      this.submitOrAdvance();
    });

    this.btnNextRoof.addEventListener('click', () => {
      audioManager.unlockAndStartMusic();
      audioManager.playSfx('tap');
      gameEvents.emit('ui:next-roof');
    });

    (['a', 'b', 'total'] as SlotId[]).forEach((slot) => {
      this.slotEls[slot].addEventListener('click', () => {
        if (this.currentPhase !== 'combine') return;
        audioManager.unlockAndStartMusic();
        audioManager.playSfx('tap');
        this.setActiveSlot(slot);
      });
    });

    this.numpad.addEventListener('click', (ev) => {
      const target = (ev.target as HTMLElement).closest('button[data-key]') as HTMLButtonElement | null;
      if (!target || this.currentPhase !== 'combine') return;
      audioManager.unlockAndStartMusic();
      const key = target.dataset.key!;
      this.handlePadKey(key);
    });

    window.addEventListener('keydown', (ev) => {
      if (this.currentScreen === 'title') {
        if ((ev.key === 'Enter' || ev.key === ' ') && this.sceneReady) {
          ev.preventDefault();
          audioManager.unlockAndStartMusic();
          gameEvents.emit('ui:start');
        }
        return;
      }

      if (this.currentScreen === 'gameover') {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          audioManager.unlockAndStartMusic();
          gameEvents.emit('ui:replay');
        }
        return;
      }

      if (ev.key === 'm' || ev.key === 'M') {
        gameEvents.emit('ui:toggle-mute');
        return;
      }

      if (this.currentPhase === 'slice') {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          gameEvents.emit('ui:lock-slice');
        } else if (ev.key === 'v' || ev.key === 'V' || ev.key === 'h' || ev.key === 'H') {
          gameEvents.emit('ui:toggle-orientation');
        }
        return;
      }

      if (this.currentPhase === 'combine') {
        if (ev.key >= '0' && ev.key <= '9') {
          ev.preventDefault();
          this.handlePadKey(ev.key);
        } else if (ev.key === 'Backspace') {
          ev.preventDefault();
          this.handlePadKey('back');
        } else if (ev.key === 'Delete' || ev.key === 'Escape') {
          ev.preventDefault();
          this.handlePadKey('clear');
        } else if (ev.key === 'Tab') {
          ev.preventDefault();
          this.cycleSlot();
        } else if (ev.key === 'Enter') {
          ev.preventDefault();
          this.submitOrAdvance();
        } else if (ev.key === 'r' || ev.key === 'R') {
          ev.preventDefault();
          gameEvents.emit('ui:reslice');
        }
        return;
      }

      if (this.currentPhase === 'surge') {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          gameEvents.emit('ui:next-roof');
        }
      }
    });
  }

  private bindGameEvents(): void {
    gameEvents.on('scene:ready', () => {
      this.sceneReady = true;
      this.btnStart.disabled = false;
      this.btnStart.textContent = 'START SHIFT';
    });

    gameEvents.on('audio:muted', (muted) => {
      this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
    });

    gameEvents.on('split:preview', (split) => {
      this.updateSplitPreview(split);
    });

    gameEvents.on('state:changed', (snap) => {
      const phaseChanged = snap.phase !== this.currentPhase;
      this.currentScreen = snap.screen;
      this.currentPhase = snap.phase;

      this.titleOverlay.classList.toggle('visible', snap.screen === 'title');
      this.summaryOverlay.classList.toggle('visible', snap.screen === 'gameover');
      this.hudTop.classList.toggle('visible', snap.screen === 'playing');
      this.consoleDock.classList.toggle('visible', snap.screen === 'playing');

      // Update top HUD
      this.hudRoof.textContent = `${snap.roundIndex + 1} / ${snap.totalRounds}`;
      this.hudScore.textContent = String(snap.score);
      this.hudChain.textContent = `×${snap.chain}`;
      this.hudFuses.textContent = snap.lives > 0 ? '⚡'.repeat(snap.lives) : '---';

      if (snap.timeLimit > 0) {
        this.stabilityPill.classList.add('active');
        const pct = Math.max(0, Math.min(100, (snap.timeRemaining / snap.timeLimit) * 100));
        this.stabilityFill.style.width = `${pct}%`;
        this.stabilityFill.classList.toggle('danger', snap.timeRemaining <= 15);
        this.hudTimer.textContent = `${Math.ceil(snap.timeRemaining)}s`;
      } else {
        this.stabilityPill.classList.remove('active');
      }

      this.consoleArrayTag.textContent = `${snap.rows} × ${snap.cols}`;
      this.updateSplitPreview(snap.split);

      // Switch console view
      this.sliceView.classList.toggle('active', snap.phase === 'slice');
      this.combineView.classList.toggle('active', snap.phase === 'combine');
      this.surgeView.classList.toggle('active', snap.phase === 'surge');

      if (snap.phase === 'slice') {
        this.consoleTitle.textContent = 'Laser Slicer';
      } else if (snap.phase === 'combine') {
        this.consoleTitle.textContent = 'Combiner Box';
        if (phaseChanged) {
          this.resetCombinerInputs(snap.split);
        }
      } else if (snap.phase === 'surge') {
        this.consoleTitle.textContent = 'Power Surge';
      }

      if (snap.screen === 'gameover') {
        const won = snap.roofsPowered >= snap.totalRounds;
        this.summaryKicker.textContent = won ? 'ALL BLUEPRINTS ENERGIZED' : 'GRID FUSES TRIPPED';
        this.summaryTitle.innerHTML = won ? 'SHIFT <span>COMPLETE</span>' : 'GRID <span>OFFLINE</span>';
        this.sumScore.textContent = String(snap.score);
        this.sumBest.textContent = String(snap.bestScore);
        this.sumRoofs.textContent = `${snap.roofsPowered} / ${snap.totalRounds}`;
        this.sumChain.textContent = `×${snap.bestChain}`;
      }
    });

    gameEvents.on('combiner:feedback', ({ aOk, bOk, totalOk, hint, isError }) => {
      this.lockedCorrect.a = aOk;
      this.lockedCorrect.b = bOk;
      this.lockedCorrect.total = totalOk;

      this.applySlotStatus('a', aOk, isError && !aOk);
      this.applySlotStatus('b', bOk, isError && !bOk);
      this.applySlotStatus('total', totalOk, isError && !totalOk);

      this.hintBar.textContent = hint;
      this.hintBar.classList.toggle('error', isError);

      // Focus the first incorrect slot automatically so the player can retype right away
      if (isError) {
        if (!aOk) {
          this.inputs.a = '';
          this.setActiveSlot('a');
        } else if (!bOk) {
          this.inputs.b = '';
          this.setActiveSlot('b');
        } else if (!totalOk) {
          this.inputs.total = '';
          this.setActiveSlot('total');
        }
        this.renderInputs();
      }
    });

    gameEvents.on('surge:complete', (summary: SurgeSummary) => {
      this.surgePoints.textContent = `+${summary.pointsEarned} PTS`;
      const parts = [
        summary.equationText,
        `${summary.precisionLabel}`,
        `CHAIN ×${summary.chainMultiplier}${summary.speedBonus > 0 ? ` · SPEED +${summary.speedBonus}` : ''}`,
      ];
      this.surgeDetail.innerHTML = parts.join('<br>');
      this.btnNextRoof.textContent = summary.isFinalRoof ? 'VIEW SUMMARY →' : 'NEXT ROOF →';
    });
  }

  private updateSplitPreview(split: SplitConfig): void {
    this.previewA.textContent = `${split.aRows} × ${split.aCols}`;
    this.previewB.textContent = `${split.bRows} × ${split.bCols}`;
    this.precisionBanner.textContent = split.precisionLabel;
    this.precisionBanner.classList.toggle('bonus', split.isFriendly);
    this.btnRotateCut.textContent = split.orientation === 'vertical' ? 'VERTICAL' : 'HORIZONTAL';
  }

  private resetCombinerInputs(split: SplitConfig): void {
    this.inputs = { a: '', b: '', total: '' };
    this.lockedCorrect = { a: false, b: false, total: false };
    this.exprA.textContent = `${split.aRows} × ${split.aCols}`;
    this.exprB.textContent = `${split.bRows} × ${split.bCols}`;
    this.exprTotal.textContent = `A + B`;
    this.hintBar.textContent = 'Solve Sub-Array A, Sub-Array B, then add them!';
    this.hintBar.classList.remove('error');

    (['a', 'b', 'total'] as SlotId[]).forEach((s) => {
      this.slotEls[s].classList.remove('correct', 'wrong');
    });
    this.setActiveSlot('a');
    this.renderInputs();
  }

  private setActiveSlot(slot: SlotId): void {
    this.activeSlot = slot;
    (['a', 'b', 'total'] as SlotId[]).forEach((s) => {
      this.slotEls[s].classList.toggle('active', s === slot);
    });
    gameEvents.emit('ui:select-slot', slot);
  }

  private cycleSlot(): void {
    const order: SlotId[] = ['a', 'b', 'total'];
    const idx = order.indexOf(this.activeSlot);
    this.setActiveSlot(order[(idx + 1) % order.length]);
  }

  private handlePadKey(key: string): void {
    audioManager.playSfx('tap');
    const slot = this.activeSlot;
    if (this.lockedCorrect[slot]) {
      // Auto-advance if current slot is already locked correct
      if (!this.lockedCorrect.a) this.setActiveSlot('a');
      else if (!this.lockedCorrect.b) this.setActiveSlot('b');
      else if (!this.lockedCorrect.total) this.setActiveSlot('total');
      return;
    }

    this.slotEls[slot].classList.remove('wrong');
    if (key === 'clear') {
      this.inputs[slot] = '';
    } else if (key === 'back') {
      this.inputs[slot] = this.inputs[slot].slice(0, -1);
    } else if (this.inputs[slot].length < 3) {
      this.inputs[slot] += key;
    }

    this.renderInputs();
  }

  private renderInputs(): void {
    (['a', 'b', 'total'] as SlotId[]).forEach((s) => {
      this.valEls[s].textContent = this.inputs[s].length > 0 ? this.inputs[s] : '?';
    });
    const aDisplay = this.inputs.a.length > 0 ? this.inputs.a : 'A';
    const bDisplay = this.inputs.b.length > 0 ? this.inputs.b : 'B';
    this.exprTotal.textContent = `${aDisplay} + ${bDisplay}`;
  }

  private submitOrAdvance(): void {
    // If the user hits Enter/Energize while only slot A or B is filled, advance smoothly to the next empty slot!
    if (this.inputs.a === '') {
      this.setActiveSlot('a');
      this.hintBar.textContent = 'Enter the product for Sub-Array A first!';
      this.hintBar.classList.add('error');
      return;
    }
    if (this.activeSlot === 'a' && this.inputs.b === '') {
      this.setActiveSlot('b');
      return;
    }
    if (this.inputs.b === '') {
      this.setActiveSlot('b');
      this.hintBar.textContent = 'Now enter the product for Sub-Array B!';
      this.hintBar.classList.add('error');
      return;
    }
    if (this.activeSlot === 'b' && this.inputs.total === '') {
      this.setActiveSlot('total');
      return;
    }
    if (this.inputs.total === '') {
      this.setActiveSlot('total');
      this.hintBar.textContent = 'Add Sub-Array A + Sub-Array B for the total output!';
      this.hintBar.classList.add('error');
      return;
    }

    gameEvents.emit('ui:submit-combiner', {
      a: parseInt(this.inputs.a, 10),
      b: parseInt(this.inputs.b, 10),
      total: parseInt(this.inputs.total, 10),
    });
  }

  private applySlotStatus(slot: SlotId, isCorrect: boolean, isWrong: boolean): void {
    const el = this.slotEls[slot];
    el.classList.toggle('correct', isCorrect);
    el.classList.remove('wrong');
    if (isWrong) {
      // Force reflow so shake animation replays
      void el.offsetWidth;
      el.classList.add('wrong');
    }
  }
}
