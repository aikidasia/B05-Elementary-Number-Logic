import type { ZoomLevel } from '../types';
import { formatTickLabel } from './puzzles';

export const ZOOM_LABELS: Record<ZoomLevel, string> = {
  0: 'WHOLES (1)',
  1: 'TENTHS (0.1)',
  2: 'HUNDREDTHS (0.01)',
  3: 'THOUSANDTHS (0.001)',
};

export const ZOOM_SPAN: Record<ZoomLevel, number> = {
  0: 10,
  1: 1,
  2: 0.1,
  3: 0.01,
};

export const ZOOM_STEP: Record<ZoomLevel, number> = {
  0: 1,
  1: 0.1,
  2: 0.01,
  3: 0.001,
};

export interface BreadcrumbItem {
  level: ZoomLevel;
  label: string;
  min: number;
  max: number;
  active: boolean;
}

export class TelescopingScale {
  public level: ZoomLevel = 0;
  public targetMin = 0;
  public targetMax = 10;
  public currentMin = 0;
  public currentMax = 10;

  /** Reset to Wholes (0..10) immediately or smoothly */
  reset(immediate = false): void {
    this.level = 0;
    this.targetMin = 0;
    this.targetMax = 10;
    if (immediate) {
      this.currentMin = 0;
      this.currentMax = 10;
    }
  }

  /** Smoothly interpolate current view toward target view */
  update(dtSec: number): void {
    const t = Math.min(1, dtSec * 12);
    this.currentMin += (this.targetMin - this.currentMin) * t;
    this.currentMax += (this.targetMax - this.currentMax) * t;
    if (Math.abs(this.targetMin - this.currentMin) < 1e-6) {
      this.currentMin = this.targetMin;
    }
    if (Math.abs(this.targetMax - this.currentMax) < 1e-6) {
      this.currentMax = this.targetMax;
    }
  }

  /** Jump to a specific zoom level anchored around a decimal value */
  setLevel(level: ZoomLevel, anchorValue?: number, immediate = false): void {
    const clamped = Math.max(0, Math.min(3, level)) as ZoomLevel;
    this.level = clamped;
    if (clamped === 0) {
      this.targetMin = 0;
      this.targetMax = 10;
    } else {
      const center =
        anchorValue !== undefined ? anchorValue : (this.targetMin + this.targetMax) / 2;
      const span = ZOOM_SPAN[clamped];
      // Snap to clean decimal grid boundaries (e.g. 2.40..2.50)
      const safeCenter = Math.max(0, Math.min(9.9999, center));
      const idx = Math.floor((safeCenter + 1e-9) / span);
      const min = Math.max(0, Math.min(10 - span, Math.round(idx * span * 1000) / 1000));
      this.targetMin = min;
      this.targetMax = Math.round((min + span) * 1000) / 1000;
    }
    if (immediate) {
      this.currentMin = this.targetMin;
      this.currentMax = this.targetMax;
    }
  }

  /** Zoom one level deeper centered on the segment containing value */
  zoomIn(anchorValue?: number): boolean {
    if (this.level >= 3) return false;
    const next = (this.level + 1) as ZoomLevel;
    this.setLevel(next, anchorValue);
    return true;
  }

  /** Zoom one level out while keeping current anchor aligned */
  zoomOut(): boolean {
    if (this.level <= 0) return false;
    const prev = (this.level - 1) as ZoomLevel;
    const mid = (this.targetMin + this.targetMax) / 2;
    this.setLevel(prev, mid);
    return true;
  }

  /** Pan left or right by one major interval at current zoom level */
  pan(direction: -1 | 1): boolean {
    if (this.level === 0) return false;
    const span = ZOOM_SPAN[this.level];
    const nextMin = Math.round((this.targetMin + direction * span) * 1000) / 1000;
    if (nextMin < -1e-6 || nextMin + span > 10 + 1e-6) return false;
    this.targetMin = Math.max(0, nextMin);
    this.targetMax = Math.round((this.targetMin + span) * 1000) / 1000;
    return true;
  }

  /** Map a decimal value to normalized [0..1] position along the current animated scale */
  valueToNorm(val: number): number {
    const span = this.currentMax - this.currentMin;
    if (span <= 0) return 0;
    return (val - this.currentMin) / span;
  }

  /** Map normalized [0..1] coordinate to decimal value along target scale */
  normToValue(norm: number): number {
    const clamped = Math.max(0, Math.min(1, norm));
    return this.targetMin + clamped * (this.targetMax - this.targetMin);
  }

  /** Return the 11 major tick values (indices 0..10) for the target view */
  getMajorTicks(): number[] {
    const step = ZOOM_STEP[this.level];
    const ticks: number[] = [];
    for (let i = 0; i <= 10; i++) {
      const val = Math.round((this.targetMin + i * step) * 1000) / 1000;
      ticks.push(val);
    }
    return ticks;
  }

  /** Build clickable breadcrumb trail from Wholes down to current level */
  getBreadcrumbs(): BreadcrumbItem[] {
    const items: BreadcrumbItem[] = [];
    const mid = (this.targetMin + this.targetMax) / 2;
    for (let lvl = 0; lvl <= this.level; lvl++) {
      const z = lvl as ZoomLevel;
      if (z === 0) {
        items.push({
          level: 0,
          label: 'WHOLES',
          min: 0,
          max: 10,
          active: this.level === 0,
        });
      } else {
        const span = ZOOM_SPAN[z];
        const idx = Math.floor((Math.max(0, Math.min(9.9999, mid)) + 1e-9) / span);
        const min = Math.round(idx * span * 1000) / 1000;
        const max = Math.round((min + span) * 1000) / 1000;
        const unitName = z === 1 ? 'TENTHS' : z === 2 ? 'HUNDREDTHS' : 'THOUSANDTHS';
        items.push({
          level: z,
          label: `${formatTickLabel(min, z)}–${formatTickLabel(max, z)} ${unitName}`,
          min,
          max,
          active: this.level === z,
        });
      }
    }
    return items;
  }
}
