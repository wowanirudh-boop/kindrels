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
import { DEFAULT_PLAYER_LOOK } from '../../../../engine/world/travel';
import { propKindOf } from './props';
import { isPerson, lookFor, lookKey, playerLook, playerLookIndex } from './resolve';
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

  it('offer 3–4 distinct player presets, the first the default for saves, looked up by id', () => {
    expect(PLAYER_LOOKS.length).toBeGreaterThanOrEqual(3);
    expect(PLAYER_LOOKS.length).toBeLessThanOrEqual(4);
    expect(PLAYER_LOOKS[0]?.id).toBe(DEFAULT_PLAYER_LOOK);
    expect(new Set(PLAYER_LOOKS.map(lookKey)).size).toBe(PLAYER_LOOKS.length);
    expect(new Set(PLAYER_LOOKS.map((l) => l.palette.skin)).size).toBe(PLAYER_LOOKS.length);
    PLAYER_LOOKS.forEach((l, i) => {
      expect(playerLookIndex(l.id)).toBe(i);
      expect(playerLook(i)).toBe(l);
    });
    expect(playerLookIndex(undefined)).toBe(0);
    expect(playerLookIndex('player-gone')).toBe(0);
    // Decided (planning/decisions/C1.md §14): no preset pairs a cap with a jacket-like top.
    for (const l of PLAYER_LOOKS)
      expect(
        l.headwear === 'cap' && ['jacket', 'track-top', 'parka', 'jumpsuit'].includes(l.outfit),
        l.id,
      ).toBe(false);
    // Clear of the rivals: no preset shares a rival's hair, headwear and outfit together.
    for (const l of PLAYER_LOOKS)
      for (const c of Object.values(CAST_LOOKS))
        expect([l.hair, l.headwear, l.outfit].join(), `${l.id} vs ${c.id}`).not.toBe(
          [c.hair, c.headwear, c.outfit].join(),
        );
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
    expect(lookFor('travel-clerk')?.outfit).not.toBe('shop-apron');
    expect(lookFor('ferry-clerk')?.outfit).not.toBe('shop-apron');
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

  it('mark same-type hall masters of different regions with a different silhouette', () => {
    const index = buildTrainerIndex();
    const byType = new Map<string, { region: string; sil: string }[]>();
    for (const h of ALL_HALLS) {
      const info = index.get(h.hallMasterId);
      const l = info ? lookFor(h.hallMasterId, { trainer: info }) : null;
      if (!l) continue;
      expect(l.rank, h.hallMasterId).toBe('master');
      const list = byType.get(h.identity ?? 'normal') ?? [];
      list.push({ region: h.regionId, sil: `${l.headwear}/${l.accessory}` });
      byType.set(h.identity ?? 'normal', list);
    }
    for (const [type, list] of byType)
      for (const a of list)
        for (const b of list)
          if (a.region !== b.region) expect(a.sil, `${type}: ${a.region} vs ${b.region}`).not.toBe(b.sil);
  });

  it('give every non-person NPC id a prop', () => {
    for (const id of ['loom-inscription', 'lab-core', 'survey-tent', 'venue-gate']) {
      expect(isPerson(id), id).toBe(false);
      expect(propKindOf(id), id).not.toBeNull();
    }
    expect(propKindOf('gate-warden')).toBeNull();
  });

  it('give healers, shopkeepers and the professor distinct, recognisable looks', () => {
    const margo = lookFor('campus-ashdown', { regionId: 'hub' });
    const healers = ['slice-campus-medic', 'stiltmoor-healer', 'healer', 'oasis-healer', 'canal-healer'].map(
      (id) => lookFor(id, { regionId: 'tidewater' }),
    );
    const shops = ['campus-shop-clerk', 'co-op-clerk', 'shop-clerk', 'lantern-shop-clerk'].map((id) =>
      lookFor(id, { regionId: 'terrace' }),
    );
    for (const h of healers) {
      expect(h?.outfit).toBe('healer-gown');
      expect(h?.palette.main).toBe(healers[0]?.palette.main);
      expect(h?.headwear).toBe('none');
      expect(h?.outfit).not.toBe(margo?.outfit);
      expect(h?.palette.main).not.toBe(margo?.palette.main);
    }
    for (const s of shops) {
      expect(s?.outfit).toBe('shop-apron');
      expect(s?.palette.accent).toBe(shops[0]?.palette.accent);
    }
    expect(lookFor('nursery-hand', { regionId: 'tidewater' })?.outfit).not.toBe('healer-gown');
    expect(lookFor('quarry-kid', { regionId: 'iron-capital' })?.body).toBe('youth');
    expect(lookFor('grainhold-farmer', { regionId: 'iron-capital' })?.outfit).toBe('overalls');
  });

  it('vary townsfolk of one trade in one town', () => {
    for (const region of ['tidewater', 'fjord', 'terrace']) {
      const sils = new Set(
        Array.from({ length: 12 }, (_, i) => lookFor(`net-mender-${i}`, { regionId: region })).map(
          (l) => `${l?.headwear}/${l?.accessory}/${l?.hair}`,
        ),
      );
      expect(sils.size, region).toBeGreaterThanOrEqual(6);
    }
  });
});
