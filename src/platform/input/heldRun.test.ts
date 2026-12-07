/**
 * T5 acceptance: a held Run survives scene restarts and is released on blur and on a hidden
 * page. The prototype lost a held run key because key state belonged to the scene; here a
 * scene only holds subscriptions (through a scope), never held state.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import type { InputService } from '../../contracts/input';
import { createInputScope, type ShutdownEmitter } from './scope';
import { WindowInput } from './service';
import { type FakeHost, fakeHost, fakePad } from './testHost';

/** A minimal stand-in for a Phaser scene's lifecycle: create, then shutdown on restart. */
class FakeScene {
  private handlers = new Map<string, Array<() => void>>();
  readonly events: ShutdownEmitter = {
    once: (event, fn) => {
      const list = this.handlers.get(event) ?? [];
      list.push(fn);
      this.handlers.set(event, list);
    },
  };
  runningAtCreate: boolean | null = null;
  presses = 0;

  constructor(private readonly input: InputService) {}

  create(): void {
    const scope = createInputScope(this.input, this.events);
    this.runningAtCreate = this.input.held('run');
    scope.onPress('confirm', () => this.presses++);
    scope.pushContext('hud');
    scope.pushContext('dialogue');
  }

  shutdown(): void {
    const list = this.handlers.get('shutdown') ?? [];
    this.handlers.clear();
    for (const fn of list) fn();
  }
}

/** Restarts a scene n times, returning whether Run was held at every create. */
function restart(input: InputService, n: number): boolean[] {
  const seen: boolean[] = [];
  let scene = new FakeScene(input);
  scene.create();
  for (let i = 0; i < n; i++) {
    scene.shutdown();
    scene = new FakeScene(input);
    scene.create();
    seen.push(scene.runningAtCreate === true && input.held('run'));
  }
  scene.shutdown();
  return seen;
}

describe('held Run across scene restarts', () => {
  let host: FakeHost;
  let input: WindowInput;
  beforeEach(() => {
    host = fakeHost();
    input = new WindowInput(host);
  });

  it('a held Run (Shift) survives 10 scene restarts', () => {
    host.key('keydown', 'ShiftLeft');
    const listeners = { added: host.win.added, removed: host.win.removed };
    expect(restart(input, 10)).toEqual(Array(10).fill(true));
    expect(input.held('run')).toBe(true);
    // Scenes never touch window listeners, so they cannot drop held state.
    expect(host.win.added).toBe(listeners.added);
    expect(host.win.removed).toBe(listeners.removed);
    // Every scene's contexts were popped on shutdown.
    expect(input.topContext()).toBe('root');
    host.key('keyup', 'ShiftLeft');
    expect(input.held('run')).toBe(false);
  });

  it('a held Run (gamepad B) survives 10 scene restarts with polling in between', () => {
    const pad = fakePad();
    host.pads.push(pad);
    (pad.buttons[1] as { pressed: boolean }).pressed = true;
    input.poll();
    const seen: boolean[] = [];
    for (let i = 0; i < 10; i++) {
      seen.push(...restart(input, 1));
      input.poll();
    }
    expect(seen).toEqual(Array(10).fill(true));
  });

  it('a touch Run toggle survives 10 scene restarts', () => {
    expect(input.touchToggle('run')).toBe(true);
    expect(restart(input, 10)).toEqual(Array(10).fill(true));
    expect(input.touchToggle('run')).toBe(false);
    expect(input.held('run')).toBe(false);
  });

  it('releases a held Run on window blur', () => {
    host.key('keydown', 'ShiftLeft');
    input.touchToggle('run');
    host.win.dispatchEvent(new Event('blur'));
    expect(input.held('run')).toBe(false);
    // The lost key-up arrives later or never; either way Run stays released.
    host.key('keyup', 'ShiftLeft');
    expect(input.held('run')).toBe(false);
  });

  it('releases a held Run when the page is hidden, and not when it becomes visible', () => {
    host.key('keydown', 'ShiftRight');
    host.doc.setVisibility('visible');
    expect(input.held('run')).toBe(true);
    host.doc.setVisibility('hidden');
    expect(input.held('run')).toBe(false);
    host.doc.setVisibility('visible');
    expect(input.held('run')).toBe(false);
    host.key('keydown', 'ShiftRight');
    expect(input.held('run')).toBe(true);
  });

  it('keeps a held Run when focus moves between elements (their blur events reach the window)', () => {
    host.key('keydown', 'ShiftLeft');
    const e = new Event('blur');
    Object.defineProperty(e, 'target', { value: { tagName: 'BUTTON' } });
    host.win.dispatchEvent(e);
    expect(input.held('run')).toBe(true);
  });

  it('releases a held Run on pagehide', () => {
    host.key('keydown', 'ShiftLeft');
    host.win.dispatchEvent(new Event('pagehide'));
    expect(input.held('run')).toBe(false);
  });
});
