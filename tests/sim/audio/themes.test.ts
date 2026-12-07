import { describe, expect, it } from 'vitest';
import { MUSIC } from '../../../content/audio/music';
import { SFX, SFX_IDS } from '../../../content/audio/sfx';
import { BATTLE_KINDS } from '../../../src/contracts/battle';
import { REGION_IDS } from '../../../src/contracts/ids';
import { AREA_KINDS } from '../../../src/contracts/world';
import {
  BATTLE_STINGER,
  HEAL_JINGLE,
  hitSfx,
  TITLE_THEME,
  themeForArea,
  themeForBattle,
  victoryFor,
} from '../../../src/game/audio/themes';
import { contentAreaSources } from '../../../src/game/world/areas';
import { sfxSeconds } from '../../../src/platform/audio/sfx';

const loops = (id: string) => MUSIC[id]?.loopFrom !== null && MUSIC[id] !== undefined;
const oneShot = (id: string) => MUSIC[id] !== undefined && MUSIC[id]?.loopFrom === null;

describe('every scene has a theme', () => {
  const areas = [...contentAreaSources().values()];

  it('finds the authored areas', () => {
    expect(areas.length).toBeGreaterThan(10);
  });

  it.each(areas.map((a) => [a.id, a] as const))('area %s', (_, a) => {
    expect(loops(themeForArea(a))).toBe(true);
  });

  it('every region and area kind, and the hub', () => {
    for (const regionId of [...REGION_IDS, 'hub' as const])
      for (const kind of AREA_KINDS)
        expect(loops(themeForArea({ regionId, kind })), `${regionId} ${kind}`).toBe(true);
  });

  it('a town and a route theme per region, distinct', () => {
    const ids = REGION_IDS.flatMap((r) => [
      themeForArea({ regionId: r, kind: 'town' }),
      themeForArea({ regionId: r, kind: 'route' }),
    ]);
    expect(new Set(ids).size).toBe(16);
  });

  it.each(BATTLE_KINDS)('battle kind %s: a theme and a fanfare', (kind) => {
    expect(loops(themeForBattle(kind))).toBe(true);
    expect(oneShot(victoryFor(kind))).toBe(true);
  });

  it('the title, the battle stinger and the heal jingle', () => {
    expect(loops(TITLE_THEME)).toBe(true);
    expect(oneShot(BATTLE_STINGER)).toBe(true);
    expect(oneShot(HEAL_JINGLE)).toBe(true);
  });
});

describe('effects', () => {
  it.each(SFX_IDS)('%s is short and sane', (id) => {
    const def = SFX[id];
    expect(def.id).toBe(id);
    expect(def.layers.length).toBeGreaterThan(0);
    expect(sfxSeconds(def)).toBeLessThan(3);
    for (const l of def.layers) {
      expect(l.gain).toBeGreaterThan(0);
      expect(l.gain).toBeLessThanOrEqual(1);
      expect(l.freq).toBeGreaterThan(20);
      expect(l.freq).toBeLessThan(16000);
    }
  });

  it('one hit sound per effectiveness tier', () => {
    expect([0, 0.25, 0.5, 1, 2, 4].map(hitSfx)).toEqual([
      'hitImmune',
      'hitResisted',
      'hitResisted',
      'hitNeutral',
      'hitSuper',
      'hitSuper',
    ]);
  });
});
