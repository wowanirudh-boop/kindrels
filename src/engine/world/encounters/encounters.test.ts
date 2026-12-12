import { describe, expect, it } from 'vitest';
import { bandFor } from '../../../contracts/bands';
import type { FormId, HabitatId, ItemId } from '../../../contracts/ids';
import type { Rng } from '../../../contracts/rng';
import type { FieldWeather, HabitatDef, HabitatSlot, Period } from '../../../contracts/world';
import { createRng } from '../../rng';
import { type AreaSource, compileArea, compileAreaOrThrow, type Legend } from '../format';
import {
  BASE_RATES,
  CLIMATE_WEATHER,
  climateAt,
  currentWeather,
  type EncounterContext,
  EncounterTracker,
  encounterItemMod,
  encounterRate,
  GRACE_STEPS,
  periodAt,
  rollEncounter,
  rollSlot,
  slotOdds,
  stepRolls,
  weatherAt,
  weatherFromHash,
  weatherTableProblems,
  weatherZoneAt,
} from './index';

const N = 100_000;
const TOL = 0.02;

const slot = (form: string, weight: number, extra: Partial<HabitatSlot> = {}): HabitatSlot => ({
  formId: form as FormId,
  weight,
  relLevel: [40, 120],
  rarity: 'common',
  ...extra,
});

/** The draft's example: A 40, B 30, C 20, a rare D 10, and a nocturnal E 25. */
const EXAMPLE: HabitatSlot[] = [
  slot('form-a', 40),
  slot('form-b', 30),
  slot('form-c', 20),
  slot('form-d', 10, { rarity: 'rare' }),
  slot('form-e', 25, { periods: ['night'] }),
];

function frequencies(slots: HabitatSlot[], period: Period, weather: FieldWeather, seed: number) {
  const rng = createRng(seed);
  const counts = new Map<string, number>();
  for (let i = 0; i < N; i++) {
    const s = rollSlot(slots, period, weather, rng);
    if (s) counts.set(s.formId, (counts.get(s.formId) ?? 0) + 1);
  }
  return (f: string) => (counts.get(f) ?? 0) / N;
}

describe('the form roll', () => {
  it('matches the weights within ±2% over 10^5 seeded rolls by day', () => {
    const freq = frequencies(EXAMPLE, 'day', 'clear', 101);
    expect(Math.abs(freq('form-a') - 0.4)).toBeLessThan(TOL);
    expect(Math.abs(freq('form-b') - 0.3)).toBeLessThan(TOL);
    expect(Math.abs(freq('form-c') - 0.2)).toBeLessThan(TOL);
    expect(Math.abs(freq('form-d') - 0.1)).toBeLessThan(TOL);
    expect(freq('form-e')).toBe(0);
  });

  it('opens the nocturnal slot at night, dropping D to 8%', () => {
    const odds = slotOdds(EXAMPLE, 'night', 'clear');
    expect(odds.find((o) => o.slot.formId === 'form-d')?.p).toBeCloseTo(0.08, 10);
    const freq = frequencies(EXAMPLE, 'night', 'clear', 202);
    expect(Math.abs(freq('form-d') - 0.08)).toBeLessThan(TOL);
    expect(Math.abs(freq('form-e') - 0.2)).toBeLessThan(TOL);
  });

  it('gates slots by weather', () => {
    const slots = [slot('form-a', 50), slot('form-storm', 50, { weather: ['storm'] })];
    expect(frequencies(slots, 'day', 'clear', 3)('form-storm')).toBe(0);
    expect(Math.abs(frequencies(slots, 'day', 'storm', 4)('form-storm') - 0.5)).toBeLessThan(TOL);
  });

  it('reserves exact young legendary rolls and keeps the ordinary weights proportional', () => {
    const first = slot('first-legend', 1, { chancePerMille: 5 });
    const middle = slot('middle-legend', 1, { chancePerMille: 1, periods: ['night'] });
    const slots = [...EXAMPLE, first, middle];
    const roll = (fixed: number, weighted: number, period: Period = 'night') =>
      rollSlot(slots, period, 'clear', {
        ...createRng(1),
        int: (_, hi) => (hi === 999 ? fixed : weighted),
      });
    expect(roll(0, 0)).toBe(first);
    expect(roll(4, 0)).toBe(first);
    expect(roll(5, 0)).toBe(middle);
    expect(roll(6, 39)).toBe(EXAMPLE[0]);
    expect(roll(999, 40)).toBe(EXAMPLE[1]);
    expect(roll(5, 0, 'day')).toBe(EXAMPLE[0]);

    const odds = slotOdds(slots, 'night', 'clear');
    expect(odds.find((o) => o.slot === first)?.p).toBe(0.005);
    expect(odds.find((o) => o.slot === middle)?.p).toBe(0.001);
    expect(odds[0]?.p).toBeCloseTo((40 / 125) * 0.994, 12);
    expect(odds[1]?.p).toBeCloseTo((30 / 125) * 0.994, 12);
    expect(odds.reduce((sum, o) => sum + o.p, 0)).toBeCloseTo(1, 12);
    expect(slotOdds(EXAMPLE, 'night', 'clear').some((o) => o.slot === first || o.slot === middle)).toBe(
      false,
    );
    expect(rollSlot([middle], 'night', 'clear', createRng(1))).toBeNull();
  });

  it('returns null when no slot is open', () => {
    expect(rollSlot([slot('form-e', 5, { periods: ['night'] })], 'day', 'clear', createRng(1))).toBeNull();
  });

  it('is reproducible from the seed', () => {
    const a = createRng(77);
    const b = createRng(77);
    for (let i = 0; i < 200; i++)
      expect(rollSlot(EXAMPLE, 'day', 'clear', a)).toBe(rollSlot(EXAMPLE, 'day', 'clear', b));
  });
});

const LEGEND: Legend = {
  '.': { tile: 'grass' },
  ',': { tile: 'tall-grass', flags: ['ENCOUNTER'] },
  '~': { tile: 'water', flags: ['WATER'] },
  '#': { tile: 'rock', flags: ['SOLID'] },
};

const SOURCE: AreaSource = {
  id: 'enc-field',
  regionId: 'tidewater',
  kind: 'route',
  name: 'Encounter field',
  climate: 'plains',
  climateZones: [{ rect: [6, 0, 4, 4], climate: 'coast' }],
  legend: LEGEND,
  ground: [',,,,..~~~~', ',,,,..~~~~', '......~~~~', '#.....~~~~'],
  habitats: [
    { habitatId: 'enc-grass', rect: [0, 0, 4, 2] },
    { habitatId: 'enc-water', rect: [6, 0, 4, 4] },
  ],
};
const AREA = compileAreaOrThrow(SOURCE);

const habitat = (id: string, method: HabitatDef['method'], climate: HabitatDef['climate']): HabitatDef => ({
  id: id as HabitatId,
  regionId: 'tidewater',
  climate,
  biome: id,
  underground: false,
  method,
  slots: [slot('reed-pup', 1)],
});
const HABITATS = new Map<HabitatId, HabitatDef>([
  ['enc-grass' as HabitatId, habitat('enc-grass', 'walk', 'plains')],
  ['enc-water' as HabitatId, habitat('enc-water', 'water', 'coast')],
]);

function ctx(x: number, y: number, extra: Partial<EncounterContext> = {}): EncounterContext {
  return { area: AREA, x, y, habitats: HABITATS, band: bandFor(0), period: 'day', day: 0, seed: 0, ...extra };
}

/** A day whose weather at the grass is `want` (searched, so the test does not hard-code hashes). */
function dayWith(want: FieldWeather): number {
  for (let d = 0; d < 1000; d++) if (weatherAt(ctx(0, 0, { day: d })) === want) return d;
  throw new Error(`no ${want} day`);
}

/** An Rng whose `chance` always hits (and whose other draws are seeded). */
function alwaysHit(seed = 1): Rng {
  const base = createRng(seed);
  return { ...base, int: base.int.bind(base), pick: base.pick.bind(base), chance: () => true };
}

describe('the encounter rate', () => {
  it('uses the draft base rates', () => {
    expect(BASE_RATES).toMatchObject({ walk: 0.08, water: 0.05, dig: 0.04 });
    expect(encounterRate('walk', 'clear')).toBeCloseTo(0.08, 12);
    expect(encounterRate('walk', 'fog')).toBeCloseTo(0.1, 12);
    expect(encounterRate('water', 'fog')).toBeCloseTo(0.05, 12);
  });

  it('starts encounters on 8% of grass steps on a clear day (10^5 steps)', () => {
    const day = dayWith('clear');
    const rng = createRng(9);
    let hits = 0;
    for (let i = 0; i < N; i++) if (rollEncounter(ctx(1, 1, { day }), rng)) hits++;
    expect(Math.abs(hits / N - 0.08)).toBeLessThan(0.005);
  });

  it('is 25% higher in fog', () => {
    // Plains has no fog by default: the zone overrides its table.
    const weatherOverrides = new Map([['enc-field', [{ weather: 'fog' as const, weight: 1 }]]]);
    const rng = createRng(10);
    let hits = 0;
    for (let i = 0; i < N; i++) if (rollEncounter(ctx(1, 1, { weatherOverrides }), rng)) hits++;
    expect(Math.abs(hits / N - 0.1)).toBeLessThan(0.005);
  });

  it('is zero with the Hush Charm (its id is a parameter)', () => {
    const hush = 'quiet-bell' as ItemId;
    expect(encounterItemMod(new Set([hush]), hush)).toBe(0);
    expect(encounterItemMod(new Set(), hush)).toBe(1);
    expect(encounterItemMod(new Set([hush]), null)).toBe(1);
    const rng = createRng(11);
    for (let i = 0; i < 2000; i++) expect(rollEncounter(ctx(1, 1, { itemMod: 0 }), rng)).toBeNull();
  });

  it('rolls only where the habitat method fits the tile', () => {
    expect(stepRolls(AREA, 1, 1, 'walk')).toBe(true);
    expect(stepRolls(AREA, 1, 2, 'walk')).toBe(false);
    expect(stepRolls(AREA, 7, 1, 'water')).toBe(true);
    expect(stepRolls(AREA, 1, 1, 'water')).toBe(false);
    expect(stepRolls(AREA, 2, 3, 'dig')).toBe(true);
    expect(stepRolls(AREA, 0, 3, 'dig')).toBe(false);
    expect(stepRolls(AREA, 1, 1, 'fish')).toBe(false);
    // Plain grass outside a habitat zone never rolls.
    expect(rollEncounter(ctx(5, 1), alwaysHit())).toBeNull();
  });

  it('gives 3 grace steps after each battle', () => {
    const t = new EncounterTracker();
    const rng = alwaysHit();
    expect(t.step(ctx(1, 1), rng)).not.toBeNull();
    t.afterBattle();
    for (let i = 0; i < GRACE_STEPS; i++) expect(t.step(ctx(1, 1), rng)).toBeNull();
    expect(t.step(ctx(1, 1), rng)).not.toBeNull();
  });
});

describe('the encounter', () => {
  it('carries region, area, habitat, climate, weather and period, with a level in the band', () => {
    const band = { lo: 100, hi: 160 };
    const e = rollEncounter(ctx(1, 0, { band, period: 'evening' }), alwaysHit(5));
    expect(e).toMatchObject({
      formId: 'reed-pup',
      regionId: 'tidewater',
      areaId: 'enc-field',
      habitatId: 'enc-grass',
      climate: 'plains',
      period: 'evening',
    });
    // relLevel [40, 120] per mille of 100–160: 102–107.
    expect(e?.level).toBeGreaterThanOrEqual(102);
    expect(e?.level).toBeLessThanOrEqual(107);
  });

  it('takes the climate of the climate zone it is in', () => {
    expect(climateAt(AREA, 7, 1)).toBe('coast');
    expect(climateAt(AREA, 1, 1)).toBe('plains');
    const e = rollEncounter(ctx(7, 1), alwaysHit(6));
    expect(e).toMatchObject({ habitatId: 'enc-water', climate: 'coast' });
  });
});

describe('weather', () => {
  it('reproduces the draft climate defaults', () => {
    const sets = Object.fromEntries(
      Object.entries(CLIMATE_WEATHER).map(([c, t]) => [c, t.map((w) => w.weather).sort()]),
    );
    expect(sets).toEqual({
      hot: ['clear', 'heat', 'storm'],
      cold: ['clear', 'fog', 'snow'],
      plains: ['clear', 'rain', 'wind'],
      arid: ['clear', 'heat', 'sandstorm'],
      coast: ['clear', 'fog', 'rain', 'storm'],
      forest: ['clear', 'fog', 'rain'],
    });
  });

  it('reads a hash as a fraction of the table (the draft: 0.71 on clear 60, fog 30, drizzle 10 is fog)', () => {
    const table = [
      { weather: 'clear' as const, weight: 60 },
      { weather: 'fog' as const, weight: 30 },
      { weather: 'rain' as const, weight: 10 },
    ];
    expect(weatherFromHash(table, Math.floor(0.71 * 2 ** 32))).toBe('fog');
    expect(weatherFromHash(table, 0)).toBe('clear');
    expect(weatherFromHash(table, 2 ** 32 - 1)).toBe('rain');
  });

  it('is deterministic per (zone, day, period) and varies across days', () => {
    const zone = { id: 'enc-field', climate: 'coast' as const };
    const seen = new Set<FieldWeather>();
    for (let d = 0; d < 400; d++) {
      const w = currentWeather(zone, d, 'day', 42);
      expect(currentWeather(zone, d, 'day', 42)).toBe(w);
      seen.add(w);
    }
    expect([...seen].sort()).toEqual(['clear', 'fog', 'rain', 'storm']);
  });

  it('follows the table weights over many days', () => {
    const zone = { id: 'enc-field', climate: 'plains' as const };
    const n = 20_000;
    let clear = 0;
    for (let d = 0; d < n; d++) if (currentWeather(zone, d, 'morning', 7) === 'clear') clear++;
    expect(Math.abs(clear / n - 0.6)).toBeLessThan(TOL);
  });

  it('lets a zone override its climate default', () => {
    const z = weatherZoneAt(
      AREA,
      7,
      1,
      new Map([['enc-field-zone-0', [{ weather: 'starfall', weight: 1 }]]]),
    );
    expect(z?.id).toBe('enc-field-zone-0');
    expect(currentWeather(z ?? { id: 'x', climate: 'coast' }, 3, 'night')).toBe('starfall');
    expect(weatherZoneAt(AREA, 1, 1)).toEqual({ id: 'enc-field', climate: 'plains' });
  });

  it('reads a climate zone’s own weather table from the area data, under the caller’s map', () => {
    const area = compileAreaOrThrow({
      ...SOURCE,
      climateZones: [{ rect: [6, 0, 4, 4], climate: 'coast', weather: [{ weather: 'fog', weight: 3 }] }],
    });
    expect(area.meta.climateZones?.[0]?.weather).toEqual([{ weather: 'fog', weight: 3 }]);
    const z = weatherZoneAt(area, 7, 1);
    expect(z).toEqual({ id: 'enc-field-zone-0', climate: 'coast', table: [{ weather: 'fog', weight: 3 }] });
    for (let d = 0; d < 20; d++)
      expect(currentWeather(z ?? { id: 'x', climate: 'coast' }, d, 'day', 5)).toBe('fog');
    const over = weatherZoneAt(
      area,
      7,
      1,
      new Map([['enc-field-zone-0', [{ weather: 'starfall', weight: 1 }]]]),
    );
    expect(over?.table).toEqual([{ weather: 'starfall', weight: 1 }]);
  });

  it('rejects a zone weather table with a bad weight', () => {
    const r = compileArea({
      ...SOURCE,
      climateZones: [{ rect: [6, 0, 4, 4], climate: 'coast', weather: [{ weather: 'fog', weight: 0 }] }],
    });
    expect(r.area).toBeNull();
    expect(r.issues.map((i) => i.code)).toEqual(['bad-weather']);
    expect(weatherTableProblems([])).toEqual(['the weather table is empty']);
  });
});

describe('day periods', () => {
  it('follows morning 6–10, day 10–18, evening 18–20, night 20–6', () => {
    const at = (h: number, m = 0) => periodAt(h * 60 + m);
    expect([at(5, 59), at(6), at(9, 59), at(10), at(17, 59), at(18), at(19, 59), at(20), at(0)]).toEqual([
      'night',
      'morning',
      'morning',
      'day',
      'day',
      'evening',
      'evening',
      'night',
      'night',
    ]);
    expect(periodAt(-60)).toBe('night');
    expect(periodAt(24 * 60 + 7 * 60)).toBe('morning');
  });

  it('has an "always day" option', () => {
    expect(periodAt(23 * 60, { alwaysDay: true })).toBe('day');
  });
});
