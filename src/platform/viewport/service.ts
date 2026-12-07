/**
 * The viewport service: the current `Viewport` and its changes. It reads the window size, the
 * device pixel ratio and the safe-area insets (CSS `env(safe-area-inset-*)`, which needs
 * `viewport-fit=cover`, as index.html sets).
 */
import type { Unsubscribe } from '../../contracts/input';
import type { Viewport, ViewportService } from '../../contracts/ui';
import { computeViewport, type Insets, NO_INSETS, sameViewport } from './compute';

/** What the service needs from the browser; tests pass fakes. */
export interface ViewportHost {
  size(): { cssW: number; cssH: number; dpr: number };
  safe(): Insets;
  /** Calls `fn` whenever the size, orientation or insets may have changed. */
  watch(fn: () => void): Unsubscribe;
}

export class WindowViewport implements ViewportService {
  private current: Viewport;
  private readonly listeners = new Set<(v: Viewport) => void>();
  private readonly unwatch: Unsubscribe;

  constructor(private readonly host: ViewportHost) {
    this.current = this.read();
    this.unwatch = host.watch(() => this.refresh());
  }

  get(): Viewport {
    return this.current;
  }

  onChange(cb: (v: Viewport) => void): Unsubscribe {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  /** Re-reads the host and notifies listeners if anything changed. */
  refresh(): void {
    const next = this.read();
    if (sameViewport(next, this.current)) return;
    this.current = next;
    for (const cb of [...this.listeners]) cb(next);
  }

  dispose(): void {
    this.unwatch();
    this.listeners.clear();
  }

  private read(): Viewport {
    return computeViewport({ ...this.host.size(), safe: this.host.safe() });
  }
}

/** Reads `env(safe-area-inset-*)` through a hidden probe element's computed padding. */
function safeAreaProbe(): () => Insets {
  let probe: HTMLElement | null = null;
  return () => {
    if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') return NO_INSETS;
    if (!probe) {
      probe = document.createElement('div');
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText =
        'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
        'padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) ' +
        'env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);';
      (document.body ?? document.documentElement).appendChild(probe);
    }
    const s = getComputedStyle(probe);
    const px = (v: string) => {
      const n = Number.parseFloat(v);
      return Number.isFinite(n) ? n : 0;
    };
    return {
      top: px(s.paddingTop),
      right: px(s.paddingRight),
      bottom: px(s.paddingBottom),
      left: px(s.paddingLeft),
    };
  };
}

export function browserViewportHost(): ViewportHost {
  return {
    // The layout viewport, not visualViewport: the on-screen keyboard must not relayout the game.
    size: () => ({ cssW: window.innerWidth, cssH: window.innerHeight, dpr: window.devicePixelRatio || 1 }),
    safe: safeAreaProbe(),
    watch: (fn) => {
      // Insets and sizes can settle a frame after the event (iOS rotation), so read twice.
      let frame = 0;
      const onEvent = () => {
        fn();
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(fn);
      };
      window.addEventListener('resize', onEvent);
      window.addEventListener('orientationchange', onEvent);
      window.visualViewport?.addEventListener('resize', onEvent);
      // A DPR change (zoom, moving to another screen) does not always fire a resize.
      let mq: MediaQueryList | null = null;
      const watchDpr = () => {
        mq?.removeEventListener('change', onDpr);
        mq = window.matchMedia?.(`(resolution: ${window.devicePixelRatio || 1}dppx)`) ?? null;
        mq?.addEventListener('change', onDpr);
      };
      const onDpr = () => {
        watchDpr();
        onEvent();
      };
      watchDpr();
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('resize', onEvent);
        window.removeEventListener('orientationchange', onEvent);
        window.visualViewport?.removeEventListener('resize', onEvent);
        mq?.removeEventListener('change', onDpr);
      };
    },
  };
}
