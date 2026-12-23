import { EMITTER_META, type Frequency, type GameScreen, type LevelConfig } from './types';

export interface HudCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onNextLevel: () => void;
  onToggleEmitter: (freq: Frequency) => void;
  onUseGadget: (gadget: 'jammer' | 'prism' | 'scanner') => void;
  onToggleMute: () => boolean;
}

export interface HudRenderState {
  screen: GameScreen;
  level: LevelConfig;
  levelIndex: number;
  totalLevels: number;
  jewelsCollected: number;
  jewelsTotal: number;
  lives: number;
  maxLives: number;
  score: number;
  highScore: number;
  accuracy: number;
  shiftTimer: number;
  activeEmitters: Frequency[];
  gadgets: { jammer: number; prism: number; scanner: number };
  jammerActive: boolean;
  scannerActive: boolean;
  exitUnlocked: boolean;
  muted: boolean;
}

export class HudController {
  private callbacks: HudCallbacks;
  private hudRoot = document.getElementById('hud-root')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private resultOverlay = document.getElementById('result-overlay')!;

  private elLevel = document.getElementById('hud-level')!;
  private elJewels = document.getElementById('hud-jewels')!;
  private elShiftPill = document.getElementById('hud-shift-pill')!;
  private elShift = document.getElementById('hud-shift')!;
  private elHearts = document.getElementById('hud-hearts')!;
  private elScore = document.getElementById('hud-score')!;
  private elEmitters = document.getElementById('hud-emitters')!;
  private elRuleReadout = document.getElementById('hud-rule-readout')!;
  private elObjective = document.getElementById('hud-objective')!;

  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnResultPrimary = document.getElementById('btn-result-primary') as HTMLButtonElement;

  private btnJammer = document.getElementById('btn-jammer') as HTMLButtonElement;
  private btnPrism = document.getElementById('btn-prism') as HTMLButtonElement;
  private btnScanner = document.getElementById('btn-scanner') as HTMLButtonElement;
  private chargeJammer = document.getElementById('charge-jammer')!;
  private chargePrism = document.getElementById('charge-prism')!;
  private chargeScanner = document.getElementById('charge-scanner')!;

  private resultKicker = document.getElementById('result-kicker')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultDesc = document.getElementById('result-desc')!;
  private resScore = document.getElementById('res-score')!;
  private resBest = document.getElementById('res-best')!;
  private resAccuracy = document.getElementById('res-accuracy')!;

  private currentScreen: GameScreen = 'title';
  private builtEmitterKey = '';
  private emitterButtons = new Map<Frequency, HTMLButtonElement>();

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
    this.applyPointerCopy();
  }

  private applyPointerCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    const copyEl = document.getElementById('title-controls-copy');
    if (copyEl && isTouch) {
      copyEl.textContent = 'Tap adjacent tiles to move • Tap Emitters & Gadgets on the right rail';
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.callbacks.onStart();
    });

    this.btnRestart.addEventListener('click', () => {
      this.callbacks.onRestart();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
    });

    this.btnJammer.addEventListener('click', () => this.callbacks.onUseGadget('jammer'));
    this.btnPrism.addEventListener('click', () => this.callbacks.onUseGadget('prism'));
    this.btnScanner.addEventListener('click', () => this.callbacks.onUseGadget('scanner'));

    this.btnResultPrimary.addEventListener('click', () => {
      if (this.currentScreen === 'levelclear') {
        this.callbacks.onNextLevel();
      } else {
        this.callbacks.onStart();
      }
    });
  }

  public sync(state: HudRenderState): void {
    this.currentScreen = state.screen;

    // Visibility of overlays
    this.titleOverlay.classList.toggle('hidden', state.screen !== 'title');
    this.hudRoot.classList.toggle('hidden', state.screen === 'title');
    const showResult =
      state.screen === 'levelclear' || state.screen === 'gameover' || state.screen === 'victory';
    this.resultOverlay.classList.toggle('hidden', !showResult);

    // Top bar
    const lvlStr = String(state.levelIndex + 1).padStart(2, '0');
    const totStr = String(state.totalLevels).padStart(2, '0');
    this.elLevel.textContent = `${lvlStr}/${totStr}`;
    this.elJewels.textContent = `${state.jewelsCollected}/${state.jewelsTotal}`;
    this.elScore.textContent = String(state.score).padStart(4, '0');
    this.btnMute.textContent = state.muted ? 'SFX OFF' : 'SFX ON';

    // Shift countdown
    const secs = Math.max(0, Math.ceil(state.shiftTimer));
    this.elShift.textContent = `${secs}s`;
    const urgent = secs <= 10 && state.screen === 'playing';
    this.elShiftPill.classList.toggle('urgent', urgent);
    this.elShift.classList.toggle('danger', urgent);
    this.elShift.classList.toggle('gold', !urgent);

    // Hearts
    const pips = this.elHearts.querySelectorAll('.heart-pip');
    pips.forEach((pip, idx) => {
      pip.classList.toggle('lost', idx >= state.lives);
    });

    // Emitter buttons (rebuild only when level emitters change)
    const emitterKey = state.level.availableEmitters.join(',');
    if (emitterKey !== this.builtEmitterKey) {
      this.builtEmitterKey = emitterKey;
      this.elEmitters.innerHTML = '';
      this.emitterButtons.clear();
      state.level.availableEmitters.forEach((freq, idx) => {
        const meta = EMITTER_META[freq];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'emitter-btn';
        btn.style.setProperty('--em-color', meta.colorHex);
        btn.innerHTML = `<span class="emitter-dot"></span><span>${meta.label}</span><span class="key-hint">${idx + 1}</span>`;
        btn.addEventListener('click', () => this.callbacks.onToggleEmitter(freq));
        this.elEmitters.appendChild(btn);
        this.emitterButtons.set(freq, btn);
      });
    }

    // Active emitter highlight + divisibility readout
    this.emitterButtons.forEach((btn, freq) => {
      btn.classList.toggle('active', state.activeEmitters.includes(freq));
    });

    if (state.activeEmitters.length === 0) {
      this.elRuleReadout.textContent = 'Activate 1–2 laser frequencies to illuminate safe multiples!';
    } else if (state.activeEmitters.length === 1) {
      const f = state.activeEmitters[0];
      const meta = EMITTER_META[f];
      this.elRuleReadout.textContent = `${meta.label}: ${meta.ruleHint}. Add a 2nd laser for Common Multiples!`;
    } else {
      const [a, b] = state.activeEmitters;
      const lcmVal = lcm(a, b);
      const samples = [lcmVal, lcmVal * 2, lcmVal * 3].filter((n) => n <= 100).join(', ');
      this.elRuleReadout.textContent = `×${a} & ×${b} CROSS: Common multiples of ${lcmVal} (${samples}...)`;
    }

    // Gadgets
    this.chargeJammer.textContent = String(state.gadgets.jammer);
    this.chargePrism.textContent = String(state.gadgets.prism);
    this.chargeScanner.textContent = String(state.gadgets.scanner);

    this.btnJammer.disabled = state.gadgets.jammer <= 0 && !state.jammerActive;
    this.btnPrism.disabled = state.gadgets.prism <= 0;
    this.btnScanner.disabled = state.gadgets.scanner <= 0 && !state.scannerActive;

    this.btnJammer.classList.toggle('active-gadget', state.jammerActive);
    this.btnScanner.classList.toggle('active-gadget', state.scannerActive);

    // Objective banner
    if (state.exitUnlocked) {
      this.elObjective.innerHTML =
        '<strong>EXIT UNLOCKED!</strong> Reach the glowing Vault Extraction Portal to clear this floor!';
    } else if (state.jammerActive) {
      this.elObjective.innerHTML =
        '<strong>JAMMER ACTIVE:</strong> Security drones frozen &amp; alarm barriers suppressed!';
    } else {
      this.elObjective.innerHTML = `<strong>${state.level.name.toUpperCase()}:</strong> Step on lit multiples. Cross <strong>2 beams</strong> on a Jewel tile to collect it!`;
    }

    // Result modal content
    if (showResult) {
      this.resScore.textContent = String(state.score);
      this.resBest.textContent = String(state.highScore);
      this.resAccuracy.textContent = `${Math.round(state.accuracy)}%`;

      if (state.screen === 'levelclear') {
        this.resultKicker.textContent = `Vault 0${state.levelIndex + 1} Breached`;
        this.resultTitle.textContent = `${state.level.name} Cleared`;
        this.resultDesc.textContent = 'All vault jewels secured and extraction portal reached.';
        this.btnResultPrimary.textContent = 'Next Vault';
      } else if (state.screen === 'victory') {
        this.resultKicker.textContent = 'Master Heist Complete';
        this.resultTitle.textContent = 'All 5 Vaults Cracked!';
        this.resultDesc.textContent =
          'You mastered multiples, divisibility rules, and common-multiple laser intersections!';
        this.btnResultPrimary.textContent = 'Play Again';
      } else {
        this.resultKicker.textContent = 'Security Lockdown';
        this.resultTitle.textContent = 'Integrity Depleted';
        this.resultDesc.textContent =
          'Alarms or security drones neutralized your suit. Recalibrate your emitters and retry!';
        this.btnResultPrimary.textContent = 'Retry Heist';
      }
    }
  }
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}
