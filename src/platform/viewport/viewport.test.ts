import { describe, expect, it } from 'vitest';
import type { Viewport } from '../../contracts/ui';
import {
  canvasPixels,
  computeViewport,
  K_MAX,
  K_MIN,
  MIN_TOUCH_CSS,
  minTouchDp,
  safeSizeDp,
  VIEWPORT_MATRIX,
} from './compute';
import { type ViewportHost, WindowViewport } from './service';

describe('computeViewport (ui-ux §3.3 examples)', () => {
  const cases: Array<[number, number, Viewport['layout'], number]> = [
    [1280, 720, 'wide', 1.333],
    [1920, 1080, 'wide', 1.8],
    [844, 390, 'phoneLandscape', 0.722],
    [390, 844, 'portrait', 0.722],
    [820, 1180, 'portrait', 1.229],
  ];
  it.each(cases)('%i×%i is %s with k ≈ %f', (w, h, layout, k) => {
    const v = computeViewport({ cssW: w, cssH: h });
    expect(v.layout).toBe(layout);
    expect(v.k).toBeCloseTo(k, 3);
  });

  it('classifies near-square windows as landscape and only clearly tall ones as portrait', () => {
    expect(computeViewport({ cssW: 800, cssH: 840 }).layout).toBe('wide');
    expect(computeViewport({ cssW: 800, cssH: 841 }).layout).toBe('portrait');
    expect(computeViewport({ cssW: 700, cssH: 519 }).layout).toBe('phoneLandscape');
    expect(computeViewport({ cssW: 700, cssH: 520 }).layout).toBe('wide');
  });

  it('clamps k', () => {
    expect(computeViewport({ cssW: 3840, cssH: 2160 }).k).toBe(K_MAX);
    expect(computeViewport({ cssW: 320, cssH: 240 }).k).toBe(K_MIN);
  });

  it('subtracts safe-area insets before choosing the layout and k', () => {
    // 1000×540 is wide at k 1; a 30 px bottom inset makes it a phone with k = 510/540.
    const v = computeViewport({ cssW: 1000, cssH: 540, safe: { bottom: 30 } });
    expect(v.layout).toBe('phoneLandscape');
    expect(v.k).toBeCloseTo(510 / 540);
    expect(v.cssH).toBe(540);
    expect(v.safe).toEqual({ top: 0, right: 0, bottom: 30, left: 0 });
  });

  it('sanitises bad input', () => {
    const v = computeViewport({ cssW: Number.NaN, cssH: -5, dpr: 0, safe: { top: -3, left: Number.NaN } });
    expect(v).toEqual({
      cssW: 0,
      cssH: 0,
      dpr: 1,
      k: K_MIN,
      layout: 'phoneLandscape',
      safe: { top: 0, right: 0, bottom: 0, left: 0 },
    });
  });
});

describe('viewport matrix', () => {
  it.each(VIEWPORT_MATRIX)('$name is $layout and fits the frame', ({ input, layout }) => {
    const v = computeViewport(input);
    expect(v.layout).toBe(layout);
    expect(v.k).toBeGreaterThanOrEqual(K_MIN);
    expect(v.k).toBeLessThanOrEqual(K_MAX);
    // A touch target of minTouchDp is at least 44 CSS px.
    expect(minTouchDp(v) * v.k).toBeGreaterThanOrEqual(MIN_TOUCH_CSS);
    // Within the clamps, the reference frame fits inside the safe area.
    const dp = safeSizeDp(v);
    const ref = layout === 'portrait' ? { w: 540, h: 960 } : { w: 960, h: 540 };
    if (v.k > K_MIN && v.k < K_MAX) {
      expect(dp.w).toBeGreaterThanOrEqual(ref.w - 1e-9);
      expect(dp.h).toBeGreaterThanOrEqual(ref.h - 1e-9);
    }
  });

  it('a 44 px target is at least 61 dp at the phone k (ui-ux §3.3)', () => {
    expect(minTouchDp(computeViewport({ cssW: 390, cssH: 844 }))).toBe(61);
  });

  it('sizes the canvas in device pixels', () => {
    expect(canvasPixels(computeViewport({ cssW: 390, cssH: 844, dpr: 3 }))).toEqual({ w: 1170, h: 2532 });
  });
});

describe('WindowViewport', () => {
  function fake() {
    const state = { cssW: 1280, cssH: 720, dpr: 1, safe: { top: 0, right: 0, bottom: 0, left: 0 } };
    let fire = () => {};
    let watching = false;
    const host: ViewportHost = {
      size: () => ({ cssW: state.cssW, cssH: state.cssH, dpr: state.dpr }),
      safe: () => ({ ...state.safe }),
      watch: (fn) => {
        fire = fn;
        watching = true;
        return () => {
          watching = false;
        };
      },
    };
    return { state, host, fire: () => fire(), watching: () => watching };
  }

  it('notifies only on real changes, including inset changes', () => {
    const f = fake();
    const vp = new WindowViewport(f.host);
    expect(vp.get().layout).toBe('wide');
    const seen: Viewport[] = [];
    const off = vp.onChange((v) => seen.push(v));
    f.fire();
    expect(seen).toHaveLength(0);
    f.state.cssW = 390;
    f.state.cssH = 844;
    f.fire();
    expect(seen.map((v) => v.layout)).toEqual(['portrait']);
    f.state.safe.top = 47;
    f.fire();
    expect(seen).toHaveLength(2);
    expect(vp.get().safe.top).toBe(47);
    off();
    f.state.dpr = 2;
    f.fire();
    expect(seen).toHaveLength(2);
    expect(vp.get().dpr).toBe(2);
    vp.dispose();
    expect(f.watching()).toBe(false);
  });
});
