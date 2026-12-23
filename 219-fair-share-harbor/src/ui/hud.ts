import type { PaintJobId, RoundConfig, RoundEvaluation, SaveData } from '../types';
import {
  PAINT_JOBS,
  PIER_TIERS,
  SEABIRD_LUCKY_BONUS,
  SEABIRD_TREAT_COST,
} from '../data/harborData';

export interface HudCallbacks {
  onStart: () => void;
  onSetSail: () => void;
  onResetRound: () => void;
  onBatchChange: (size: number) => void;
  onToggleMute: () => boolean;
  onOpenShop: () => void;
  onCloseShop: () => void;
  onBuyOrEquipPaint: (id: PaintJobId) => void;
  onBuyPier: (tier: number) => void;
  onFeedSeabirds: () => void;
  onFeedbackPrimary: (wasSuccess: boolean) => void;
}

export class HarborHud {
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private roundBadge = document.getElementById('round-badge')!;
  private missionTitle = document.getElementById('mission-title')!;
  private missionSub = document.getElementById('mission-sub')!;
  private coinCount = document.getElementById('coin-count')!;
  private shopCoinCount = document.getElementById('shop-coin-count')!;
  private luckyPill = document.getElementById('lucky-pill')!;
  private toastBanner = document.getElementById('toast-banner')!;

  private titleOverlay = document.getElementById('title-overlay')!;
  private titleHint = document.getElementById('title-hint')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnShop = document.getElementById('btn-shop') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnSail = document.getElementById('btn-sail') as HTMLButtonElement;

  private feedbackOverlay = document.getElementById('feedback-overlay')!;
  private feedbackBadge = document.getElementById('feedback-badge')!;
  private feedbackTitle = document.getElementById('feedback-title')!;
  private feedbackEquation = document.getElementById('feedback-equation')!;
  private feedbackBody = document.getElementById('feedback-body')!;
  private btnFeedbackPrimary = document.getElementById('btn-feedback-primary') as HTMLButtonElement;

  private shopOverlay = document.getElementById('shop-overlay')!;
  private shopBody = document.getElementById('shop-body')!;
  private btnShopClose = document.getElementById('btn-shop-close') as HTMLButtonElement;

  private batchButtons: HTMLButtonElement[] = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.btn-batch')
  );

  private callbacks: HudCallbacks;
  private lastFeedbackSuccess = false;
  private toastTimer: number | null = null;
  private ready = false;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.btnStart.disabled = true;

    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (isTouch) {
      this.titleHint.textContent = 'Tap or drag barrels from the dock onto tugboats';
    }

    this.bindEvents();
  }

  public setReady(): void {
    this.ready = true;
    this.btnStart.disabled = false;
  }

  private bindEvents(): void {
    const startHandler = (e: Event) => {
      e.stopPropagation();
      if (!this.ready) return;
      this.callbacks.onStart();
    };

    this.btnStart.addEventListener('click', startHandler);
    this.titleOverlay.addEventListener('click', () => {
      if (this.ready) {
        this.callbacks.onStart();
      }
    });

    this.btnSail.addEventListener('click', () => this.callbacks.onSetSail());
    this.btnReset.addEventListener('click', () => this.callbacks.onResetRound());

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMuteLabel(muted);
    });

    this.btnShop.addEventListener('click', () => this.callbacks.onOpenShop());
    this.btnShopClose.addEventListener('click', () => this.callbacks.onCloseShop());
    this.shopOverlay.addEventListener('click', (e) => {
      if (e.target === this.shopOverlay) this.callbacks.onCloseShop();
    });

    this.btnFeedbackPrimary.addEventListener('click', () => {
      this.hideFeedback();
      this.callbacks.onFeedbackPrimary(this.lastFeedbackSuccess);
    });

    this.batchButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const size = Number(btn.dataset.batch || '1');
        this.setBatchActive(size);
        this.callbacks.onBatchChange(size);
      });
    });
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
  }

  public hideTitle(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
  }

  public setBatchActive(size: number): void {
    this.batchButtons.forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.batch) === size);
    });
  }

  public updateMission(round: RoundConfig): void {
    this.roundBadge.textContent = `ROUND ${round.roundNumber}`;
    if (round.mode === 'equal_groups') {
      this.missionTitle.textContent = `${round.totalBarrels} Barrels ÷ ${round.boatCount} Tugboats`;
      this.missionSub.textContent =
        'Load equal barrels on every boat. Park exact leftovers on Overflow Pier!';
    } else {
      this.missionTitle.textContent = `${round.totalBarrels} Barrels • Fill Boats of ${round.boatCapacity}`;
      this.missionSub.textContent = `Fill full boats of ${round.boatCapacity}. Leave extras empty & park leftovers on Overflow Pier!`;
    }
  }

  public updateCoins(coins: number, luckyBoostActive: boolean): void {
    this.coinCount.textContent = String(coins);
    this.shopCoinCount.textContent = String(coins);
    this.luckyPill.classList.toggle('visible', luckyBoostActive);
  }

  public setControlsEnabled(enabled: boolean): void {
    this.btnSail.disabled = !enabled;
    this.btnReset.disabled = !enabled;
  }

  public showToast(message: string, durationMs = 2600): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  public showFeedback(evalResult: RoundEvaluation): void {
    this.lastFeedbackSuccess = evalResult.success;
    this.feedbackBadge.textContent = evalResult.success ? 'FAIR SHARE!' : 'SPLASH!';
    this.feedbackBadge.className = `feedback-badge ${evalResult.success ? 'success' : 'capsize'}`;
    this.feedbackTitle.textContent = evalResult.headline;
    this.feedbackEquation.textContent = evalResult.equationText;
    this.feedbackBody.textContent = evalResult.explanation;
    this.btnFeedbackPrimary.textContent = evalResult.success ? 'NEXT SHIPMENT' : 'TRY AGAIN';
    this.btnFeedbackPrimary.className = `btn-harbor ${evalResult.success ? 'btn-sail' : 'btn-gold'}`;
    this.feedbackOverlay.classList.remove('hidden');
  }

  public hideFeedback(): void {
    this.feedbackOverlay.classList.add('hidden');
  }

  public isShopOpen(): boolean {
    return !this.shopOverlay.classList.contains('hidden');
  }

  public openShop(save: SaveData): void {
    this.renderShop(save);
    this.shopOverlay.classList.remove('hidden');
  }

  public closeShop(): void {
    this.shopOverlay.classList.add('hidden');
  }

  public renderShop(save: SaveData): void {
    this.shopCoinCount.textContent = String(save.coins);
    this.shopBody.innerHTML = '';

    // Section 1: Tugboat Paint Jobs
    const paintSec = document.createElement('div');
    paintSec.innerHTML = `<h3 class="shop-section-title">Tugboat Paint Jobs</h3>`;
    const paintGrid = document.createElement('div');
    paintGrid.className = 'shop-grid';

    for (const paint of PAINT_JOBS) {
      const owned = save.unlockedPaints.includes(paint.id);
      const equipped = save.equippedPaint === paint.id;
      const canAfford = save.coins >= paint.cost;

      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <div>
          <div class="shop-card-top">
            <span class="paint-swatch" style="background:${paint.swatchHex};"></span>
            <span class="shop-card-name">${paint.name}</span>
          </div>
          <div class="shop-card-desc" style="margin-top:5px;">${paint.description}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'btn-harbor btn-navy';
        btn.textContent = 'EQUIPPED';
        btn.disabled = true;
      } else if (owned) {
        btn.className = 'btn-harbor btn-sail';
        btn.textContent = 'EQUIP';
      } else {
        btn.className = 'btn-harbor btn-gold';
        btn.textContent = `BUY • ${paint.cost}`;
        btn.disabled = !canAfford;
      }
      btn.addEventListener('click', () => this.callbacks.onBuyOrEquipPaint(paint.id));
      card.appendChild(btn);
      paintGrid.appendChild(card);
    }
    paintSec.appendChild(paintGrid);
    this.shopBody.appendChild(paintSec);

    // Section 2: Harbor Pier Upgrades
    const pierSec = document.createElement('div');
    pierSec.innerHTML = `<h3 class="shop-section-title">Harbor Pier Upgrades</h3>`;
    const pierGrid = document.createElement('div');
    pierGrid.className = 'shop-grid';

    for (const pier of PIER_TIERS) {
      const unlocked = save.pierTier >= pier.tier;
      const isNext = save.pierTier + 1 === pier.tier;
      const canAfford = save.coins >= pier.cost;

      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <div>
          <div class="shop-card-name">${pier.name}</div>
          <div class="shop-card-desc" style="margin-top:4px;">${pier.description}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (unlocked) {
        btn.className = 'btn-harbor btn-navy';
        btn.textContent = save.pierTier === pier.tier ? 'ACTIVE PIER' : 'UNLOCKED';
        btn.disabled = true;
      } else if (isNext) {
        btn.className = 'btn-harbor btn-gold';
        btn.textContent = `UNLOCK • ${pier.cost}`;
        btn.disabled = !canAfford;
        btn.addEventListener('click', () => this.callbacks.onBuyPier(pier.tier));
      } else {
        btn.className = 'btn-harbor btn-navy';
        btn.textContent = `UNLOCK PIER ${pier.tier - 1} FIRST`;
        btn.disabled = true;
      }
      card.appendChild(btn);
      pierGrid.appendChild(card);
    }
    pierSec.appendChild(pierGrid);
    this.shopBody.appendChild(pierSec);

    // Section 3: Friendly Seabirds
    const birdSec = document.createElement('div');
    birdSec.innerHTML = `<h3 class="shop-section-title">Harbor Seabirds</h3>`;
    const birdCard = document.createElement('div');
    birdCard.className = 'shop-card';
    birdCard.style.flexDirection = 'row';
    birdCard.style.alignItems = 'center';
    birdCard.style.justifyContent = 'space-between';
    birdCard.style.flexWrap = 'wrap';
    birdCard.innerHTML = `
      <div style="flex:1; min-width:200px;">
        <div class="shop-card-name">Feed Friendly Seagulls (Fed: ${save.seabirdsFed})</div>
        <div class="shop-card-desc">Toss bonus cargo snacks to the harbor gulls! Summons a joyful flock and grants a +${SEABIRD_LUCKY_BONUS} Gold Coin Lucky Tide Boost on your next dispatch.</div>
      </div>
    `;

    const birdBtn = document.createElement('button');
    birdBtn.type = 'button';
    birdBtn.style.width = 'auto';
    birdBtn.style.minWidth = '150px';
    if (save.luckyBoostActive) {
      birdBtn.className = 'btn-harbor btn-navy';
      birdBtn.textContent = 'BOOST READY!';
      birdBtn.disabled = true;
    } else {
      birdBtn.className = 'btn-harbor btn-sail';
      birdBtn.textContent = `FEED • ${SEABIRD_TREAT_COST}`;
      birdBtn.disabled = save.coins < SEABIRD_TREAT_COST;
      birdBtn.addEventListener('click', () => this.callbacks.onFeedSeabirds());
    }
    birdCard.appendChild(birdBtn);
    birdSec.appendChild(birdCard);
    this.shopBody.appendChild(birdSec);
  }
}
