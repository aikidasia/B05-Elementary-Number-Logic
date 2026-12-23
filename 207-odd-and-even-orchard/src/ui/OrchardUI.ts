import { UPGRADES, WEATHER_LABELS } from '../config';
import { orchardAudio } from '../audio';
import { bus } from '../events';
import type { BasketData, GameStateSnapshot } from '../types';

export class OrchardUI {
  private hudTop = document.getElementById('hud-top')!;
  private hudRound = document.getElementById('hud-round')!;
  private hudGoal = document.getElementById('hud-goal')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudStreak = document.getElementById('hud-streak')!;
  private hudLives = document.getElementById('hud-lives')!;
  private hudCoins = document.getElementById('hud-coins')!;
  private hudWeather = document.getElementById('hud-weather')!;
  private btnMute = document.getElementById('btn-mute')!;

  private workbench = document.getElementById('workbench')!;
  private trayTitle = document.getElementById('tray-title')!;
  private traySlots = document.getElementById('tray-slots')!;
  private trayHint = document.getElementById('tray-hint')!;
  private btnEven = document.getElementById('btn-even')!;
  private btnOdd = document.getElementById('btn-odd')!;
  private btnPairTwo = document.getElementById('btn-pair-two')!;
  private btnPairAll = document.getElementById('btn-pair-all')!;

  private vipCard = document.getElementById('vip-card')!;
  private vipAvatar = document.getElementById('vip-avatar')!;
  private vipName = document.getElementById('vip-name')!;
  private vipQuote = document.getElementById('vip-quote')!;
  private vipTag = document.getElementById('vip-tag')!;

  private toastBanner = document.getElementById('toast-banner')!;
  private toastTimer: number | null = null;

  private titleOverlay = document.getElementById('title-overlay')!;
  private titleBest = document.getElementById('title-best')!;
  private titleControlsBadge = document.getElementById('title-controls-badge')!;
  private btnStart = document.getElementById('btn-start')!;

  private jamOverlay = document.getElementById('jam-overlay')!;
  private jamReason = document.getElementById('jam-reason')!;
  private jamFill = document.getElementById('jam-fill')!;
  private jamTapSection = document.getElementById('jam-tap-section')!;
  private jamPuzzleSection = document.getElementById('jam-puzzle-section')!;
  private jamPuzzleQ = document.getElementById('jam-puzzle-q')!;
  private btnUnjam = document.getElementById('btn-unjam')!;
  private btnPuzzleEven = document.getElementById('btn-puzzle-even')!;
  private btnPuzzleOdd = document.getElementById('btn-puzzle-odd')!;

  private upgradeOverlay = document.getElementById('upgrade-overlay')!;
  private upgradeHeader = document.getElementById('upgrade-header')!;
  private upgradeStats = document.getElementById('upgrade-stats')!;
  private upgradeGrid = document.getElementById('upgrade-grid')!;
  private btnNextRound = document.getElementById('btn-next-round')!;

  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private goTitle = document.getElementById('go-title')!;
  private goSubtitle = document.getElementById('go-subtitle')!;
  private goStats = document.getElementById('go-stats')!;
  private btnRestart = document.getElementById('btn-restart')!;

  private lastBasketRenderKey = '';

  constructor() {
    this.setupTouchCopy();
    this.bindEvents();
  }

  private setupTouchCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.titleControlsBadge.textContent = 'Controls: Drag Cart · Tap Apples & Chutes';
      const evenSub = this.btnEven.querySelector('.chute-sub');
      const oddSub = this.btnOdd.querySelector('.chute-sub');
      if (evenSub) evenSub.textContent = 'All Paired!';
      if (oddSub) oddSub.textContent = '1 Leftover!';
      this.btnUnjam.textContent = 'TAP TO UNJAM!';
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      orchardAudio.unlockAndStartBgm();
      orchardAudio.play('click');
      bus.emit('ui:start');
    });

    this.btnMute.addEventListener('click', () => {
      const muted = orchardAudio.toggleMute();
      this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    });

    this.btnEven.addEventListener('click', () => {
      orchardAudio.unlockAndStartBgm();
      bus.emit('ui:sort', 'even');
    });

    this.btnOdd.addEventListener('click', () => {
      orchardAudio.unlockAndStartBgm();
      bus.emit('ui:sort', 'odd');
    });

    this.btnPairTwo.addEventListener('click', () => {
      orchardAudio.unlockAndStartBgm();
      bus.emit('ui:pairTwo');
    });

    this.btnPairAll.addEventListener('click', () => {
      orchardAudio.unlockAndStartBgm();
      bus.emit('ui:pairAll');
    });

    this.btnUnjam.addEventListener('click', () => {
      orchardAudio.unlockAndStartBgm();
      bus.emit('ui:unjamTap');
    });

    this.btnPuzzleEven.addEventListener('click', () => {
      orchardAudio.unlockAndStartBgm();
      bus.emit('ui:puzzleAnswer', 'even');
    });

    this.btnPuzzleOdd.addEventListener('click', () => {
      orchardAudio.unlockAndStartBgm();
      bus.emit('ui:puzzleAnswer', 'odd');
    });

    this.btnNextRound.addEventListener('click', () => {
      orchardAudio.unlockAndStartBgm();
      orchardAudio.play('click');
      bus.emit('ui:nextRound');
    });

    this.btnRestart.addEventListener('click', () => {
      orchardAudio.unlockAndStartBgm();
      orchardAudio.play('click');
      bus.emit('ui:restart');
    });

    bus.on('state:update', (snap) => this.render(snap));
    bus.on('toast:show', (msg, tone) => this.showToast(msg, tone));
  }

  private showToast(message: string, tone: 'good' | 'warn' | 'vip' = 'good'): void {
    this.toastBanner.textContent = message;
    if (tone === 'warn') {
      this.toastBanner.style.background = 'linear-gradient(180deg, #d94c38 0%, #992216 100%)';
    } else if (tone === 'vip') {
      this.toastBanner.style.background = 'linear-gradient(180deg, #e8aa24 0%, #b5710e 100%)';
    } else {
      this.toastBanner.style.background = 'linear-gradient(180deg, #55a43e 0%, #347024 100%)';
    }
    this.toastBanner.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
    }, 1850);
  }

  private render(s: GameStateSnapshot): void {
    const inActivePlay = s.screen === 'playing' || s.screen === 'jammed';

    this.titleOverlay.classList.toggle('visible', s.screen === 'title');
    this.titleBest.textContent = String(s.highScore);

    this.hudTop.classList.toggle('visible', inActivePlay || s.screen === 'upgrade');
    this.workbench.classList.toggle('visible', s.screen === 'playing');
    this.jamOverlay.classList.toggle('visible', s.screen === 'jammed');
    this.upgradeOverlay.classList.toggle('visible', s.screen === 'upgrade');
    this.gameoverOverlay.classList.toggle('visible', s.screen === 'gameover');

    this.hudRound.textContent = `${s.round}/${s.maxRounds}`;
    this.hudGoal.textContent = `${s.sortedThisRound}/${s.goalThisRound}`;
    this.hudScore.textContent = String(s.score);
    const mult = s.upgrades.horseshoe
      ? Math.min(4, 1 + Math.floor(s.streak / 2))
      : Math.min(4, 1 + Math.floor(s.streak / 3));
    this.hudStreak.textContent = `x${mult}`;
    this.hudLives.textContent = '♥'.repeat(Math.max(0, s.lives)) + '♡'.repeat(Math.max(0, s.maxLives - s.lives));
    this.hudCoins.textContent = String(s.coins);

    this.hudWeather.textContent = WEATHER_LABELS[s.weather];
    this.hudWeather.className = `wood-bar hud-pill weather-pill ${s.weather}`;
    this.btnMute.textContent = orchardAudio.isMuted() ? 'MUTE' : 'SFX';

    // VIP Card
    if (s.screen === 'playing' && s.vipOrder && !s.vipOrder.fulfilled) {
      this.vipCard.classList.add('visible');
      this.vipAvatar.className = `vip-avatar ${s.vipOrder.vipId}`;
      this.vipName.textContent = s.vipOrder.name;
      this.vipQuote.textContent = s.vipOrder.quote;
      this.vipTag.textContent = `+${s.vipOrder.bonusPoints} BONUS`;
    } else {
      this.vipCard.classList.remove('visible');
    }

    // Workbench Twin-Tray
    if (s.screen === 'playing') {
      this.renderWorkbench(s.activeBasket);
    }

    // Jam Modal
    if (s.screen === 'jammed' && s.jam) {
      this.jamReason.textContent = s.jam.reason;
      this.jamFill.style.width = `${Math.min(100, Math.round(s.jam.progress))}%`;
      if (s.jam.phase === 'tapping') {
        this.jamTapSection.style.display = 'block';
        this.jamPuzzleSection.style.display = 'none';
      } else {
        this.jamTapSection.style.display = 'none';
        this.jamPuzzleSection.style.display = 'block';
        this.jamPuzzleQ.textContent = s.jam.puzzle.prompt;
      }
    }

    // Upgrade Barn
    if (s.screen === 'upgrade') {
      this.renderUpgradeBarn(s);
    }

    // Game Over / Victory
    if (s.screen === 'gameover') {
      this.goTitle.textContent = s.victory ? 'GRAND HARVEST VICTORY!' : 'CHUTES JAMMED OUT!';
      this.goSubtitle.textContent = s.victory
        ? 'You mastered Even & Odd pairing across the entire autumn orchard!'
        : 'The apple chutes got overwhelmed — ready for another harvest?';
      const totalAttempts = Math.max(1, s.totalSorted + s.totalMistakes);
      const accuracy = Math.round((s.totalSorted / totalAttempts) * 100);
      this.goStats.innerHTML = `
        <div class="stat-badge">Final Score: <strong>${s.score}</strong></div>
        <div class="stat-badge">Best Score: <strong>${s.highScore}</strong></div>
        <div class="stat-badge">Baskets Sorted: <strong>${s.totalSorted}</strong></div>
        <div class="stat-badge">Accuracy: <strong>${accuracy}%</strong></div>
      `;
    }
  }

  private renderWorkbench(basket: BasketData | null): void {
    if (!basket) {
      if (this.lastBasketRenderKey !== 'none') {
        this.lastBasketRenderKey = 'none';
        this.trayTitle.textContent = 'Waiting for Next Basket...';
        this.traySlots.innerHTML = '';
        this.trayHint.textContent = 'Steer your cart or wait for the conveyor to bring apples!';
      }
      return;
    }

    const renderKey = `${basket.id}:${basket.pairedCount}:${basket.frostHits}:${basket.leafObscured}:${basket.rainBonus}`;
    if (renderKey === this.lastBasketRenderKey) return;
    this.lastBasketRenderKey = renderKey;

    if (basket.frostHits > 0) {
      this.trayTitle.textContent = `FROSTY BASKET! (${basket.frostHits} taps to thaw)`;
      this.trayHint.textContent = 'Tap the frosty basket on the belt or tap Pair 2 to crack the ice!';
    } else if (basket.isSumTest) {
      const labelA = basket.leafObscured ? '?' : String(basket.countA);
      const labelB = basket.leafObscured ? '?' : String(basket.countB);
      const parityA = basket.countA % 2 === 0 ? 'Even' : 'Odd';
      const parityB = basket.countB % 2 === 0 ? 'Even' : 'Odd';
      this.trayTitle.textContent = basket.leafObscured
        ? `Sum-Test: ? + ? Apples (Count & Pair!)`
        : `Sum-Test: ${labelA} (${parityA}) + ${labelB} (${parityB}) = ?`;
      this.trayHint.textContent =
        basket.pairedCount >= basket.total - 1
          ? basket.total % 2 === 0
            ? 'All apples paired into twin-crates! No leftover → EVEN!'
            : '1 lone leftover apple remains → ODD!'
          : 'Pair red + gold apples into 2-slot trays to test the sum!';
    } else {
      const countText = basket.leafObscured ? '? Apples (Leaves Covering Number!)' : `${basket.total} Apples`;
      const bonusTag = basket.rainBonus ? ' · RAIN 2x!' : '';
      this.trayTitle.textContent = `Basket: ${countText}${bonusTag}`;
      this.trayHint.textContent =
        basket.pairedCount >= basket.total - 1
          ? basket.total % 2 === 0
            ? 'Every apple has a twin! Route to EVEN!'
            : '1 leftover apple without a twin! Route to ODD!'
          : 'Tap apples (or Pair 2!) to group into twin-crates, then sort!';
    }

    // Build visual 2-slot twin trays + loose apples
    this.traySlots.innerHTML = '';
    const pairsFormed = Math.floor(basket.pairedCount / 2);
    const total = basket.total;

    // Represent each apple index 0..total-1: indices < countA are red, >= countA are gold
    const getAppleSrc = (idx: number) =>
      basket.isSumTest && idx >= basket.countA
        ? 'assets/sprites/apple_gold.png'
        : 'assets/sprites/apple_red.png';

    for (let p = 0; p < pairsFormed; p++) {
      const box = document.createElement('div');
      box.className = 'twin-slot-box';
      const img1 = document.createElement('img');
      img1.className = 'apple-chip';
      img1.src = getAppleSrc(p * 2);
      img1.alt = 'Apple';
      const img2 = document.createElement('img');
      img2.className = 'apple-chip';
      img2.src = getAppleSrc(p * 2 + 1);
      img2.alt = 'Apple';
      box.appendChild(img1);
      box.appendChild(img2);
      this.traySlots.appendChild(box);
    }

    const remaining = total - pairsFormed * 2;
    if (remaining === 1) {
      // Single lone leftover apple highlighted!
      const loneBox = document.createElement('div');
      loneBox.className = 'twin-slot-box leftover';
      const img = document.createElement('img');
      img.className = 'apple-chip';
      img.src = getAppleSrc(total - 1);
      img.alt = 'Leftover Apple';
      loneBox.appendChild(img);
      this.traySlots.appendChild(loneBox);
    } else if (remaining > 1) {
      for (let i = pairsFormed * 2; i < total; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'loose-apple-btn';
        btn.title = 'Tap to pair 2 apples';
        const img = document.createElement('img');
        img.src = getAppleSrc(i);
        img.alt = 'Apple';
        btn.appendChild(img);
        btn.addEventListener('click', () => {
          orchardAudio.unlockAndStartBgm();
          bus.emit('ui:pairTwo');
        });
        this.traySlots.appendChild(btn);
      }
    }
  }

  private renderUpgradeBarn(s: GameStateSnapshot): void {
    this.upgradeHeader.textContent = `ROUND ${s.round} COMPLETE!`;
    this.upgradeStats.innerHTML = `
      <div class="stat-badge">Score: <strong>${s.score}</strong></div>
      <div class="stat-badge">Cider Coins: <strong>${s.coins}</strong></div>
      <div class="stat-badge">Chutes: <strong>${s.lives}/${s.maxLives}</strong></div>
    `;

    this.upgradeGrid.innerHTML = '';
    for (const up of UPGRADES) {
      const owned = s.upgrades[up.id];
      const canAfford = s.coins >= up.cost;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `upgrade-card${owned ? ' owned' : ''}`;
      card.disabled = owned || !canAfford;
      card.style.opacity = owned || canAfford ? '1' : '0.62';
      card.innerHTML = `
        <div class="upgrade-title">${up.name}</div>
        <div class="upgrade-desc">${up.desc}</div>
        <div class="upgrade-cost">${owned ? 'EQUIPPED' : `${up.cost} Coins`}</div>
      `;
      if (!owned && canAfford) {
        card.addEventListener('click', () => {
          orchardAudio.unlockAndStartBgm();
          bus.emit('ui:buyUpgrade', up.id);
        });
      }
      this.upgradeGrid.appendChild(card);
    }
  }
}
