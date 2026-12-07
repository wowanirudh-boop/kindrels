/**
 * Layout maths (ui-ux draft §3.3). Pure: tests and the layout checker call it with any size.
 *
 * Everything is laid out in design pixels (dp) inside a reference frame, 960×540 in landscape
 * and 540×960 in portrait; `k` converts dp to CSS px. Safe-area insets are subtracted before
 * the layout class and `k` are chosen; `cssW`/`cssH` stay the full window size.
 */
import type { LayoutClass, Viewport } from '../../contracts/ui';

export const REF_LANDSCAPE = { w: 960, h: 540 } as const;
export const REF_PORTRAIT = { w: 540, h: 960 } as const;
export const K_MIN = 0.72;
export const K_MAX = 1.8;
/** Portrait when the safe height exceeds this multiple of the safe width. */
export const PORTRAIT_RATIO = 1.05;
/** A landscape window whose short side is below this (CSS px) is a phone. */
export const PHONE_SHORT_SIDE = 520;
/** The smallest touch target, in CSS px (WCAG 2.2 target size, enhanced). */
export const MIN_TOUCH_CSS = 44;

export type Insets = Viewport['safe'];
export const NO_INSETS: Insets = Object.freeze({ top: 0, right: 0, bottom: 0, left: 0 });

export interface ViewportInput {
  cssW: number;
  cssH: number;
  dpr?: number;
  safe?: Partial<Insets>;
}

const finite = (n: number | undefined, fallback: number): number =>
  n !== undefined && Number.isFinite(n) ? n : fallback;

export function layoutClassOf(w: number, h: number): LayoutClass {
  if (h > PORTRAIT_RATIO * w) return 'portrait';
  return Math.min(w, h) >= PHONE_SHORT_SIDE ? 'wide' : 'phoneLandscape';
}

export function refFrame(layout: LayoutClass): { w: number; h: number } {
  return layout === 'portrait' ? REF_PORTRAIT : REF_LANDSCAPE;
}

export function computeViewport(i: ViewportInput): Viewport {
  const cssW = Math.max(0, finite(i.cssW, 0));
  const cssH = Math.max(0, finite(i.cssH, 0));
  const dpr = finite(i.dpr, 1) > 0 ? finite(i.dpr, 1) : 1;
  const safe: Insets = {
    top: Math.max(0, finite(i.safe?.top, 0)),
    right: Math.max(0, finite(i.safe?.right, 0)),
    bottom: Math.max(0, finite(i.safe?.bottom, 0)),
    left: Math.max(0, finite(i.safe?.left, 0)),
  };
  const { w, h } = safeSize({ cssW, cssH, safe });
  const layout = layoutClassOf(w, h);
  const ref = refFrame(layout);
  const k = Math.min(K_MAX, Math.max(K_MIN, Math.min(w / ref.w, h / ref.h)));
  return { cssW, cssH, dpr, k, layout, safe };
}

/** The usable area inside the safe-area insets, in CSS px. */
export function safeSize(v: Pick<Viewport, 'cssW' | 'cssH' | 'safe'>): { w: number; h: number } {
  return {
    w: Math.max(0, v.cssW - v.safe.left - v.safe.right),
    h: Math.max(0, v.cssH - v.safe.top - v.safe.bottom),
  };
}

/** The usable area in dp. At the clamps of `k` it is larger or smaller than the frame. */
export function safeSizeDp(v: Viewport): { w: number; h: number } {
  const { w, h } = safeSize(v);
  return { w: w / v.k, h: h / v.k };
}

export const dpToCss = (v: Pick<Viewport, 'k'>, dp: number): number => dp * v.k;
export const cssToDp = (v: Pick<Viewport, 'k'>, css: number): number => css / v.k;

/** The smallest side, in dp, that still makes a 44 CSS px touch target at this `k`. */
export const minTouchDp = (v: Pick<Viewport, 'k'>): number => Math.ceil(MIN_TOUCH_CSS / v.k);

/** Canvas backing-store size in device pixels, so the canvas stays crisp. */
export function canvasPixels(v: Pick<Viewport, 'cssW' | 'cssH' | 'dpr'>): { w: number; h: number } {
  return { w: Math.round(v.cssW * v.dpr), h: Math.round(v.cssH * v.dpr) };
}

export function sameViewport(a: Viewport, b: Viewport): boolean {
  return (
    a.cssW === b.cssW &&
    a.cssH === b.cssH &&
    a.dpr === b.dpr &&
    a.k === b.k &&
    a.layout === b.layout &&
    a.safe.top === b.safe.top &&
    a.safe.right === b.safe.right &&
    a.safe.bottom === b.safe.bottom &&
    a.safe.left === b.safe.left
  );
}

/**
 * The viewport matrix V of the UI tests (ui-ux draft §6), with notch insets on the phones.
 * The gallery and screenshot scripts iterate over it.
 */
export const VIEWPORT_MATRIX: ReadonlyArray<{ name: string; input: ViewportInput; layout: LayoutClass }> = [
  { name: 'desktop-720', input: { cssW: 1280, cssH: 720, dpr: 1 }, layout: 'wide' },
  { name: 'desktop-1080', input: { cssW: 1920, cssH: 1080, dpr: 1 }, layout: 'wide' },
  {
    name: 'phone-landscape',
    input: { cssW: 844, cssH: 390, dpr: 3, safe: { left: 47, right: 47, bottom: 21 } },
    layout: 'phoneLandscape',
  },
  {
    name: 'phone-portrait',
    input: { cssW: 390, cssH: 844, dpr: 3, safe: { top: 47, bottom: 34 } },
    layout: 'portrait',
  },
  { name: 'tablet-portrait', input: { cssW: 820, cssH: 1180, dpr: 2 }, layout: 'portrait' },
];
