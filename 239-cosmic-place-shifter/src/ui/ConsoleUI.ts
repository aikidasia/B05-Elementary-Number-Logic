import {
  PLACE_COLUMNS,
  canShift,
  formatDecimal,
  getColumnCells,
} from '../math/decimal';
import type { DecimalValue, MissionDef, SaveData } from '../types';

export interface ConsoleCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onFireThruster: (deltaPower: number) => void;
  onToggleMute: () => boolean;
}

export class ConsoleUI {
  private topHud: HTMLElement;
  private statusBanner: HTMLElement;
  private consoleDock: HTMLElement;
  private titleModal: HTMLElement;
  private endModal: HTMLElement;

  private sectorDot: HTMLElement;
  private sectorLabel: HTMLElement;
  private missionCounter: HTMLElement;
  private hudScore: HTMLElement;
  private hudStreak: HTMLElement;
  private hudShields: HTMLElement;
  private hudCargo: HTMLElement;
  private muteIcon: HTMLElement;

  private currentReadout: HTMLElement;
  private targetReadout: HTMLElement;
  private fuelChip: HTMLElement;
  private fuelVal: HTMLElement;
  private parVal: HTMLElement;

  private placeConsole: HTMLElement;
  private pvGrid: HTMLElement;
  private tilesLayer: HTMLElement;
  private thrusterButtons: HTMLButtonElement[];

  private slotElements = new Map<number, HTMLElement>();
  private digitTiles: HTMLElement[] = [];
  private prevZeroPowers = new Set<number>();

  private currentValRef: DecimalValue | null = null;
  private resizeObserver: ResizeObserver;

  constructor(private cb: ConsoleCallbacks) {
    this.topHud = document.getElementById('top-hud')!;
    this.statusBanner = document.getElementById('status-banner')!;
    this.consoleDock = document.getElementById('console-dock')!;
    this.titleModal = document.getElementById('title-modal')!;
    this.endModal = document.getElementById('end-modal')!;

    this.sectorDot = document.getElementById('sector-dot')!;
    this.sectorLabel = document.getElementById('sector-label')!;
    this.missionCounter = document.getElementById('mission-counter')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.hudStreak = document.getElementById('hud-streak')!;
    this.hudShields = document.getElementById('hud-shields')!;
    this.hudCargo = document.getElementById('hud-cargo')!;
    this.muteIcon = document.getElementById('mute-icon')!;

    this.currentReadout = document.getElementById('current-readout')!;
    this.targetReadout = document.getElementById('target-readout')!;
    this.fuelChip = document.getElementById('fuel-chip')!;
    this.fuelVal = document.getElementById('fuel-val')!;
    this.parVal = document.getElementById('par-val')!;

    this.placeConsole = document.getElementById('place-console')!;
    this.pvGrid = document.getElementById('pv-grid')!;
    this.tilesLayer = document.getElementById('tiles-layer')!;
    this.thrusterButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.thruster-btn')
    );

    this.buildPlaceValueGrid();
    this.bindEvents();
    this.updateTouchCopy();

    // Reposition sliding digit tiles whenever console resizes
    this.resizeObserver = new ResizeObserver(() => {
      if (this.currentValRef) {
        this.positionDigitTiles(this.currentValRef, false);
      }
    });
    this.resizeObserver.observe(this.placeConsole);
  }

  private buildPlaceValueGrid(): void {
    this.pvGrid.innerHTML = '';
    this.slotElements.clear();

    for (const col of PLACE_COLUMNS) {
      const colEl = document.createElement('div');
      colEl.className = `pv-col${col.isDecimal ? ' decimal-side' : ''}`;
      colEl.dataset.power = String(col.power);

      const header = document.createElement('div');
      header.className = 'pv-header';
      header.innerHTML = `<span class="pv-name">${col.shortLabel}</span><span class="pv-pow">${col.powText}</span>`;

      const slot = document.createElement('div');
      slot.className = 'pv-slot';
      slot.dataset.power = String(col.power);

      colEl.appendChild(header);
      colEl.appendChild(slot);
      this.pvGrid.appendChild(colEl);
      this.slotElements.set(col.power, slot);

      // Insert Fixed Luminous Gold Decimal Anchor right after Ones (power 0)
      if (col.power === 0) {
        const anchor = document.createElement('div');
        anchor.className = 'pv-decimal-anchor';
        anchor.innerHTML =
          '<div class="decimal-beam"></div><span class="decimal-tag">DEC</span><div class="decimal-dot" aria-label="Decimal Point"></div>';
        this.pvGrid.appendChild(anchor);
      }
    }
  }

  private bindEvents(): void {
    document.getElementById('btn-start')?.addEventListener('click', () => {
      this.cb.onStart();
    });

    document.getElementById('btn-restart')?.addEventListener('click', () => {
      this.cb.onRestart();
    });

    document.getElementById('btn-mute')?.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMutedVisual(muted);
    });

    for (const btn of this.thrusterButtons) {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.shift);
        if (!Number.isFinite(delta)) return;
        btn.classList.add('fired');
        setTimeout(() => btn.classList.remove('fired'), 130);
        this.cb.onFireThruster(delta);
      });
    }
  }

  private updateTouchCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const hint = document.getElementById('title-control-hint');
    if (hint) {
      hint.textContent = isCoarse
        ? 'Tap ×10ⁿ or ÷10ⁿ thruster buttons to slide digit tiles'
        : 'Keys 1–6 or ←/→ to fire thrusters • Click or tap buttons';
    }
  }

  setMutedVisual(muted: boolean): void {
    this.muteIcon.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  showTitle(save: SaveData): void {
    this.titleModal.classList.remove('hidden');
    this.endModal.classList.add('hidden');
    this.topHud.classList.add('hidden');
    this.statusBanner.classList.add('hidden');
    this.consoleDock.classList.add('hidden');

    const bestScoreEl = document.getElementById('title-best-score');
    const bestCargoEl = document.getElementById('title-best-cargo');
    if (bestScoreEl) bestScoreEl.textContent = save.highScore.toLocaleString();
    if (bestCargoEl) bestCargoEl.textContent = String(save.bestCargo);
  }

  showPlaying(): void {
    this.titleModal.classList.add('hidden');
    this.endModal.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.statusBanner.classList.remove('hidden');
    this.consoleDock.classList.remove('hidden');
  }

  showEndModal(opts: {
    victory: boolean;
    score: number;
    cargo: number;
    bestStreak: number;
  }): void {
    this.endModal.classList.remove('hidden');
    const kicker = document.getElementById('end-kicker');
    const title = document.getElementById('end-title');
    const desc = document.getElementById('end-desc');
    const scoreEl = document.getElementById('end-score');
    const cargoEl = document.getElementById('end-cargo');
    const streakEl = document.getElementById('end-streak');

    if (kicker) {
      kicker.textContent = opts.victory ? 'Master Dockmaster' : 'Shield Cells Depleted';
    }
    if (title) {
      title.innerHTML = opts.victory
        ? 'ALL SECTORS <span>DOCKED!</span>'
        : 'SHIFT <span>INTERRUPTED</span>';
    }
    if (desc) {
      desc.textContent = opts.victory
        ? 'Outstanding place-value precision across Microscopic, Planetary, and Galactic Docks!'
        : 'Your spacecraft ran out of thruster fuel. Re-engage the console and align those powers of 10!';
    }
    if (scoreEl) scoreEl.textContent = opts.score.toLocaleString();
    if (cargoEl) cargoEl.textContent = String(opts.cargo);
    if (streakEl) streakEl.textContent = `${opts.bestStreak}×`;
  }

  updateHud(opts: {
    mission: MissionDef;
    missionIndex: number;
    totalMissions: number;
    score: number;
    streak: number;
    lives: number;
    cargoCount: number;
    fuelLeft: number;
    parMoves: number;
    targetVal: DecimalValue;
  }): void {
    this.sectorDot.style.background = opts.mission.sectorHex;
    this.sectorDot.style.boxShadow = `0 0 10px ${opts.mission.sectorHex}`;
    this.sectorLabel.textContent = opts.mission.sectorName;
    this.missionCounter.textContent = `${opts.missionIndex + 1}/${opts.totalMissions}`;
    this.hudScore.textContent = opts.score.toLocaleString();
    this.hudStreak.textContent = `${opts.streak}×`;
    this.hudCargo.textContent = String(opts.cargoCount);
    this.targetReadout.textContent = formatDecimal(opts.targetVal);
    this.fuelVal.textContent = String(opts.fuelLeft);
    this.parVal.textContent = String(opts.parMoves);
    this.fuelChip.classList.toggle('low', opts.fuelLeft <= 2);

    const cells = this.hudShields.querySelectorAll('.shield-cell');
    cells.forEach((cell, idx) => {
      cell.classList.toggle('spent', idx >= opts.lives);
    });
  }

  /**
   * Initializes persistent significant-digit tile elements for a new mission.
   */
  initMissionTiles(val: DecimalValue): void {
    this.tilesLayer.innerHTML = '';
    this.digitTiles = [];
    this.prevZeroPowers.clear();
    this.placeConsole.classList.remove('flash-overshoot', 'flash-docked');

    for (let i = 0; i < val.sigDigits.length; i++) {
      const tile = document.createElement('div');
      tile.className = 'digit-tile';
      tile.textContent = val.sigDigits[i];
      this.tilesLayer.appendChild(tile);
      this.digitTiles.push(tile);
    }

    this.currentValRef = val;
    this.renderPlaceholderZeros(val, false);
    this.currentReadout.textContent = formatDecimal(val);
    this.updateThrusterButtons(val, false);

    // Position immediately without slide animation on mission load
    requestAnimationFrame(() => {
      this.positionDigitTiles(val, false);
    });
  }

  /**
   * Updates digit tiles with smooth slide animation and highlights any newly annexed placeholder zeros.
   * Returns true if new placeholder zeros were annexed on this shift!
   */
  updateValue(val: DecimalValue, locked: boolean): boolean {
    this.currentValRef = val;
    this.currentReadout.textContent = formatDecimal(val);
    const annexedNewZero = this.renderPlaceholderZeros(val, true);
    this.positionDigitTiles(val, true);
    this.updateThrusterButtons(val, locked);

    for (const tile of this.digitTiles) {
      tile.classList.toggle('docked-glow', locked);
    }

    return annexedNewZero;
  }

  private renderPlaceholderZeros(val: DecimalValue, animateNew: boolean): boolean {
    const cells = getColumnCells(val);
    const nextZeros = new Set<number>();
    let annexedNew = false;

    for (const cell of cells) {
      const slot = this.slotElements.get(cell.power);
      if (!slot) continue;

      if (cell.kind === 'zero') {
        nextZeros.add(cell.power);
        slot.classList.add('has-zero');
        const wasZero = this.prevZeroPowers.has(cell.power);
        if (!wasZero) {
          slot.innerHTML = '<span class="placeholder-zero">0</span>';
          if (animateNew) annexedNew = true;
        }
      } else {
        slot.classList.remove('has-zero');
        slot.innerHTML = '';
      }
    }

    this.prevZeroPowers = nextZeros;
    return annexedNew;
  }

  private positionDigitTiles(val: DecimalValue, animate: boolean): void {
    const layerRect = this.tilesLayer.getBoundingClientRect();
    if (layerRect.width === 0) return;

    const cells = getColumnCells(val);
    for (const cell of cells) {
      if (cell.kind !== 'digit') continue;
      const tile = this.digitTiles[cell.digitIndex];
      const slot = this.slotElements.get(cell.power);
      if (!tile || !slot) continue;

      const slotRect = slot.getBoundingClientRect();
      const x = slotRect.left - layerRect.left;
      const y = slotRect.top - layerRect.top;

      if (!animate) {
        tile.style.transition = 'none';
      }
      tile.style.width = `${slotRect.width}px`;
      tile.style.height = `${slotRect.height}px`;
      tile.style.transform = `translate3d(${x}px, ${y}px, 0)`;

      if (!animate) {
        // Force reflow so subsequent moves animate cleanly
        void tile.offsetWidth;
        tile.style.transition = '';
      }
    }
  }

  updateThrusterButtons(val: DecimalValue, locked: boolean): void {
    for (const btn of this.thrusterButtons) {
      const delta = Number(btn.dataset.shift);
      btn.disabled = locked || !canShift(val, delta);
    }
  }

  setStatus(text: string, mode: 'normal' | 'overshoot' | 'docked'): void {
    this.statusBanner.textContent = text;
    this.statusBanner.classList.remove('overshoot', 'docked');
    this.placeConsole.classList.remove('flash-overshoot', 'flash-docked');

    if (mode === 'overshoot') {
      this.statusBanner.classList.add('overshoot');
      this.placeConsole.classList.add('flash-overshoot');
    } else if (mode === 'docked') {
      this.statusBanner.classList.add('docked');
      this.placeConsole.classList.add('flash-docked');
    }
  }

  dispose(): void {
    this.resizeObserver.disconnect();
  }
}
