import { describe, expect, it } from 'vitest';
import { createLocalStorage, createMemoryStorage, type KeyValueStorage, LOCAL_STORAGE_PREFIX } from './index';

/** A minimal Web Storage stand-in for Node. */
function fakeWebStorage(): Storage {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    clear: () => m.clear(),
    getItem: (k) => m.get(k) ?? null,
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => void m.delete(k),
    setItem: (k, v) => void m.set(k, String(v)),
  };
}

const backends: [string, () => KeyValueStorage][] = [
  ['memory', () => createMemoryStorage()],
  ['localstorage', () => createLocalStorage(fakeWebStorage())],
];

describe.each(backends)('%s storage', (_name, make) => {
  it('gets, sets and deletes text', async () => {
    const s = make();
    expect(await s.get('a')).toBeNull();
    await s.set('a', 'one');
    expect(await s.get('a')).toBe('one');
    await s.delete('a');
    await s.delete('missing');
    expect(await s.get('a')).toBeNull();
  });

  it('rotates the current value into the backup key', async () => {
    const s = make();
    await s.rotate('slot:0', 'slot:0.backup', 'first');
    expect(await s.get('slot:0')).toBe('first');
    expect(await s.get('slot:0.backup')).toBeNull();
    await s.rotate('slot:0', 'slot:0.backup', 'second');
    expect(await s.get('slot:0')).toBe('second');
    expect(await s.get('slot:0.backup')).toBe('first');
    expect((await s.keys()).sort()).toEqual(['slot:0', 'slot:0.backup']);
  });
});

describe('localstorage storage', () => {
  it('namespaces its keys', async () => {
    const ls = fakeWebStorage();
    ls.setItem('other-app', 'x');
    const s = createLocalStorage(ls);
    await s.set('slot:1', 'y');
    expect(ls.getItem(`${LOCAL_STORAGE_PREFIX}slot:1`)).toBe('y');
    expect(await s.keys()).toEqual(['slot:1']);
  });
});
