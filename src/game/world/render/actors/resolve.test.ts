import { describe, expect, it } from 'vitest';
import { CAST_LOOKS } from '../../../../../content/art/characters/cast';
import { FACTION_LOOKS } from '../../../../../content/art/characters/factions';
import {
  CLASS_LOOKS,
  HALL_TYPE_LOOKS,
  PLAYER_LOOKS,
  REGION_FOLK,
} from '../../../../../content/art/characters/looks';
import { OUTFITS } from '../../../../../content/art/characters/parts';
import { CAST } from '../../../../../content/story/cast';
import { FACTIONS } from '../../../../../content/story/factions';
import { TYPE_IDS } from '../../../../contracts/ids';
import { isPerson, lookFor, lookKey } from './resolve';
import { ALL_HALLS, ALL_TRAINERS, buildTrainerIndex } from './trainerIndex';

const REGIONS = [
  'tidewater',
  'terrace',
  'starwell',
  'fjord',
  'canopy',
  'sky-shelf',
  'iron-capital',
  'first-wilds',
];

describe('character looks', () => {
  it('cover every cast member, faction, class, type and region', () => {
    for (const c of CAST) expect(CAST_LOOKS[c.id], c.id).toBeDefined();
    for (const f of FACTIONS) expect(FACTION_LOOKS[f.id], f.id).toBeDefined();
    for (const id of ['artificer', 'beastmaster', 'combat-specialist', 'naturalist', 'tactician', 'warden'])
      expect(CLASS_LOOKS[id], id).toBeDefined();
    for (const t of TYPE_IDS) expect(HALL_TYPE_LOOKS[t], t).toBeDefined();
    for (const r of REGIONS) expect(REGION_FOLK[r]?.folk.length ?? 0, r).toBeGreaterThanOrEqual(3);
    expect(PLAYER_LOOKS.length).toBeGreaterThanOrEqual(2);
  });

  it('use only known outfits', () => {
    const all = [
      ...Object.values(CAST_LOOKS),
      ...Object.values(FACTION_LOOKS).flatMap((f) => [f.grunt, f.officer]),
      ...Object.values(CLASS_LOOKS),
      ...Object.values(HALL_TYPE_LOOKS),
      ...PLAYER_LOOKS,
      ...Object.values(REGION_FOLK).flatMap((r) => r.folk),
    ];
    for (const l of all) expect(Object.keys(OUTFITS), l.outfit).toContain(l.outfit);
  });

  it('are deterministic and varied', () => {
    expect(lookFor('dockmaster', { regionId: 'fjord' })).toEqual(
      lookFor('dockmaster', { regionId: 'fjord' }),
    );
    const keys = new Set(
      Array.from({ length: 40 }, (_, i) => lookFor(`villager-${i}`, { regionId: 'tidewater' })).map((l) =>
        l ? lookKey(l) : '',
      ),
    );
    expect(keys.size).toBeGreaterThan(20);
  });

  it('leave interaction points alone and dress service roles', () => {
    expect(isPerson('loom-inscription')).toBe(false);
    expect(isPerson('venue-gate')).toBe(false);
    expect(isPerson('gate-warden')).toBe(true);
    expect(lookFor('slice-stiltmoor-healer')?.outfit).toBe('healer-gown');
    expect(lookFor('travel-clerk')?.outfit).toBe('shop-apron');
  });

  it('dress every authored trainer, with hall masters distinct', () => {
    const index = buildTrainerIndex();
    expect(index.size).toBe(new Set(ALL_TRAINERS.map((t) => t.id)).size);
    for (const [id, info] of index) expect(lookFor(id, { trainer: info }), id).not.toBeNull();
    const masters = ALL_HALLS.map((h) => {
      const info = index.get(h.hallMasterId);
      return info ? lookFor(h.hallMasterId, { trainer: info }) : null;
    });
    const present = masters.filter((l) => l !== null);
    expect(present.length).toBe(ALL_HALLS.length);
    const keys = new Set(present.map((l) => (l ? lookKey(l) : '')));
    expect(keys.size).toBe(present.length);
  });
});
