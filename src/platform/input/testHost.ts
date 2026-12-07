/** Fake browser host for input tests (Node has EventTarget and Event, but no DOM). */
import type { GamepadLike, InputHost } from './service';

export class CountingTarget extends EventTarget {
  added = 0;
  removed = 0;
  override addEventListener(...args: Parameters<EventTarget['addEventListener']>): void {
    this.added++;
    super.addEventListener(...args);
  }
  override removeEventListener(...args: Parameters<EventTarget['removeEventListener']>): void {
    this.removed++;
    super.removeEventListener(...args);
  }
}

export class FakeDocument extends CountingTarget {
  visibilityState: 'visible' | 'hidden' = 'visible';
  setVisibility(v: 'visible' | 'hidden'): void {
    this.visibilityState = v;
    this.dispatchEvent(new Event('visibilitychange'));
  }
}

export interface FakePad {
  index: number;
  connected: boolean;
  buttons: { pressed: boolean }[];
  axes: number[];
}

export function fakePad(index = 0): FakePad {
  return {
    index,
    connected: true,
    buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
    axes: [0, 0, 0, 0],
  };
}

export interface FakeHost extends InputHost {
  win: CountingTarget;
  doc: FakeDocument;
  pads: (GamepadLike | null)[];
  key(type: 'keydown' | 'keyup', code: string, extra?: Record<string, unknown>): Event;
  pointer(pointerType: string): void;
}

export function fakeHost(): FakeHost {
  const win = new CountingTarget();
  const doc = new FakeDocument();
  const pads: (GamepadLike | null)[] = [];
  return {
    win,
    doc,
    pads,
    getGamepads: () => pads,
    key(type, code, extra = {}) {
      const e = new Event(type, { cancelable: true });
      Object.assign(e, { code, repeat: false, ctrlKey: false, metaKey: false, altKey: false, ...extra });
      win.dispatchEvent(e);
      return e;
    },
    pointer(pointerType) {
      const e = new Event('pointerdown');
      Object.assign(e, { pointerType });
      win.dispatchEvent(e);
    },
  };
}
