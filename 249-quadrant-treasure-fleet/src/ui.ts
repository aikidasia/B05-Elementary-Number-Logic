import type { ChartScene } from './scenes/ChartScene';
import type { GameStateSnapshot, ToastMessage, UpgradeKey } from './types';
import { getUpgradeCost } from './voyages';

export class GameUI {
  private scene: ChartScene;
  private toastTimeout: number | null = null;

  // Elements
  private topHud = document.getElementById('top-hud')!;
  private hudBody = document.getElementById('hud-body')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private voyageModal = document.getElementById('voyage-modal')!;
  private gameoverModal = document.getElementById('gameover-modal')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnDrop = document.getElementById('btn-drop-buoy') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnNextVoyage = document.getElementById('btn-next-voyage') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private hudVoyage = document.getElementById('hud-voyage')!;
  private hudHearts = document.getElementById('hud-hearts')!;
  private hudSalvage = document.getElementById('hud-salvage')!;
  private hudScore = document.getElementById('hud-score')!;

  private deskVoyageName = document.getElementById('desk-voyage-name')!;
  private deskModeBadge = document.getElementById('desk-mode-badge')!;
  private dispatchLabel = document.getElementById('dispatch-label')!;
  private dispatchTarget = document.getElementById('dispatch-target')!;
  private dispatchRule = document.getElementById('dispatch-rule')!;
  private dispatchPoints = document.getElementById('dispatch-points')!;
  private readoutX = document.getElementById('readout-x')!;
  private readoutY = document.getElementById('readout-y')!;
  private controlHint = document.getElementById('control-hint')!;
  private toastBanner = document.getElementById('toast-banner')!;

  private upgButtons: Record<UpgradeKey, HTMLButtonElement> = {
    spyglass: document.getElementById('upg-spyglass') as HTMLButtonElement,
    hull: document.getElementById('upg-hull') as HTMLButtonElement,
    sails: document.getElementById('upg-sails') as HTMLButtonElement,
  };

  private upgMetas: Record<UpgradeKey, HTMLElement> = {
    spyglass: document.getElementById('upg-spyglass-meta')!,
    hull: document.getElementById('upg-hull-meta')!,
    sails: document.getElementById('upg-sails-meta')!,
  };

  private vmTitle = document.getElementById('voyage-modal-title')!;
  private vmDesc = document.getElementById('voyage-modal-desc')!;
  private vmBonus = document.getElementById('vm-bonus')!;
  private vmSalvage = document.getElementById('vm-salvage')!;
  private vmScore = document.getElementById('vm-score')!;

  private goScore = document.getElementById('go-score')!;
  private goIslands = document.getElementById('go-islands')!;
  private goAccuracy = document.getElementById('go-accuracy')!;

  constructor(scene: ChartScene) {
    this.scene = scene;
    this.updateDeviceHint();
    this.bindEvents();
  }

  private updateDeviceHint(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.controlHint.textContent = isCoarse
      ? 'Tap grid to aim · Tap again or Drop Buoy'
      : 'Click grid or Arrows/WASD · Space to Drop';
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (!this.scene.isReady()) return;
      this.scene.startNewGame();
    });

    this.btnDrop.addEventListener('click', () => {
      this.scene.dropBuoy();
    });

    this.btnMute.addEventListener('click', () => {
      this.scene.toggleMute();
    });

    this.btnNextVoyage.addEventListener('click', () => {
      this.scene.startNextVoyage();
    });

    this.btnRestart.addEventListener('click', () => {
      this.scene.startNewGame();
    });

    (['spyglass', 'hull', 'sails'] as UpgradeKey[]).forEach((key) => {
      this.upgButtons[key].addEventListener('click', () => {
        this.scene.purchaseUpgrade(key);
      });
    });

    // Keyboard shortcut on Title / Modals
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        const st = this.scene.getStateSnapshot();
        if (st.screen === 'title' && this.scene.isReady()) {
          ev.preventDefault();
          this.scene.startNewGame();
        } else if (st.screen === 'voyage-complete') {
          ev.preventDefault();
          this.scene.startNextVoyage();
        } else if (st.screen === 'gameover') {
          ev.preventDefault();
          this.scene.startNewGame();
        }
      }
    });

    this.scene.bus.on('ready', () => {
      this.btnStart.disabled = false;
      this.btnStart.textContent = 'Set Sail';
    });

    this.scene.bus.on('state', (snapshot: GameStateSnapshot) => {
      this.render(snapshot);
    });

    this.scene.bus.on('toast', (msg: ToastMessage) => {
      this.showToast(msg);
    });

    if (this.scene.isReady()) {
      this.btnStart.disabled = false;
      this.btnStart.textContent = 'Set Sail';
      this.render(this.scene.getStateSnapshot());
    }
  }

  private render(s: GameStateSnapshot): void {
    const isTitle = s.screen === 'title';
    const isVoyageDone = s.screen === 'voyage-complete';
    const isGameOver = s.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.voyageModal.classList.toggle('hidden', !isVoyageDone);
    this.gameoverModal.classList.toggle('hidden', !isGameOver);
    this.topHud.classList.toggle('hidden', isTitle);
    this.hudBody.classList.toggle('hidden', isTitle);

    // Top HUD
    const voyageNum = s.voyageIndex + 1;
    this.hudVoyage.textContent =
      voyageNum <= s.totalVoyages ? `Voyage ${voyageNum}/${s.totalVoyages}` : `Endless #${voyageNum}`;
    this.hudSalvage.textContent = `${s.salvage}g`;
    this.hudScore.textContent = `${s.score}`;
    this.btnMute.textContent = s.muted ? 'SFX OFF' : 'SFX ON';

    // Hull Hearts
    let heartsHtml = '';
    for (let i = 0; i < s.maxLives; i++) {
      heartsHtml +=
        i < s.lives ? '<span class="heart-full">&#9829;</span>' : '<span class="heart-empty">&#9829;</span>';
    }
    this.hudHearts.innerHTML = heartsHtml;

    // Right Brass Dispatch Desk
    this.deskVoyageName.textContent = s.voyageName;
    this.deskModeBadge.textContent =
      s.voyageKind === 'two-rule-sequence' ? 'Two-Rule Seq' : 'Ordered Pair';

    const nextPt = s.points[s.plottedCount];
    if (s.voyageKind === 'two-rule-sequence' && s.sequenceRule) {
      const r = s.sequenceRule;
      this.dispatchLabel.textContent = `Sequence Step ${Math.min(s.plottedCount + 1, s.points.length)} of ${s.points.length}`;
      this.dispatchRule.classList.remove('hidden');
      this.dispatchRule.innerHTML =
        `Start: <strong>(${r.start.x}, ${r.start.y})</strong><br>` +
        `Rule <span class="coord-x">X: +${r.dx}</span> &nbsp;|&nbsp; <span class="coord-y">Y: +${r.dy}</span>`;

      if (s.plottedCount === 0) {
        this.dispatchTarget.innerHTML =
          `<span>(<span class="coord-x">${r.start.x}</span>, <span class="coord-y">${r.start.y}</span>)</span>`;
      } else if (nextPt) {
        const prev = s.points[s.plottedCount - 1];
        this.dispatchTarget.innerHTML =
          `<span>(${prev.x}+${r.dx}, ${prev.y}+${r.dy})</span>`;
      } else {
        this.dispatchTarget.innerHTML = `<span>Charted!</span>`;
      }
    } else {
      this.dispatchRule.classList.add('hidden');
      this.dispatchLabel.textContent = `Plot Point ${Math.min(s.plottedCount + 1, s.points.length)} of ${s.points.length}`;
      if (nextPt) {
        this.dispatchTarget.innerHTML =
          `<span>(<span class="coord-x">${nextPt.x}</span>, <span class="coord-y">${nextPt.y}</span>)</span>`;
      } else {
        this.dispatchTarget.innerHTML = `<span>Charted!</span>`;
      }
    }

    // Points progress chips
    this.dispatchPoints.innerHTML = s.points
      .map((pt, idx) => {
        const cls = idx < s.plottedCount ? 'pt-chip done' : idx === s.plottedCount ? 'pt-chip active' : 'pt-chip';
        const showCoords = s.voyageKind === 'ordered-pairs' || idx < s.plottedCount || idx === 0;
        const label = showCoords ? `(${pt.x},${pt.y})` : `(?,?)`;
        return `<span class="${cls}">${label}</span>`;
      })
      .join('');

    // Live Cursor Readout
    this.readoutX.textContent = `X: ${s.cursor.x}`;
    this.readoutY.textContent = `Y: ${s.cursor.y}`;
    this.btnDrop.disabled = s.player.sailing || s.screen !== 'playing';
    this.btnDrop.textContent = `Drop Buoy (${s.cursor.x}, ${s.cursor.y})`;

    // Upgrades
    (['spyglass', 'hull', 'sails'] as UpgradeKey[]).forEach((key) => {
      const lv = s.upgrades[key];
      const cost = getUpgradeCost(key, lv);
      const btn = this.upgButtons[key];
      const meta = this.upgMetas[key];
      if (cost === null) {
        meta.textContent = 'MAX';
        btn.disabled = true;
        btn.classList.remove('affordable');
      } else {
        meta.textContent = `Lv${lv} · ${cost}g`;
        const canAfford = s.salvage >= cost;
        btn.disabled = !canAfford;
        btn.classList.toggle('affordable', canAfford);
      }
    });

    // Voyage Complete Modal
    if (isVoyageDone) {
      this.vmTitle.textContent = `${s.islandName} Charted!`;
      this.vmDesc.textContent = `Connected ${s.points.length} Quadrant-I coordinates to reveal the ${s.shapeLabel}.`;
      this.vmBonus.textContent = `+${s.voyageIndex < 6 ? [60, 75, 90, 100, 115, 140][s.voyageIndex] : 120}g`;
      this.vmSalvage.textContent = `${s.salvage}g`;
      this.vmScore.textContent = `${s.score}`;
      this.btnNextVoyage.textContent =
        s.voyageIndex + 1 < s.totalVoyages ? `Sail Voyage ${s.voyageIndex + 2}` : 'Sail Endless Chart';
    }

    // Game Over Modal
    if (isGameOver) {
      const acc = s.attempts > 0 ? Math.round((s.correctPlots / s.attempts) * 100) : 0;
      this.goScore.textContent = `${s.score}`;
      this.goIslands.textContent = `${s.islandsCharted}`;
      this.goAccuracy.textContent = `${acc}%`;
    }
  }

  private showToast(msg: ToastMessage): void {
    this.toastBanner.textContent = msg.text;
    this.toastBanner.className = msg.tone === 'info' ? '' : msg.tone;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastBanner.className = '';
    }, 4200);
  }
}
