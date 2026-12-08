/**
 * The input service (ui-ux draft §3.6; REVIEW.md C23). One instance per window, created by
 * `getInput()` in ./index.ts. Held state lives here, at window level, keyed by physical
 * source, so it never belongs to a scene: a scene restart neither adds nor removes a listener
 * and cannot drop a held key. All held state is released on window blur, on `pagehide` and
 * when the page becomes hidden, because the matching key-up events are never delivered then.
 */
import {
  INPUT_ACTIONS,
  type InputAction,
  type InputDevice,
  type InputService,
  type Unsubscribe,
} from '../../contracts/input';
import type { Settings } from '../../contracts/ui';
import { type BindingTable, buildTable, resolveBindings } from './bindings';
import { PAD_DEADZONE, radialDeadzone, type Vec2 } from './stick';

/** A stick deflection beyond this also holds the matching direction (menus, grid movement). */
export const DIRECTION_ON = 0.5;
/** …and the direction is released again below this (hysteresis, so it does not chatter). */
export const DIRECTION_OFF = 0.35;

/** The root context; it is always at the bottom of the stack and cannot be popped. */
export const ROOT_CONTEXT = 'root';

type Listener = (e: Event) => void;

export interface Listenable {
  addEventListener(type: string, fn: Listener, opts?: boolean | AddEventListenerOptions): void;
  removeEventListener(type: string, fn: Listener, opts?: boolean | EventListenerOptions): void;
}

export interface GamepadLike {
  readonly index: number;
  readonly connected?: boolean;
  readonly buttons: ReadonlyArray<{ readonly pressed: boolean }>;
  readonly axes: ReadonlyArray<number>;
}

/** What the service needs from the browser; tests pass fakes. */
export interface InputHost {
  /** The window: key, pointer, blur, pagehide and gamepad events. */
  win: Listenable;
  /** The document: visibility changes. */
  doc: Listenable & { readonly visibilityState: string };
  getGamepads?: () => ReadonlyArray<GamepadLike | null>;
}

interface Context {
  readonly id: string;
  readonly subs: Map<InputAction, Set<() => void>>;
}

type Dir = 'up' | 'down' | 'left' | 'right';
const DIRS: readonly Dir[] = ['up', 'down', 'left', 'right'];

const CAPTURE = { capture: true } as const;

/** One touch-stick gesture: finger down to finger up. */
export interface TouchGesture {
  id: number;
  since: number;
  endedAt: number | null;
  /** The strongest deflection seen (after the dead zone), in the unit circle. */
  peak: Vec2;
}

export class WindowInput implements InputService {
  private table: BindingTable;
  private bound: Record<InputAction, string[]>;
  /** For each action, the physical sources holding it (`key:ShiftLeft`, `pad:0:1`, …). */
  private readonly sources = new Map<InputAction, Set<string>>();
  private readonly stack: Context[] = [{ id: ROOT_CONTEXT, subs: new Map() }];
  private device: InputDevice = 'keyboard';
  private readonly deviceListeners = new Set<(d: InputDevice) => void>();
  private readonly contextListeners = new Set<(top: string) => void>();
  /** Last seen gamepad button and stick-direction states, for edge detection. */
  private readonly padSeen = new Map<string, boolean>();
  private padStick: Vec2 = { x: 0, y: 0 };
  private touchStick: Vec2 = { x: 0, y: 0 };
  /** The touch stick's current or last gesture (see `touchGesture`). */
  private gesture: TouchGesture | null = null;
  private readonly touchDirs = new Set<Dir>();
  /** Set by `releaseAll`: the next poll adopts the pads' physical state without presses. */
  private padResync = false;
  private readonly listeners: Array<[Listenable, string, Listener]> = [];

  constructor(
    private readonly host: InputHost,
    bindings: Settings['bindings'] = {},
  ) {
    this.bound = resolveBindings(bindings);
    this.table = buildTable(this.bound);
    for (const a of INPUT_ACTIONS) this.sources.set(a, new Set());
    this.listen(host.win, 'keydown', (e) => this.onKeyDown(e as KeyboardEvent));
    this.listen(host.win, 'keyup', (e) => this.onKeyUp(e as KeyboardEvent));
    this.listen(host.win, 'pointerdown', (e) => this.onPointerDown(e as PointerEvent));
    // Capture-phase listeners on the window also see every element's blur: only the window's own counts.
    this.listen(host.win, 'blur', (e) => {
      if (e.target === host.win) this.releaseAll();
    });
    this.listen(host.win, 'pagehide', () => this.releaseAll());
    this.listen(host.win, 'gamepaddisconnected', (e) => this.onPadGone(e as GamepadEvent));
    this.listen(host.doc, 'visibilitychange', () => {
      if (host.doc.visibilityState === 'hidden') this.releaseAll();
    });
  }

  // ---- InputService ----

  held(a: InputAction): boolean {
    return (this.sources.get(a)?.size ?? 0) > 0;
  }

  onPress(a: InputAction, cb: () => void): Unsubscribe {
    const ctx = this.top();
    let set = ctx.subs.get(a);
    if (!set) {
      set = new Set();
      ctx.subs.set(a, set);
    }
    // Wrap so the same callback can be subscribed twice and each unsubscribe removes one.
    const entry = () => cb();
    set.add(entry);
    return () => {
      ctx.subs.get(a)?.delete(entry);
    };
  }

  stickVector(): Vec2 {
    if (this.touchStick.x || this.touchStick.y) return { ...this.touchStick };
    if (this.padStick.x || this.padStick.y) return { ...this.padStick };
    const x = Number(this.held('right')) - Number(this.held('left'));
    const y = Number(this.held('down')) - Number(this.held('up'));
    const m = Math.hypot(x, y);
    return m ? { x: x / m, y: y / m } : { x: 0, y: 0 };
  }

  lastDevice(): InputDevice {
    return this.device;
  }

  pushContext(id: string): Unsubscribe {
    const ctx: Context = { id, subs: new Map() };
    this.stack.push(ctx);
    this.contextChanged();
    return () => {
      const i = this.stack.indexOf(ctx);
      if (i > 0) {
        this.stack.splice(i, 1);
        this.contextChanged();
      }
      ctx.subs.clear();
    };
  }

  // ---- Extensions beyond the contract ----

  /** The id of the context that receives presses now. */
  topContext(): string {
    return this.top().id;
  }

  /**
   * Calls `cb` with the top context's id whenever a context is pushed or popped (the touch
   * controls hide while a modal context, such as a dialogue or a menu, is on top).
   */
  onContextChange(cb: (top: string) => void): Unsubscribe {
    this.contextListeners.add(cb);
    return () => {
      this.contextListeners.delete(cb);
    };
  }

  onDeviceChange(cb: (d: InputDevice) => void): Unsubscribe {
    this.deviceListeners.add(cb);
    return () => {
      this.deviceListeners.delete(cb);
    };
  }

  /** The bindings of an action after remapping (for prompt glyphs). */
  bindingsFor(a: InputAction): readonly string[] {
    return this.bound[a];
  }

  /** Applies the player's remapping (Settings.bindings). Releases everything held. */
  setBindings(bindings: Settings['bindings']): void {
    this.bound = resolveBindings(bindings);
    this.table = buildTable(this.bound);
    this.releaseAll();
  }

  /**
   * Releases every held source and zeroes the sticks. Gamepads are polled, so the next poll
   * (in focus) re-reads what is physically down, as held but without firing presses.
   */
  releaseAll(): void {
    for (const s of this.sources.values()) s.clear();
    this.padSeen.clear();
    this.padResync = true;
    this.padStick = { x: 0, y: 0 };
    this.touchStick = { x: 0, y: 0 };
    this.touchDirs.clear();
    this.trackGesture(null);
  }

  /** Reads the gamepads; call once per frame (`getInput()` does this for you). */
  poll(): void {
    const pads = this.host.getGamepads?.() ?? [];
    let best: Vec2 = { x: 0, y: 0 };
    const batch: InputAction[] = [];
    let active = false;
    const resync = this.padResync;
    this.padResync = false;
    for (const p of pads) {
      if (!p || p.connected === false) continue;
      p.buttons.forEach((b, n) => {
        const key = `pad:${p.index}:${n}`;
        const was = this.padSeen.get(key) ?? false;
        if (b.pressed === was) return;
        this.padSeen.set(key, b.pressed);
        if (b.pressed && !resync) active = true;
        for (const a of this.table.buttons.get(n) ?? []) {
          if (!b.pressed) this.unhold(a, key);
          else if (this.hold(a, key) && !resync) batch.push(a);
        }
      });
      const v = radialDeadzone(p.axes[0] ?? 0, p.axes[1] ?? 0, PAD_DEADZONE);
      if (Math.hypot(v.x, v.y) > Math.hypot(best.x, best.y)) best = v;
      for (const d of DIRS) {
        const key = `pad:${p.index}:stick:${d}`;
        const was = this.padSeen.get(key) ?? false;
        const now = directionOn(v, d, was);
        if (now === was) continue;
        this.padSeen.set(key, now);
        if (!now) this.unhold(d, key);
        else if (this.hold(d, key) && !resync) {
          active = true;
          batch.push(d);
        }
      }
    }
    this.padStick = best;
    if (active || (!resync && (best.x || best.y))) this.setDevice('gamepad');
    this.deliver(batch);
  }

  /** An on-screen touch button went down (A → confirm, B → cancel, Menu → menu…). */
  touchPress(a: InputAction): void {
    this.setDevice('touch');
    if (this.hold(a, `touch:${a}`)) this.deliver([a]);
  }

  touchRelease(a: InputAction): void {
    this.unhold(a, `touch:${a}`);
  }

  /** Flips a latched touch action (Run is a toggle on touch). Returns whether it is now on. */
  touchToggle(a: InputAction): boolean {
    this.setDevice('touch');
    const key = `toggle:${a}`;
    if (this.sources.get(a)?.has(key)) {
      this.unhold(a, key);
      return false;
    }
    if (this.hold(a, key)) this.deliver([a]);
    return true;
  }

  /** The touch stick's direction (from `FloatingStick.vector()`), or null when released. */
  setTouchStick(v: Vec2 | null): void {
    this.touchStick = v ? { x: v.x, y: v.y } : { x: 0, y: 0 };
    this.trackGesture(v);
    if (v) this.setDevice('touch');
    const batch: InputAction[] = [];
    for (const d of DIRS) {
      const was = this.touchDirs.has(d);
      const now = directionOn(this.touchStick, d, was);
      if (now === was) continue;
      if (now) {
        this.touchDirs.add(d);
        if (this.hold(d, `touch:stick:${d}`)) batch.push(d);
      } else {
        this.touchDirs.delete(d);
        this.unhold(d, `touch:stick:${d}`);
      }
    }
    this.deliver(batch);
  }

  /**
   * The touch stick's current gesture, or the last one once released (FIX3b): when it began and
   * ended (`performance.now()` ms) and its strongest deflection. The world uses it to turn a short
   * drag into exactly one tile.
   */
  touchGesture(): Readonly<TouchGesture> | null {
    return this.gesture;
  }

  private trackGesture(v: Vec2 | null): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const g = this.gesture;
    if (!v) {
      if (g && g.endedAt === null) g.endedAt = now;
      return;
    }
    if (!g || g.endedAt !== null) {
      this.gesture = { id: (g?.id ?? 0) + 1, since: now, endedAt: null, peak: { x: v.x, y: v.y } };
      return;
    }
    if (Math.hypot(v.x, v.y) > Math.hypot(g.peak.x, g.peak.y)) g.peak = { x: v.x, y: v.y };
  }

  /** Removes every window and document listener. Tests and hot reload only. */
  dispose(): void {
    for (const [t, type, fn] of this.listeners) t.removeEventListener(type, fn, CAPTURE);
    this.listeners.length = 0;
    this.releaseAll();
  }

  // ---- Internals ----

  private listen(t: Listenable, type: string, fn: Listener): void {
    t.addEventListener(type, fn, CAPTURE);
    this.listeners.push([t, type, fn]);
  }

  private contextChanged(): void {
    const id = this.top().id;
    for (const cb of [...this.contextListeners]) cb(id);
  }

  private top(): Context {
    return this.stack[this.stack.length - 1] as Context;
  }

  /** Adds a source; true if the action was not held before (a press). */
  private hold(a: InputAction, source: string): boolean {
    const set = this.sources.get(a) as Set<string>;
    const was = set.size > 0;
    set.add(source);
    return !was;
  }

  private unhold(a: InputAction, source: string): void {
    this.sources.get(a)?.delete(source);
  }

  /**
   * Delivers the presses of one physical event to the context on top when it began, while
   * that context is still open. So Escape (Cancel + Menu) closing a menu does not reopen it.
   */
  private deliver(actions: readonly InputAction[]): void {
    if (!actions.length) return;
    const ctx = this.top();
    for (const a of actions) {
      if (!this.stack.includes(ctx)) return;
      for (const cb of [...(ctx.subs.get(a) ?? [])]) {
        try {
          cb();
        } catch (err) {
          // One faulty handler must not leave input half-dispatched; surface it afterwards.
          queueMicrotask(() => {
            throw err;
          });
        }
      }
    }
  }

  private setDevice(d: InputDevice): void {
    if (d === this.device) return;
    this.device = d;
    for (const cb of [...this.deviceListeners]) cb(d);
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (e.code === 'MetaLeft' || e.code === 'MetaRight' || e.code === 'OSLeft' || e.code === 'OSRight') {
      // Some systems swallow key-ups while Meta is down: drop keyboard holds instead of sticking.
      this.releaseSources('key:');
      return;
    }
    if (e.ctrlKey || e.metaKey || isEditable(e.target)) return;
    const actions = this.table.keys.get(e.code);
    if (!actions) return;
    e.preventDefault();
    this.setDevice('keyboard');
    const key = `key:${e.code}`;
    const batch = actions.filter((a) => this.hold(a, key));
    // Auto-repeat keeps a key held but is not a new press.
    if (!e.repeat) this.deliver(batch);
  }

  private onKeyUp(e: KeyboardEvent): void {
    const actions = this.table.keys.get(e.code);
    if (!actions) return;
    for (const a of actions) this.unhold(a, `key:${e.code}`);
  }

  private onPointerDown(e: PointerEvent): void {
    this.setDevice(e.pointerType === 'touch' || e.pointerType === 'pen' ? 'touch' : 'keyboard');
  }

  private onPadGone(e: GamepadEvent): void {
    const index = (e as { gamepad?: { index?: number } }).gamepad?.index;
    if (index === undefined) return;
    const prefix = `pad:${index}:`;
    this.releaseSources(prefix);
    for (const k of [...this.padSeen.keys()]) if (k.startsWith(prefix)) this.padSeen.delete(k);
  }

  private releaseSources(prefix: string): void {
    for (const s of this.sources.values()) for (const k of [...s]) if (k.startsWith(prefix)) s.delete(k);
  }
}

function directionOn(v: Vec2, d: Dir, was: boolean): boolean {
  const t = was ? DIRECTION_OFF : DIRECTION_ON;
  switch (d) {
    case 'up':
      return v.y < -t;
    case 'down':
      return v.y > t;
    case 'left':
      return v.x < -t;
    case 'right':
      return v.x > t;
  }
}

/** Typing in a text field must not move the player or confirm a menu. */
function isEditable(t: EventTarget | null): boolean {
  if (!t || typeof t !== 'object') return false;
  const el = t as { tagName?: unknown; isContentEditable?: unknown };
  if (el.isContentEditable === true) return true;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT';
}
