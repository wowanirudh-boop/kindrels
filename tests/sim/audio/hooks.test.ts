import { describe, expect, it } from 'vitest';
import { battleEventSfx, isLowHp } from '../../../src/game/audio/hooks';
import { readPrefs, writePrefs } from '../../../src/game/audio/prefs';
import { volumeGain } from '../../../src/platform/audio/mixer';

describe('battle hooks', () => {
  it('maps battle events to effects', () => {
    expect(battleEventSfx({ kind: 'damage', effectiveness: 2 })).toEqual({ kind: 'hit', eff: 2 });
    expect(battleEventSfx({ kind: 'immune' })).toEqual({ kind: 'hit', eff: 0 });
    expect(battleEventSfx({ kind: 'faint' })).toEqual({ kind: 'faint' });
    expect(battleEventSfx({ kind: 'capture', caught: false })).toEqual({ kind: 'capture', caught: false });
    expect(battleEventSfx({ kind: 'turnStart' })).toBeNull();
  });

  it('warns at a quarter of max HP, not when fainted', () => {
    expect(isLowHp([{ hp: 25, maxHp: 100 }, null])).toBe(true);
    expect(isLowHp([{ hp: 26, maxHp: 100 }])).toBe(false);
    expect(isLowHp([{ hp: 0, maxHp: 100 }])).toBe(false);
    expect(isLowHp([null, undefined])).toBe(false);
  });
});

describe('sound levels', () => {
  it('round-trip through storage and survive junk', () => {
    const m = new Map<string, string>();
    const s = {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
    };
    expect(readPrefs(s)).toEqual({ music: 70, sfx: 80, muted: false });
    writePrefs({ music: 35, sfx: 0, muted: true }, s);
    expect(readPrefs(s)).toEqual({ music: 35, sfx: 0, muted: true });
    m.set('kindrels.audio.v1', '{"music":"loud","sfx":400}');
    expect(readPrefs(s)).toEqual({ music: 70, sfx: 100, muted: false });
    m.set('kindrels.audio.v1', 'not json');
    expect(readPrefs(s).music).toBe(70);
  });

  it('volume curve', () => {
    expect(volumeGain(0)).toBe(0);
    expect(volumeGain(100)).toBe(1);
    expect(volumeGain(50)).toBeCloseTo(0.25);
    expect(volumeGain(150)).toBe(1);
  });
});
