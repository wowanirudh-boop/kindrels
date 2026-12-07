import { describe, expect, it, vi } from 'vitest';
import { createInputScope } from './scope';
import { WindowInput } from './service';
import { fakeHost } from './testHost';

describe('createInputScope', () => {
  it('undoes its presses and contexts on dispose, newest context first, once', () => {
    const host = fakeHost();
    const input = new WindowInput(host);
    const outer = input.pushContext('outer');
    const scope = createInputScope(input);
    const cb = vi.fn();
    scope.onPress('confirm', cb);
    scope.pushContext('a');
    const offB = scope.pushContext('b');
    offB();
    expect(input.topContext()).toBe('a');
    scope.dispose();
    scope.dispose();
    expect(input.topContext()).toBe('outer');
    outer();
    host.key('keydown', 'Enter');
    expect(cb).not.toHaveBeenCalled();
  });

  it('disposes on the scene shutdown event', () => {
    const input = new WindowInput(fakeHost());
    const handlers: Record<string, () => void> = {};
    createInputScope(input, { once: (ev, fn) => (handlers[ev] = fn) }).pushContext('scene');
    expect(input.topContext()).toBe('scene');
    handlers.shutdown?.();
    expect(input.topContext()).toBe('root');
    handlers.destroy?.();
  });
});
