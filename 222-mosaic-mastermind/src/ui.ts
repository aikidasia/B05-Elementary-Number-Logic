import { ROOM_LEVELS, TILE_SHOP_ITEMS, TRIM_SHOP_ITEMS } from './data';
import { StudioSceneStateEvent } from './scenes/StudioScene';
import { InspectionResult, RectRegion, SaveData, TileStyleId, WallTrimId } from './types';

export interface UIActions {
  onStart: () => void;
  onUndo: () => void;
  onClear: () => void;
  onToggleHint: () => void;
  onToggleMute: () => void;
  onSelectLevel: (index: number) => void;
  onInspect: (totalTiles: number) => void;
  onAdjustOrder: () => void;
  onNextLevel: () => void;
  onBuyOrEquipTile: (id: TileStyleId) => void;
  onBuyOrEquipTrim: (id: WallTrimId) => void;
  onUiClick: () => void;
}

export class StudioUI {
  private actions: UIActions;

  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private topBar = document.getElementById('top-bar') as HTMLElement;
  private playArea = document.getElementById('play-area') as HTMLElement;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnRooms = document.getElementById('btn-rooms') as HTMLButtonElement;
  private hudRoomNum = document.getElementById('hud-room-num') as HTMLElement;
  private hudRoomName = document.getElementById('hud-room-name') as HTMLElement;
  private hudCoins = document.getElementById('hud-coins') as HTMLElement;
  private btnShop = document.getElementById('btn-shop') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private stepBanner = document.getElementById('step-banner') as HTMLElement;
  private btnUndo = document.getElementById('btn-undo') as HTMLButtonElement;
  private btnClear = document.getElementById('btn-clear') as HTMLButtonElement;
  private btnHint = document.getElementById('btn-hint') as HTMLButtonElement;

  private trayStatus = document.getElementById('tray-status') as HTMLElement;
  private trayTip = document.getElementById('tray-tip') as HTMLElement;
  private regionList = document.getElementById('region-list') as HTMLElement;
  private inputTotal = document.getElementById('input-total') as HTMLInputElement;
  private btnTotalDec = document.getElementById('btn-total-dec') as HTMLButtonElement;
  private btnTotalInc = document.getElementById('btn-total-inc') as HTMLButtonElement;
  private btnSumSections = document.getElementById('btn-sum-sections') as HTMLButtonElement;
  private btnInspect = document.getElementById('btn-inspect') as HTMLButtonElement;

  private inspectModal = document.getElementById('inspect-modal') as HTMLElement;
  private inspectTitle = document.getElementById('inspect-title') as HTMLElement;
  private inspectStamp = document.getElementById('inspect-stamp') as HTMLElement;
  private inspectSummary = document.getElementById('inspect-summary') as HTMLElement;
  private inspectReward = document.getElementById('inspect-reward') as HTMLElement;
  private inspectActions = document.getElementById('inspect-actions') as HTMLElement;

  private shopModal = document.getElementById('shop-modal') as HTMLElement;
  private btnShopClose = document.getElementById('btn-shop-close') as HTMLButtonElement;
  private shopTilesGrid = document.getElementById('shop-tiles-grid') as HTMLElement;
  private shopTrimsGrid = document.getElementById('shop-trims-grid') as HTMLElement;

  private roomsModal = document.getElementById('rooms-modal') as HTMLElement;
  private btnRoomsClose = document.getElementById('btn-rooms-close') as HTMLButtonElement;
  private roomsGrid = document.getElementById('rooms-grid') as HTMLElement;

  private sectionValues = new Map<string, number>();
  private lastRegionsKey = '';
  private currentRegions: RectRegion[] = [];
  private canInspect = false;

  constructor(actions: UIActions) {
    this.actions = actions;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.actions.onStart();
    });

    this.btnUndo.addEventListener('click', () => this.actions.onUndo());
    this.btnClear.addEventListener('click', () => this.actions.onClear());
    this.btnHint.addEventListener('click', () => this.actions.onToggleHint());
    this.btnMute.addEventListener('click', () => this.actions.onToggleMute());

    this.btnShop.addEventListener('click', () => {
      this.actions.onUiClick();
      this.shopModal.classList.remove('hidden');
    });
    this.btnShopClose.addEventListener('click', () => {
      this.actions.onUiClick();
      this.shopModal.classList.add('hidden');
    });

    this.btnRooms.addEventListener('click', () => {
      this.actions.onUiClick();
      this.roomsModal.classList.remove('hidden');
    });
    this.btnRoomsClose.addEventListener('click', () => {
      this.actions.onUiClick();
      this.roomsModal.classList.add('hidden');
    });

    this.btnTotalDec.addEventListener('click', () => {
      this.actions.onUiClick();
      this.setTotalValue(Math.max(0, this.getTotalValue() - 1));
    });
    this.btnTotalInc.addEventListener('click', () => {
      this.actions.onUiClick();
      this.setTotalValue(Math.min(200, this.getTotalValue() + 1));
    });
    this.inputTotal.addEventListener('input', () => {
      this.updateInspectButtonState();
    });

    this.btnSumSections.addEventListener('click', () => {
      this.actions.onUiClick();
      let sum = 0;
      for (const reg of this.currentRegions) {
        sum += this.sectionValues.get(reg.id) ?? 0;
      }
      this.setTotalValue(sum);
    });

    this.btnInspect.addEventListener('click', () => {
      const total = this.getTotalValue();
      if (total > 0 && this.canInspect) {
        this.actions.onInspect(total);
      }
    });
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.topBar.classList.add('hidden');
    this.playArea.classList.add('hidden');
    this.inspectModal.classList.add('hidden');
    this.shopModal.classList.add('hidden');
    this.roomsModal.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.topBar.classList.remove('hidden');
    this.playArea.classList.remove('hidden');
  }

  public hideInspectionModal(): void {
    this.inspectModal.classList.add('hidden');
  }

  public getTotalValue(): number {
    const val = parseInt(this.inputTotal.value, 10);
    return Number.isFinite(val) && val >= 0 ? val : 0;
  }

  public setTotalValue(val: number): void {
    const clamped = Math.max(0, Math.min(200, Math.floor(val)));
    this.inputTotal.value = String(clamped);
    this.updateInspectButtonState();
  }

  public resetOrderInputs(): void {
    this.sectionValues.clear();
    this.lastRegionsKey = '';
    this.setTotalValue(0);
  }

  public updateSaveHud(save: SaveData, currentLevelIndex: number): void {
    this.hudCoins.textContent = String(save.coins);
    this.btnMute.textContent = save.muted ? 'Sound: Off' : 'Sound: On';
    this.renderShop(save);
    this.renderRoomSelect(save, currentLevelIndex);
  }

  public updateStudioState(state: StudioSceneStateEvent): void {
    this.hudRoomNum.textContent = `Room ${state.level.index + 1}/${ROOM_LEVELS.length}`;
    this.hudRoomName.textContent = state.level.name;

    this.btnUndo.disabled = state.cutCount === 0 || state.phase === 'laying';
    this.btnClear.disabled = state.cutCount === 0 || state.phase === 'laying';
    this.btnHint.classList.toggle('btn-active', state.hintVisible);
    this.btnHint.textContent = state.hintVisible ? 'Hide Hint' : 'Blueprint Hint';

    this.currentRegions = state.regions;
    this.canInspect = state.allValidRectangles && state.phase === 'calculating';

    if (state.phase === 'laying') {
      this.stepBanner.innerHTML = '<strong>Laying Tiles...</strong> Counting every mosaic square!';
      this.trayStatus.textContent = 'Laying mosaic tiles...';
      this.btnInspect.disabled = true;
      return;
    }

    if (!state.allValidRectangles) {
      this.stepBanner.innerHTML =
        '<strong>Step 1:</strong> Tap or drag along a gridline to slice the floor into rectangles.';
      this.trayStatus.textContent = state.level.shapeLabel;
      this.trayTip.classList.remove('hidden');
      this.trayTip.innerHTML = `<strong>Tip:</strong> ${state.level.clientQuote}`;
      this.regionList.innerHTML = '';
      this.btnSumSections.classList.add('hidden');
      this.lastRegionsKey = '';
      this.updateInspectButtonState();
      return;
    }

    // Valid rectangles! Step 2: Calculate Area
    this.stepBanner.innerHTML =
      '<strong>Step 2:</strong> Multiply Length × Width for each rectangle, sum them, and order tiles!';
    this.trayStatus.textContent = `${state.regions.length} rectangles ready!`;
    this.trayTip.classList.add('hidden');
    this.btnSumSections.classList.remove('hidden');

    const regionsKey = state.regions.map((r) => `${r.id}:${r.w}x${r.h}`).join('|');
    if (regionsKey !== this.lastRegionsKey) {
      this.lastRegionsKey = regionsKey;
      this.renderRegionCards(state.regions);
    }
    this.updateInspectButtonState();
  }

  private renderRegionCards(regions: RectRegion[]): void {
    this.regionList.innerHTML = '';
    for (const reg of regions) {
      const existingVal = this.sectionValues.get(reg.id) ?? 0;

      const card = document.createElement('div');
      card.className = 'region-card';

      const labelWrap = document.createElement('div');
      labelWrap.className = 'region-label';

      const swatch = document.createElement('span');
      swatch.className = 'region-swatch';
      swatch.style.background = reg.cssColor;
      swatch.textContent = reg.label;

      const dim = document.createElement('span');
      dim.className = 'region-dim';
      dim.textContent = `${reg.w} × ${reg.h} =`;

      labelWrap.append(swatch, dim);

      const stepper = document.createElement('div');
      stepper.className = 'stepper';

      const decBtn = document.createElement('button');
      decBtn.className = 'step-btn';
      decBtn.type = 'button';
      decBtn.textContent = '−';

      const input = document.createElement('input');
      input.className = 'num-input';
      input.type = 'number';
      input.min = '0';
      input.max = '100';
      input.inputMode = 'numeric';
      input.value = existingVal > 0 ? String(existingVal) : '';
      input.placeholder = '?';

      const incBtn = document.createElement('button');
      incBtn.className = 'step-btn';
      incBtn.type = 'button';
      incBtn.textContent = '+';

      const syncVal = (next: number) => {
        const clamped = Math.max(0, Math.min(100, Math.floor(next)));
        this.sectionValues.set(reg.id, clamped);
        input.value = clamped > 0 ? String(clamped) : '';
      };

      decBtn.addEventListener('click', () => {
        this.actions.onUiClick();
        syncVal((this.sectionValues.get(reg.id) ?? 0) - 1);
      });
      incBtn.addEventListener('click', () => {
        this.actions.onUiClick();
        syncVal((this.sectionValues.get(reg.id) ?? 0) + 1);
      });
      input.addEventListener('input', () => {
        const parsed = parseInt(input.value, 10);
        this.sectionValues.set(reg.id, Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
      });

      stepper.append(decBtn, input, incBtn);
      card.append(labelWrap, stepper);
      this.regionList.append(card);
    }
  }

  private updateInspectButtonState(): void {
    const total = this.getTotalValue();
    this.btnInspect.disabled = !(this.canInspect && total > 0);
  }

  public showInspectionResult(
    result: InspectionResult,
    levelIndex: number,
    regions: RectRegion[]
  ): void {
    const breakdown = regions.map((r) => `${r.label} (${r.w}×${r.h}=${r.area})`).join(' + ');

    if (result.passed) {
      this.inspectTitle.textContent = 'Palace Inspection Complete!';
      this.inspectStamp.textContent = 'APPROVED!';
      this.inspectStamp.className = 'stamp stamp-pass';
      this.inspectSummary.innerHTML = `
        <strong>Exact match: ${result.actual} square units!</strong><br/>
        Zero bare concrete and zero wasted tiles.<br/>
        <span style="font-size:13px;color:var(--ink-soft);">${breakdown} = ${result.actual}</span>
      `;
      this.inspectReward.classList.remove('hidden');
      const bonusNote = result.firstClear && !result.usedHint ? ' (includes +10 No-Hint Bonus!)' : '';
      this.inspectReward.innerHTML = `<span class="coin-dot">G</span> +${result.coinsEarned} Gold Coin Tips${bonusNote}`;

      this.inspectActions.innerHTML = '';
      const shopBtn = document.createElement('button');
      shopBtn.className = 'btn btn-gold';
      shopBtn.type = 'button';
      shopBtn.textContent = 'Visit Shop';
      shopBtn.addEventListener('click', () => {
        this.actions.onUiClick();
        this.inspectModal.classList.add('hidden');
        this.shopModal.classList.remove('hidden');
      });

      const nextBtn = document.createElement('button');
      nextBtn.className = 'btn btn-primary';
      nextBtn.type = 'button';
      nextBtn.textContent =
        levelIndex + 1 < ROOM_LEVELS.length ? 'Next Palace Room' : 'Replay Room 1';
      nextBtn.addEventListener('click', () => {
        this.inspectModal.classList.add('hidden');
        this.actions.onNextLevel();
      });

      this.inspectActions.append(shopBtn, nextBtn);
    } else {
      this.inspectTitle.textContent = 'Inspection Failed';
      this.inspectStamp.textContent = result.diff < 0 ? 'TOO FEW TILES' : 'TOO MANY TILES';
      this.inspectStamp.className = 'stamp stamp-fail';

      if (result.diff < 0) {
        const missing = Math.abs(result.diff);
        this.inspectSummary.innerHTML = `
          You ordered <strong>${result.ordered}</strong> tiles, leaving <strong>${missing}</strong> bare concrete square${missing === 1 ? '' : 's'}!<br/>
          Double-check each rectangle's Length × Width and add them again.
        `;
      } else {
        this.inspectSummary.innerHTML = `
          You ordered <strong>${result.ordered}</strong> tiles, leaving <strong>${result.diff}</strong> wasted surplus tile${result.diff === 1 ? '' : 's'} over budget!<br/>
          Double-check your multiplication and sum, then try again.
        `;
      }
      this.inspectReward.classList.add('hidden');

      this.inspectActions.innerHTML = '';
      const retryBtn = document.createElement('button');
      retryBtn.className = 'btn btn-primary';
      retryBtn.type = 'button';
      retryBtn.textContent = 'Adjust Tile Order';
      retryBtn.addEventListener('click', () => {
        this.inspectModal.classList.add('hidden');
        this.actions.onAdjustOrder();
      });
      this.inspectActions.append(retryBtn);
    }

    this.inspectModal.classList.remove('hidden');
  }

  private renderShop(save: SaveData): void {
    this.shopTilesGrid.innerHTML = '';
    for (const item of TILE_SHOP_ITEMS) {
      const owned = save.unlockedTiles.includes(item.id);
      const equipped = save.equippedTile === item.id;
      const card = document.createElement('div');
      card.className = `shop-card${equipped ? ' equipped' : ''}`;

      const img = document.createElement('img');
      img.className = 'shop-preview-img';
      img.src = item.imagePath;
      img.alt = item.name;

      const name = document.createElement('div');
      name.className = 'shop-name';
      name.textContent = item.name;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'btn btn-cobalt';
        btn.textContent = 'Equipped';
        btn.disabled = true;
      } else if (owned) {
        btn.className = 'btn';
        btn.textContent = 'Equip';
      } else {
        btn.className = 'btn btn-gold';
        btn.textContent = `Buy (${item.price} G)`;
        btn.disabled = save.coins < item.price;
      }
      btn.addEventListener('click', () => this.actions.onBuyOrEquipTile(item.id));

      card.append(img, name, btn);
      this.shopTilesGrid.append(card);
    }

    this.shopTrimsGrid.innerHTML = '';
    for (const item of TRIM_SHOP_ITEMS) {
      const owned = save.unlockedTrims.includes(item.id);
      const equipped = save.equippedTrim === item.id;
      const card = document.createElement('div');
      card.className = `shop-card${equipped ? ' equipped' : ''}`;

      const swatch = document.createElement('div');
      swatch.className = 'trim-swatch';
      swatch.style.background = item.cssInner;
      swatch.style.borderColor = item.cssOuter;
      swatch.style.boxShadow = `inset 0 0 0 3px ${item.cssAccent}`;

      const name = document.createElement('div');
      name.className = 'shop-name';
      name.textContent = item.name;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'btn btn-cobalt';
        btn.textContent = 'Equipped';
        btn.disabled = true;
      } else if (owned) {
        btn.className = 'btn';
        btn.textContent = 'Equip';
      } else {
        btn.className = 'btn btn-gold';
        btn.textContent = `Buy (${item.price} G)`;
        btn.disabled = save.coins < item.price;
      }
      btn.addEventListener('click', () => this.actions.onBuyOrEquipTrim(item.id));

      card.append(swatch, name, btn);
      this.shopTrimsGrid.append(card);
    }
  }

  private renderRoomSelect(save: SaveData, currentLevelIndex: number): void {
    this.roomsGrid.innerHTML = '';
    for (const lvl of ROOM_LEVELS) {
      const completed = save.completedLevels.includes(lvl.id);
      const isCurrent = lvl.index === currentLevelIndex;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card${isCurrent ? ' current' : ''}${completed ? ' completed' : ''}`;

      const title = document.createElement('div');
      title.className = 'level-card-title';
      title.textContent = `${lvl.index + 1}. ${lvl.name}`;

      const meta = document.createElement('div');
      meta.className = 'level-card-meta';
      meta.textContent = `${lvl.shapeLabel} • ${completed ? '✓ Tiled' : `+${lvl.rewardCoins} G`}`;

      card.append(title, meta);
      card.addEventListener('click', () => {
        this.roomsModal.classList.add('hidden');
        this.actions.onSelectLevel(lvl.index);
      });
      this.roomsGrid.append(card);
    }
  }
}
