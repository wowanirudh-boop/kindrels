import { describe, expect, it } from 'vitest';
import { walletDeltaText, walletWatcher } from './walletToast';

describe('wallet toast (UX-W1)', () => {
  it('says the change with a sign', () => {
    // Owner decision v0.81: currency renamed from marks to coins.
    expect(walletDeltaText(1000, 1120)).toBe('+120 coins');
    expect(walletDeltaText(1000, 960)).toBe('−40 coins');
    expect(walletDeltaText(5, 6)).toBe('+1 coin');
    expect(walletDeltaText(7, 7)).toBeNull();
  });

  it('reports each change once, and holds it while hidden (a battle)', () => {
    let marks = 1000;
    const shown: [string, boolean][] = [];
    const w = walletWatcher(
      () => marks,
      (t, gain) => shown.push([t, gain]),
    );
    w.check(true);
    expect(shown).toEqual([]);
    marks = 1120;
    w.check(false);
    expect(shown).toEqual([]);
    w.check(true);
    w.check(true);
    expect(shown).toEqual([['+120 coins', true]]);
    marks = 1080;
    w.check(true);
    expect(shown[1]).toEqual(['−40 coins', false]);
  });
});
