/**
 * The audio port (architecture-tooling A6). Browsers keep the Web Audio context suspended until
 * the player's first touch or key press, so the port owns the context and resumes it on the
 * first user activation. Games ask for `context()` and a master gain; they never create their own.
 */

export type AudioState = 'locked' | 'unlocked';

type Listener = (e: Event) => void;

export interface AudioListenable {
  addEventListener(type: string, fn: Listener, opts?: boolean | AddEventListenerOptions): void;
  removeEventListener(type: string, fn: Listener, opts?: boolean | EventListenerOptions): void;
}

/** The slice of a Web Audio context the port uses; tests pass a fake. */
export interface AudioContextLike {
  readonly state: string;
  resume(): Promise<void>;
}

export interface AudioHost {
  win: AudioListenable;
  /** Creates the context lazily; returns undefined where Web Audio is missing. */
  createContext(): AudioContextLike | undefined;
}

/** Events that count as a user activation for autoplay rules (touchend and keydown on phones). */
export const UNLOCK_EVENTS = ['pointerup', 'touchend', 'click', 'keydown'] as const;

export class WindowAudio {
  private ctx: AudioContextLike | undefined;
  private current: AudioState = 'locked';
  private readonly listeners = new Set<(s: AudioState) => void>();
  private readonly handler: Listener = () => this.tryUnlock();
  private pending = false;

  constructor(private readonly host: AudioHost) {
    for (const t of UNLOCK_EVENTS) host.win.addEventListener(t, this.handler, { capture: true });
  }

  get state(): AudioState {
    return this.current;
  }

  /** The shared Web Audio context, created on first use (it starts suspended until unlocked). */
  context(): AudioContextLike | undefined {
    this.ctx ??= this.host.createContext();
    return this.ctx;
  }

  onChange(cb: (s: AudioState) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  /** Called on a user activation; safe to call again until the context is running. */
  tryUnlock(): void {
    if (this.current === 'unlocked' || this.pending) return;
    const ctx = this.context();
    if (!ctx) return;
    this.pending = true;
    void ctx.resume().then(
      () => {
        this.pending = false;
        if (ctx.state === 'running') this.finish();
      },
      () => {
        this.pending = false;
      },
    );
  }

  private finish(): void {
    this.current = 'unlocked';
    for (const t of UNLOCK_EVENTS) this.host.win.removeEventListener(t, this.handler, { capture: true });
    for (const cb of this.listeners) cb(this.current);
  }

  /** Removes the listeners (tests, hot reload). */
  dispose(): void {
    for (const t of UNLOCK_EVENTS) this.host.win.removeEventListener(t, this.handler, { capture: true });
    this.listeners.clear();
  }
}
