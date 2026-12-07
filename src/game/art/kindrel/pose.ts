/**
 * Procedural animation for a Kindrel rig (creature-design §3.3): idle motion, the ten battle clips
 * and the status looks, all built from bone transforms and eye variants, so every form animates
 * with no per-form keyframes. Pure: time is passed in, randomness is seeded.
 */
import type { ClipId, MotionProfile, StatusLook } from '../../../contracts/art';
import type { RigLayout } from '../bake/rig';
import { followsHead } from '../bake/rig';

/** Clip lengths in ms; every clip lasts 300–900 ms (§3.3). */
export const CLIP_MS: Record<ClipId, number> = {
  enter: 500,
  attackPhysical: 600,
  attackSpecial: 700,
  status: 500,
  hit: 400,
  hitCritical: 550,
  faint: 800,
  switchOut: 450,
  evolveGlow: 840,
  capture: 600,
};
/** When the special attack releases its cast, as a fraction of the clip. */
export const CAST_AT = 0.45;
/** The white hit flash (§3.3). */
export const HIT_FLASH_MS = 60;
/** Clips after which the Kindrel is no longer shown. */
export const HIDING_CLIPS: ReadonlySet<ClipId> = new Set(['faint', 'switchOut', 'capture']);

/** Idle constants (§3.3). */
export const IDLE = {
  headLagMs: 120,
  swayDeg: 6,
  swayHz: 0.6,
  blinkMs: 90,
  blinkEveryMs: [2500, 5000] as [number, number],
  blinkScaleY: 0.1,
  hoverShare: 0.04,
} as const;

/** Whole-sprite transform, in frame px about the ground point; `dx` is towards the facing side. */
export interface RootPose {
  dx: number;
  dy: number;
  rot: number;
  sx: number;
  sy: number;
  alpha: number;
  /** Draw as solid white (hit flash, evolution glow). */
  flash: boolean;
  /** Multiplicative tint, 0xRRGGBB; 0xffffff for none. */
  tint: number;
}

/** One layer's transform: its pivot's position in frame px, rotation (rad) and scale. */
export interface LayerPose {
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
}

export interface Pose {
  root: RootPose;
  layers: LayerPose[];
}

export interface ClipState {
  clip: ClipId;
  /** Time since the clip started, ms. */
  elapsed: number;
  attack: MotionProfile['attack'];
  /** Capture target relative to the ground point, frame px (facing already applied). */
  target?: [number, number];
}

export interface PoseInput {
  layout: RigLayout;
  motion: MotionProfile;
  /** Time in ms (any origin). */
  t: number;
  idle: boolean;
  status: StatusLook;
  clip?: ClipState;
  /** Per-sprite seed for blinks. */
  seed: number;
}

const DEG = Math.PI / 180;
const clamp01 = (u: number) => Math.min(1, Math.max(0, u));
/** 0 → 1 → 0 with a hold: up over [0, a], hold until b, back by 1. */
const bump = (u: number, a: number, b: number) =>
  u < a ? u / a : u < b ? 1 : Math.max(0, 1 - (u - b) / (1 - b));
const easeOutBack = (u: number) => {
  const c = 1.70158;
  return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2;
};

/** A small deterministic hash → [0, 1). */
export function hash01(a: number, b: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  return (h >>> 0) / 2 ** 32;
}

/** Whether the eyes are mid-blink at time t (blinks every 2.5–5 s, seeded). */
export function blinking(t: number, seed: number): boolean {
  const [lo, hi] = IDLE.blinkEveryMs;
  // Fixed windows of the mean interval; each holds one blink, jittered so gaps span lo..hi.
  const win = (lo + hi) / 2;
  const jitter = (hi - lo) / 2;
  const k = Math.floor(t / win);
  for (const w of [k - 1, k]) {
    const at = w * win + win / 2 + (hash01(seed, w) - 0.5) * jitter;
    if (t >= at && t < at + IDLE.blinkMs) return true;
  }
  return false;
}

const STATUS_TINT: Record<StatusLook, number> = {
  none: 0xffffff,
  poisoned: 0xd9a6f0,
  burned: 0xffb08a,
  frostbitten: 0xbfe9ff,
  asleep: 0xffffff,
  paralyzed: 0xfff08a,
  confused: 0xffffff,
};

function lerpColour(a: number, b: number, u: number): number {
  const ch = (c: number, s: number) => (c >> s) & 0xff;
  const mix = (s: number) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * u) << s;
  return mix(16) | mix(8) | mix(0);
}

/** Status look modifiers: idle tempo and amplitude, tint strength over time, extra motion. */
export function statusLook(s: StatusLook, t: number, w: number) {
  const phase = (hz: number) => Math.sin(2 * Math.PI * hz * (t / 1000));
  let tempo = 1;
  let amp = 1;
  let tintU = 0;
  let dx = 0;
  let headRot = 0;
  let rot = 0;
  let eyesClosed = false;
  switch (s) {
    case 'poisoned':
      tintU = 0.5 + 0.5 * phase(0.8);
      break;
    case 'burned': {
      tintU = 0.6 + 0.4 * phase(3.1) * phase(1.3);
      break;
    }
    case 'frostbitten':
      tempo = 0.35;
      amp = 0.5;
      tintU = 0.85;
      break;
    case 'asleep':
      tempo = 0.5;
      eyesClosed = true;
      rot = 2 * DEG * phase(0.25);
      break;
    case 'paralyzed': {
      const cyc = t % 1400;
      if (cyc < 160) {
        dx = w * 0.02 * Math.sin(cyc * 0.25);
        tintU = 1;
      }
      tempo = 0.6;
      break;
    }
    case 'confused':
      headRot = 10 * DEG * phase(0.8);
      rot = 3 * DEG * phase(0.5);
      break;
    case 'none':
      break;
  }
  return {
    tempo,
    amp,
    tint: lerpColour(0xffffff, STATUS_TINT[s], clamp01(tintU)),
    dx,
    headRot,
    rot,
    eyesClosed,
  };
}

interface ClipOut {
  dx: number;
  dy: number;
  rot: number;
  sx: number;
  sy: number;
  alpha: number;
  flash: boolean;
  headRot: number;
}

/** A clip's transform at `elapsed` ms (frame width w and height h in px). */
export function clipPose(c: ClipState, w: number, h: number): ClipOut {
  const ms = CLIP_MS[c.clip];
  const u = clamp01(c.elapsed / ms);
  const o: ClipOut = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, alpha: 1, flash: false, headRot: 0 };
  const flashAt = (start: number) => c.elapsed >= start && c.elapsed < start + HIT_FLASH_MS;
  switch (c.clip) {
    case 'enter': {
      const s = 0.2 + 0.8 * easeOutBack(u);
      o.sx = s;
      o.sy = s;
      o.alpha = clamp01(u * 3);
      break;
    }
    case 'switchOut':
    case 'capture': {
      const s = 1 - 0.85 * u;
      o.sx = s;
      o.sy = s;
      o.alpha = 1 - u;
      if (c.clip === 'capture' && c.target) {
        o.dx = c.target[0] * u * u;
        o.dy = c.target[1] * u * u;
      }
      break;
    }
    case 'attackPhysical': {
      switch (c.attack) {
        case 'lunge':
          o.dx = w * 0.18 * bump(u, 0.35, 0.55);
          o.headRot = 6 * DEG * bump(u, 0.35, 0.55);
          break;
        case 'pounce': {
          const b = bump(u, 0.45, 0.6);
          o.dx = w * 0.22 * b;
          o.dy = -h * 0.18 * Math.sin(Math.PI * clamp01(u / 0.6));
          break;
        }
        case 'swoop':
          o.dx = w * 0.24 * bump(u, 0.5, 0.6);
          o.dy = h * 0.1 * Math.sin(2 * Math.PI * clamp01(u / 0.6));
          o.rot = 8 * DEG * Math.sin(Math.PI * clamp01(u / 0.6));
          break;
        case 'strike':
          o.dx = w * 0.12 * bump(u, 0.2, 0.4);
          o.headRot = 14 * DEG * bump(u, 0.2, 0.4);
          break;
        case 'slam': {
          const rise = u < 0.4 ? u / 0.4 : Math.max(0, 1 - (u - 0.4) / 0.12);
          o.dy = -h * 0.2 * rise;
          o.dx = w * 0.08 * bump(u, 0.5, 0.6);
          const squash = u >= 0.52 && u < 0.75 ? 1 - Math.sin((Math.PI * (u - 0.52)) / 0.23) : 1;
          o.sy = 1 - 0.15 * (1 - squash);
          o.sx = 1 + 0.08 * (1 - squash);
          break;
        }
      }
      break;
    }
    case 'attackSpecial': {
      const rear =
        u < CAST_AT ? Math.sin((Math.PI / 2) * (u / CAST_AT)) : Math.max(0, 1 - (u - CAST_AT) / 0.15);
      const cast = bump(clamp01((u - CAST_AT) / (1 - CAST_AT)), 0.15, 0.5);
      o.rot = -6 * DEG * rear;
      o.sy = 1 + 0.05 * rear;
      o.dx = w * 0.06 * cast;
      o.headRot = 8 * DEG * cast - 4 * DEG * rear;
      break;
    }
    case 'status': {
      const p = Math.max(0, Math.sin(2 * Math.PI * 2 * u));
      o.sx = 1 + 0.06 * p;
      o.sy = 1 + 0.06 * p;
      break;
    }
    case 'hit':
      o.dx = -w * 0.08 * Math.sin(Math.PI * Math.min(1, u * 1.5)) * (1 - u * 0.3);
      o.headRot = -6 * DEG * Math.sin(Math.PI * u);
      o.flash = flashAt(0);
      break;
    case 'hitCritical':
      o.dx =
        -w * 0.14 * Math.sin(Math.PI * Math.min(1, u * 1.4)) +
        w * 0.02 * Math.sin(12 * Math.PI * u) * (1 - u);
      o.headRot = -10 * DEG * Math.sin(Math.PI * u);
      o.flash = flashAt(0) || flashAt(2 * HIT_FLASH_MS);
      break;
    case 'faint':
      o.dy = h * 0.15 * u * u;
      o.sy = 1 - 0.3 * u;
      o.alpha = 1 - u ** 1.5;
      o.headRot = -12 * DEG * u;
      break;
    case 'evolveGlow': {
      const p = Math.sin(2 * Math.PI * 3 * u);
      o.flash = p > 0.3 && u < 0.92;
      o.sx = 1 + 0.05 * Math.max(0, p);
      o.sy = o.sx;
      break;
    }
  }
  return o;
}

/** Group pivots of a rig: the body's base and the head's neck, in frame px. */
export function rigPivots(layout: RigLayout): { body: [number, number]; head: [number, number] | null } {
  let minX = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let head: [number, number] | null = null;
  for (const l of layout.layers) {
    if (l.bone === 'body' || l.bone === 'root') {
      minX = Math.min(minX, l.x);
      maxX = Math.max(maxX, l.x + l.w);
      maxY = Math.max(maxY, l.y + l.h);
    }
    if (l.bone === 'head' && !head) head = l.pivot;
  }
  const body: [number, number] = Number.isFinite(minX) ? [(minX + maxX) / 2, maxY] : layout.ground;
  return { body, head };
}

/** The full pose of a rig at a moment. */
export function poseAt(p: PoseInput): Pose {
  const { layout, motion } = p;
  const w = layout.frameW;
  const h = layout.artH;
  const st = statusLook(p.status, p.t, w);
  const tempo = motion.tempo * st.tempo;
  const amp = motion.amp * st.amp * (p.idle ? 1 : 0);
  const ph = (hz: number, lagMs = 0) => Math.sin(2 * Math.PI * hz * ((p.t - lagMs) / 1000));
  const sway = (p.idle ? IDLE.swayDeg * DEG : 0) * st.amp;

  // Idle: whole-body motion and the body bone.
  let rootDy = 0;
  let rootRot = st.rot;
  let bodySx = 1;
  let bodySy = 1;
  let headDy = 0;
  let tailAmp = sway;
  let limbAmp = 0;
  switch (motion.idle) {
    case 'breathe':
      bodySy = 1 + amp * ph(tempo);
      headDy = -h * 0.5 * amp * ph(tempo, IDLE.headLagMs);
      break;
    case 'bob':
      rootDy = -h * amp * Math.abs(ph(tempo / 2));
      headDy = -h * 0.3 * amp * ph(tempo, IDLE.headLagMs);
      break;
    case 'hover':
      rootDy = -h * IDLE.hoverShare * (p.idle ? 1 : 0) * st.amp * (0.5 + 0.5 * ph(tempo));
      limbAmp = sway * 1.5;
      break;
    case 'sway':
      rootRot += 3 * DEG * (amp / 0.03) * ph(tempo);
      tailAmp = sway * 1.3;
      break;
    case 'slither':
      bodySx = 1 + amp * ph(tempo);
      bodySy = 1 - amp * 0.5 * ph(tempo);
      tailAmp = sway * 1.6;
      break;
    case 'swim':
      rootDy = -h * amp * 0.6 * ph(tempo);
      tailAmp = sway * 1.6;
      limbAmp = sway;
      break;
    case 'pulse':
      bodySx = 1 + amp * ph(tempo);
      bodySy = bodySx;
      break;
  }

  const clip = p.clip ? clipPose(p.clip, w, h) : null;
  const headRot = st.headRot + (clip?.headRot ?? 0);
  const piv = rigPivots(layout);
  const bp = piv.body;
  // The body transform moves attached pivots (scale about the body base); children are not scaled.
  const viaBody = ([x, y]: [number, number]): [number, number] => [
    bp[0] + (x - bp[0]) * bodySx,
    bp[1] + (y - bp[1]) * bodySy,
  ];
  const hp = piv.head ? viaBody(piv.head) : null;
  const headTf = ([x, y]: [number, number]): [number, number] => {
    if (!hp) return [x, y + headDy];
    const c = Math.cos(headRot);
    const s = Math.sin(headRot);
    const dx = x - hp[0];
    const dy = y - hp[1];
    return [hp[0] + dx * c - dy * s, hp[1] + dx * s + dy * c + headDy];
  };
  const eyesClosed = st.eyesClosed || (p.idle && blinking(p.t, p.seed));
  const layers = layout.layers.map((l): LayerPose => {
    const b = l.bone;
    if (b === 'body' || b === 'root') {
      return { x: viaBody(l.pivot)[0], y: viaBody(l.pivot)[1], rot: 0, sx: bodySx, sy: bodySy };
    }
    const base = viaBody(l.pivot);
    if (b === 'head' || followsHead(b)) {
      const [x, y] = headTf(base);
      let rot = headRot;
      let sy = 1;
      if (b === 'eyes' && eyesClosed) sy = IDLE.blinkScaleY;
      if (b === 'earN' || b === 'earF' || b === 'crest')
        rot += tailAmp * 0.8 * ph(IDLE.swayHz, b === 'earF' ? 80 : 0);
      if (b === 'jaw' && clip) rot += Math.abs(clip.headRot) * 1.5;
      return { x, y, rot, sx: 1, sy };
    }
    if (b.startsWith('tail')) {
      const k = Number(b.slice(4)) || 1;
      return { x: base[0], y: base[1], rot: tailAmp * ph(IDLE.swayHz, 90 * k), sx: 1, sy: 1 };
    }
    if (b.startsWith('wing')) {
      return {
        x: base[0],
        y: base[1],
        rot: (limbAmp || sway) * ph(tempo * 2, b === 'wingF' ? 60 : 0),
        sx: 1,
        sy: 1,
      };
    }
    if (b.startsWith('arm')) {
      return { x: base[0], y: base[1], rot: limbAmp * ph(tempo, b === 'armF' ? 150 : 0), sx: 1, sy: 1 };
    }
    // Legs stay planted; they follow the body only.
    return { x: l.pivot[0], y: l.pivot[1], rot: 0, sx: 1, sy: 1 };
  });

  const root: RootPose = {
    dx: st.dx + (clip?.dx ?? 0),
    dy: rootDy + (clip?.dy ?? 0),
    rot: rootRot + (clip?.rot ?? 0),
    sx: clip?.sx ?? 1,
    sy: clip?.sy ?? 1,
    alpha: clip?.alpha ?? 1,
    flash: clip?.flash ?? false,
    tint: st.tint,
  };
  return { root, layers };
}
