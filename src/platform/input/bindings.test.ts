import { describe, expect, it } from 'vitest';
import { INPUT_ACTIONS } from '../../contracts/input';
import { buildTable, DEFAULT_BINDINGS, padButton, resolveBindings } from './bindings';

describe('bindings', () => {
  it('binds every action on keyboard and gamepad', () => {
    for (const a of INPUT_ACTIONS) {
      const list = DEFAULT_BINDINGS[a];
      expect(
        list.some((b) => padButton(b) === null),
        a,
      ).toBe(true);
      expect(
        list.some((b) => padButton(b) !== null),
        a,
      ).toBe(true);
    }
  });

  it('maps Escape to Cancel and Menu, and pad B to Cancel and Run', () => {
    const t = buildTable(DEFAULT_BINDINGS);
    expect(t.keys.get('Escape')).toEqual(['cancel', 'menu']);
    expect(t.buttons.get(1)).toEqual(['cancel', 'run']);
  });

  it('a remap replaces only the devices it names', () => {
    const r = resolveBindings({ confirm: ['KeyJ'], cancel: ['pad:2'] });
    expect(r.confirm).toEqual(['KeyJ', 'pad:0']);
    expect(r.cancel).toEqual(['Escape', 'Backspace', 'KeyX', 'pad:2']);
    expect(r.run).toEqual([...DEFAULT_BINDINGS.run]);
  });

  it('rejects malformed pad bindings', () => {
    expect(padButton('pad:x')).toBeNull();
    expect(padButton('pad:-1')).toBeNull();
    expect(padButton('pad:3')).toBe(3);
    const r = resolveBindings({ info: ['pad:oops'] });
    expect(r.info).toEqual([...DEFAULT_BINDINGS.info]);
  });
});
