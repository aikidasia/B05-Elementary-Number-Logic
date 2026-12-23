import { AudioManager } from '../audio';
import { formatNumber } from '../data/levels';
import { MarketScene } from '../scenes/MarketScene';
import {
  BuyerOrder,
  CrateMode,
  DayConfig,
  FRUITS,
  GameStateSnapshot,
  ScaleValue,
} from '../types';

interface StatePayload {
  snapshot: GameStateSnapshot;
  dayConfig: DayConfig;
  currentOrder: BuyerOrder | null;
  coinsEarnedToday: number;
}

export class HudController {
  private scene: MarketScene;
  private audio: AudioManager;

  // DOM elements
  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private topHud: HTMLElement;
  private dayLabel: HTMLElement;
  private coinsLabel: HTMLElement;
  private livesWrap: HTMLElement;
  private phasePill: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private clipboardPanel: HTMLElement;
  private buildSection: HTMLElement;
  private tallyList: HTMLElement;
  private scaleBtns: NodeListOf<HTMLButtonElement>;
  private scaleLegend: HTMLElement;
  private checkBtn: HTMLButtonElement;

  private orderSection: HTMLElement;
  private buyerAvatar: HTMLImageElement;
  private buyerNameEl: HTMLElement;
  private orderCounterEl: HTMLElement;
  private patienceFill: HTMLElement;
  private orderPromptEl: HTMLElement;
  private choicesGrid: HTMLElement;

  private supplyDock: HTMLElement;
  private dockFullBtn: HTMLButtonElement;
  private dockHalfBtn: HTMLButtonElement;
  private dockRemoveBtn: HTMLButtonElement;
  private dockClearBtn: HTMLButtonElement;
  private dockFullBadge: HTMLElement;
  private dockHalfBadge: HTMLElement;

  private modalOverlay: HTMLElement;
  private modalTitle: HTMLElement;
  private modalSubtitle: HTMLElement;
  private modalStats: HTMLElement;
  private modalActionBtn: HTMLButtonElement;

  private toastEl: HTMLElement;
  private dragGhost: HTMLElement;

  private toastTimer: number | null = null;
  private draggingMode: CrateMode | null = null;
  private gameOverReason = 'Warehouse ledger ran out of accuracy seals!';

  constructor(scene: MarketScene, audio: AudioManager) {
    this.scene = scene;
    this.audio = audio;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.topHud = document.getElementById('top-hud')!;
    this.dayLabel = document.getElementById('hud-day')!;
    this.coinsLabel = document.getElementById('hud-coins')!;
    this.livesWrap = document.getElementById('hud-lives')!;
    this.phasePill = document.getElementById('hud-phase')!;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

    this.clipboardPanel = document.getElementById('clipboard-panel')!;
    this.buildSection = document.getElementById('build-section')!;
    this.tallyList = document.getElementById('tally-list')!;
    this.scaleBtns = document.querySelectorAll('.scale-btn');
    this.scaleLegend = document.getElementById('scale-legend')!;
    this.checkBtn = document.getElementById('check-graph-btn') as HTMLButtonElement;

    this.orderSection = document.getElementById('order-section')!;
    this.buyerAvatar = document.getElementById('buyer-avatar') as HTMLImageElement;
    this.buyerNameEl = document.getElementById('buyer-name')!;
    this.orderCounterEl = document.getElementById('order-counter')!;
    this.patienceFill = document.getElementById('patience-fill')!;
    this.orderPromptEl = document.getElementById('order-prompt')!;
    this.choicesGrid = document.getElementById('order-choices')!;

    this.supplyDock = document.getElementById('supply-dock')!;
    this.dockFullBtn = document.getElementById('dock-full') as HTMLButtonElement;
    this.dockHalfBtn = document.getElementById('dock-half') as HTMLButtonElement;
    this.dockRemoveBtn = document.getElementById('dock-remove') as HTMLButtonElement;
    this.dockClearBtn = document.getElementById('dock-clear') as HTMLButtonElement;
    this.dockFullBadge = document.getElementById('dock-full-val')!;
    this.dockHalfBadge = document.getElementById('dock-half-val')!;

    this.modalOverlay = document.getElementById('modal-overlay')!;
    this.modalTitle = document.getElementById('modal-title')!;
    this.modalSubtitle = document.getElementById('modal-subtitle')!;
    this.modalStats = document.getElementById('modal-stats')!;
    this.modalActionBtn = document.getElementById('modal-action-btn') as HTMLButtonElement;

    this.toastEl = document.getElementById('toast-banner')!;
    this.dragGhost = document.getElementById('drag-ghost')!;

    this.bindControls();
    this.bindSceneEvents();
    this.syncMuteIcon();
  }

  private bindControls(): void {
    const triggerStart = () => {
      if (this.scene.phase === 'title') {
        this.scene.startNewGame();
      }
    };

    this.startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerStart();
    });
    this.titleOverlay.addEventListener('click', triggerStart);

    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteIcon();
      this.scene.eventsBus.emit('mute_changed', this.audio.isMuted());
    });

    this.scaleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.scale) as ScaleValue;
        this.scene.setScaleValue(val);
      });
    });

    this.checkBtn.addEventListener('click', () => {
      this.scene.checkGraph();
    });

    // Supply dock click + drag-and-drop onto graph columns
    this.setupDockButton(this.dockFullBtn, 'full');
    this.setupDockButton(this.dockHalfBtn, 'half');
    this.dockRemoveBtn.addEventListener('click', () => this.scene.setCrateMode('remove'));
    this.dockClearBtn.addEventListener('click', () => this.scene.clearAllCrates());

    // Global drag handlers for dragging crates from dock onto columns
    window.addEventListener('pointermove', (e) => {
      if (!this.draggingMode) return;
      this.dragGhost.style.left = `${e.clientX}px`;
      this.dragGhost.style.top = `${e.clientY}px`;
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.draggingMode) return;
      const mode = this.draggingMode;
      this.draggingMode = null;
      this.dragGhost.classList.add('hidden');
      const canvas = this.scene.game.canvas;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const sx = (e.clientX - rect.left) * (this.scene.scale.width / rect.width);
        const sy = (e.clientY - rect.top) * (this.scene.scale.height / rect.height);
        const col = this.scene.getColumnAtScreenPos(sx, sy);
        if (col >= 0) {
          this.scene.applyCrateAction(col, mode);
        }
      }
    });

    this.modalActionBtn.addEventListener('click', () => {
      if (this.scene.phase === 'day_complete') {
        this.scene.nextDay();
      } else if (this.scene.phase === 'gameover') {
        this.scene.startNewGame();
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (this.scene.phase === 'title') {
          e.preventDefault();
          this.scene.startNewGame();
          return;
        }
        if (this.scene.phase === 'day_complete') {
          e.preventDefault();
          this.scene.nextDay();
          return;
        }
        if (this.scene.phase === 'gameover') {
          e.preventDefault();
          this.scene.startNewGame();
          return;
        }
      }
      if (this.scene.phase === 'build') {
        if (e.key === '1') this.scene.setScaleValue(2);
        else if (e.key === '2') this.scene.setScaleValue(5);
        else if (e.key === '3') this.scene.setScaleValue(10);
        else if (e.key.toLowerCase() === 'f') this.scene.setCrateMode('full');
        else if (e.key.toLowerCase() === 'h') this.scene.setCrateMode('half');
        else if (e.key.toLowerCase() === 'r') this.scene.setCrateMode('remove');
        else if (e.key === 'Enter') this.scene.checkGraph();
      }
    });
  }

  private setupDockButton(btn: HTMLButtonElement, mode: CrateMode): void {
    let startX = 0;
    let startY = 0;
    let activePointer = false;

    btn.addEventListener('pointerdown', (e) => {
      if (this.scene.phase !== 'build') return;
      this.scene.setCrateMode(mode);
      startX = e.clientX;
      startY = e.clientY;
      activePointer = true;

      const onMove = (me: PointerEvent) => {
        if (!activePointer) return;
        const dist = Math.hypot(me.clientX - startX, me.clientY - startY);
        if (dist > 14 && !this.draggingMode) {
          this.draggingMode = mode;
          this.dragGhost.textContent = mode === 'full' ? '📦 Full Crate' : '🧺 Half Crate';
          this.dragGhost.style.left = `${me.clientX}px`;
          this.dragGhost.style.top = `${me.clientY}px`;
          this.dragGhost.classList.remove('hidden');
        }
      };

      const onUp = () => {
        activePointer = false;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  }

  private bindSceneEvents(): void {
    this.scene.eventsBus.on('ready', () => {
      this.startBtn.disabled = false;
      this.startBtn.textContent = 'OPEN MARKET';
    });

    this.scene.eventsBus.on('state', (payload: StatePayload) => {
      this.renderState(payload);
    });

    this.scene.eventsBus.on('patience', ({ patience, maxPatience }: { patience: number; maxPatience: number }) => {
      const pct = Math.max(0, Math.min(100, (patience / maxPatience) * 100));
      this.patienceFill.style.width = `${pct}%`;
      this.patienceFill.classList.toggle('low', pct < 30);
      this.patienceFill.classList.toggle('mid', pct >= 30 && pct < 60);
    });

    this.scene.eventsBus.on('toast', ({ text, kind }: { text: string; kind: string }) => {
      this.showToast(text, kind);
    });

    this.scene.eventsBus.on('gameover_reason', (reason: string) => {
      this.gameOverReason = reason;
    });
  }

  private renderState(payload: StatePayload): void {
    const { snapshot, dayConfig, currentOrder, coinsEarnedToday } = payload;
    const isTitle = snapshot.phase === 'title';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', isTitle);
    this.clipboardPanel.classList.toggle('hidden', isTitle || snapshot.phase === 'gameover');
    this.supplyDock.classList.toggle('hidden', snapshot.phase !== 'build');

    // Top HUD
    this.dayLabel.textContent = `Day ${snapshot.day}`;
    this.coinsLabel.textContent = `${snapshot.coins}`;
    this.renderLives(snapshot.lives, snapshot.maxLives);

    if (snapshot.phase === 'build') {
      this.phasePill.textContent = 'Step 1: Stack Crates';
      this.phasePill.dataset.phase = 'build';
    } else if (snapshot.phase === 'orders') {
      this.phasePill.textContent = 'Step 2: Fill Orders';
      this.phasePill.dataset.phase = 'orders';
    } else if (snapshot.phase === 'day_complete') {
      this.phasePill.textContent = 'Day Complete!';
      this.phasePill.dataset.phase = 'complete';
    }

    // Clipboard panel
    if (snapshot.phase === 'build') {
      this.buildSection.classList.remove('hidden');
      this.orderSection.classList.add('hidden');
      this.renderTallyLog(snapshot);
      this.renderScaleButtons(snapshot.scale);
      this.renderDockState(snapshot.crateMode, snapshot.scale);
    } else if (snapshot.phase === 'orders' && currentOrder) {
      this.buildSection.classList.add('hidden');
      this.orderSection.classList.remove('hidden');
      this.renderOrderCard(currentOrder, snapshot);
    }

    // Modals
    if (snapshot.phase === 'day_complete') {
      this.modalOverlay.classList.remove('hidden');
      this.modalTitle.textContent = `Day ${snapshot.day} Complete!`;
      this.modalSubtitle.textContent = `${dayConfig.title} — All ${snapshot.ordersTotal} buyers served!`;
      this.modalStats.innerHTML = `
        <div class="stat-pill"><span>Today's Coins</span><strong>+${coinsEarnedToday}</strong></div>
        <div class="stat-pill"><span>Total Score</span><strong>${snapshot.score}</strong></div>
        <div class="stat-pill"><span>Best Score</span><strong>${snapshot.bestScore}</strong></div>
      `;
      this.modalActionBtn.textContent = `Start Day ${snapshot.day + 1}`;
    } else if (snapshot.phase === 'gameover') {
      this.modalOverlay.classList.remove('hidden');
      this.modalTitle.textContent = 'Ledger Audit!';
      this.modalSubtitle.textContent = this.gameOverReason;
      this.modalStats.innerHTML = `
        <div class="stat-pill"><span>Reached</span><strong>Day ${snapshot.day}</strong></div>
        <div class="stat-pill"><span>Final Score</span><strong>${snapshot.score}</strong></div>
        <div class="stat-pill"><span>Best Score</span><strong>${snapshot.bestScore}</strong></div>
      `;
      this.modalActionBtn.textContent = 'Play Again';
    } else {
      this.modalOverlay.classList.add('hidden');
    }
  }

  private renderLives(lives: number, maxLives: number): void {
    let html = '';
    for (let i = 0; i < maxLives; i++) {
      const filled = i < lives;
      html += `<span class="seal-icon ${filled ? 'on' : 'off'}" aria-label="${filled ? 'Active seal' : 'Lost seal'}">★</span>`;
    }
    this.livesWrap.innerHTML = html;
  }

  private renderTallyLog(snapshot: GameStateSnapshot): void {
    const sig = `${snapshot.day}:${snapshot.stalls.map((s) => `${s.fruit}=${s.target}`).join(',')}`;
    if (this.tallyList.dataset.sig === sig) return;
    this.tallyList.dataset.sig = sig;

    const html = snapshot.stalls
      .map((s) => {
        const meta = FRUITS[s.fruit];
        const tallyStr = this.buildTallyMarks(s.target);
        return `
          <div class="tally-row" style="border-left-color:${meta.color}">
            <img class="tally-icon" src="${meta.iconPath}" alt="${meta.name}" />
            <div class="tally-info">
              <div class="tally-name" style="color:${meta.color}">${meta.name}</div>
              <div class="tally-marks">${tallyStr}</div>
            </div>
            <div class="tally-count" style="background:${meta.color}">${s.target}</div>
          </div>
        `;
      })
      .join('');
    this.tallyList.innerHTML = html;
  }

  private buildTallyMarks(count: number): string {
    if (count > 25) {
      const groups = Math.floor(count / 5);
      const rem = count % 5;
      return `${groups}×5${rem > 0 ? ` + ${rem}` : ''} logged`;
    }
    const groups = Math.floor(count / 5);
    const rem = count % 5;
    let out = '';
    for (let g = 0; g < groups; g++) {
      out += '<span class="tally-group">卌</span> ';
    }
    if (rem > 0) {
      out += `<span class="tally-rem">${'|'.repeat(rem)}</span>`;
    }
    return out.trim();
  }

  private renderScaleButtons(scale: ScaleValue): void {
    this.scaleBtns.forEach((btn) => {
      const val = Number(btn.dataset.scale);
      btn.classList.toggle('active', val === scale);
    });
    const halfVal = formatNumber(scale / 2);
    this.scaleLegend.innerHTML = `1 Full Crate = <strong>${scale}</strong> &nbsp;|&nbsp; ½ Crate = <strong>${halfVal}</strong>`;
  }

  private renderDockState(mode: CrateMode, scale: ScaleValue): void {
    this.dockFullBtn.classList.toggle('active', mode === 'full');
    this.dockHalfBtn.classList.toggle('active', mode === 'half');
    this.dockRemoveBtn.classList.toggle('active', mode === 'remove');
    this.dockFullBadge.textContent = `+${scale}`;
    this.dockHalfBadge.textContent = `+${formatNumber(scale / 2)}`;
  }

  private renderOrderCard(order: BuyerOrder, snapshot: GameStateSnapshot): void {
    this.buyerAvatar.src = `assets/sprites/buyer_${order.buyerIndex}.png`;
    this.buyerNameEl.textContent = order.buyerName;
    this.orderCounterEl.textContent = `Order ${snapshot.ordersCompleted + 1} / ${snapshot.ordersTotal}`;
    this.orderPromptEl.innerHTML = order.promptHtml;

    const pct = Math.max(0, Math.min(100, (order.patience / order.maxPatience) * 100));
    this.patienceFill.style.width = `${pct}%`;

    // Rebuild choice buttons only when order ID changes
    if (this.choicesGrid.dataset.orderId !== order.id) {
      this.choicesGrid.dataset.orderId = order.id;
      this.choicesGrid.innerHTML = '';
      order.choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = choice.label;
        btn.addEventListener('click', () => {
          this.scene.submitOrderAnswer(choice.value);
        });
        this.choicesGrid.appendChild(btn);
      });
    }
  }

  private showToast(text: string, kind: string): void {
    this.toastEl.textContent = text;
    this.toastEl.dataset.kind = kind;
    this.toastEl.classList.remove('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
      this.toastTimer = null;
    }, 3400);
  }

  public syncMuteIcon(): void {
    const muted = this.audio.isMuted();
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
  }
}
