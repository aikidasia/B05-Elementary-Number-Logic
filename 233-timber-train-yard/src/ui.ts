import { formatImproper, formatMixed, toMixed } from './levels';
import { YardSnapshot } from './types';

function renderFractionHtml(num: number, denom: number, asMixed: boolean): string {
  if (!asMixed) {
    return `<span class="frac-stack"><span>${num}</span><span class="frac-bar"></span><span>${denom}</span></span>`;
  }
  const { whole, rem } = toMixed(num, denom);
  if (whole === 0) {
    return `<span class="frac-stack"><span>${rem}</span><span class="frac-bar"></span><span>${denom}</span></span>`;
  }
  if (rem === 0) {
    return `<span class="frac-whole">${whole}</span>`;
  }
  return `<span class="frac-whole">${whole}</span><span class="frac-stack"><span>${rem}</span><span class="frac-bar"></span><span>${denom}</span></span>`;
}

export interface UICallbacks {
  onStart: () => void;
  onDispatch: () => void;
  onToggleLamps: () => void;
  onResetShift: () => void;
  onToggleMute: () => void;
  onPlayAgain: () => void;
  onContinueEndless: () => void;
}

export class YardUI {
  private uiLayer: HTMLElement;
  private titleOverlay: HTMLElement;
  private endOverlay: HTMLElement;

  private hudShift: HTMLElement;
  private hudScore: HTMLElement;
  private hudLives: HTMLElement;

  private manifestCard: HTMLElement;
  private manifestMode: HTMLElement;
  private manifestSubtitle: HTMLElement;
  private manifestTarget: HTMLElement;
  private manifestCurrentWrap: HTMLElement;
  private manifestCurrentLabel: HTMLElement;
  private manifestCurrent: HTMLElement;
  private timerPill: HTMLElement;
  private timerVal: HTMLElement;

  private weatherDot: HTMLElement;
  private weatherText: HTMLElement;
  private hintToast: HTMLElement;
  private btnLamp: HTMLButtonElement;
  private btnReset: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnDispatch: HTMLButtonElement;

  private btnStart: HTMLButtonElement;
  private titleBest: HTMLElement;

  private endEyebrow: HTMLElement;
  private endTitle: HTMLElement;
  private endSub: HTMLElement;
  private endScore: HTMLElement;
  private endShifts: HTMLElement;
  private endBest: HTMLElement;
  private btnEndPrimary: HTMLButtonElement;
  private btnEndSecondary: HTMLButtonElement;

  private toastTimer: number | null = null;
  private flashTimer: number | null = null;

  constructor(private callbacks: UICallbacks) {
    const get = <T extends HTMLElement>(id: string): T => {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el as T;
    };

    this.uiLayer = get('ui-layer');
    this.titleOverlay = get('title-overlay');
    this.endOverlay = get('end-overlay');

    this.hudShift = get('hud-shift');
    this.hudScore = get('hud-score');
    this.hudLives = get('hud-lives');

    this.manifestCard = get('manifest-card');
    this.manifestMode = get('manifest-mode');
    this.manifestSubtitle = get('manifest-subtitle');
    this.manifestTarget = get('manifest-target');
    this.manifestCurrentWrap = get('manifest-current-wrap');
    this.manifestCurrentLabel = get('manifest-current-label');
    this.manifestCurrent = get('manifest-current');
    this.timerPill = get('timer-pill');
    this.timerVal = get('timer-val');

    this.weatherDot = get('weather-dot');
    this.weatherText = get('weather-text');
    this.hintToast = get('hint-toast');
    this.btnLamp = get<HTMLButtonElement>('btn-lamp');
    this.btnReset = get<HTMLButtonElement>('btn-reset');
    this.btnMute = get<HTMLButtonElement>('btn-mute');
    this.btnDispatch = get<HTMLButtonElement>('btn-dispatch');

    this.btnStart = get<HTMLButtonElement>('btn-start');
    this.titleBest = get('title-best');

    this.endEyebrow = get('end-eyebrow');
    this.endTitle = get('end-title');
    this.endSub = get('end-sub');
    this.endScore = get('end-score');
    this.endShifts = get('end-shifts');
    this.endBest = get('end-best');
    this.btnEndPrimary = get<HTMLButtonElement>('btn-end-primary');
    this.btnEndSecondary = get<HTMLButtonElement>('btn-end-secondary');

    // Adapt control hint copy for touch devices
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    const ctrlHint = document.getElementById('ctrl-hint-1');
    if (ctrlHint && isCoarse) {
      ctrlHint.textContent = 'Tap or Drag Planks';
    }

    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.btnDispatch.addEventListener('click', () => this.callbacks.onDispatch());
    this.btnLamp.addEventListener('click', () => this.callbacks.onToggleLamps());
    this.btnReset.addEventListener('click', () => this.callbacks.onResetShift());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
    this.btnEndPrimary.addEventListener('click', () => this.callbacks.onPlayAgain());
    this.btnEndSecondary.addEventListener('click', () => this.callbacks.onContinueEndless());
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public update(snapshot: YardSnapshot, weatherLabel: string, stepLabel: string): void {
    const isPlaying = snapshot.screen === 'playing';
    this.uiLayer.style.display = isPlaying ? 'flex' : 'none';
    this.titleOverlay.classList.toggle('hidden', snapshot.screen !== 'title');
    this.endOverlay.classList.toggle('hidden', snapshot.screen !== 'victory' && snapshot.screen !== 'gameover');

    if (snapshot.screen === 'title') {
      this.titleBest.textContent =
        snapshot.highScore > 0 ? `BEST RECORD: ${snapshot.highScore} PTS` : '';
      return;
    }

    if (snapshot.screen === 'victory' || snapshot.screen === 'gameover') {
      const isWin = snapshot.screen === 'victory';
      this.endEyebrow.textContent = isWin ? 'YARD OPERATIONS COMPLETE' : 'SHIFT HALTED';
      this.endTitle.textContent = isWin ? 'ALL SHIFTS CLEARED!' : 'SIGNAL BLOCKED';
      this.endSub.textContent = isWin
        ? 'Outstanding rail-yard math! Every timber manifest cleared the bridge on time.'
        : 'Out of dispatch clearances. Reset the yard and try the shift again!';
      this.endScore.textContent = String(snapshot.score);
      this.endShifts.textContent = String(isWin ? snapshot.shiftIndex + 1 : snapshot.shiftIndex);
      this.endBest.textContent = String(snapshot.highScore);
      this.btnEndSecondary.style.display = isWin ? 'inline-block' : 'none';
      return;
    }

    // Playing HUD updates
    const shiftNum = snapshot.shiftIndex + 1;
    const shiftHeader =
      shiftNum <= snapshot.shiftTotal
        ? `SHIFT ${shiftNum} / ${snapshot.shiftTotal}`
        : `ENDLESS #${shiftNum}`;
    this.hudShift.textContent = shiftHeader;
    this.hudScore.textContent = `SCORE ${snapshot.score}`;
    this.hudLives.textContent = '♥'.repeat(Math.max(0, snapshot.lives)) + '♡'.repeat(Math.max(0, 3 - snapshot.lives));

    // Manifest / Bridge Weight Tag
    const isPack = snapshot.mode === 'pack';
    this.manifestMode.textContent = isPack ? 'PACK MANIFEST' : 'BRIDGE WEIGHT TAG';
    this.manifestMode.classList.toggle('unpack', !isPack);
    this.manifestSubtitle.textContent = stepLabel;

    if (isPack) {
      // Target is improper fraction -> build mixed number on train
      this.manifestTarget.innerHTML = renderFractionHtml(snapshot.targetNum, snapshot.targetDenom, false);
      this.manifestCurrentLabel.textContent = 'ON TRAIN';
      this.manifestCurrent.innerHTML = renderFractionHtml(snapshot.trainPlanks, snapshot.targetDenom, true);
    } else {
      // Target is mixed number -> unpack to loose improper fraction on dock
      this.manifestTarget.innerHTML = renderFractionHtml(snapshot.targetNum, snapshot.targetDenom, true);
      this.manifestCurrentLabel.textContent = 'ON DOCK';
      this.manifestCurrent.innerHTML = renderFractionHtml(snapshot.dockPlanks, snapshot.targetDenom, false);
    }

    this.manifestCurrentWrap.classList.toggle('exact', snapshot.isExactMatch);
    this.btnDispatch.classList.toggle('ready', snapshot.isExactMatch);
    this.btnDispatch.textContent = snapshot.isExactMatch ? 'Clear Signal ✓' : 'Pull Signal';

    // Express Timer
    if (snapshot.timeRemaining !== null) {
      this.timerPill.classList.add('visible');
      const sec = Math.max(0, Math.ceil(snapshot.timeRemaining));
      this.timerVal.textContent = `${sec}s`;
      this.timerPill.classList.toggle('urgent', sec <= 10);
    } else {
      this.timerPill.classList.remove('visible', 'urgent');
    }

    // Weather badge
    this.weatherText.textContent = weatherLabel;
    const dotColors: Record<string, string> = {
      clear: '#ffd166',
      wind: '#e76f51',
      frost: '#8be9fd',
      dusk: '#9b89f7',
      storm: '#ff9f1c',
    };
    this.weatherDot.style.background = dotColors[snapshot.weather] ?? '#ffd166';

    // Lamp button state
    this.btnLamp.classList.toggle('active-lamp', snapshot.lampsOn);
    this.btnLamp.textContent = snapshot.lampsOn ? '💡 Lit' : '💡 Lamps';
  }

  public showToast(message: string, kind: 'info' | 'error' | 'success' = 'info', durationMs = 3400): void {
    this.hintToast.textContent = message;
    this.hintToast.classList.remove('error', 'success');
    if (kind !== 'info') {
      this.hintToast.classList.add(kind);
    }
    this.hintToast.classList.add('visible');

    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.hintToast.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  public flashManifest(kind: 'error' | 'success'): void {
    this.manifestCard.classList.remove('flash-error', 'flash-success');
    // Trigger reflow for repeat shake animation
    void this.manifestCard.offsetWidth;
    this.manifestCard.classList.add(kind === 'error' ? 'flash-error' : 'flash-success');

    if (this.flashTimer !== null) {
      window.clearTimeout(this.flashTimer);
    }
    this.flashTimer = window.setTimeout(() => {
      this.manifestCard.classList.remove('flash-error', 'flash-success');
      this.flashTimer = null;
    }, 650);
  }

  public buildWrongMatchHint(snapshot: YardSnapshot, balanceError: boolean): string {
    const d = snapshot.targetDenom;
    const targetMixed = formatMixed(snapshot.targetNum, d);
    const targetImp = formatImproper(snapshot.targetNum, d);
    const { whole, rem } = toMixed(snapshot.targetNum, d);

    if (balanceError) {
      return `Unbalanced load! Fill cars left-to-right (${whole} full car${whole === 1 ? '' : 's'} + ${rem}/${d}) with no empty gaps.`;
    }
    if (snapshot.mode === 'pack') {
      const diff = snapshot.targetNum - snapshot.trainPlanks;
      const curMixed = formatMixed(snapshot.trainPlanks, d);
      if (diff > 0) {
        return `Train has ${curMixed} (${snapshot.trainPlanks}/${d}). Load ${diff} more 1/${d} plank${diff === 1 ? '' : 's'} to reach ${targetImp}!`;
      }
      return `Too heavy! Train has ${curMixed} (${snapshot.trainPlanks}/${d}). Remove ${-diff} plank${-diff === 1 ? '' : 's'} to match ${targetImp}.`;
    } else {
      const diff = snapshot.targetNum - snapshot.dockPlanks;
      if (diff > 0) {
        return `Dock has ${snapshot.dockPlanks}/${d}. Unpack ${diff} more 1/${d} plank${diff === 1 ? '' : 's'} (${whole}×${d} + ${rem} = ${targetImp})!`;
      }
      return `Dock has ${snapshot.dockPlanks}/${d}. Reload ${-diff} plank${-diff === 1 ? '' : 's'} to match ${targetMixed} (${targetImp}).`;
    }
  }
}
