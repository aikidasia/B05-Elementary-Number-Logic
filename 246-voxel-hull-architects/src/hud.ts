import { CONTRACTS, UPGRADE_DEFS, getEffectiveLimits, getPayoutMultiplier } from './contracts';
import type {
  CompositeSplit,
  ContractDef,
  PrismDims,
  SaveData,
  UpgradeState,
  ValidationResult,
} from './types';

export interface HudCallbacks {
  onStart: () => void;
  onSelectContract: (index: number) => void;
  onChangeDim: (which: 'A' | 'B', axis: 'L' | 'W' | 'H', value: number) => void;
  onChangeSplit: (split: CompositeSplit) => void;
  onSubmitCargo: () => void;
  onResetView: () => void;
  onToggleMute: () => void;
  onBuyUpgrade: (key: keyof UpgradeState) => void;
  onNextContract: () => void;
}

export class HudController {
  private cbs: HudCallbacks;

  // DOM references
  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private hudRoot: HTMLElement;
  private contractSelect: HTMLSelectElement;
  private targetBadge: HTMLElement;
  private creditsEl: HTMLElement;
  private upgradesBtn: HTMLButtonElement;
  private upgradesBadge: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private resetViewBtn: HTMLButtonElement;

  private briefEl: HTMLElement;
  private constraintTag: HTMLElement;
  private formulaPanel: HTMLElement;
  private controlsBody: HTMLElement;
  private loadBtn: HTMLButtonElement;
  private controlHintEl: HTMLElement;

  private feedbackBanner: HTMLElement;
  private feedbackTitle: HTMLElement;
  private feedbackDetail: HTMLElement;

  private completeModal: HTMLElement;
  private completeSummary: HTMLElement;
  private completeReward: HTMLElement;
  private completeStars: HTMLElement;
  private nextContractBtn: HTMLButtonElement;

  private upgradesModal: HTMLElement;
  private upgradesList: HTMLElement;
  private upgradesCloseBtn: HTMLButtonElement;

  private feedbackTimer = 0;

  constructor(callbacks: HudCallbacks) {
    this.cbs = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.startBtn = document.getElementById('btn-start') as HTMLButtonElement;
    this.hudRoot = document.getElementById('hud-root')!;
    this.contractSelect = document.getElementById('contract-select') as HTMLSelectElement;
    this.targetBadge = document.getElementById('target-badge')!;
    this.creditsEl = document.getElementById('credits-value')!;
    this.upgradesBtn = document.getElementById('btn-upgrades') as HTMLButtonElement;
    this.upgradesBadge = document.getElementById('upgrades-badge')!;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
    this.resetViewBtn = document.getElementById('btn-reset-view') as HTMLButtonElement;

    this.briefEl = document.getElementById('contract-brief')!;
    this.constraintTag = document.getElementById('constraint-tag')!;
    this.formulaPanel = document.getElementById('formula-panel')!;
    this.controlsBody = document.getElementById('controls-body')!;
    this.loadBtn = document.getElementById('btn-load-cargo') as HTMLButtonElement;
    this.controlHintEl = document.getElementById('control-hint')!;

    this.feedbackBanner = document.getElementById('feedback-banner')!;
    this.feedbackTitle = document.getElementById('feedback-title')!;
    this.feedbackDetail = document.getElementById('feedback-detail')!;

    this.completeModal = document.getElementById('complete-modal')!;
    this.completeSummary = document.getElementById('complete-summary')!;
    this.completeReward = document.getElementById('complete-reward')!;
    this.completeStars = document.getElementById('complete-stars')!;
    this.nextContractBtn = document.getElementById('btn-next-contract') as HTMLButtonElement;

    this.upgradesModal = document.getElementById('upgrades-modal')!;
    this.upgradesList = document.getElementById('upgrades-list')!;
    this.upgradesCloseBtn = document.getElementById('btn-upgrades-close') as HTMLButtonElement;

    this.bindEvents();
    this.updateDeviceHint();
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => this.cbs.onStart());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay && this.startBtn.dataset.gate === 'ready') {
        this.cbs.onStart();
      }
    });

    this.contractSelect.addEventListener('change', () => {
      this.cbs.onSelectContract(Number(this.contractSelect.value));
    });

    this.loadBtn.addEventListener('click', () => this.cbs.onSubmitCargo());
    this.resetViewBtn.addEventListener('click', () => this.cbs.onResetView());
    this.muteBtn.addEventListener('click', () => this.cbs.onToggleMute());

    this.upgradesBtn.addEventListener('click', () => this.toggleUpgradesModal(true));
    this.upgradesCloseBtn.addEventListener('click', () => this.toggleUpgradesModal(false));
    this.upgradesModal.addEventListener('click', (e) => {
      if (e.target === this.upgradesModal) this.toggleUpgradesModal(false);
    });

    this.nextContractBtn.addEventListener('click', () => {
      this.completeModal.classList.add('hidden');
      this.cbs.onNextContract();
    });
  }

  private updateDeviceHint(): void {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    this.controlHintEl.textContent = isCoarse
      ? 'Drag to orbit · Pinch to zoom · Tap deck tiles or use steppers'
      : 'Drag or Q/E to orbit · Scroll to zoom · Click deck tiles · R reset view';
  }

  setReady(): void {
    this.startBtn.disabled = false;
    this.startBtn.dataset.gate = 'ready';
    this.startBtn.textContent = 'LAUNCH SHIPYARD';
  }

  showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');
  }

  setMuted(muted: boolean): void {
    this.muteBtn.textContent = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
    this.muteBtn.classList.toggle('is-muted', muted);
  }

  setCraneBusy(busy: boolean): void {
    this.loadBtn.disabled = busy;
    this.loadBtn.textContent = busy ? 'LOWERING CRANE...' : 'LOAD CARGO';
  }

  renderContractOptions(save: SaveData): void {
    const cur = save.currentContractIdx;
    this.contractSelect.innerHTML = '';
    CONTRACTS.forEach((ct, i) => {
      const opt = document.createElement('option');
      const stars = save.completedContracts[ct.id] || 0;
      const badge = stars > 0 ? ` [${'★'.repeat(stars)}]` : '';
      const tag = ct.mode === 'composite' ? 'L-HULL' : 'PRISM';
      opt.value = String(i);
      opt.textContent = `${ct.code} · ${ct.title} (${tag})${badge}`;
      if (i === cur) opt.selected = true;
      this.contractSelect.appendChild(opt);
    });
  }

  updateHud(
    contract: ContractDef,
    save: SaveData,
    dimsA: PrismDims,
    dimsB: PrismDims,
    split: CompositeSplit
  ): void {
    const limits = getEffectiveLimits(contract, save.upgrades);
    this.creditsEl.textContent = `${save.credits} CR`;
    this.targetBadge.textContent = `TARGET: ${contract.targetVolume} u³`;
    this.briefEl.textContent = contract.brief;

    // Show special constraint pill if present
    if (contract.specialConstraint) {
      this.constraintTag.textContent = `REQ: ${contract.specialConstraint.label}`;
      this.constraintTag.classList.remove('hidden');
    } else if (contract.mode === 'composite') {
      this.constraintTag.textContent = 'COMPOSITE: V = V₁ + V₂ (NO OVERLAP)';
      this.constraintTag.classList.remove('hidden');
    } else {
      this.constraintTag.classList.add('hidden');
    }

    // Check if any upgrade is affordable
    const canAffordAny = UPGRADE_DEFS.some((u) => {
      const tier = save.upgrades[u.key];
      return tier < u.maxTier && save.credits >= u.costs[tier];
    });
    this.upgradesBadge.classList.toggle('hidden', !canAffordAny);

    // Formula readout
    if (contract.mode === 'single') {
      const base = dimsA.L * dimsA.W;
      const vol = base * dimsA.H;
      const diff = vol - contract.targetVolume;
      const statusCls = diff === 0 ? 'match' : diff > 0 ? 'over' : 'under';
      const diffText = diff === 0 ? 'EXACT MATCH' : diff > 0 ? `+${diff} u³ OVER` : `${diff} u³ SHORT`;

      this.formulaPanel.innerHTML = `
        <div class="formula-row">
          <span class="f-label">Base Area (B)</span>
          <span class="f-val mono">${dimsA.L} × ${dimsA.W} = <strong>${base} u²</strong></span>
        </div>
        <div class="formula-row">
          <span class="f-label">Volume (B × H)</span>
          <span class="f-val mono">${base} × ${dimsA.H} = <strong>${vol} u³</strong></span>
        </div>
        <div class="formula-status ${statusCls} mono">${vol} / ${contract.targetVolume} u³ · ${diffText}</div>
      `;

      this.controlsBody.innerHTML = '';
      this.controlsBody.appendChild(
        this.makeDimRow('Length (L)', 'A', 'L', dimsA.L, limits.maxL, '#22d3ee')
      );
      this.controlsBody.appendChild(
        this.makeDimRow('Width (W)', 'A', 'W', dimsA.W, limits.maxW, '#38bdf8')
      );
      this.controlsBody.appendChild(
        this.makeDimRow('Height (H)', 'A', 'H', dimsA.H, limits.maxH, '#34d399')
      );
    } else {
      const volA = dimsA.L * dimsA.W * dimsA.H;
      const volB = dimsB.L * dimsB.W * dimsB.H;
      const total = volA + volB;
      const diff = total - contract.targetVolume;
      const statusCls = diff === 0 ? 'match' : diff > 0 ? 'over' : 'under';
      const diffText = diff === 0 ? 'VOLUME MATCH' : diff > 0 ? `+${diff} u³ OVER` : `${diff} u³ SHORT`;

      this.formulaPanel.innerHTML = `
        <div class="formula-row">
          <span class="f-label"><span class="dot dot-a"></span>Prism A (V₁)</span>
          <span class="f-val mono">${dimsA.L}×${dimsA.W}×${dimsA.H} = <strong>${volA} u³</strong></span>
        </div>
        <div class="formula-row">
          <span class="f-label"><span class="dot dot-b"></span>Prism B (V₂)</span>
          <span class="f-val mono">${dimsB.L}×${dimsB.W}×${dimsB.H} = <strong>${volB} u³</strong></span>
        </div>
        <div class="formula-status ${statusCls} mono">V₁ + V₂ = ${total} / ${contract.targetVolume} u³ · ${diffText}</div>
      `;

      this.controlsBody.innerHTML = '';
      // Split orientation selector (disabled when stepped hull fixes orientation)
      if (!contract.composite?.stepped) {
        const splitRow = document.createElement('div');
        splitRow.className = 'split-toggle';
        const btnH = document.createElement('button');
        btnH.type = 'button';
        btnH.className = `split-btn ${split === 'horizontal' ? 'active' : ''}`;
        btnH.textContent = 'Horizontal Slice';
        btnH.addEventListener('click', () => this.cbs.onChangeSplit('horizontal'));

        const btnV = document.createElement('button');
        btnV.type = 'button';
        btnV.className = `split-btn ${split === 'vertical' ? 'active' : ''}`;
        btnV.textContent = 'Vertical Slice';
        btnV.addEventListener('click', () => this.cbs.onChangeSplit('vertical'));

        splitRow.append(btnH, btnV);
        this.controlsBody.appendChild(splitRow);
      }

      const secA = document.createElement('div');
      secA.className = 'prism-group prism-a';
      secA.innerHTML = '<div class="prism-hdr"><span class="dot dot-a"></span>PRISM A (CYAN)</div>';
      secA.appendChild(this.makeCompactTriple('A', dimsA, limits));
      this.controlsBody.appendChild(secA);

      const secB = document.createElement('div');
      secB.className = 'prism-group prism-b';
      secB.innerHTML = '<div class="prism-hdr"><span class="dot dot-b"></span>PRISM B (AMBER)</div>';
      secB.appendChild(this.makeCompactTriple('B', dimsB, limits));
      this.controlsBody.appendChild(secB);
    }

    this.renderUpgradesList(save);
  }

  private makeDimRow(
    label: string,
    which: 'A' | 'B',
    axis: 'L' | 'W' | 'H',
    val: number,
    max: number,
    accent: string
  ): HTMLElement {
    const row = document.createElement('div');
    row.className = 'dim-row';

    const hdr = document.createElement('div');
    hdr.className = 'dim-hdr';
    hdr.innerHTML = `<span style="color:${accent}">${label}</span><span class="mono">${val} / ${max}</span>`;

    const ctrl = document.createElement('div');
    ctrl.className = 'dim-ctrl';

    const dec = document.createElement('button');
    dec.type = 'button';
    dec.className = 'step-btn';
    dec.textContent = '−';
    dec.disabled = val <= 1;
    dec.addEventListener('click', () => this.cbs.onChangeDim(which, axis, Math.max(1, val - 1)));

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'dim-slider';
    slider.min = '1';
    slider.max = String(max);
    slider.value = String(val);
    slider.addEventListener('input', () => {
      this.cbs.onChangeDim(which, axis, Number(slider.value));
    });

    const inc = document.createElement('button');
    inc.type = 'button';
    inc.className = 'step-btn';
    inc.textContent = '+';
    inc.disabled = val >= max;
    inc.addEventListener('click', () => this.cbs.onChangeDim(which, axis, Math.min(max, val + 1)));

    ctrl.append(dec, slider, inc);
    row.append(hdr, ctrl);
    return row;
  }

  private makeCompactTriple(
    which: 'A' | 'B',
    dims: PrismDims,
    limits: { maxL: number; maxW: number; maxH: number }
  ): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'triple-grid';
    const axes: Array<{ k: 'L' | 'W' | 'H'; max: number }> = [
      { k: 'L', max: limits.maxL },
      { k: 'W', max: limits.maxW },
      { k: 'H', max: limits.maxH },
    ];
    for (const ax of axes) {
      const cell = document.createElement('div');
      cell.className = 'mini-step';
      const lbl = document.createElement('span');
      lbl.className = 'mini-lbl';
      lbl.textContent = ax.k;

      const dec = document.createElement('button');
      dec.type = 'button';
      dec.className = 'mini-btn';
      dec.textContent = '−';
      dec.disabled = dims[ax.k] <= 1;
      dec.addEventListener('click', () =>
        this.cbs.onChangeDim(which, ax.k, Math.max(1, dims[ax.k] - 1))
      );

      const num = document.createElement('span');
      num.className = 'mini-val mono';
      num.textContent = String(dims[ax.k]);

      const inc = document.createElement('button');
      inc.type = 'button';
      inc.className = 'mini-btn';
      inc.textContent = '+';
      inc.disabled = dims[ax.k] >= ax.max;
      inc.addEventListener('click', () =>
        this.cbs.onChangeDim(which, ax.k, Math.min(ax.max, dims[ax.k] + 1))
      );

      cell.append(lbl, dec, num, inc);
      wrap.appendChild(cell);
    }
    return wrap;
  }

  showFeedback(result: ValidationResult): void {
    this.feedbackTitle.textContent = result.message;
    this.feedbackDetail.textContent = result.detail;
    this.feedbackBanner.classList.remove('hidden', 'is-ok', 'is-err');
    this.feedbackBanner.classList.add(result.status === 'exact' ? 'is-ok' : 'is-err');
    this.feedbackTimer = result.status === 'exact' ? 3.5 : 5.5;
  }

  hideFeedback(): void {
    this.feedbackBanner.classList.add('hidden');
    this.feedbackTimer = 0;
  }

  showContractComplete(
    contract: ContractDef,
    result: ValidationResult,
    earnedCredits: number,
    stars: number,
    hasNext: boolean
  ): void {
    this.completeSummary.textContent = `${contract.code} · ${contract.title} — ${result.detail}`;
    this.completeReward.textContent = `+${earnedCredits} CR EARNED`;
    this.completeStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    this.nextContractBtn.textContent = hasNext ? 'NEXT CONTRACT →' : 'REPLAY CONTRACTS';
    this.completeModal.classList.remove('hidden');
  }

  toggleUpgradesModal(open?: boolean): void {
    const shouldOpen = open ?? this.upgradesModal.classList.contains('hidden');
    this.upgradesModal.classList.toggle('hidden', !shouldOpen);
  }

  private renderUpgradesList(save: SaveData): void {
    this.upgradesList.innerHTML = '';
    const mult = getPayoutMultiplier(save.upgrades);

    for (const def of UPGRADE_DEFS) {
      const tier = save.upgrades[def.key];
      const maxed = tier >= def.maxTier;
      const cost = maxed ? 0 : def.costs[tier];
      const canBuy = !maxed && save.credits >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div class="upg-info">
          <div class="upg-name">${def.name} <span class="upg-tier mono">LVL ${tier}/${def.maxTier}</span></div>
          <div class="upg-desc">${maxed ? 'Maximum shipyard specification unlocked.' : def.descriptions[tier]}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upg-buy-btn mono';
      btn.disabled = maxed || !canBuy;
      btn.textContent = maxed ? 'MAXED' : `${cost} CR`;
      btn.addEventListener('click', () => this.cbs.onBuyUpgrade(def.key));

      card.appendChild(btn);
      this.upgradesList.appendChild(card);
    }

    const footerNote = document.createElement('div');
    footerNote.className = 'upg-note mono';
    footerNote.textContent = `Current Contract Payout Multiplier: ${Math.round(mult * 100)}%`;
    this.upgradesList.appendChild(footerNote);
  }

  tick(dt: number): void {
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= dt;
      if (this.feedbackTimer <= 0) {
        this.hideFeedback();
      }
    }
  }
}
