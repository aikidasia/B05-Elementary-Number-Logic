import { computeTargetHundredths, formatHundredths, parseHundredths, SHIFTS, UPGRADE_SPECS } from '../jobs';
import type { StrutJob, TestOutcome, UpgradeLevels } from '../types';

export interface WorkbenchCallbacks {
  onStartNew: () => void;
  onContinue: () => void;
  onSubmitAnswer: (playerHundredths: number, targetHundredths: number) => void;
  onBuyUpgrade: (key: 'calibration' | 'clamps' | 'workbench') => void;
  onNextShift: () => void;
  onRestart: () => void;
  onToggleMute: () => boolean;
  onSfx: (name: 'snap' | 'annex' | 'click' | 'alert') => void;
}

interface RowVisualModel {
  rawStr: string;
  offset: number; // -1, 0, +1
  annexedZero: boolean;
  needsAnnex: boolean;
}

export class WorkbenchUI {
  private cb: WorkbenchCallbacks;

  private hudBar = document.getElementById('hud-bar')!;
  private hudShift = document.getElementById('hud-shift')!;
  private hudSpan = document.getElementById('hud-span')!;
  private hudCredits = document.getElementById('hud-credits')!;
  private hudHearts = document.getElementById('hud-hearts')!;
  private hazardBadge = document.getElementById('hazard-badge')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private wbWrap = document.getElementById('workbench-wrap')!;
  private wbPanel = document.getElementById('workbench-panel')!;
  private wbJobType = document.getElementById('wb-job-type')!;
  private wbJobExpr = document.getElementById('wb-job-expr')!;
  private wbThermalStrip = document.getElementById('wb-thermal-strip')!;
  private wbThermalLabel = document.getElementById('wb-thermal-label')!;
  private wbThermalDelta = document.getElementById('wb-thermal-delta')!;
  private rowAEl = document.getElementById('rail-row-a')!;
  private rowBEl = document.getElementById('rail-row-b')!;
  private rowAnsEl = document.getElementById('rail-row-ans')!;
  private wbHint = document.getElementById('wb-hint')!;
  private btnCutWeld = document.getElementById('btn-cut-weld') as HTMLButtonElement;
  private keypadEl = document.getElementById('wb-keypad')!;

  private resultBanner = document.getElementById('result-banner')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultDetail = document.getElementById('result-detail')!;

  private titleModal = document.getElementById('title-modal')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnContinue = document.getElementById('btn-continue') as HTMLButtonElement;

  private shopModal = document.getElementById('shop-modal')!;
  private shopShiftTag = document.getElementById('shop-shift-tag')!;
  private shopCredits = document.getElementById('shop-credits')!;
  private shopNextPreview = document.getElementById('shop-next-preview')!;
  private upgradeGrid = document.getElementById('upgrade-grid')!;
  private btnNextShift = document.getElementById('btn-next-shift') as HTMLButtonElement;

  private reportModal = document.getElementById('report-modal')!;
  private reportTag = document.getElementById('report-tag')!;
  private reportTitle = document.getElementById('report-title')!;
  private reportSub = document.getElementById('report-sub')!;
  private repScore = document.getElementById('rep-score')!;
  private repPerfect = document.getElementById('rep-perfect')!;
  private repBest = document.getElementById('rep-best')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  // Active workbench job state
  private currentJob: StrutJob | null = null;
  private rowA: RowVisualModel = { rawStr: '0.0', offset: 0, annexedZero: false, needsAnnex: false };
  private rowB: RowVisualModel = { rawStr: '0.0', offset: 0, annexedZero: false, needsAnnex: false };
  private appliedThermalDelta = 0;
  private answerDigits: [string, string, string, string] = ['', '', '', '']; // [tens, ones, tenths, hundredths]
  private activeSlot = 1; // default to ones or tens
  private inputLocked = false;
  private jitterTimer: number | null = null;
  private jittering = false;
  private clampsLevel = 0;

  constructor(cb: WorkbenchCallbacks) {
    this.cb = cb;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.cb.onSfx('click');
      this.cb.onStartNew();
    });

    this.btnContinue.addEventListener('click', () => {
      this.cb.onSfx('click');
      this.cb.onContinue();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.updateMuteLabel(muted);
    });

    this.btnCutWeld.addEventListener('click', () => {
      this.trySubmit();
    });

    this.btnNextShift.addEventListener('click', () => {
      this.cb.onSfx('click');
      this.cb.onNextShift();
    });

    this.btnRestart.addEventListener('click', () => {
      this.cb.onSfx('click');
      this.cb.onRestart();
    });

    this.keypadEl.addEventListener('click', (e) => {
      if (this.inputLocked) return;
      const btn = (e.target as HTMLElement).closest('button[data-key]') as HTMLButtonElement | null;
      if (!btn) return;
      const key = btn.dataset.key!;
      this.handleDigitInput(key);
    });

    window.addEventListener('keydown', (e) => {
      if (this.inputLocked || this.wbWrap.classList.contains('hidden')) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        this.handleDigitInput(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        this.handleDigitInput('BACK');
      } else if (e.key === 'Delete' || e.key === 'Escape') {
        e.preventDefault();
        this.handleDigitInput('CLEAR');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.activeSlot = Math.max(0, this.activeSlot - 1);
        this.renderAnswerRow();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.activeSlot = Math.min(3, this.activeSlot + 1);
        this.renderAnswerRow();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!this.btnCutWeld.disabled) this.trySubmit();
      }
    });
  }

  public updateMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  public showTitle(canContinue: boolean, savedShiftNumber: number): void {
    this.titleModal.classList.remove('hidden');
    this.shopModal.classList.add('hidden');
    this.reportModal.classList.add('hidden');
    this.hudBar.classList.add('hidden');
    this.wbWrap.classList.add('hidden');
    this.resultBanner.classList.add('hidden');

    if (canContinue && savedShiftNumber > 1) {
      this.btnContinue.textContent = `CONTINUE SHIFT ${savedShiftNumber}`;
      this.btnContinue.classList.remove('hidden');
    } else {
      this.btnContinue.classList.add('hidden');
    }
  }

  public updateHud(shiftNum: number, spanNum: number, credits: number, lives: number, hazardLabel: string | null): void {
    this.hudBar.classList.remove('hidden');
    this.hudShift.textContent = `${shiftNum} / ${SHIFTS.length}`;
    this.hudSpan.textContent = `${spanNum} / 3`;
    this.hudCredits.textContent = `${credits} ¢`;

    const pips = this.hudHearts.querySelectorAll('.heart-pip');
    pips.forEach((pip, idx) => {
      pip.classList.toggle('lost', idx >= lives);
    });

    if (hazardLabel) {
      this.hazardBadge.textContent = hazardLabel;
      this.hazardBadge.classList.remove('hidden');
    } else {
      this.hazardBadge.classList.add('hidden');
    }
  }

  public loadJob(job: StrutJob, upgrades: UpgradeLevels): void {
    this.currentJob = job;
    this.clampsLevel = upgrades.clamps;
    this.appliedThermalDelta = 0;
    this.inputLocked = false;
    this.jittering = false;

    this.titleModal.classList.add('hidden');
    this.shopModal.classList.add('hidden');
    this.reportModal.classList.add('hidden');
    this.resultBanner.classList.add('hidden');
    this.wbWrap.classList.remove('hidden');

    // Automated Clamps Lv 2 auto-clamps Row A; Lv 3 auto-clamps both rows
    const offsetA = upgrades.clamps >= 2 ? 0 : job.initOffsetA;
    const offsetB = upgrades.clamps >= 3 ? 0 : job.initOffsetB;

    this.rowA = {
      rawStr: job.termAStr,
      offset: offsetA,
      annexedZero: false,
      needsAnnex: this.hasOneDecimalDigit(job.termAStr),
    };
    this.rowB = {
      rawStr: job.termBStr,
      offset: offsetB,
      annexedZero: false,
      needsAnnex: this.hasOneDecimalDigit(job.termBStr),
    };

    this.answerDigits = ['', '', '', ''];
    const targetVal = computeTargetHundredths(job, 0);
    this.activeSlot = targetVal >= 1000 ? 0 : 1;

    this.wbThermalStrip.classList.add('hidden');
    this.renderJobHeader();
    this.renderRailRows();
    this.renderAnswerRow();
    this.updateActionState();
  }

  public applyThermalShift(deltaHundredths: number, tempLabel: string): void {
    if (!this.currentJob) return;
    this.appliedThermalDelta = deltaHundredths;
    const baseA = parseHundredths(this.currentJob.termAStr);
    const shiftedA = baseA + deltaHundredths;
    this.rowA.rawStr = formatHundredths(shiftedA, !this.hasOneDecimalDigit(formatHundredths(shiftedA, false)));
    this.rowA.needsAnnex = this.hasOneDecimalDigit(this.rowA.rawStr);
    if (!this.rowA.needsAnnex) this.rowA.annexedZero = false;

    const sign = deltaHundredths >= 0 ? '+' : '-';
    const meters = (Math.abs(deltaHundredths) / 100).toFixed(2);
    this.wbThermalLabel.textContent = `THERMAL DRIFT (${tempLabel})`;
    this.wbThermalDelta.textContent = `STRUT A ${sign}${meters} m`;
    this.wbThermalStrip.classList.remove('hidden');

    this.cb.onSfx('alert');
    this.renderJobHeader();
    this.renderRailRows();
    this.updateActionState();
  }

  public triggerVibrationShock(damping: number): void {
    if (this.inputLocked || this.wbWrap.classList.contains('hidden')) return;
    const durationMs = Math.round(1100 * (1 - damping * 0.85));
    if (durationMs < 160) return;

    this.wbPanel.classList.add('shaking');
    this.jittering = true;
    this.renderAnswerRow();

    if (this.jitterTimer !== null) window.clearTimeout(this.jitterTimer);
    this.jitterTimer = window.setTimeout(() => {
      this.wbPanel.classList.remove('shaking');
      this.jittering = false;
      this.renderAnswerRow();
    }, durationMs);
  }

  public setInputLocked(locked: boolean): void {
    this.inputLocked = locked;
    this.btnCutWeld.disabled = locked || !this.canSubmit();
  }

  public showResultBanner(outcome: TestOutcome): void {
    this.resultBanner.classList.remove('hidden');
    this.resultBanner.classList.toggle('fail', !outcome.passed);

    const pStr = outcome.playerMeters.toFixed(2);
    const tStr = outcome.targetMeters.toFixed(2);
    const diff = Math.abs(outcome.diffMeters).toFixed(2);

    if (outcome.passed) {
      this.resultTitle.textContent = outcome.perfect
        ? `PERFECT WELD! +${outcome.earnedCredits} ¢`
        : `WITHIN TOLERANCE! +${outcome.earnedCredits} ¢`;
      this.resultTitle.style.color = '#38E58C';
      this.resultDetail.textContent = `CUT: ${pStr} m · TARGET: ${tStr} m — TEST TRUCK CROSSED CLEANLY`;
    } else {
      const kind = outcome.diffMeters < 0 ? `SHORT BY ${diff} m (GAP)` : `OVER BY ${diff} m (BUCKLE)`;
      this.resultTitle.textContent = 'SPAN TEST FAILED';
      this.resultTitle.style.color = '#FF5757';
      this.resultDetail.textContent = `YOUR CUT: ${pStr} m · TARGET: ${tStr} m · ${kind}`;
    }
  }

  public hideResultBanner(): void {
    this.resultBanner.classList.add('hidden');
  }

  public showShop(completedShiftNum: number, credits: number, upgrades: UpgradeLevels, nextShiftSummary: string): void {
    this.wbWrap.classList.add('hidden');
    this.resultBanner.classList.add('hidden');
    this.shopModal.classList.remove('hidden');

    this.shopShiftTag.textContent = `SHIFT ${completedShiftNum} COMPLETE`;
    this.shopCredits.textContent = `${credits} ¢`;
    this.shopNextPreview.textContent = `Next Shift: ${nextShiftSummary}`;

    this.upgradeGrid.innerHTML = '';
    for (const spec of UPGRADE_SPECS) {
      const lvl = upgrades[spec.key];
      const maxed = lvl >= 3;
      const cost = maxed ? 0 : spec.costs[lvl];
      const canAfford = !maxed && credits >= cost;

      const card = document.createElement('div');
      card.className = 'upg-item';

      const pipsHtml = [0, 1, 2]
        .map((i) => `<div class="upg-pip ${i < lvl ? 'filled' : ''}"></div>`)
        .join('');

      card.innerHTML = `
        <div>
          <div class="upg-name">${spec.name}</div>
          <div class="upg-desc">${spec.description}</div>
          <div style="margin-top:6px;font-family:var(--font-mono);font-size:12px;color:#fff;">
            Current: <strong style="color:var(--yellow);">${spec.levelLabels[lvl]}</strong>
          </div>
          <div class="upg-pips">${pipsHtml}</div>
        </div>
        <button class="upg-buy-btn" type="button" ${canAfford ? '' : 'disabled'}>
          ${maxed ? 'MAXED' : `UPGRADE · ${cost} ¢`}
        </button>
      `;

      const buyBtn = card.querySelector('button')!;
      buyBtn.addEventListener('click', () => {
        if (!canAfford) return;
        this.cb.onSfx('snap');
        this.cb.onBuyUpgrade(spec.key);
      });

      this.upgradeGrid.appendChild(card);
    }
  }

  public showReport(victory: boolean, score: number, perfectWelds: number, bestScore: number): void {
    this.wbWrap.classList.add('hidden');
    this.shopModal.classList.add('hidden');
    this.resultBanner.classList.add('hidden');
    this.reportModal.classList.remove('hidden');

    this.reportTag.textContent = victory ? 'CONTRACT COMPLETE' : 'STRUCTURAL REVIEW';
    this.reportTitle.innerHTML = victory
      ? 'BRIDGE <span>CERTIFIED</span>'
      : 'SPAN <span>CONDEMNED</span>';
    this.reportSub.textContent = victory
      ? 'All 5 engineering shifts passed load testing with precision steel fabrication!'
      : 'Too many misaligned joints damaged the bridge truss. Recalibrate and run a fresh shift!';

    this.repScore.textContent = String(score);
    this.repPerfect.textContent = String(perfectWelds);
    this.repBest.textContent = String(bestScore);
  }

  /** Helper for deterministic verification */
  public debugAlignAndSolve(): void {
    if (!this.currentJob || this.inputLocked) return;
    this.rowA.offset = 0;
    this.rowB.offset = 0;
    if (this.rowA.needsAnnex) this.rowA.annexedZero = true;
    if (this.rowB.needsAnnex) this.rowB.annexedZero = true;

    const target = computeTargetHundredths(this.currentJob, this.appliedThermalDelta);
    const formatted = formatHundredths(target, true);
    const [whole, frac] = formatted.split('.');
    const tens = whole.length > 1 ? whole[0] : '';
    const ones = whole.length > 1 ? whole[1] : whole[0];
    this.answerDigits = [tens, ones, frac[0], frac[1]];
    this.renderRailRows();
    this.renderAnswerRow();
    this.updateActionState();
    this.trySubmit();
  }

  private hasOneDecimalDigit(str: string): boolean {
    const parts = str.split('.');
    return parts.length === 2 && parts[1].length === 1;
  }

  private renderJobHeader(): void {
    if (!this.currentJob) return;
    const isAdd = this.currentJob.op === '+';
    this.wbJobType.textContent = isAdd ? 'COMBINE STRUTS (+)' : 'CUT FROM STOCK (−)';
    const opSym = isAdd ? '+' : '−';
    this.wbJobExpr.textContent = `${this.rowA.rawStr} m ${opSym} ${this.rowB.rawStr} m`;
  }

  private buildColumnsForRow(row: RowVisualModel): {
    cells: [string, string, string, string];
    dotAligned: boolean;
    annexIndex: number;
  } {
    const [whole = '0', frac = ''] = row.rawStr.split('.');
    const tens = whole.length >= 2 ? whole[whole.length - 2] : '';
    const ones = whole.length >= 1 ? whole[whole.length - 1] : '0';
    const tenths = frac.length >= 1 ? frac[0] : '0';
    const hund = frac.length >= 2 ? frac[1] : row.annexedZero ? '0' : '';

    return {
      cells: [tens, ones, tenths, hund],
      dotAligned: row.offset === 0,
      annexIndex: row.offset === 0 && row.needsAnnex && !row.annexedZero ? 3 : -1,
    };
  }

  private renderRailRows(): void {
    if (!this.currentJob) return;
    this.renderSingleRow(this.rowAEl, this.rowA, '', 'A');
    this.renderSingleRow(this.rowBEl, this.rowB, this.currentJob.op === '+' ? '+' : '−', 'B');
  }

  private renderSingleRow(container: HTMLElement, row: RowVisualModel, opChar: string, which: 'A' | 'B'): void {
    const { cells, dotAligned, annexIndex } = this.buildColumnsForRow(row);
    const stateCls = dotAligned ? 'aligned' : 'misaligned';
    const shiftPx = row.offset * 18;
    const shiftStyle = shiftPx !== 0 ? `style="transform: translateX(${shiftPx}px);"` : '';

    const makeDigitCell = (idx: number): string => {
      if (idx === annexIndex) {
        return `<div class="digit-slot"><button class="annex-btn" data-annex="${which}" type="button">+0</button></div>`;
      }
      const ch = cells[idx];
      if (!ch) {
        return `<div class="digit-slot empty-slot" ${shiftStyle}>·</div>`;
      }
      const isAnnexed = dotAligned && idx === 3 && row.annexedZero;
      return `<div class="digit-slot ${stateCls} ${isAnnexed ? 'annexed-zero' : ''}" ${shiftStyle}>${ch}</div>`;
    };

    let controlsHtml = '';
    if (dotAligned) {
      controlsHtml = `<div class="locked-badge">LOCKED</div>`;
    } else if (this.clampsLevel >= 1) {
      controlsHtml = `<button class="nudge-btn snap-ready" data-snap="${which}" type="button">SNAP</button>`;
    } else {
      controlsHtml = `
        <button class="nudge-btn" data-nudge="${which}:-1" type="button" aria-label="Slide Left">◀</button>
        <button class="nudge-btn" data-nudge="${which}:1" type="button" aria-label="Slide Right">▶</button>
      `;
    }

    container.innerHTML = `
      <div class="op-cell">${opChar}</div>
      ${makeDigitCell(0)}
      ${makeDigitCell(1)}
      <div class="digit-slot dot-rail ${dotAligned ? '' : 'off-rail'}" ${shiftStyle}>.</div>
      ${makeDigitCell(2)}
      ${makeDigitCell(3)}
      <div class="row-controls">${controlsHtml}</div>
    `;

    // Wire row buttons
    container.querySelectorAll('[data-nudge]').forEach((el) => {
      el.addEventListener('click', () => {
        if (this.inputLocked) return;
        const [r, dirStr] = (el as HTMLElement).dataset.nudge!.split(':');
        const target = r === 'A' ? this.rowA : this.rowB;
        target.offset = Math.max(-1, Math.min(1, target.offset + parseInt(dirStr, 10)));
        this.cb.onSfx(target.offset === 0 ? 'snap' : 'click');
        this.renderRailRows();
        this.updateActionState();
      });
    });

    container.querySelectorAll('[data-snap]').forEach((el) => {
      el.addEventListener('click', () => {
        if (this.inputLocked) return;
        const r = (el as HTMLElement).dataset.snap!;
        const target = r === 'A' ? this.rowA : this.rowB;
        target.offset = 0;
        this.cb.onSfx('snap');
        this.renderRailRows();
        this.updateActionState();
      });
    });

    container.querySelectorAll('[data-annex]').forEach((el) => {
      el.addEventListener('click', () => {
        if (this.inputLocked) return;
        const r = (el as HTMLElement).dataset.annex!;
        const target = r === 'A' ? this.rowA : this.rowB;
        target.annexedZero = true;
        this.cb.onSfx('annex');
        this.renderRailRows();
        this.updateActionState();
      });
    });
  }

  private renderAnswerRow(): void {
    const slotHtml = (idx: number): string => {
      const active = this.activeSlot === idx ? 'active' : '';
      const jit = this.jittering && this.answerDigits[idx] !== '' ? 'jitter' : '';
      let display = this.answerDigits[idx];
      if (this.jittering && display !== '') {
        display = String((parseInt(display, 10) + Math.floor(Math.random() * 5) + 1) % 10);
      }
      return `<button class="answer-slot ${active} ${jit}" data-slot="${idx}" type="button">${display}</button>`;
    };

    this.rowAnsEl.innerHTML = `
      <div class="op-cell">=</div>
      ${slotHtml(0)}
      ${slotHtml(1)}
      <div class="digit-slot dot-rail">.</div>
      ${slotHtml(2)}
      ${slotHtml(3)}
      <div style="text-align:center;font-family:var(--font-mono);font-size:13px;color:var(--steel-light);">meters</div>
    `;

    this.rowAnsEl.querySelectorAll('[data-slot]').forEach((el) => {
      el.addEventListener('click', () => {
        if (this.inputLocked) return;
        this.activeSlot = parseInt((el as HTMLElement).dataset.slot!, 10);
        this.cb.onSfx('click');
        this.renderAnswerRow();
      });
    });
  }

  private handleDigitInput(key: string): void {
    if (key === 'CLEAR') {
      this.answerDigits = ['', '', '', ''];
      this.activeSlot = 0;
      this.cb.onSfx('click');
    } else if (key === 'BACK') {
      if (this.answerDigits[this.activeSlot] !== '') {
        this.answerDigits[this.activeSlot] = '';
      } else if (this.activeSlot > 0) {
        this.activeSlot--;
        this.answerDigits[this.activeSlot] = '';
      }
      this.cb.onSfx('click');
    } else {
      this.answerDigits[this.activeSlot] = key;
      if (this.activeSlot < 3) this.activeSlot++;
      this.cb.onSfx('click');
    }
    this.renderAnswerRow();
    this.updateActionState();
  }

  private canSubmit(): boolean {
    if (!this.currentJob) return false;
    const aligned = this.rowA.offset === 0 && this.rowB.offset === 0;
    const hasAnswer = this.answerDigits[1] !== '' && this.answerDigits[2] !== '' && this.answerDigits[3] !== '';
    return aligned && hasAnswer;
  }

  private updateActionState(): void {
    const aligned = this.rowA.offset === 0 && this.rowB.offset === 0;
    const needsAnnex =
      (this.rowA.offset === 0 && this.rowA.needsAnnex && !this.rowA.annexedZero) ||
      (this.rowB.offset === 0 && this.rowB.needsAnnex && !this.rowB.annexedZero);

    if (!aligned) {
      this.wbHint.innerHTML = 'Step 1: Slide <strong>◀ / ▶</strong> to snap decimal points onto the yellow rail.';
    } else if (needsAnnex) {
      this.wbHint.innerHTML = 'Step 2: Tap <strong>+0</strong> to annex the trailing zero, then enter your cut.';
    } else if (!this.canSubmit()) {
      this.wbHint.innerHTML = 'Step 3: Enter ones, tenths & hundredths, then press <strong>CUT &amp; WELD</strong>.';
    } else {
      this.wbHint.innerHTML = 'Rail locked &amp; length computed. Ready to <strong>CUT &amp; WELD</strong>!';
    }

    this.btnCutWeld.disabled = this.inputLocked || !this.canSubmit();
  }

  private trySubmit(): void {
    if (!this.currentJob || this.inputLocked || !this.canSubmit()) return;
    const tens = this.answerDigits[0] === '' ? 0 : parseInt(this.answerDigits[0], 10);
    const ones = parseInt(this.answerDigits[1] || '0', 10);
    const tenths = parseInt(this.answerDigits[2] || '0', 10);
    const hund = parseInt(this.answerDigits[3] || '0', 10);
    const playerHundredths = tens * 1000 + ones * 100 + tenths * 10 + hund;
    const targetHundredths = computeTargetHundredths(this.currentJob, this.appliedThermalDelta);

    this.cb.onSubmitAnswer(playerHundredths, targetHundredths);
  }
}
