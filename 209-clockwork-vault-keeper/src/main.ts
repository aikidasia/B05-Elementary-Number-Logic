import * as THREE from 'three';
import { VaultScene } from './scene/VaultScene';
import { VaultAudio } from './audio';
import {
  CAMPAIGN_ORDERS,
  computeTotal,
  evaluateOrder,
  getOrderForRound,
  isCanonicalBaseTen,
} from './orders';
import type {
  BlockCounts,
  BlockType,
  GameHandle,
  GameStateSnapshot,
  Order,
  ScreenState,
} from './types';

const MAX_HUNDREDS = 9;
const MAX_TENS = 22;
const MAX_ONES = 28;
const MISTAKE_LOCK_SECONDS = 3.0;
const CELEBRATE_SECONDS = 2.4;

class ClockworkVaultGame {
  private scene: VaultScene;
  private audio: VaultAudio;
  private timer = new THREE.Timer();
  private paused = false;
  private rafId = 0;

  // Game state
  private screen: ScreenState = 'title';
  private roundIndex = 0;
  private endlessMode = false;
  private score = 0;
  private lives = 3;
  private streak = 0;
  private order: Order = getOrderForRound(0);
  private counts: BlockCounts = { hundreds: 0, tens: 0, ones: 0 };
  private lockedTimer = 0;
  private celebrateTimer = 0;
  private impatientCustomer = false;
  private feedbackText = '';
  private feedbackKind: 'neutral' | 'success' | 'mistake' = 'neutral';
  private feedbackTimer = 0;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private gameoverSummary = document.getElementById('gameover-summary')!;
  private uiRoot = document.getElementById('ui-root')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private btnEndless = document.getElementById('btn-endless') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private slipType = document.getElementById('slip-type')!;
  private slipCustomer = document.getElementById('slip-customer')!;
  private slipPrompt = document.getElementById('slip-prompt')!;
  private slipHint = document.getElementById('slip-hint')!;
  private statRound = document.getElementById('stat-round')!;
  private statTotal = document.getElementById('stat-total')!;
  private statScore = document.getElementById('stat-score')!;
  private customerBadge = document.getElementById('customer-badge')!;
  private customerWaitText = document.getElementById('customer-wait-text')!;
  private feedbackBanner = document.getElementById('feedback-banner')!;

  private count100El = document.getElementById('count-100')!;
  private count10El = document.getElementById('count-10')!;
  private count1El = document.getElementById('count-1')!;

  private btnAdd100 = document.getElementById('btn-add-100') as HTMLButtonElement;
  private btnSub100 = document.getElementById('btn-sub-100') as HTMLButtonElement;
  private btnAdd10 = document.getElementById('btn-add-10') as HTMLButtonElement;
  private btnSub10 = document.getElementById('btn-sub-10') as HTMLButtonElement;
  private btnAdd1 = document.getElementById('btn-add-1') as HTMLButtonElement;
  private btnSub1 = document.getElementById('btn-sub-1') as HTMLButtonElement;
  private btnBundle10 = document.getElementById('btn-bundle-10') as HTMLButtonElement;
  private btnBundle1 = document.getElementById('btn-bundle-1') as HTMLButtonElement;
  private btnBreak100 = document.getElementById('btn-break-100') as HTMLButtonElement;
  private btnBreak10 = document.getElementById('btn-break-10') as HTMLButtonElement;
  private btnUnlock = document.getElementById('btn-unlock') as HTMLButtonElement;

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.audio = new VaultAudio();
    this.scene = new VaultScene(canvas, {
      onTrayClick: (tray) => this.handleTrayClick(tray),
      onDragTransfer: (from, to) => this.handleDragTransfer(from, to),
    });
  }

  async boot(): Promise<void> {
    // Load fonts, audio, and 3D scene in parallel
    await Promise.all([
      document.fonts.ready,
      this.audio.preload(),
      this.scene.init(),
    ]);

    // Display a lively preview arrangement on the title screen table (124)
    this.scene.syncBlocks({ hundreds: 1, tens: 2, ones: 4 });
    this.bindUiEvents();
    this.registerWindowHandle();

    // Flip title gate to ready
    this.titleOverlay.setAttribute('data-gate', 'ready');
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Play';

    this.timer.reset();
    this.loop(performance.now());
  }

  private bindUiEvents(): void {
    const unlockAudio = () => this.audio.unlockAndStartBgm();

    const triggerStart = () => {
      if (this.screen !== 'title' || this.btnStart.disabled) return;
      unlockAudio();
      this.audio.play('click');
      this.startGame(false);
    };

    this.btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerStart();
    });
    this.titleOverlay.addEventListener('click', triggerStart);

    this.btnReplay.addEventListener('click', () => {
      unlockAudio();
      this.audio.play('click');
      this.startGame(false);
    });

    this.btnEndless.addEventListener('click', () => {
      unlockAudio();
      this.audio.play('click');
      this.endlessMode = true;
      this.gameoverOverlay.classList.add('hidden');
      this.uiRoot.classList.remove('hidden');
      this.screen = 'playing';
      this.scene.setInputEnabled(true);
      this.loadRound(this.roundIndex);
    });

    this.btnMute.addEventListener('click', () => {
      unlockAudio();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    });

    this.btnAdd100.addEventListener('click', () => { unlockAudio(); this.addBlock('hundred'); });
    this.btnSub100.addEventListener('click', () => { unlockAudio(); this.removeBlock('hundred'); });
    this.btnAdd10.addEventListener('click', () => { unlockAudio(); this.addBlock('ten'); });
    this.btnSub10.addEventListener('click', () => { unlockAudio(); this.removeBlock('ten'); });
    this.btnAdd1.addEventListener('click', () => { unlockAudio(); this.addBlock('one'); });
    this.btnSub1.addEventListener('click', () => { unlockAudio(); this.removeBlock('one'); });

    this.btnBundle10.addEventListener('click', () => { unlockAudio(); this.bundle('ten'); });
    this.btnBundle1.addEventListener('click', () => { unlockAudio(); this.bundle('one'); });
    this.btnBreak100.addEventListener('click', () => { unlockAudio(); this.breakApart('hundred'); });
    this.btnBreak10.addEventListener('click', () => { unlockAudio(); this.breakApart('ten'); });
    this.btnUnlock.addEventListener('click', () => { unlockAudio(); this.submitOrder(); });

    window.addEventListener('keydown', (e) => {
      if (this.screen !== 'playing' || this.paused) return;
      if (e.key === '1') this.addBlock('one');
      else if (e.key === '2') this.addBlock('ten');
      else if (e.key === '3') this.addBlock('hundred');
      else if (e.key === 'b' || e.key === 'B') {
        if (this.counts.ones >= 10) this.bundle('one');
        else if (this.counts.tens >= 10) this.bundle('ten');
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.submitOrder();
      }
    });
  }

  private handleTrayClick(tray: BlockType): void {
    if (!this.canInteract()) return;
    this.audio.unlockAndStartBgm();
    // Clicking a tray adds 1 block of that denomination for tactile direct play
    this.addBlock(tray);
  }

  private handleDragTransfer(from: BlockType, to: BlockType | 'off'): void {
    if (!this.canInteract()) return;
    this.audio.unlockAndStartBgm();

    if (to === 'off') {
      this.removeBlock(from);
      return;
    }
    if (from === 'one' && to === 'ten') {
      if (!this.bundle('one')) {
        this.showFeedback('Need 10 Ones to bundle into 1 Ten!', 'neutral', 2.0);
      }
    } else if (from === 'ten' && to === 'hundred') {
      if (!this.bundle('ten')) {
        this.showFeedback('Need 10 Tens to bundle into 1 Hundred!', 'neutral', 2.0);
      }
    } else if (from === 'hundred' && to === 'ten') {
      this.breakApart('hundred');
    } else if (from === 'ten' && to === 'one') {
      this.breakApart('ten');
    }
  }

  private canInteract(): boolean {
    return (
      this.screen === 'playing' &&
      !this.paused &&
      this.lockedTimer <= 0 &&
      this.celebrateTimer <= 0
    );
  }

  startGame(endless = false): void {
    this.endlessMode = endless;
    this.roundIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.lockedTimer = 0;
    this.celebrateTimer = 0;
    this.impatientCustomer = false;
    this.screen = 'playing';

    this.titleOverlay.classList.add('hidden');
    this.gameoverOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.scene.setInputEnabled(true);

    this.loadRound(0);
  }

  private loadRound(index: number): void {
    this.roundIndex = index;
    this.order = getOrderForRound(index);
    this.counts = { ...this.order.initialBlocks };
    this.lockedTimer = 0;
    this.celebrateTimer = 0;
    this.impatientCustomer = false;
    this.feedbackText = '';
    this.feedbackTimer = 0;

    this.scene.resetVaultDoor();
    this.scene.syncBlocks(this.counts);
    this.refreshHud();
  }

  addBlock(type: BlockType): void {
    if (!this.canInteract()) return;
    if (type === 'hundred' && this.counts.hundreds >= MAX_HUNDREDS) return;
    if (type === 'ten' && this.counts.tens >= MAX_TENS) return;
    if (type === 'one' && this.counts.ones >= MAX_ONES) return;

    if (type === 'hundred') this.counts.hundreds++;
    else if (type === 'ten') this.counts.tens++;
    else this.counts.ones++;

    this.audio.play('place');
    this.scene.triggerBlockAction(type);
    this.scene.syncBlocks(this.counts);
    this.refreshHud();
  }

  removeBlock(type: BlockType): void {
    if (!this.canInteract()) return;
    if (type === 'hundred' && this.counts.hundreds <= 0) return;
    if (type === 'ten' && this.counts.tens <= 0) return;
    if (type === 'one' && this.counts.ones <= 0) return;

    if (type === 'hundred') this.counts.hundreds--;
    else if (type === 'ten') this.counts.tens--;
    else this.counts.ones--;

    this.audio.play('click', { rate: 0.9 });
    this.scene.triggerBlockAction(type);
    this.scene.syncBlocks(this.counts);
    this.refreshHud();
  }

  bundle(from: 'one' | 'ten'): boolean {
    if (!this.canInteract()) return false;
    if (from === 'one') {
      if (this.counts.ones < 10 || this.counts.tens >= MAX_TENS) return false;
      this.counts.ones -= 10;
      this.counts.tens += 1;
      this.audio.play('bundle');
      this.scene.triggerBundleEffect('one');
      this.scene.syncBlocks(this.counts);
      this.showFeedback('Bundled 10 Ones into 1 Ten!', 'success', 1.8);
      this.refreshHud();
      return true;
    } else {
      if (this.counts.tens < 10 || this.counts.hundreds >= MAX_HUNDREDS) return false;
      this.counts.tens -= 10;
      this.counts.hundreds += 1;
      this.audio.play('bundle', { rate: 1.08 });
      this.scene.triggerBundleEffect('ten');
      this.scene.syncBlocks(this.counts);
      this.showFeedback('Bundled 10 Tens into 1 Hundred!', 'success', 1.8);
      this.refreshHud();
      return true;
    }
  }

  breakApart(from: 'ten' | 'hundred'): boolean {
    if (!this.canInteract()) return false;
    if (from === 'hundred') {
      if (this.counts.hundreds < 1 || this.counts.tens + 10 > MAX_TENS) return false;
      this.counts.hundreds -= 1;
      this.counts.tens += 10;
      this.audio.play('break');
      this.scene.triggerBreakEffect('hundred');
      this.scene.syncBlocks(this.counts);
      this.showFeedback('Broke 1 Hundred into 10 Tens!', 'neutral', 1.8);
      this.refreshHud();
      return true;
    } else {
      if (this.counts.tens < 1 || this.counts.ones + 10 > MAX_ONES) return false;
      this.counts.tens -= 1;
      this.counts.ones += 10;
      this.audio.play('break', { rate: 1.08 });
      this.scene.triggerBreakEffect('ten');
      this.scene.syncBlocks(this.counts);
      this.showFeedback('Broke 1 Ten into 10 Ones!', 'neutral', 1.8);
      this.refreshHud();
      return true;
    }
  }

  submitOrder(): boolean {
    if (!this.canInteract()) return false;
    const evalRes = evaluateOrder(this.order, this.counts);

    if (evalRes.valid) {
      this.streak += 1;
      const bonus = this.impatientCustomer ? 100 : 150;
      this.score += bonus;
      this.celebrateTimer = CELEBRATE_SECONDS;
      this.impatientCustomer = false;

      this.audio.play('unlock');
      this.audio.play('steam', { volume: 0.45 });
      this.audio.play('fireworks', { volume: 0.65 });
      this.scene.triggerVaultUnlock();
      this.showFeedback(`${evalRes.hint} (+${bonus})`, 'success', CELEBRATE_SECONDS);
      this.refreshHud();
      return true;
    }

    // Mistake sequence: 3-second steam lockout + spring assistant + impatient customer
    this.streak = 0;
    this.lockedTimer = MISTAKE_LOCK_SECONDS;
    this.impatientCustomer = true;

    this.audio.play('steam', { volume: 0.78 });
    this.audio.play('boing', { volume: 0.75 });
    this.scene.triggerMistakeEffects();
    this.showFeedback(evalRes.hint, 'mistake', MISTAKE_LOCK_SECONDS + 1.5);
    this.refreshHud();
    return false;
  }

  nextRound(): void {
    const nextIdx = this.roundIndex + 1;
    if (!this.endlessMode && nextIdx >= CAMPAIGN_ORDERS.length) {
      this.roundIndex = nextIdx;
      this.screen = 'gameover';
      this.scene.setInputEnabled(false);
      this.uiRoot.classList.add('hidden');
      this.gameoverSummary.textContent = `You unlocked all ${CAMPAIGN_ORDERS.length} vaults and scored ${this.score} points!`;
      this.gameoverOverlay.classList.remove('hidden');
      return;
    }
    this.loadRound(nextIdx);
  }

  private showFeedback(text: string, kind: 'neutral' | 'success' | 'mistake', duration: number): void {
    this.feedbackText = text;
    this.feedbackKind = kind;
    this.feedbackTimer = duration;
  }

  private refreshHud(): void {
    const total = computeTotal(this.counts);
    const locked = this.lockedTimer > 0 || this.celebrateTimer > 0;

    this.slipType.textContent = this.order.type === 'deposit' ? 'DEPOSIT' : 'WITHDRAW';
    this.slipType.classList.toggle('withdrawal', this.order.type === 'withdrawal');
    this.slipCustomer.textContent = this.order.customerName;
    this.slipPrompt.textContent = this.order.prompt;
    this.slipHint.textContent = this.order.subHint;

    this.statRound.textContent = this.endlessMode
      ? `#${this.roundIndex + 1}`
      : `${Math.min(this.roundIndex + 1, CAMPAIGN_ORDERS.length)}/${CAMPAIGN_ORDERS.length}`;
    this.statTotal.textContent = String(total);
    this.statScore.textContent = String(this.score);

    this.count100El.textContent = String(this.counts.hundreds);
    this.count10El.textContent = String(this.counts.tens);
    this.count1El.textContent = String(this.counts.ones);

    this.count10El.classList.toggle('needs-bundle', this.counts.tens >= 10);
    this.count1El.classList.toggle('needs-bundle', this.counts.ones >= 10);

    this.btnAdd100.disabled = locked || this.counts.hundreds >= MAX_HUNDREDS;
    this.btnSub100.disabled = locked || this.counts.hundreds <= 0;
    this.btnAdd10.disabled = locked || this.counts.tens >= MAX_TENS;
    this.btnSub10.disabled = locked || this.counts.tens <= 0;
    this.btnAdd1.disabled = locked || this.counts.ones >= MAX_ONES;
    this.btnSub1.disabled = locked || this.counts.ones <= 0;

    const canBundle10 = !locked && this.counts.tens >= 10 && this.counts.hundreds < MAX_HUNDREDS;
    const canBundle1 = !locked && this.counts.ones >= 10 && this.counts.tens < MAX_TENS;
    this.btnBundle10.disabled = !canBundle10;
    this.btnBundle10.classList.toggle('glow-ready', canBundle10);
    this.btnBundle1.disabled = !canBundle1;
    this.btnBundle1.classList.toggle('glow-ready', canBundle1);

    this.btnBreak100.disabled = locked || this.counts.hundreds < 1 || this.counts.tens + 10 > MAX_TENS;
    this.btnBreak10.disabled = locked || this.counts.tens < 1 || this.counts.ones + 10 > MAX_ONES;
    this.btnUnlock.disabled = locked;

    // Impatient customer indicator
    if (this.impatientCustomer && this.screen === 'playing') {
      this.customerBadge.classList.remove('hidden');
      this.customerWaitText.textContent =
        this.lockedTimer > 0
          ? `${this.order.customerName} waiting... (${Math.ceil(this.lockedTimer)}s)`
          : `${this.order.customerName} tapping watch — recount!`;
    } else {
      this.customerBadge.classList.add('hidden');
    }

    // Feedback banner
    if (this.lockedTimer > 0) {
      this.feedbackBanner.classList.remove('hidden', 'success');
      this.feedbackBanner.classList.add('mistake');
      this.feedbackBanner.textContent = `Steam Venting (${Math.ceil(this.lockedTimer)}s) · ${this.feedbackText}`;
    } else if (this.feedbackTimer > 0 && this.feedbackText) {
      this.feedbackBanner.classList.remove('hidden', 'success', 'mistake');
      if (this.feedbackKind === 'success') this.feedbackBanner.classList.add('success');
      if (this.feedbackKind === 'mistake') this.feedbackBanner.classList.add('mistake');
      this.feedbackBanner.textContent = this.feedbackText;
    } else {
      this.feedbackBanner.classList.add('hidden');
    }
  }

  private stepSimulation(dt: number): void {
    let hudDirty = false;

    if (this.lockedTimer > 0) {
      const prevSec = Math.ceil(this.lockedTimer);
      this.lockedTimer = Math.max(0, this.lockedTimer - dt);
      if (Math.ceil(this.lockedTimer) !== prevSec || this.lockedTimer === 0) {
        hudDirty = true;
      }
    }

    if (this.celebrateTimer > 0) {
      this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
      if (this.celebrateTimer === 0) {
        this.nextRound();
        hudDirty = false;
      }
    }

    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
      if (this.feedbackTimer === 0) {
        hudDirty = true;
      }
    }

    this.scene.update(dt);
    if (hudDirty && this.screen === 'playing') {
      this.refreshHud();
    }
  }

  private loop(now: number): void {
    this.rafId = requestAnimationFrame((t) => this.loop(t));
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);

    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.scene.render();
  }

  private getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      round: this.roundIndex + 1,
      totalRounds: CAMPAIGN_ORDERS.length,
      streak: this.streak,
      order: { ...this.order, initialBlocks: { ...this.order.initialBlocks } },
      counts: { ...this.counts },
      tableTotal: computeTotal(this.counts),
      isCanonical: isCanonicalBaseTen(this.counts),
      lockedTimer: Number(this.lockedTimer.toFixed(2)),
      celebrateTimer: Number(this.celebrateTimer.toFixed(2)),
      impatientCustomer: this.impatientCustomer,
      feedbackText: this.feedbackText,
      player: this.scene.getPlayerPosition(),
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
        self.scene.render();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame() {
        self.startGame(false);
      },
      addBlock(type: BlockType) {
        self.addBlock(type);
      },
      removeBlock(type: BlockType) {
        self.removeBlock(type);
      },
      bundle(from: 'one' | 'ten') {
        return self.bundle(from);
      },
      breakApart(from: 'ten' | 'hundred') {
        return self.breakApart(from);
      },
      submitOrder() {
        return self.submitOrder();
      },
      nextRound() {
        self.nextRound();
      },
    };
    window.game = handle;
  }
}

const game = new ClockworkVaultGame();
game.boot().catch((err) => {
  console.error('Failed to boot Clockwork Vault Keeper:', err);
});
