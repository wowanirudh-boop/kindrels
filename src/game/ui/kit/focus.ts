/**
 * The focus manager. Keyboard and gamepad reach every control through it: the input service
 * delivers presses to the top focus layer's input context, and the manager moves focus
 * spatially, activates, cancels and switches tabs. It works on abstract `Focusable`s, so it
 * runs without a DOM; ./focusDom adapts DOM elements.
 */
import type { InputAction, InputService, Unsubscribe } from '../../../contracts/input';

export type Dir = 'up' | 'down' | 'left' | 'right';
export const DIRS: readonly Dir[] = ['up', 'down', 'left', 'right'];

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Focusable {
  readonly id: string;
  rect(): Rect;
  /** `ring`: show the focus ring (focus moved by keyboard or gamepad). */
  focus(ring: boolean): void;
  blur(): void;
  activate(): void;
  /** A control's own handling of a direction (a slider moves); true if consumed. */
  nav?(dir: Dir): boolean;
  /** Tab switching (Q/E, LB/RB) for tab bars; true if consumed. */
  tab?(delta: -1 | 1): boolean;
  /** Page up/down for lists; true if consumed. */
  page?(delta: -1 | 1): boolean;
  /**
   * Up or down: scrolls the control's scroll area instead of moving focus, when the next control
   * that way (`target`, or none) lies beyond content the player has not seen; true if it scrolled
   * (FIX-MENUS: on long detail pages the keyboard jumped past text, about 11 px at a time).
   */
  scroll?(dir: 'up' | 'down', target: Rect | null): boolean;
}

export interface FocusLayerSpec {
  /** A name for the layer's input context, for debugging. */
  name: string;
  /** The layer's focusables in reading order (rebuilt on every move, so it can change). */
  list(): Focusable[];
  /** Cancel (Esc, B) on this layer: close a dialog, go back. */
  onCancel?(): void;
  /** The id to focus first, if present. */
  initial?: string;
  /**
   * Show the focus ring on the first control at once (FIX-MENUS: a menu opened with a key or a
   * pad button showed no ring until the first arrow press, so players could not see where they were).
   */
  ring?: boolean;
  /**
   * When no control lies in the pressed direction, step through reading order (wrapping), so every
   * control stays reachable (default true). False: stay put (the battle panel: Left from Fight
   * wrapped to the Log, FIX-MENUS).
   */
  wrap?: boolean;
  /**
   * Called when this layer is on top again after the one above it closed, instead of restoring its
   * last focus (or its first control when it had none).
   */
  onResume?(): void;
}

export interface FocusLayer {
  readonly name: string;
  /** Focuses a focusable of this layer by id. */
  focus(id: string, ring?: boolean): void;
  /** The id of the layer's focused control. */
  current(): string | null;
  /** Records a focus change that happened outside the manager (pointer, Tab key). */
  note(id: string): void;
  pop(): void;
}

/** Hold a direction this long before it repeats, then repeat at this interval (ms). */
export const REPEAT_DELAY_MS = 380;
export const REPEAT_INTERVAL_MS = 110;

export interface Scheduler {
  after(ms: number, fn: () => void): () => void;
}

const defaultScheduler: Scheduler = {
  after: (ms, fn) => {
    const id = setTimeout(fn, ms);
    return () => clearTimeout(id);
  },
};

const centre = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/**
 * The best candidate in a direction: it must lie beyond the source's centre; the score
 * prefers a small gap along the direction and a small offset across it, with no offset when
 * the two overlap across the direction. Returns -1 if nothing lies that way.
 */
export function spatialNext(from: Rect, cands: readonly Rect[], dir: Dir): number {
  const fc = centre(from);
  const horizontal = dir === 'left' || dir === 'right';
  const sign = dir === 'right' || dir === 'down' ? 1 : -1;
  let best = -1;
  let bestScore = Number.POSITIVE_INFINITY;
  cands.forEach((r, i) => {
    const c = centre(r);
    const along = (horizontal ? c.x - fc.x : c.y - fc.y) * sign;
    if (along <= 1) return;
    // The candidate's near edge must lie past the source's centre: a wide control (a tab bar) that
    // spans the source is not "to the right" of it (FIX-MENUS: Right from a Bag item went up to
    // the tabs instead of across to Use).
    const near =
      dir === 'right'
        ? r.x - fc.x
        : dir === 'left'
          ? fc.x - (r.x + r.w)
          : dir === 'down'
            ? r.y - fc.y
            : fc.y - (r.y + r.h);
    if (near < 0) return;
    const gap = horizontal
      ? Math.max(0, sign > 0 ? r.x - (from.x + from.w) : from.x - (r.x + r.w))
      : Math.max(0, sign > 0 ? r.y - (from.y + from.h) : from.y - (r.y + r.h));
    const overlap = horizontal
      ? Math.min(r.y + r.h, from.y + from.h) - Math.max(r.y, from.y)
      : Math.min(r.x + r.w, from.x + from.w) - Math.max(r.x, from.x);
    const across = overlap > 0 ? 0 : Math.abs(horizontal ? c.y - fc.y : c.x - fc.x);
    const score = gap + 3 * across + along * 0.01;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

interface LayerState {
  spec: FocusLayerSpec;
  currentId: string | null;
  popInput: Unsubscribe;
  popped: boolean;
  handle: FocusLayer;
}

export class FocusManager {
  private readonly layers: LayerState[] = [];
  private cancelRepeat: (() => void) | null = null;
  /** Whether focus is being driven by keyboard or gamepad (so the ring shows). */
  private ring = false;

  constructor(
    private readonly input: InputService,
    private readonly scheduler: Scheduler = defaultScheduler,
  ) {}

  /** Opens a layer (a screen, a dialog); it takes the input until popped. */
  pushLayer(spec: FocusLayerSpec): FocusLayer {
    const below = this.top();
    const popInput = this.input.pushContext(`focus:${spec.name}`);
    const on = (a: InputAction, fn: () => void) => this.input.onPress(a, fn);
    for (const d of DIRS) on(d, () => this.press(state, d));
    on('confirm', () => this.current(state)?.activate());
    on('cancel', () => state.spec.onCancel?.());
    on('tabPrev', () => this.tab(state, -1));
    on('tabNext', () => this.tab(state, 1));
    on('pageUp', () => this.current(state)?.page?.(-1));
    on('pageDown', () => this.current(state)?.page?.(1));
    const handle: FocusLayer = {
      name: spec.name,
      focus: (id, ring = true) => {
        const f = state.spec.list().find((x) => x.id === id);
        if (f) this.setFocus(state, f, ring);
      },
      current: () => state.currentId,
      note: (id) => {
        state.currentId = id;
      },
      pop: () => this.pop(state),
    };
    const state: LayerState = { spec, currentId: null, popInput, popped: false, handle };
    this.layers.push(state);
    // Remember where the layer below was; it is restored when this one closes.
    if (below) this.current(below)?.blur();
    const first = spec.list();
    const initial = first.find((f) => f.id === spec.initial) ?? first[0];
    if (initial) this.setFocus(state, initial, spec.ring ?? this.ring);
    return handle;
  }

  /** The device the player used last (keyboard, gamepad or touch). */
  device(): 'keyboard' | 'gamepad' | 'touch' {
    return this.input.lastDevice();
  }

  /** A pointer was used: hide the ring until the next keyboard or gamepad move. */
  pointerUsed(): void {
    this.ring = false;
    // Only hide the ring: re-focusing here would scroll the old focus into view under the
    // pointer, moving the control the player is pressing before the click lands.
    const s = this.top();
    if (s) this.current(s)?.blur();
  }

  /** The top layer, or undefined. */
  topLayer(): FocusLayer | undefined {
    return this.top()?.handle;
  }

  /** Moves focus in the top layer as if the direction were pressed. */
  move(dir: Dir): void {
    const s = this.top();
    if (s) this.step(s, dir);
  }

  private top(): LayerState | undefined {
    return this.layers[this.layers.length - 1];
  }

  private current(s: LayerState): Focusable | undefined {
    if (s.currentId === null) return undefined;
    return s.spec.list().find((f) => f.id === s.currentId);
  }

  private setFocus(s: LayerState, f: Focusable, ring: boolean): void {
    if (s.currentId !== f.id) this.current(s)?.blur();
    s.currentId = f.id;
    this.ring = ring;
    f.focus(ring);
  }

  private press(s: LayerState, dir: Dir): void {
    this.step(s, dir);
    this.cancelRepeat?.();
    const again = (ms: number) => {
      this.cancelRepeat = this.scheduler.after(ms, () => {
        if (s.popped || this.top() !== s || !this.input.held(dir)) return;
        this.step(s, dir);
        again(REPEAT_INTERVAL_MS);
      });
    };
    again(REPEAT_DELAY_MS);
  }

  private step(s: LayerState, dir: Dir): void {
    const list = s.spec.list();
    if (!list.length) return;
    const i = list.findIndex((f) => f.id === s.currentId);
    const cur = list[i];
    if (!cur) {
      this.setFocus(s, list[0] as Focusable, true);
      return;
    }
    if (cur.nav?.(dir)) {
      this.ring = true;
      cur.focus(true);
      return;
    }
    const others = list.filter((_, j) => j !== i);
    const k = spatialNext(
      cur.rect(),
      others.map((f) => f.rect()),
      dir,
    );
    let next = others[k];
    if ((dir === 'up' || dir === 'down') && cur.scroll?.(dir, next ? next.rect() : null)) {
      this.ring = true;
      cur.focus(true);
      return;
    }
    if (!next && s.spec.wrap === false) {
      // Stay put, but show where the focus is.
      this.ring = true;
      cur.focus(true);
      return;
    }
    if (!next) {
      // Nothing that way: step through reading order (wrapping), so every control is reachable.
      const delta = dir === 'down' || dir === 'right' ? 1 : -1;
      next = list[(i + delta + list.length) % list.length];
    }
    if (next) this.setFocus(s, next, true);
  }

  private tab(s: LayerState, delta: -1 | 1): void {
    const cur = this.current(s);
    if (cur?.tab?.(delta)) return;
    for (const f of s.spec.list()) if (f !== cur && f.tab?.(delta)) return;
  }

  private pop(s: LayerState): void {
    if (s.popped) return;
    s.popped = true;
    this.current(s)?.blur();
    s.popInput();
    const i = this.layers.indexOf(s);
    if (i >= 0) this.layers.splice(i, 1);
    const top = this.top();
    if (top && i === this.layers.length && top.spec.onResume) {
      top.spec.onResume();
      return;
    }
    if (top && i === this.layers.length) {
      const f = this.current(top) ?? top.spec.list()[0];
      if (f) this.setFocus(top, f, this.ring);
    }
  }
}
