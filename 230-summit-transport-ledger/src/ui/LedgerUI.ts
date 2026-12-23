import { FRIENDLY_MULTIPLIERS } from '../missions';
import type {
  ChunkLogEntry,
  GameStateSnapshot,
  Mission,
  MissionBonusBreakdown,
  RemainderRule,
} from '../types';

export interface LedgerCallbacks {
  onStart: () => void;
  onPlayAgain: () => void;
  onToggleMute: () => boolean;
  onSelectChunk: (multiplier: number) => void;
  onUndo: () => void;
  onSelectRemainder: (action: RemainderRule) => void;
  onNextMission: () => void;
}

export class LedgerUI {
  private titleOverlay: HTMLElement;
  private summaryOverlay: HTMLElement;
  private topHud: HTMLElement;
  private playWorkspace: HTMLElement;

  private btnStart: HTMLButtonElement;
  private btnPlayAgain: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnNextPass: HTMLButtonElement;

  private hudPass: HTMLElement;
  private hudScore: HTMLElement;
  private hudFogPill: HTMLElement;
  private hudFogFill: HTMLElement;
  private hudFogPct: HTMLElement;
  private hudMistBadge: HTMLElement;

  private mapBannerTitle: HTMLElement;
  private mapBannerSub: HTMLElement;

  private ledgerPassName: HTMLElement;
  private ledgerStagePill: HTMLElement;
  private missionStory: HTMLElement;
  private missionEq: HTMLElement;
  private missionUnitTag: HTMLElement;

  private stage1Panel: HTMLElement;
  private statRemaining: HTMLElement;
  private statDivisor: HTMLElement;
  private statQuotient: HTMLElement;
  private chunkLogEl: HTMLElement;
  private chunkGridEl: HTMLElement;

  private stage2Panel: HTMLElement;
  private stage2Eq: HTMLElement;
  private stage2Prompt: HTMLElement;
  private routingSlotsEl: HTMLElement;
  private routingHintEl: HTMLElement;

  private stageLaunchPanel: HTMLElement;
  private launchTitle: HTMLElement;
  private launchDetail: HTMLElement;
  private bonusListEl: HTMLElement;

  private sumScore: HTMLElement;
  private sumClear: HTMLElement;
  private sumFirstTry: HTMLElement;
  private summaryMessage: HTMLElement;

  private callbacks: LedgerCallbacks;

  constructor(callbacks: LedgerCallbacks) {
    this.callbacks = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.summaryOverlay = document.getElementById('summary-overlay')!;
    this.topHud = document.getElementById('top-hud')!;
    this.playWorkspace = document.getElementById('play-workspace')!;

    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnNextPass = document.getElementById('btn-next-pass') as HTMLButtonElement;

    this.hudPass = document.getElementById('hud-pass')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.hudFogPill = document.getElementById('hud-fog-pill')!;
    this.hudFogFill = document.getElementById('hud-fog-fill')!;
    this.hudFogPct = document.getElementById('hud-fog-pct')!;
    this.hudMistBadge = document.getElementById('hud-mist-badge')!;

    this.mapBannerTitle = document.getElementById('map-banner-title')!;
    this.mapBannerSub = document.getElementById('map-banner-sub')!;

    this.ledgerPassName = document.getElementById('ledger-pass-name')!;
    this.ledgerStagePill = document.getElementById('ledger-stage-pill')!;
    this.missionStory = document.getElementById('mission-story')!;
    this.missionEq = document.getElementById('mission-eq')!;
    this.missionUnitTag = document.getElementById('mission-unit-tag')!;

    this.stage1Panel = document.getElementById('stage-1-panel')!;
    this.statRemaining = document.getElementById('stat-remaining')!;
    this.statDivisor = document.getElementById('stat-divisor')!;
    this.statQuotient = document.getElementById('stat-quotient')!;
    this.chunkLogEl = document.getElementById('chunk-log')!;
    this.chunkGridEl = document.getElementById('chunk-grid')!;

    this.stage2Panel = document.getElementById('stage-2-panel')!;
    this.stage2Eq = document.getElementById('stage2-eq')!;
    this.stage2Prompt = document.getElementById('stage2-prompt')!;
    this.routingSlotsEl = document.getElementById('routing-slots')!;
    this.routingHintEl = document.getElementById('routing-hint')!;

    this.stageLaunchPanel = document.getElementById('stage-launch-panel')!;
    this.launchTitle = document.getElementById('launch-title')!;
    this.launchDetail = document.getElementById('launch-detail')!;
    this.bonusListEl = document.getElementById('bonus-list')!;

    this.sumScore = document.getElementById('sum-score')!;
    this.sumClear = document.getElementById('sum-clear')!;
    this.sumFirstTry = document.getElementById('sum-first-try')!;
    this.summaryMessage = document.getElementById('summary-message')!;

    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.btnPlayAgain.addEventListener('click', () => this.callbacks.onPlayAgain());
    this.btnNextPass.addEventListener('click', () => this.callbacks.onNextMission());
    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMuteLabel(muted);
    });
  }

  public setReadyToStart(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Expedition';
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  public renderScreen(screen: GameStateSnapshot['screen']): void {
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.summaryOverlay.classList.toggle('hidden', screen !== 'gameover');
    this.topHud.classList.toggle('hidden', screen !== 'playing');
    this.playWorkspace.classList.toggle('hidden', screen !== 'playing');
  }

  public renderHud(state: GameStateSnapshot): void {
    this.hudPass.textContent = `${state.missionIndex + 1} / ${state.totalMissions}`;
    this.hudScore.textContent = `${state.score}`;

    const pct = Math.round(state.fogProgress * 100);
    this.hudFogFill.style.width = `${pct}%`;
    this.hudFogPct.textContent = `${pct}%`;
    this.hudFogPill.classList.toggle('mist-active', state.mistActive);
    this.hudMistBadge.classList.toggle('hidden', !state.mistActive);

    if (state.mistActive) {
      this.mapBannerSub.textContent = 'Gentle Mist active — fog slowed! Take a steady breath.';
    } else if (state.fogProgress >= 1) {
      this.mapBannerSub.textContent = 'Mountain fog rolled in — finish calculations to guide the convoy safely!';
    } else if (state.stage === 'launching') {
      this.mapBannerSub.textContent = 'Convoy navigating the switchback pass to the summit outpost!';
    } else if (state.stage === 'cleared') {
      this.mapBannerSub.textContent = 'Summit Outpost reached! Ready for the next mountain pass.';
    } else {
      this.mapBannerSub.textContent = 'Solve the ledger before mountain fog rolls in for a Clear Route bonus!';
    }
  }

  public renderMissionHeader(mission: Mission, stage: GameStateSnapshot['stage']): void {
    this.ledgerPassName.textContent = mission.passName;
    this.mapBannerTitle.textContent = mission.passName;
    this.missionStory.textContent = mission.story;
    this.missionEq.textContent = `${mission.dividend} ÷ ${mission.divisor}`;
    this.missionUnitTag.textContent = `${mission.divisor} ${mission.itemLabel} / ${mission.groupSingular}`;

    const stageLabels: Record<GameStateSnapshot['stage'], string> = {
      chunks: 'STAGE 1: CHUNKS',
      remainder: 'STAGE 2: REMAINDER',
      launching: 'CONVOY EN ROUTE',
      cleared: 'PASS CLEARED',
    };
    this.ledgerStagePill.textContent = stageLabels[stage];

    this.stage1Panel.classList.toggle('hidden', stage !== 'chunks');
    this.stage2Panel.classList.toggle('hidden', stage !== 'remainder');
    this.stageLaunchPanel.classList.toggle('hidden', stage !== 'launching' && stage !== 'cleared');
  }

  public renderStage1(
    mission: Mission,
    remaining: number,
    partialQuotient: number,
    log: ChunkLogEntry[]
  ): void {
    this.statRemaining.textContent = `${remaining}`;
    this.statDivisor.textContent = `${mission.divisor}`;
    this.statQuotient.textContent = `${partialQuotient}`;

    // Render chunk subtraction tape
    this.chunkLogEl.innerHTML = '';
    if (log.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'chunk-log-empty';
      empty.textContent = 'Tap a friendly chunk below to subtract groups!';
      this.chunkLogEl.appendChild(empty);
    } else {
      for (const entry of log) {
        const row = document.createElement('div');
        row.className = 'chunk-log-row';
        row.innerHTML = `<span>${entry.before} − ${entry.subtracted} = <strong>${entry.after}</strong></span><span class="chunk-badge">+${entry.multiplier}</span>`;
        this.chunkLogEl.appendChild(row);
      }
      this.chunkLogEl.scrollTop = this.chunkLogEl.scrollHeight;
    }

    // Render friendly chunk buttons + Undo
    this.chunkGridEl.innerHTML = '';
    for (const mult of FRIENDLY_MULTIPLIERS) {
      const product = mult * mission.divisor;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-chunk';
      btn.disabled = product > remaining;
      btn.dataset.mult = String(mult);
      btn.innerHTML = `<span class="btn-chunk-mult">×${mult}</span><span class="btn-chunk-calc">${mult}×${mission.divisor} = ${product}</span>`;
      btn.addEventListener('click', () => this.callbacks.onSelectChunk(mult));
      this.chunkGridEl.appendChild(btn);
    }

    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'btn-undo';
    undoBtn.disabled = log.length === 0;
    undoBtn.textContent = 'Undo';
    undoBtn.addEventListener('click', () => this.callbacks.onUndo());
    this.chunkGridEl.appendChild(undoBtn);
  }

  public renderStage2(
    mission: Mission,
    quotient: number,
    remainder: number,
    hintText: string | null
  ): void {
    this.stage2Eq.textContent = `${mission.dividend} ÷ ${mission.divisor} = ${quotient} R ${remainder}`;
    this.routingSlotsEl.innerHTML = '';

    if (remainder === 0) {
      this.stage2Prompt.textContent = 'No remainder left over! Every group is completely full.';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-primary';
      btn.style.width = '100%';
      btn.textContent = `Launch Convoy! (${quotient} ${mission.groupPlural})`;
      btn.addEventListener('click', () => this.callbacks.onSelectRemainder('exact_zero'));
      this.routingSlotsEl.appendChild(btn);
    } else {
      this.stage2Prompt.textContent = `You have ${quotient} full ${mission.groupPlural} and ${remainder} ${mission.itemLabel} left over. Route the remainder:`;

      const options: Array<{
        action: RemainderRule;
        title: string;
        sub: string;
        pill: string;
      }> = [
        {
          action: 'round_up',
          title: 'Add Extra (+1)',
          sub: `Include 1 more ${mission.groupSingular} for the ${remainder} leftover ${mission.itemLabel}`,
          pill: `${quotient + 1} ${mission.groupPlural}`,
        },
        {
          action: 'ignore',
          title: 'Leave Leftover (Drop)',
          sub: `Use only full ${mission.groupPlural} and drop the ${remainder} leftover`,
          pill: `${quotient} ${mission.groupPlural}`,
        },
        {
          action: 'exact_remainder',
          title: 'Report Exact Remainder',
          sub: `The exact leftover count is the answer`,
          pill: `${remainder} left`,
        },
      ];

      for (const opt of options) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-route';
        btn.dataset.action = opt.action;
        btn.innerHTML = `
          <div>
            <span class="route-title">${opt.title}</span>
            <span class="route-sub">${opt.sub}</span>
          </div>
          <span class="route-answer-pill">${opt.pill}</span>
        `;
        btn.addEventListener('click', () => this.callbacks.onSelectRemainder(opt.action));
        this.routingSlotsEl.appendChild(btn);
      }
    }

    if (hintText) {
      this.routingHintEl.textContent = hintText;
      this.routingHintEl.classList.remove('hidden');
    } else {
      this.routingHintEl.classList.add('hidden');
    }
  }

  public renderLaunching(mission: Mission, quotient: number, remainder: number): void {
    this.launchTitle.textContent = 'Convoy Departing!';
    this.launchDetail.textContent = mission.launchSummary(quotient, remainder);
    this.bonusListEl.classList.add('hidden');
    this.btnNextPass.classList.add('hidden');
  }

  public renderPassCleared(
    mission: Mission,
    quotient: number,
    remainder: number,
    breakdown: MissionBonusBreakdown,
    isFinalPass: boolean
  ): void {
    this.launchTitle.textContent = `${mission.passName} Cleared!`;
    this.launchDetail.textContent = mission.launchSummary(quotient, remainder);

    this.bonusListEl.innerHTML = `
      <div class="bonus-row"><span>Mission Complete</span><span>+${breakdown.basePoints}</span></div>
      <div class="bonus-row"><span>${breakdown.wasClearRoute ? 'Clear Route Bonus (Beat Fog!)' : 'Foggy Route Completed'}</span><span>+${breakdown.clearRouteBonus}</span></div>
      <div class="bonus-row"><span>Remainder Routing Bonus</span><span>+${breakdown.firstTryBonus}</span></div>
      <div class="bonus-row" style="border-top: 1px solid #cbb99a; padding-top: 4px; font-weight: 700;"><span>Pass Total</span><span>+${breakdown.totalEarned} pts</span></div>
    `;
    this.bonusListEl.classList.remove('hidden');

    this.btnNextPass.textContent = isFinalPass ? 'View Expedition Summary →' : 'Next Mountain Pass →';
    this.btnNextPass.classList.remove('hidden');
  }

  public renderSummary(state: GameStateSnapshot): void {
    this.sumScore.textContent = `${state.score}`;
    this.sumClear.textContent = `${state.clearRoutesCount} / ${state.totalMissions}`;
    this.sumFirstTry.textContent = `${state.firstTryCount} / ${state.totalMissions}`;

    if (state.clearRoutesCount === state.totalMissions && state.firstTryCount === state.totalMissions) {
      this.summaryMessage.textContent = 'Master Logistics Director! Every single pass beat the mountain fog on the first try!';
    } else if (state.clearRoutesCount >= 6) {
      this.summaryMessage.textContent = 'Fantastic alpine leadership! Your partial quotients kept the convoys ahead of the mountain fog.';
    } else {
      this.summaryMessage.textContent = 'Every expedition convoy reached its summit outpost safely. Play again to beat more fog timers!';
    }
  }
}
