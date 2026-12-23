import { MOSAIC_PUZZLES, TOWER_PUZZLES, WORKBENCH_TOOLS } from './puzzles';
import type { PuzzleDef, SaveData, ToolId } from './types';

export interface UICallbacks {
  onStartGame: () => void;
  onSelectPuzzle: (puzzleId: string) => void;
  onNextPuzzle: () => void;
  onReplayPuzzle: () => void;
  onRotate: () => void;
  onFlip: () => void;
  onHint: () => void;
  onReset: () => void;
  onToggleMute: () => void;
  onBuyOrToggleTool: (toolId: ToolId) => void;
}

export class WorkshopUI {
  private readonly cb: UICallbacks;

  private readonly titleOverlay = document.getElementById('title-overlay')!;
  private readonly btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private readonly hudTop = document.getElementById('hud-top')!;
  private readonly hudBottom = document.getElementById('hud-bottom')!;

  private readonly goalTitle = document.getElementById('goal-title')!;
  private readonly goalSubtitle = document.getElementById('goal-subtitle')!;
  private readonly gearCount = document.getElementById('gear-count')!;
  private readonly btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private readonly selectedLabel = document.getElementById('selected-label')!;
  private readonly btnRotate = document.getElementById('btn-rotate') as HTMLButtonElement;
  private readonly btnFlip = document.getElementById('btn-flip') as HTMLButtonElement;
  private readonly progressText = document.getElementById('progress-text')!;

  private readonly toastEl = document.getElementById('feedback-toast')!;
  private toastTimeout: number | null = null;

  private readonly celebrateOverlay = document.getElementById('celebrate-overlay')!;
  private readonly celebrateTitle = document.getElementById('celebrate-title')!;
  private readonly celebrateSub = document.getElementById('celebrate-sub')!;

  private readonly modalPuzzles = document.getElementById('modal-puzzles')!;
  private readonly mosaicGrid = document.getElementById('mosaic-puzzle-grid')!;
  private readonly towerGrid = document.getElementById('tower-puzzle-grid')!;

  private readonly modalTools = document.getElementById('modal-tools')!;
  private readonly toolsList = document.getElementById('tools-list')!;
  private readonly toolsGearCount = document.getElementById('tools-gear-count')!;

  private readonly isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  constructor(callbacks: UICallbacks) {
    this.cb = callbacks;

    this.btnStart.addEventListener('click', () => this.cb.onStartGame());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay && !this.btnStart.disabled) {
        this.cb.onStartGame();
      }
    });

    document.getElementById('btn-puzzles')!.addEventListener('click', () => this.openPuzzlesModal());
    document.getElementById('btn-close-puzzles')!.addEventListener('click', () => this.closeModals());
    document.getElementById('btn-tools')!.addEventListener('click', () => this.openToolsModal());
    document.getElementById('btn-close-tools')!.addEventListener('click', () => this.closeModals());
    document.getElementById('btn-open-tools-after')!.addEventListener('click', () => this.openToolsModal());

    this.modalPuzzles.addEventListener('click', (e) => {
      if (e.target === this.modalPuzzles) this.closeModals();
    });
    this.modalTools.addEventListener('click', (e) => {
      if (e.target === this.modalTools) this.closeModals();
    });

    this.btnRotate.addEventListener('click', () => this.cb.onRotate());
    this.btnFlip.addEventListener('click', () => this.cb.onFlip());
    document.getElementById('btn-hint')!.addEventListener('click', () => this.cb.onHint());
    document.getElementById('btn-reset')!.addEventListener('click', () => this.cb.onReset());
    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());

    document.getElementById('btn-next-puzzle')!.addEventListener('click', () => this.cb.onNextPuzzle());
    document.getElementById('btn-replay-puzzle')!.addEventListener('click', () => this.cb.onReplayPuzzle());
  }

  public setReady(): void {
    this.titleOverlay.setAttribute('data-gate', 'ready');
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Building';
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
    this.celebrateOverlay.classList.add('hidden');
  }

  public isModalOpen(): boolean {
    return (
      !this.modalPuzzles.classList.contains('hidden') ||
      !this.modalTools.classList.contains('hidden')
    );
  }

  public closeModals(): void {
    this.modalPuzzles.classList.add('hidden');
    this.modalTools.classList.add('hidden');
  }

  public openPuzzlesModal(): void {
    this.modalTools.classList.add('hidden');
    this.modalPuzzles.classList.remove('hidden');
  }

  public openToolsModal(): void {
    this.modalPuzzles.classList.add('hidden');
    this.modalTools.classList.remove('hidden');
  }

  public syncPuzzleHeader(puzzle: PuzzleDef, placed: number, total: number): void {
    this.goalTitle.textContent = `${puzzle.name} (${puzzle.mode === 'mosaic' ? '2D Mosaic' : '3D Tower'})`;
    this.goalSubtitle.textContent = puzzle.subtitle;
    this.progressText.textContent = `${placed} / ${total} Placed`;

    if (puzzle.mode === 'mosaic') {
      this.btnRotate.textContent = this.isCoarsePointer ? '↻ Rotate' : '↻ Rotate (R)';
      this.btnFlip.style.display = 'inline-flex';
      this.btnFlip.textContent = this.isCoarsePointer ? '⇄ Flip' : '⇄ Flip (F)';
    } else {
      this.btnRotate.textContent = this.isCoarsePointer ? '⟳ Turn Face' : '⟳ Turn Face (R)';
      this.btnFlip.style.display = 'none';
    }
  }

  public updateProgress(placed: number, total: number): void {
    this.progressText.textContent = `${placed} / ${total} Placed`;
  }

  public updateSelected(label: string): void {
    this.selectedLabel.textContent = label;
  }

  public updateGearsAndMute(save: SaveData): void {
    this.gearCount.textContent = String(save.gears);
    this.toolsGearCount.textContent = String(save.gears);
    this.btnMute.textContent = save.muted ? '🔇' : '🔊';
  }

  public renderModals(save: SaveData, activePuzzleId: string): void {
    this.updateGearsAndMute(save);

    const buildCards = (container: HTMLElement, list: PuzzleDef[]) => {
      container.innerHTML = '';
      for (const p of list) {
        const done = save.completedIds.includes(p.id);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `puzzle-card${p.id === activePuzzleId ? ' active' : ''}`;
        card.innerHTML = `
          <div class="puzzle-card-name">${p.name}</div>
          <div class="puzzle-card-meta">${p.slots.length} pieces • ⚙+${p.rewardGears}</div>
          <div class="puzzle-card-status">${done ? '★ Restored' : 'Ready to Build'}</div>
        `;
        card.addEventListener('click', () => {
          this.closeModals();
          this.cb.onSelectPuzzle(p.id);
        });
        container.appendChild(card);
      }
    };

    buildCards(this.mosaicGrid, MOSAIC_PUZZLES);
    buildCards(this.towerGrid, TOWER_PUZZLES);

    // Workbench Tools Drawer
    this.toolsList.innerHTML = '';
    for (const tool of WORKBENCH_TOOLS) {
      const unlocked = save.unlockedTools.includes(tool.id);
      const active = save.activeTools[tool.id];
      const canAfford = save.gears >= tool.cost;

      const row = document.createElement('div');
      row.className = 'tool-row';
      row.innerHTML = `
        <div class="tool-info">
          <div class="tool-name">${tool.name}</div>
          <div class="tool-desc">${tool.description}</div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      if (unlocked) {
        btn.className = `brass-btn ${active ? 'primary-green' : 'wood-style'}`;
        btn.textContent = active ? 'Active ✓' : 'Enable';
      } else {
        btn.className = 'brass-btn';
        btn.textContent = `Unlock ⚙${tool.cost}`;
        btn.disabled = !canAfford;
      }
      btn.addEventListener('click', () => this.cb.onBuyOrToggleTool(tool.id));
      row.appendChild(btn);
      this.toolsList.appendChild(row);
    }
  }

  public hideToast(): void {
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
    this.toastEl.classList.remove('show');
  }

  public showToast(msg: string, tone: 'good' | 'warn' | 'info' = 'info'): void {
    this.toastEl.textContent = msg;
    this.toastEl.className = `show ${tone}`;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
    }, 2400);
  }

  public showCelebration(puzzle: PuzzleDef, earnedGears: number): void {
    this.hudBottom.classList.add('hidden');
    this.celebrateTitle.textContent = `${puzzle.name} Restored!`;
    this.celebrateSub.textContent = `${puzzle.mathTip}  •  Earned +${earnedGears} Brass Gears!`;
    this.celebrateOverlay.classList.remove('hidden');
  }

  public hideCelebration(): void {
    this.celebrateOverlay.classList.add('hidden');
    if (this.titleOverlay.classList.contains('hidden')) {
      this.hudBottom.classList.remove('hidden');
    }
  }
}
