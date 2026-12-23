import type { FactoryScene } from './scenes/FactoryScene';
import type { FactoryAudio } from './audioManager';
import type { BoxSlotId, FactorySnapshot, PowerUpType } from './types';
import { getBoxEquation } from './mathOrders';

const SLOT_LABELS: Record<string, string> = {
  topTens: 'TOP RAIL · TENS',
  topOnes: 'TOP RAIL · ONES',
  leftTens: 'LEFT RAIL · TENS',
  leftOnes: 'LEFT RAIL · ONES',
  tt: 'TENS × TENS',
  ot: 'ONES × TENS',
  to: 'TENS × ONES',
  oo: 'ONES × ONES',
  sum: 'SUMMING PRESS · TOTAL',
};

export class UIController {
  private scene: FactoryScene;
  private audio: FactoryAudio;

  private hudTop = document.getElementById('hud-top')!;
  private coachBanner = document.getElementById('coach-banner')!;
  private coachText = document.getElementById('coach-text')!;
  private consoleEl = document.getElementById('control-console')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;

  private orderNumEl = document.getElementById('hud-order-num')!;
  private orderEqEl = document.getElementById('hud-order-eq')!;
  private phaseLabelEl = document.getElementById('hud-phase-label')!;
  private scoreEl = document.getElementById('hud-score')!;
  private streakEl = document.getElementById('hud-streak')!;
  private livesEl = document.getElementById('hud-lives')!;
  private buffsEl = document.getElementById('hud-buffs')!;
  private muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
  private muteIcon = document.getElementById('mute-icon')!;

  private slotTagEl = document.getElementById('console-slot-tag')!;
  private slotPromptEl = document.getElementById('console-slot-prompt')!;
  private inputValEl = document.getElementById('console-input-val')!;
  private primaryBtn = document.getElementById('btn-primary-action') as HTMLButtonElement;
  private actionIconEl = document.getElementById('action-btn-icon')!;
  private actionLabelEl = document.getElementById('action-btn-label')!;

  private startBtn = document.getElementById('btn-start') as HTMLButtonElement;
  private restartBtn = document.getElementById('btn-restart') as HTMLButtonElement;
  private titleBestEl = document.getElementById('title-best-score')!;
  private titleControlsHint = document.getElementById('title-controls-hint')!;

  private goScoreEl = document.getElementById('go-score')!;
  private goBestEl = document.getElementById('go-best')!;
  private goCratesEl = document.getElementById('go-crates')!;
  private goStreakEl = document.getElementById('go-streak')!;

  private pwrBtns: Record<PowerUpType, HTMLButtonElement> = {
    overclock: document.getElementById('pwr-overclock') as HTMLButtonElement,
    magnet: document.getElementById('pwr-magnet') as HTMLButtonElement,
    shield: document.getElementById('pwr-shield') as HTMLButtonElement,
  };
  private pwrCounts: Record<PowerUpType, HTMLElement> = {
    overclock: document.getElementById('pwr-count-overclock')!,
    magnet: document.getElementById('pwr-count-magnet')!,
    shield: document.getElementById('pwr-count-shield')!,
  };

  constructor(scene: FactoryScene, audio: FactoryAudio) {
    this.scene = scene;
    this.audio = audio;

    if (window.matchMedia?.('(pointer: coarse)').matches) {
      this.titleControlsHint.textContent = 'Tap Numpad · Tap/Swipe Belt Jams';
    }

    this.bindEvents();
  }

  public enableStart(): void {
    this.startBtn.disabled = false;
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => {
      if (this.startBtn.disabled) return;
      this.scene.startNewShift();
    });

    this.restartBtn.addEventListener('click', () => {
      this.scene.startNewShift();
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.muteIcon.textContent = muted ? '🔇' : '🔊';
    });

    const numpad = document.getElementById('numpad-grid')!;
    numpad.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button[data-key]') as HTMLButtonElement | null;
      if (!btn) return;
      const key = btn.dataset.key!;
      if (key === 'back') {
        this.scene.inputBackspace();
      } else if (key === 'enter') {
        this.scene.confirmCurrentInput();
      } else {
        this.scene.inputDigit(key);
      }
    });

    this.primaryBtn.addEventListener('click', () => {
      this.scene.triggerPrimaryAction();
    });

    (['overclock', 'magnet', 'shield'] as PowerUpType[]).forEach((type) => {
      this.pwrBtns[type].addEventListener('click', () => {
        this.scene.usePowerUp(type);
      });
    });

    window.addEventListener('keydown', (e) => {
      const snap = this.scene.getSnapshot();
      if (snap.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        if (!this.startBtn.disabled) {
          e.preventDefault();
          this.scene.startNewShift();
        }
        return;
      }
      if (snap.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.scene.startNewShift();
        return;
      }
      if (snap.screen !== 'playing') return;

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        this.scene.inputDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        this.scene.inputBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        this.scene.confirmCurrentInput();
      } else if (e.key === ' ') {
        e.preventDefault();
        this.scene.triggerPrimaryAction();
      } else if (e.key === 'q' || e.key === 'Q') {
        this.scene.usePowerUp('overclock');
      } else if (e.key === 'w' || e.key === 'W') {
        this.scene.usePowerUp('magnet');
      } else if (e.key === 'e' || e.key === 'E') {
        this.scene.usePowerUp('shield');
      } else if (e.key === 'm' || e.key === 'M') {
        const muted = this.audio.toggleMute();
        this.setMuteIcon(muted);
      }
    });

    this.scene.eventsBus.on('state', (snap: FactorySnapshot) => this.render(snap));
  }

  private setMuteIcon(muted: boolean): void {
    this.muteIcon.innerHTML = muted
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  }

  public render(snap: FactorySnapshot): void {
    const playing = snap.screen === 'playing';
    this.hudTop.classList.toggle('hud-hidden', !playing);
    this.coachBanner.classList.toggle('hud-hidden', !playing);
    this.consoleEl.classList.toggle('hud-hidden', !playing);
    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    this.gameoverOverlay.classList.toggle('hidden', snap.screen !== 'gameover');

    this.titleBestEl.textContent = `BEST: ${snap.bestScore.toLocaleString()}`;
    this.setMuteIcon(this.audio.isMuted());

    if (snap.screen === 'gameover') {
      this.goScoreEl.textContent = snap.score.toLocaleString();
      this.goBestEl.textContent = snap.bestScore.toLocaleString();
      this.goCratesEl.textContent = String(snap.cratesShipped);
      this.goStreakEl.textContent = `×${Math.max(1, snap.maxStreak)}`;
      return;
    }

    if (!playing) return;

    // Top Telemetry
    this.orderNumEl.textContent = `ORDER #${snap.order.orderNumber}`;
    this.orderEqEl.textContent = `${snap.order.factorA} × ${snap.order.factorB}`;
    this.scoreEl.textContent = snap.score.toLocaleString();
    const mult = Math.min(4, 1 + Math.floor(Math.max(0, snap.streak - 1) / 2));
    this.streakEl.textContent = snap.streak > 0 ? `${snap.streak} (×${mult})` : '×1';

    const phaseMap: Record<string, string> = {
      rails: '1. SPLIT RAILS',
      boxes: '2. FILL 4 REGIONS',
      welding: '3. WELDING...',
      summing: '3. SUMMING PRESS',
      launching: 'SHIPPING CRATE!',
    };
    this.phaseLabelEl.textContent = snap.jam.active ? '⚠ BELT JAM!' : phaseMap[snap.phase];

    // Integrity pips
    const pips = this.livesEl.querySelectorAll('.life-pip');
    pips.forEach((pip, idx) => {
      pip.classList.toggle('active', idx < snap.lives);
      pip.classList.toggle('low', snap.lives === 1 && idx === 0);
    });

    // Buff pills
    const buffHtml: string[] = [];
    if (snap.buffs.overclockCratesLeft > 0) {
      buffHtml.push(`<span class="buff-pill">⚡ 2× (${snap.buffs.overclockCratesLeft})</span>`);
    }
    if (snap.buffs.shieldActive) {
      buffHtml.push(`<span class="buff-pill shield">🛡 SHIELD</span>`);
    }
    this.buffsEl.innerHTML = buffHtml.join('');

    // Coach banner
    this.coachText.textContent = snap.coachMessage;
    this.coachBanner.classList.toggle('warn', snap.coachTone === 'warn');
    this.coachBanner.classList.toggle('success', snap.coachTone === 'success');

    // Control Console readout
    this.slotTagEl.textContent = SLOT_LABELS[snap.activeSlot] ?? 'CONSOLE';
    if (snap.phase === 'rails') {
      const f = snap.activeSlot.startsWith('top') ? snap.order.factorA : snap.order.factorB;
      this.slotPromptEl.textContent = `${f} = ? + ?`;
    } else if (snap.phase === 'boxes') {
      this.slotPromptEl.textContent = getBoxEquation(snap.order, snap.activeSlot as BoxSlotId);
    } else if (snap.phase === 'summing') {
      this.slotPromptEl.textContent = 'ADD ALL 4 PARTS';
    } else {
      this.slotPromptEl.textContent = 'ASSEMBLY ACTIVE';
    }

    this.inputValEl.textContent = snap.inputBuffer !== '' ? snap.inputBuffer : '—';

    // Contextual Primary Action Button
    this.primaryBtn.classList.remove('ready', 'jam-alert');
    if (snap.jam.active) {
      this.primaryBtn.disabled = false;
      this.primaryBtn.classList.add('jam-alert');
      this.actionIconEl.textContent = '🔧';
      this.actionLabelEl.textContent = `CLEAR JAM (${Math.round(snap.jam.progress)}%)`;
    } else if (snap.phase === 'rails') {
      this.primaryBtn.disabled = snap.inputBuffer === '';
      this.actionIconEl.textContent = '🔒';
      this.actionLabelEl.textContent = 'LOCK RAIL PART';
    } else if (snap.phase === 'boxes') {
      const allFilled = Object.values(snap.boxValues).every((v) => v !== null);
      this.primaryBtn.disabled = !allFilled && snap.inputBuffer === '';
      if (allFilled) {
        this.primaryBtn.classList.add('ready');
      }
      this.actionIconEl.textContent = '⚡';
      this.actionLabelEl.textContent = 'WELD & SUM PRESS';
    } else if (snap.phase === 'summing') {
      this.primaryBtn.disabled = snap.inputBuffer === '';
      if (snap.inputBuffer !== '') {
        this.primaryBtn.classList.add('ready');
      }
      this.actionIconEl.textContent = '🚀';
      this.actionLabelEl.textContent = 'LAUNCH CRATE';
    } else {
      this.primaryBtn.disabled = true;
      this.actionIconEl.textContent = '⚙';
      this.actionLabelEl.textContent = 'PROCESSING...';
    }

    // Power-up counts & availability
    (['overclock', 'magnet', 'shield'] as PowerUpType[]).forEach((type) => {
      const count = snap.powerUps[type];
      this.pwrCounts[type].textContent = String(count);
      this.pwrBtns[type].disabled = count <= 0;
    });
  }
}
