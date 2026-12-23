import {
  AngleClass,
  BeamColor,
  ChamberConfig,
  RaySegment,
  RuntimeCloud,
  RuntimeMirror,
  TraceResult,
  Vec2,
  WallRect,
} from './types';
import { WORLD_H, WORLD_W } from './levels';

export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

export function normDeg(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function classifyAngle(deg: number): AngleClass {
  const rounded = Math.round(deg);
  if (rounded === 90) return 'right';
  if (rounded === 180) return 'straight';
  if (rounded < 90) return 'acute';
  return 'obtuse';
}

export function formatAngleClass(cls: AngleClass): string {
  switch (cls) {
    case 'acute':
      return 'Acute';
    case 'right':
      return 'Right';
    case 'obtuse':
      return 'Obtuse';
    case 'straight':
      return 'Straight';
  }
}

/**
 * Computes the outgoing ray direction (in degrees) for a mirror given its protractor angleDeg.
 */
export function getMirrorOutgoingDeg(mirror: RuntimeMirror): number {
  return normDeg(mirror.config.refBaseDeg + mirror.config.arcSign * mirror.angleDeg);
}

/**
 * Computes the mirror's physical surface normal (in degrees) that bisects
 * refBaseDeg and the outgoing ray direction, obeying Law of Reflection.
 */
export function getMirrorNormalDeg(mirror: RuntimeMirror): number {
  return normDeg(mirror.config.refBaseDeg + mirror.config.arcSign * (mirror.angleDeg * 0.5));
}

export function dirFromDeg(deg: number): Vec2 {
  const r = deg * DEG2RAD;
  return { x: Math.cos(r), y: Math.sin(r) };
}

/**
 * Ray-circle intersection (returns smallest positive t > minT, or null).
 */
function intersectRayCircle(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  cx: number,
  cy: number,
  r: number,
  minT = 2
): number | null {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const sqrtD = Math.sqrt(disc);
  const t1 = (-b - sqrtD) * 0.5;
  if (t1 > minT) return t1;
  const t2 = (-b + sqrtD) * 0.5;
  if (t2 > minT) return t2;
  return null;
}

/**
 * Ray-ellipse intersection for soft cloud banks.
 */
function intersectRayEllipse(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  minT = 2
): number | null {
  const sx = (ox - cx) / rx;
  const sy = (oy - cy) / ry;
  const vdx = dx / rx;
  const vdy = dy / ry;
  const a = vdx * vdx + vdy * vdy;
  const b = 2 * (sx * vdx + sy * vdy);
  const c = sx * sx + sy * sy - 1;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;
  const sqrtD = Math.sqrt(disc);
  const t1 = (-b - sqrtD) / (2 * a);
  if (t1 > minT) return t1;
  const t2 = (-b + sqrtD) / (2 * a);
  if (t2 > minT) return t2;
  return null;
}

/**
 * Ray-AABB intersection for sandstone wall blocks.
 */
function intersectRayRect(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  rect: WallRect,
  minT = 2
): number | null {
  let tmin = -Infinity;
  let tmax = Infinity;

  if (Math.abs(dx) > 1e-8) {
    const tx1 = (rect.x - ox) / dx;
    const tx2 = (rect.x + rect.w - ox) / dx;
    tmin = Math.max(tmin, Math.min(tx1, tx2));
    tmax = Math.min(tmax, Math.max(tx1, tx2));
  } else if (ox < rect.x || ox > rect.x + rect.w) {
    return null;
  }

  if (Math.abs(dy) > 1e-8) {
    const ty1 = (rect.y - oy) / dy;
    const ty2 = (rect.y + rect.h - oy) / dy;
    tmin = Math.max(tmin, Math.min(ty1, ty2));
    tmax = Math.min(tmax, Math.max(ty1, ty2));
  } else if (oy < rect.y || oy > rect.y + rect.h) {
    return null;
  }

  if (tmax < Math.max(tmin, minT)) return null;
  return tmin > minT ? tmin : tmax;
}

/**
 * Ray-segment intersection for stained glass filter panels.
 */
function intersectRaySegment(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  minT = 2
): number | null {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-8) return null;
  const qpx = x1 - ox;
  const qpy = y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;
  if (t > minT && u >= 0 && u <= 1) {
    return t;
  }
  return null;
}

/**
 * Ray-bounds intersection with outer chamber border (padding 24px).
 */
function intersectChamberBounds(ox: number, oy: number, dx: number, dy: number): number {
  const pad = 26;
  let best = 2000;
  if (dx < -1e-6) best = Math.min(best, (pad - ox) / dx);
  if (dx > 1e-6) best = Math.min(best, (WORLD_W - pad - ox) / dx);
  if (dy < -1e-6) best = Math.min(best, (pad - oy) / dy);
  if (dy > 1e-6) best = Math.min(best, (WORLD_H - pad - oy) / dy);
  return Math.max(10, best);
}

interface PendingRay {
  ox: number;
  oy: number;
  dx: number;
  dy: number;
  color: BeamColor;
  bounces: number;
  ignoreMirrorId?: string;
}

/**
 * Traces sunbeams through the chamber using true geometric reflection (angle of incidence = angle of reflection).
 */
export function traceSunbeams(
  chamber: ChamberConfig,
  mirrors: RuntimeMirror[],
  clouds: RuntimeCloud[]
): TraceResult {
  const segments: RaySegment[] = [];
  const hitReceiverSet = new Set<string>();
  const wrongColorHits: Array<{ receiverId: string; got: BeamColor; want: BeamColor }> = [];
  let blockedByCloud = false;
  let hitBackface = false;

  const startDir = dirFromDeg(chamber.emitter.dirDeg);
  const queue: PendingRay[] = [
    {
      ox: chamber.emitter.x + startDir.x * 28,
      oy: chamber.emitter.y + startDir.y * 28,
      dx: startDir.x,
      dy: startDir.y,
      color: chamber.emitter.color,
      bounces: 0,
    },
  ];

  const MAX_BOUNCES = 8;
  const MIRROR_HIT_R = 27;
  const RECEIVER_HIT_R = 30;

  while (queue.length > 0) {
    const ray = queue.shift()!;
    if (ray.bounces > MAX_BOUNCES) continue;

    let bestT = intersectChamberBounds(ray.ox, ray.oy, ray.dx, ray.dy);
    let hitType: 'bounds' | 'wall' | 'mirror' | 'receiver' | 'cloud' | 'glass' = 'bounds';
    let hitMirror: RuntimeMirror | null = null;
    let hitReceiverId: string | null = null;
    let hitGlassColor: BeamColor | null = null;

    // 1. Walls
    for (const wall of chamber.walls) {
      const t = intersectRayRect(ray.ox, ray.oy, ray.dx, ray.dy, wall, 2);
      if (t !== null && t < bestT) {
        bestT = t;
        hitType = 'wall';
      }
    }

    // 2. Clouds
    for (const cloud of clouds) {
      const t = intersectRayEllipse(
        ray.ox,
        ray.oy,
        ray.dx,
        ray.dy,
        cloud.x,
        cloud.y,
        cloud.config.radiusX,
        cloud.config.radiusY,
        2
      );
      if (t !== null && t < bestT) {
        bestT = t;
        hitType = 'cloud';
      }
    }

    // 3. Stained Glass Panels
    if (chamber.stainedGlass) {
      for (const glass of chamber.stainedGlass) {
        const t = intersectRaySegment(
          ray.ox,
          ray.oy,
          ray.dx,
          ray.dy,
          glass.x1,
          glass.y1,
          glass.x2,
          glass.y2,
          4
        );
        if (t !== null && t < bestT) {
          bestT = t;
          hitType = 'glass';
          hitGlassColor = glass.color;
        }
      }
    }

    // 4. Mirrors & Prisms
    for (const mirror of mirrors) {
      if (mirror.config.id === ray.ignoreMirrorId) continue;
      const t = intersectRayCircle(ray.ox, ray.oy, ray.dx, ray.dy, mirror.x, mirror.y, MIRROR_HIT_R, 6);
      if (t !== null && t < bestT) {
        bestT = t;
        hitType = 'mirror';
        hitMirror = mirror;
      }
    }

    // 5. Receivers
    for (const rec of chamber.receivers) {
      const t = intersectRayCircle(ray.ox, ray.oy, ray.dx, ray.dy, rec.x, rec.y, RECEIVER_HIT_R, 6);
      if (t !== null && t < bestT) {
        bestT = t;
        hitType = 'receiver';
        hitReceiverId = rec.id;
      }
    }

    // Compute endpoint (snap cleanly to mirror/receiver center for crisp vertex visuals)
    let ex = ray.ox + ray.dx * bestT;
    let ey = ray.oy + ray.dy * bestT;

    if (hitType === 'mirror' && hitMirror) {
      ex = hitMirror.x;
      ey = hitMirror.y;

      // Real geometric Law of Reflection using mirror normal
      const normal = dirFromDeg(getMirrorNormalDeg(hitMirror));
      const dot = ray.dx * normal.x + ray.dy * normal.y;

      if (dot >= -0.05) {
        // Hit the brass backing of the mirror
        hitBackface = true;
        segments.push({
          x1: ray.ox,
          y1: ray.oy,
          x2: ex,
          y2: ey,
          color: ray.color,
          endReason: 'backface',
        });
        continue;
      }

      const rx = ray.dx - 2 * dot * normal.x;
      const ry = ray.dy - 2 * dot * normal.y;
      const rLen = Math.hypot(rx, ry) || 1;
      const rdx = rx / rLen;
      const rdy = ry / rLen;

      segments.push({
        x1: ray.ox,
        y1: ray.oy,
        x2: ex,
        y2: ey,
        color: ray.color,
        endReason: hitMirror.config.isPrism ? 'prism' : 'mirror',
      });

      // Primary reflected ray
      queue.push({
        ox: ex,
        oy: ey,
        dx: rdx,
        dy: rdy,
        color: ray.color,
        bounces: ray.bounces + 1,
        ignoreMirrorId: hitMirror.config.id,
      });

      // Secondary split ray if prism splitter
      if (hitMirror.config.isPrism && hitMirror.config.splitOffsetDeg) {
        const primaryDeg = Math.atan2(rdy, rdx) * RAD2DEG;
        const splitDir = dirFromDeg(normDeg(primaryDeg + hitMirror.config.splitOffsetDeg));
        queue.push({
          ox: ex,
          oy: ey,
          dx: splitDir.x,
          dy: splitDir.y,
          color: ray.color,
          bounces: ray.bounces + 1,
          ignoreMirrorId: hitMirror.config.id,
        });
      }
    } else if (hitType === 'glass' && hitGlassColor) {
      segments.push({
        x1: ray.ox,
        y1: ray.oy,
        x2: ex,
        y2: ey,
        color: ray.color,
        endReason: 'mirror',
      });
      // Continue through stained glass with filtered color frequency
      queue.push({
        ox: ex + ray.dx * 2,
        oy: ey + ray.dy * 2,
        dx: ray.dx,
        dy: ray.dy,
        color: hitGlassColor,
        bounces: ray.bounces + 1,
      });
    } else if (hitType === 'receiver' && hitReceiverId) {
      const rec = chamber.receivers.find((r) => r.id === hitReceiverId)!;
      ex = rec.x;
      ey = rec.y;
      segments.push({
        x1: ray.ox,
        y1: ray.oy,
        x2: ex,
        y2: ey,
        color: ray.color,
        endReason: 'receiver',
      });
      if (rec.requiredColor === ray.color) {
        hitReceiverSet.add(rec.id);
      } else {
        wrongColorHits.push({ receiverId: rec.id, got: ray.color, want: rec.requiredColor });
      }
    } else if (hitType === 'cloud') {
      blockedByCloud = true;
      segments.push({
        x1: ray.ox,
        y1: ray.oy,
        x2: ex,
        y2: ey,
        color: ray.color,
        endReason: 'cloud',
      });
    } else {
      segments.push({
        x1: ray.ox,
        y1: ray.oy,
        x2: ex,
        y2: ey,
        color: ray.color,
        endReason: hitType === 'wall' ? 'wall' : 'bounds',
      });
    }
  }

  return {
    segments,
    hitReceiverIds: Array.from(hitReceiverSet),
    wrongColorHits,
    blockedByCloud,
    hitBackface,
  };
}
