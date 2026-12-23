import { BrushMode, Commission } from './types';
import {
  CURATED_COMMISSIONS,
  GLASS_COLORS,
  formatDecimal,
  formatEquationSummary,
} from './commissions';

export interface UIHandlers {
  onStart: () => void;
  onSelectTool: (mode: BrushMode) => void;
  onSelectColor: (colorId: string) => void;
  onCheckWindow: () => void;
  onClearBoard: () => void;
  onNextCommission: () => void;
  onToggleMute: () => void;
  onToggleGuide: () => void;
}

export class WorkshopUI {
  private handlers: UIHandlers;

  private titleOverlay = document.getElementById('title-overlay')!;
  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private hudWindow = document.getElementById('hud-window')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudGifts = document.getElementById('hud-gifts')!;
  private hudTier = document.getElementById('hud-tier')!;
  private muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

  private patronName = document.getElementById('patron-name')!;
  private patronNote = document.getElementById('patron-note')!;
  private orderMath = document.getElementById('order-math')!;
  private guideToggle = document.getElementById('guide-toggle') as HTMLButtonElement;
  private readoutValues = document.getElementById('readout-values')!;
  private readoutFrac = document.getElementById('readout-frac')!;
  private readoutDec = document.getElementById('readout-dec')!;
  private readoutBreakdown = document.getElementById('readout-breakdown')!;
  private feedbackBox = document.getElementById('feedback-box')!;

  private paletteGrid = document.getElementById('palette-grid')!;
  private checkBtn = document.getElementById('check-btn') as HTMLButtonElement;
  private clearBtn = document.getElementById('clear-btn') as HTMLButtonElement;

  private winBanner = document.getElementById('win-banner')!;
  private winTitle = document.getElementById('win-title')!;
  private winSub = document.getElementById('win-sub')!;
  private nextBtn = document.getElementById('next-commission-btn') as HTMLButtonElement;

  private toolButtons: HTMLButtonElement[] = [];
  private swatchButtons = new Map<string, HTMLButtonElement>();
  private guideEnabled = true;

  constructor(handlers: UIHandlers) {
    this.handlers = handlers;
    this.buildPalette();
    this.bindEvents();
  }

  private buildPalette(): void {
    this.paletteGrid.innerHTML = '';
    this.swatchButtons.clear();

    for (const color of GLASS_COLORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      btn.dataset.colorId = color.id;
      btn.title = color.rare ? `${color.name} (Rare Townsperson Gift)` : color.name;
      btn.style.background = `linear-gradient(160deg, ${color.cssTop}, ${color.cssBottom})`;
      btn.textContent = color.shortName;
      btn.addEventListener('click', () => {
        if (btn.classList.contains('locked')) return;
        this.handlers.onSelectColor(color.id);
      });
      this.paletteGrid.appendChild(btn);
      this.swatchButtons.set(color.id, btn);
    }
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => this.handlers.onStart());
    this.checkBtn.addEventListener('click', () => this.handlers.onCheckWindow());
    this.clearBtn.addEventListener('click', () => this.handlers.onClearBoard());
    this.nextBtn.addEventListener('click', () => this.handlers.onNextCommission());
    this.muteBtn.addEventListener('click', () => this.handlers.onToggleMute());
    this.guideToggle.addEventListener('click', () => this.handlers.onToggleGuide());

    this.toolButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.tool-btn[data-tool]')
    );
    for (const btn of this.toolButtons) {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.tool as BrushMode;
        if (mode) this.handlers.onSelectTool(mode);
      });
    }
  }

  public setReadyToStart(): void {
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'Enter Workshop';
  }

  public hideTitle(): void {
    this.titleOverlay.classList.add('hidden');
    document.getElementById('ui-root')?.classList.remove('title-hidden');
  }

  public setMuted(muted: boolean): void {
    this.muteBtn.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
  }

  public setGuideEnabled(enabled: boolean): void {
    this.guideEnabled = enabled;
    this.guideToggle.textContent = enabled ? 'Guide: ON' : 'Guide: OFF';
    this.readoutValues.style.visibility = enabled ? 'visible' : 'hidden';
    this.readoutBreakdown.style.visibility = enabled ? 'visible' : 'hidden';
  }

  public setActiveTool(mode: BrushMode): void {
    for (const btn of this.toolButtons) {
      btn.classList.toggle('active', btn.dataset.tool === mode);
    }
  }

  public setPaletteState(selectedId: string, unlockedRareIds: string[]): void {
    const unlockedSet = new Set(unlockedRareIds);
    for (const color of GLASS_COLORS) {
      const btn = this.swatchButtons.get(color.id);
      if (!btn) continue;
      const isLocked = Boolean(color.rare && !unlockedSet.has(color.id));
      btn.classList.toggle('locked', isLocked);
      btn.classList.toggle('selected', color.id === selectedId);
    }
    const totalRare = GLASS_COLORS.filter((c) => c.rare).length;
    this.hudGifts.textContent = `${unlockedRareIds.length} / ${totalRare}`;
  }

  public setCommission(commission: Commission, commissionIndex: number, score: number): void {
    const totalCurated = CURATED_COMMISSIONS.length;
    this.hudWindow.textContent =
      commissionIndex < totalCurated
        ? `${commissionIndex + 1} / ${totalCurated}`
        : `#${commissionIndex + 1}`;
    this.hudScore.textContent = String(score);
    this.hudTier.textContent = commission.tier;
    this.patronName.textContent = commission.patron;
    this.patronNote.textContent = commission.note;

    // Render clean stacked fractions & decimals
    this.orderMath.innerHTML = '';
    commission.terms.forEach((term, idx) => {
      if (idx > 0) {
        const op = document.createElement('span');
        op.className = 'math-op';
        op.textContent = '+';
        this.orderMath.appendChild(op);
      }
      if (term.kind === 'decimal') {
        const span = document.createElement('span');
        span.textContent = term.text ?? '0.0';
        this.orderMath.appendChild(span);
      } else {
        const frac = document.createElement('span');
        frac.className = 'frac';
        const num = document.createElement('span');
        num.className = 'num';
        num.textContent = String(term.num ?? 0);
        const den = document.createElement('span');
        den.className = 'den';
        den.textContent = String(term.den ?? 100);
        frac.appendChild(num);
        frac.appendChild(den);
        this.orderMath.appendChild(frac);
      }
    });

    this.hideWinBanner();
    this.checkBtn.disabled = false;
    this.clearBtn.disabled = false;
    this.setFeedback('Paint full tenths strips or single hundredths panes, then check your window.', 'neutral');
  }

  public updatePaintedReadout(paintedHundredths: number): void {
    this.readoutFrac.textContent = `${paintedHundredths} / 100`;
    this.readoutDec.textContent = formatDecimal(paintedHundredths);
    const tenths = Math.floor(paintedHundredths / 10);
    const rem = paintedHundredths % 10;
    const tWord = tenths === 1 ? 'tenth' : 'tenths';
    const hWord = rem === 1 ? 'hundredth' : 'hundredths';
    this.readoutBreakdown.textContent = `${tenths} ${tWord}, ${rem} ${hWord}`;
    if (!this.guideEnabled) {
      this.readoutValues.style.visibility = 'hidden';
      this.readoutBreakdown.style.visibility = 'hidden';
    }
  }

  public updateScore(score: number): void {
    this.hudScore.textContent = String(score);
  }

  public setFeedback(message: string, tone: 'neutral' | 'warn' | 'success'): void {
    this.feedbackBox.textContent = message;
    this.feedbackBox.classList.remove('warn', 'success');
    if (tone === 'warn') this.feedbackBox.classList.add('warn');
    if (tone === 'success') this.feedbackBox.classList.add('success');
  }

  public showWinBanner(commission: Commission, giftUnlockedMsg?: string): void {
    const eq = formatEquationSummary(commission);
    this.winTitle.textContent = giftUnlockedMsg ? 'Radiant Match + Rare Glass Gift!' : 'Radiant Sunlight Match!';
    this.winSub.textContent = giftUnlockedMsg ? `${eq} — ${giftUnlockedMsg}` : `${eq} — Sunlight shines through!`;
    this.winBanner.classList.add('visible');
    this.checkBtn.disabled = true;
    this.clearBtn.disabled = true;
  }

  public hideWinBanner(): void {
    this.winBanner.classList.remove('visible');
  }
}
