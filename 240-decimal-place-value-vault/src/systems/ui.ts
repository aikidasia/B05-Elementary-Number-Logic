import type { GameModeChoice, UpgradeState, VaultSaveData } from '../types';

export interface UpgradeDefinition {
  key: keyof UpgradeState;
  name: string;
  cost: number;
  description: string;
}

export const UPGRADE_CATALOG: UpgradeDefinition[] = [
  {
    key: 'precisionLoupe',
    name: 'Precision Loupe',
    cost: 15,
    description:
      'Highlights the deciding place-value digit during rounding and flags misordered gears in the escapement rack.',
  },
  {
    key: 'thermalStabilizer',
    name: 'Thermal Stabilizer',
    cost: 25,
    description:
      'Slows Thermal Drift by 60% and keeps delicate balance springs calibrated longer during heat fluctuations.',
  },
  {
    key: 'chronometerMainspring',
    name: 'Chronometer Mainspring',
    cost: 35,
    description:
      'Adds +15s to starting chronometer time and grants +3s extra on every Precision Bonus.',
  },
];

export interface OverlayCallbacks {
  onStart: (mode: GameModeChoice) => void;
  onReplay: () => void;
  onReturnTitle: () => void;
  onBuyUpgrade: (key: keyof UpgradeState, cost: number) => boolean;
  onClickSound: () => void;
  onCloseModal?: () => void;
}

export class VaultOverlays {
  private modalTitle: HTMLElement;
  private modalGuide: HTMLElement;
  private modalUpgrades: HTMLElement;
  private modalSummary: HTMLElement;
  private btnStart: HTMLButtonElement;
  private upgradeList: HTMLElement;
  private upgradeTokenCount: HTMLElement;
  private selectedMode: GameModeChoice = 'career';
  private callbacks: OverlayCallbacks;
  private returnTarget: 'title' | 'summary' | 'playing' = 'title';

  constructor(callbacks: OverlayCallbacks) {
    this.callbacks = callbacks;
    this.modalTitle = document.getElementById('modal-title')!;
    this.modalGuide = document.getElementById('modal-guide')!;
    this.modalUpgrades = document.getElementById('modal-upgrades')!;
    this.modalSummary = document.getElementById('modal-summary')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.upgradeList = document.getElementById('upgrade-list')!;
    this.upgradeTokenCount = document.getElementById('upgrade-token-count')!;

    this.bindEvents();
  }

  private bindEvents(): void {
    const modeBtns = document.querySelectorAll<HTMLButtonElement>('.mode-btn');
    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onClickSound();
        const mode = btn.dataset.mode as GameModeChoice;
        this.selectedMode = mode || 'career';
        modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      this.callbacks.onClickSound();
      this.hideAll();
      this.callbacks.onStart(this.selectedMode);
    });

    document.getElementById('btn-how-to-play')?.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.showGuide('title');
    });

    document.getElementById('btn-title-upgrades')?.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.returnTarget = 'title';
      this.modalTitle.classList.add('hidden');
      this.modalUpgrades.classList.remove('hidden');
    });

    document.getElementById('btn-guide-close')?.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.modalGuide.classList.add('hidden');
      if (this.returnTarget === 'title') {
        this.modalTitle.classList.remove('hidden');
      } else {
        this.callbacks.onCloseModal?.();
      }
    });

    document.getElementById('btn-upgrades-close')?.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.modalUpgrades.classList.add('hidden');
      if (this.returnTarget === 'title') {
        this.modalTitle.classList.remove('hidden');
      } else if (this.returnTarget === 'summary') {
        this.modalSummary.classList.remove('hidden');
      } else {
        this.callbacks.onCloseModal?.();
      }
    });

    document.getElementById('btn-replay')?.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.hideAll();
      this.callbacks.onReplay();
    });

    document.getElementById('btn-summary-upgrades')?.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.returnTarget = 'summary';
      this.modalSummary.classList.add('hidden');
      this.modalUpgrades.classList.remove('hidden');
    });

    document.getElementById('btn-summary-title')?.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.callbacks.onReturnTitle();
    });
  }

  setReady(ready: boolean): void {
    this.btnStart.disabled = !ready;
  }

  getSelectedMode(): GameModeChoice {
    return this.selectedMode;
  }

  hideAll(): void {
    this.modalTitle.classList.add('hidden');
    this.modalGuide.classList.add('hidden');
    this.modalUpgrades.classList.add('hidden');
    this.modalSummary.classList.add('hidden');
  }

  showTitle(save: VaultSaveData): void {
    this.hideAll();
    this.syncStats(save);
    this.modalTitle.classList.remove('hidden');
  }

  showGuide(from: 'title' | 'playing'): void {
    this.returnTarget = from;
    this.hideAll();
    this.modalGuide.classList.remove('hidden');
  }

  showUpgrades(save: VaultSaveData, from: 'title' | 'summary' | 'playing'): void {
    this.returnTarget = from;
    this.syncStats(save);
    this.hideAll();
    this.modalUpgrades.classList.remove('hidden');
  }

  showSummary(stats: {
    score: number;
    stagesCleared: number;
    maxStreak: number;
    runTokens: number;
    save: VaultSaveData;
  }): void {
    this.hideAll();
    this.syncStats(stats.save);
    const heading = document.getElementById('summary-heading');
    const sub = document.getElementById('summary-subtitle');
    if (heading) {
      heading.textContent =
        stats.stagesCleared >= 5 ? 'Master Horologist!' : 'Chronometer Complete';
    }
    if (sub) {
      sub.textContent =
        stats.stagesCleared > 0
          ? `You calibrated ${stats.stagesCleared} precision vault stage${stats.stagesCleared === 1 ? '' : 's'} with surgical accuracy.`
          : 'Wind the escapement and try zooming deeper into tenths, hundredths, and thousandths.';
    }
    const setVal = (id: string, txt: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    setVal('sum-score', String(stats.score));
    setVal('sum-stages', String(stats.stagesCleared));
    setVal('sum-streak', String(stats.maxStreak));
    setVal('sum-tokens', `+${stats.runTokens}`);
    this.modalSummary.classList.remove('hidden');
  }

  syncStats(save: VaultSaveData): void {
    const setVal = (id: string, txt: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    setVal('stat-best-score', String(save.highScore));
    setVal('stat-tokens', String(save.tokens));
    setVal('stat-best-stage', String(save.bestStage));
    this.upgradeTokenCount.textContent = String(save.tokens);
    this.renderUpgrades(save);
  }

  private renderUpgrades(save: VaultSaveData): void {
    this.upgradeList.innerHTML = '';
    for (const item of UPGRADE_CATALOG) {
      const owned = save.upgrades[item.key];
      const canAfford = save.tokens >= item.cost;

      const card = document.createElement('div');
      card.className = `upgrade-card${owned ? ' owned' : ''}`;

      const info = document.createElement('div');
      info.className = 'upgrade-info';
      const title = document.createElement('h4');
      title.textContent = item.name;
      const desc = document.createElement('p');
      desc.textContent = item.description;
      info.appendChild(title);
      info.appendChild(desc);

      const btn = document.createElement('button');
      btn.className = `upgrade-buy-btn${owned ? ' owned' : ''}`;
      if (owned) {
        btn.textContent = 'INSTALLED';
        btn.disabled = true;
      } else {
        btn.textContent = `${item.cost} RUBIES`;
        btn.disabled = !canAfford;
        btn.addEventListener('click', () => {
          const ok = this.callbacks.onBuyUpgrade(item.key, item.cost);
          if (ok) {
            this.renderUpgrades(save);
          }
        });
      }

      card.appendChild(info);
      card.appendChild(btn);
      this.upgradeList.appendChild(card);
    }
  }
}
