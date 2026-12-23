import { gameEvents } from './events';
import { stationAudio } from './audio';
import { HudSnapshot, ResyncPromptData, SummarySnapshot } from './types';

export interface UiCallbacks {
  onStart: () => void;
  onNextBatch: () => void;
  onLockIn: () => void;
  onOpenResync: () => void;
  onSubmitResync: (isCorrect: boolean) => void;
  onAutoScan: () => void;
}

export function initUi(callbacks: UiCallbacks): void {
  const titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  const summaryOverlay = document.getElementById('summary-overlay') as HTMLDivElement;
  const resyncModal = document.getElementById('resync-modal') as HTMLDivElement;

  const hudTop = document.getElementById('hud-top') as HTMLDivElement;
  const hudBottom = document.getElementById('hud-bottom') as HTMLDivElement;
  const feedbackBanner = document.getElementById('feedback-banner') as HTMLDivElement;

  const hudBatch = document.getElementById('hud-batch') as HTMLSpanElement;
  const hudParcels = document.getElementById('hud-parcels') as HTMLSpanElement;
  const hudMissionLabel = document.getElementById('hud-mission-label') as HTMLSpanElement;
  const hudMissionText = document.getElementById('hud-mission-text') as HTMLSpanElement;
  const hudScore = document.getElementById('hud-score') as HTMLSpanElement;
  const hudStreak = document.getElementById('hud-streak') as HTMLSpanElement;

  const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  const btnNextBatch = document.getElementById('btn-next-batch') as HTMLButtonElement;
  const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  const btnLockIn = document.getElementById('btn-lockin') as HTMLButtonElement;
  const btnResync = document.getElementById('btn-resync') as HTMLButtonElement;
  const btnAutoScan = document.getElementById('btn-autoscan') as HTMLButtonElement;

  const resyncDesc = document.getElementById('resync-desc') as HTMLParagraphElement;
  const resyncChoices = document.getElementById('resync-choices') as HTMLDivElement;

  const summaryBadge = document.getElementById('summary-badge') as HTMLDivElement;
  const summaryTitle = document.getElementById('summary-title') as HTMLHeadingElement;
  const summarySubtitle = document.getElementById('summary-subtitle') as HTMLParagraphElement;
  const summaryScore = document.getElementById('summary-score') as HTMLDivElement;
  const summaryAccuracy = document.getElementById('summary-accuracy') as HTMLDivElement;
  const summaryBest = document.getElementById('summary-best') as HTMLDivElement;

  const controlsHint = document.getElementById('controls-hint') as HTMLDivElement;
  const titleHow = document.getElementById('title-how') as HTMLDivElement;

  // Device-aware control prompts (touch vs desktop)
  const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  if (isCoarse) {
    controlsHint.innerHTML = '<strong>Tap any step</strong> to ride escalators &nbsp;•&nbsp; Tap <strong>LOCK IN</strong> at target scanner';
    titleHow.innerHTML = `
      <div><strong>Ride Escalators:</strong> Tap any step on the staircase to carry parcels across tiers.</div>
      <div><strong>Clear Customs:</strong> Tap <strong>LOCK IN</strong> when you reach the glowing target scanner.</div>
      <div><strong>Watch for Drones:</strong> Dodge glitch drones (or tap <strong>FIX GLITCH</strong>) &amp; grab Auto-Scanners!</div>
    `;
  }

  let feedbackTimer: number | null = null;

  function updateMuteLabel(): void {
    btnMute.textContent = stationAudio.isMuted() ? 'SFX OFF' : 'SFX ON';
  }
  updateMuteLabel();

  // Button bindings
  function handleStartClick(): void {
    if (btnStart.disabled) return;
    titleOverlay.classList.add('hidden');
    callbacks.onStart();
  }

  btnStart.addEventListener('click', (e) => {
    e.stopPropagation();
    handleStartClick();
  });

  titleOverlay.addEventListener('click', () => {
    handleStartClick();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.code === 'Space' || e.code === 'Enter') && !titleOverlay.classList.contains('hidden')) {
      e.preventDefault();
      handleStartClick();
    }
  });

  btnNextBatch.addEventListener('click', () => {
    summaryOverlay.classList.add('hidden');
    callbacks.onNextBatch();
  });

  btnMute.addEventListener('click', () => {
    stationAudio.unlockAndStartBgm();
    stationAudio.toggleMute();
    updateMuteLabel();
  });

  btnLockIn.addEventListener('click', () => callbacks.onLockIn());
  btnResync.addEventListener('click', () => callbacks.onOpenResync());
  btnAutoScan.addEventListener('click', () => callbacks.onAutoScan());

  // Event listeners from Phaser scene
  gameEvents.on('ready', () => {
    btnStart.disabled = false;
    btnStart.textContent = 'START DISPATCH';
  });

  gameEvents.on('hud', (snap: HudSnapshot) => {
    const playing = snap.screen === 'playing';
    hudTop.classList.toggle('visible', playing);
    hudBottom.classList.toggle('visible', playing);

    if (snap.screen === 'title') {
      titleOverlay.classList.remove('hidden');
      summaryOverlay.classList.add('hidden');
    } else if (snap.screen === 'playing') {
      titleOverlay.classList.add('hidden');
      summaryOverlay.classList.add('hidden');
    }

    hudBatch.textContent = `${snap.batchIndex + 1}/${snap.totalBatches}`;
    hudParcels.textContent = `${snap.parcelIndex}/${snap.parcelsInBatch}`;
    hudMissionLabel.textContent = `${snap.missionCategory} CONVERSION`;
    hudMissionText.textContent = snap.missionText;
    hudScore.textContent = String(snap.score);
    hudStreak.textContent = `×${snap.multiplier}`;

    // Contextual action buttons
    btnLockIn.classList.toggle('hidden', !snap.carrying || snap.glitched);
    btnLockIn.textContent = snap.atTargetTier
      ? isCoarse
        ? 'LOCK IN'
        : 'LOCK IN (SPACE)'
      : isCoarse
        ? 'SUBMIT'
        : 'LOCK IN (SPACE)';

    btnResync.classList.toggle('hidden', !snap.carrying || !snap.glitched);
    btnResync.textContent = isCoarse ? 'FIX GLITCH' : 'FIX GLITCH (F)';

    btnAutoScan.classList.toggle('hidden', snap.autoScanners <= 0);
    btnAutoScan.textContent = isCoarse
      ? `AUTO-SCAN (${snap.autoScanners})`
      : `AUTO-SCAN ×${snap.autoScanners} (E)`;
  });

  gameEvents.on('feedback', ({ text, tone }) => {
    feedbackBanner.textContent = text;
    feedbackBanner.className = `show ${tone}`;
    if (feedbackTimer !== null) {
      window.clearTimeout(feedbackTimer);
    }
    feedbackTimer = window.setTimeout(() => {
      feedbackBanner.classList.remove('show');
    }, 3200);
  });

  gameEvents.on('resyncOpen', (prompt: ResyncPromptData) => {
    const dirDesc =
      prompt.stepsDelta > 0
        ? `${prompt.stepsDelta} step${prompt.stepsDelta > 1 ? 's' : ''} down (×${Math.pow(10, prompt.stepsDelta)})`
        : prompt.stepsDelta < 0
          ? `${Math.abs(prompt.stepsDelta)} step${Math.abs(prompt.stepsDelta) > 1 ? 's' : ''} up (÷${Math.pow(10, Math.abs(prompt.stepsDelta))})`
          : 'same tier';
    resyncDesc.textContent = `Started at ${prompt.startDisplay} → moved ${dirDesc}. Pick the true value in ${prompt.currentUnit}:`;
    resyncChoices.innerHTML = '';

    prompt.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'resync-choice-btn';
      btn.textContent = choice.label;
      btn.addEventListener('click', () => {
        callbacks.onSubmitResync(choice.isCorrect);
      });
      resyncChoices.appendChild(btn);
    });

    resyncModal.classList.add('open');
  });

  gameEvents.on('resyncClose', () => {
    resyncModal.classList.remove('open');
  });

  gameEvents.on('summary', (snap: SummarySnapshot) => {
    summaryBadge.textContent = snap.isFinalVictory
      ? 'ALL BATCHES CLEARED!'
      : `BATCH ${snap.batchIndex + 1} OF ${snap.totalBatches} CLEARED`;
    summaryTitle.textContent = snap.isFinalVictory
      ? 'STATION MASTER CERTIFIED'
      : `${snap.batchName.toUpperCase()} COMPLETE`;
    summarySubtitle.textContent = snap.isFinalVictory
      ? 'You mastered metric conversions across Length, Mass, and Capacity!'
      : `All ${snap.parcelsCleared} parcels cleared through pneumatic customs!`;

    summaryScore.textContent = String(snap.score);
    summaryAccuracy.textContent = `${snap.accuracy}%`;
    summaryBest.textContent = String(snap.highScore);

    btnNextBatch.textContent = snap.isFinalVictory ? 'PLAY AGAIN' : 'NEXT BATCH';
    summaryOverlay.classList.remove('hidden');
  });
}
