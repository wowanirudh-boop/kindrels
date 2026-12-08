import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { InputAction } from '../../contracts/input';
import { PAD } from './bindings';
import { WindowInput } from './service';
import { type FakeHost, type FakePad, fakeHost, fakePad } from './testHost';

let host: FakeHost;
let input: WindowInput;

beforeEach(() => {
  host = fakeHost();
  input = new WindowInput(host);
});

function recorder(actions: readonly InputAction[]): InputAction[] {
  const log: InputAction[] = [];
  for (const a of actions) input.onPress(a, () => log.push(a));
  return log;
}

const press = (pad: FakePad, n: number, down: boolean) => {
  (pad.buttons[n] as { pressed: boolean }).pressed = down;
};

describe('keyboard', () => {
  it('holds while down and fires one press per key-down, ignoring auto-repeat', () => {
    const log = recorder(['confirm']);
    const e = host.key('keydown', 'Enter');
    expect(e.defaultPrevented).toBe(true);
    host.key('keydown', 'Enter', { repeat: true });
    expect(input.held('confirm')).toBe(true);
    expect(log).toEqual(['confirm']);
    host.key('keyup', 'Enter');
    expect(input.held('confirm')).toBe(false);
  });

  it('keeps an action held while any of its keys is down', () => {
    const log = recorder(['up']);
    host.key('keydown', 'ArrowUp');
    host.key('keydown', 'KeyW');
    host.key('keyup', 'ArrowUp');
    expect(input.held('up')).toBe(true);
    host.key('keyup', 'KeyW');
    expect(input.held('up')).toBe(false);
    expect(log).toEqual(['up']);
  });

  it('ignores unbound keys, browser shortcuts and typing in text fields', () => {
    const log = recorder(['confirm', 'left']);
    expect(host.key('keydown', 'KeyP').defaultPrevented).toBe(false);
    expect(host.key('keydown', 'KeyA', { ctrlKey: true }).defaultPrevented).toBe(false);
    const typed = new Event('keydown', { cancelable: true });
    Object.assign(typed, { code: 'Space', repeat: false });
    Object.defineProperty(typed, 'target', { value: { tagName: 'INPUT' } });
    host.win.dispatchEvent(typed);
    expect(log).toEqual([]);
    expect(input.held('confirm')).toBe(false);
  });

  it('drops keyboard holds when Meta goes down (its key-ups can be swallowed)', () => {
    host.key('keydown', 'KeyD');
    host.key('keydown', 'MetaLeft', { metaKey: true });
    expect(input.held('right')).toBe(false);
  });

  it('applies remapping per device and releases held keys when bindings change', () => {
    host.key('keydown', 'ShiftLeft');
    input.setBindings({ run: ['KeyR'] });
    expect(input.held('run')).toBe(false);
    host.key('keydown', 'ShiftLeft');
    expect(input.held('run')).toBe(false);
    host.key('keydown', 'KeyR');
    expect(input.held('run')).toBe(true);
    // The gamepad default for Run (B) is kept.
    const pad = fakePad();
    host.pads.push(pad);
    press(pad, PAD.b, true);
    input.poll();
    host.key('keyup', 'KeyR');
    expect(input.held('run')).toBe(true);
  });
});

describe('contexts', () => {
  it('delivers presses to the top context only', () => {
    const root: string[] = [];
    input.onPress('confirm', () => root.push('root'));
    const pop = input.pushContext('menu');
    const menu: string[] = [];
    input.onPress('confirm', () => menu.push('menu'));
    host.key('keydown', 'Enter');
    host.key('keyup', 'Enter');
    expect(menu).toEqual(['menu']);
    expect(root).toEqual([]);
    pop();
    host.key('keydown', 'Enter');
    expect(root).toEqual(['root']);
    expect(menu).toEqual(['menu']);
  });

  it('Escape closing a menu does not also reopen it from the overworld', () => {
    let opened = 0;
    input.onPress('menu', () => {
      opened++;
      const pop = input.pushContext('pause');
      input.onPress('cancel', pop);
    });
    host.key('keydown', 'Escape');
    host.key('keyup', 'Escape');
    expect(opened).toBe(1);
    expect(input.topContext()).toBe('pause');
    host.key('keydown', 'Escape');
    expect(input.topContext()).toBe('root');
    expect(opened).toBe(1);
  });

  it('pops out of order, ignores double pops and never pops the root', () => {
    const popA = input.pushContext('a');
    const popB = input.pushContext('b');
    popA();
    expect(input.topContext()).toBe('b');
    popB();
    popB();
    popA();
    expect(input.topContext()).toBe('root');
  });

  it('reports the top context on every push and pop, once per real change', () => {
    const seen: string[] = [];
    const off = input.onContextChange((top) => seen.push(top));
    const popA = input.pushContext('a');
    const popB = input.pushContext('b');
    popA();
    popB();
    popB();
    off();
    input.pushContext('c');
    expect(seen).toEqual(['a', 'b', 'b', 'root']);
  });

  it('unsubscribes one registration at a time', () => {
    const cb = vi.fn();
    const off1 = input.onPress('info', cb);
    input.onPress('info', cb);
    off1();
    host.key('keydown', 'KeyI');
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it('a throwing handler does not stop the others', async () => {
    const errors: unknown[] = [];
    const onError = (e: unknown) => errors.push(e);
    process.on('uncaughtException', onError);
    const after = vi.fn();
    input.onPress('confirm', () => {
      throw new Error('boom');
    });
    input.onPress('confirm', after);
    host.key('keydown', 'Enter');
    expect(after).toHaveBeenCalledOnce();
    await new Promise((r) => setTimeout(r, 0));
    process.off('uncaughtException', onError);
    expect(errors).toHaveLength(1);
  });
});

describe('gamepad', () => {
  it('turns button edges into presses and holds', () => {
    const pad = fakePad();
    host.pads.push(null, pad);
    const log = recorder(['confirm', 'cancel', 'run']);
    press(pad, PAD.a, true);
    input.poll();
    input.poll();
    expect(log).toEqual(['confirm']);
    expect(input.lastDevice()).toBe('gamepad');
    press(pad, PAD.a, false);
    press(pad, PAD.b, true);
    input.poll();
    expect(input.held('confirm')).toBe(false);
    expect(input.held('cancel') && input.held('run')).toBe(true);
    expect(log).toEqual(['confirm', 'cancel', 'run']);
  });

  it('reads the left stick with a dead zone and holds directions with hysteresis', () => {
    const pad = fakePad();
    host.pads.push(pad);
    const log = recorder(['right']);
    pad.axes[0] = 0.2;
    input.poll();
    expect(input.stickVector()).toEqual({ x: 0, y: 0 });
    pad.axes[0] = 1;
    input.poll();
    expect(input.stickVector().x).toBeCloseTo(1);
    expect(input.held('right')).toBe(true);
    pad.axes[0] = 0.6; // rescaled to ~0.47: below "on", above "off"
    input.poll();
    expect(input.held('right')).toBe(true);
    pad.axes[0] = 0.4; // ~0.2: released
    input.poll();
    expect(input.held('right')).toBe(false);
    expect(log).toEqual(['right']);
  });

  it('after a blur, re-reads buttons still down as held without firing a press', () => {
    const pad = fakePad();
    host.pads.push(pad);
    const log = recorder(['confirm']);
    press(pad, PAD.a, true);
    input.poll();
    host.win.dispatchEvent(new Event('blur'));
    expect(input.held('confirm')).toBe(false);
    input.poll();
    expect(input.held('confirm')).toBe(true);
    expect(log).toEqual(['confirm']);
  });

  it('releases a disconnected pad', () => {
    const pad = fakePad(2);
    host.pads.push(pad);
    press(pad, PAD.b, true);
    input.poll();
    const e = new Event('gamepaddisconnected');
    Object.assign(e, { gamepad: { index: 2 } });
    host.win.dispatchEvent(e);
    expect(input.held('run')).toBe(false);
  });
});

describe('touch', () => {
  it('on-screen buttons press and release', () => {
    const log = recorder(['confirm']);
    input.touchPress('confirm');
    expect(input.held('confirm')).toBe(true);
    expect(input.lastDevice()).toBe('touch');
    input.touchRelease('confirm');
    expect(input.held('confirm')).toBe(false);
    expect(log).toEqual(['confirm']);
  });

  it('the touch stick drives the vector and the held directions', () => {
    const log = recorder(['down', 'left']);
    input.setTouchStick({ x: -0.8, y: 0.6 });
    expect(input.stickVector()).toEqual({ x: -0.8, y: 0.6 });
    expect(input.held('left') && input.held('down')).toBe(true);
    input.setTouchStick(null);
    expect(input.held('left') || input.held('down')).toBe(false);
    expect(input.stickVector()).toEqual({ x: 0, y: 0 });
    expect(log.sort()).toEqual(['down', 'left']);
  });

  it('blur clears the touch stick and toggles', () => {
    input.setTouchStick({ x: 1, y: 0 });
    input.touchToggle('run');
    host.doc.setVisibility('hidden');
    expect(input.stickVector()).toEqual({ x: 0, y: 0 });
    expect(input.held('right') || input.held('run')).toBe(false);
  });
});

describe('stick vector and devices', () => {
  it('falls back to the held directions, normalised on diagonals', () => {
    host.key('keydown', 'KeyD');
    host.key('keydown', 'KeyW');
    const v = input.stickVector();
    expect(v.x).toBeCloseTo(Math.SQRT1_2);
    expect(v.y).toBeCloseTo(-Math.SQRT1_2);
  });

  it('follows the last device and notifies changes', () => {
    const seen: string[] = [];
    input.onDeviceChange((d) => seen.push(d));
    expect(input.lastDevice()).toBe('keyboard');
    host.pointer('touch');
    host.pointer('mouse');
    input.touchPress('cancel');
    host.key('keydown', 'KeyX');
    expect(seen).toEqual(['touch', 'keyboard', 'touch', 'keyboard']);
  });

  it('dispose removes every listener it added', () => {
    input.dispose();
    expect(host.win.removed).toBe(host.win.added);
    expect(host.doc.removed).toBe(host.doc.added);
    host.key('keydown', 'ShiftLeft');
    expect(input.held('run')).toBe(false);
  });
});
