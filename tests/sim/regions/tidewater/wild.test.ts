/**
 * Tidewater wild tables (track T24): every habitat slot is a Tidewater catalog form that is
 * obtained wild, in a habitat whose climate its brief names; every catalog form of the region
 * is obtainable somewhere (wild, by evolution under conditions the region can meet, or by its
 * legendary event); and the region validators pass on the real catalog and brief climates.
 */
import { describe, expect, it } from 'vitest';
import type { FormId } from '../../../../src/contracts/ids';
import type { FieldWeather } from '../../../../src/contracts/world';
import { CLIMATE_WEATHER } from '../../../../src/engine/world/encounters';
import { validateRegion } from '../../../../src/engine/world/validate';
import { regionPack } from '../../../../src/game/campaign/regions';
import {
  AREAS,
  CATALOG,
  CATALOG_FORMS,
  CONTENT,
  FORM_CLIMATES,
  form,
  REGION,
  TIDEWATER_HABITATS,
} from './fixture';

const slots = TIDEWATER_HABITATS.flatMap((h) => h.slots.map((s) => ({ h, s })));
const wildForms = new Set([
  ...slots.map(({ s }) => s.formId),
  ...(regionPack('tidewater')?.habitats ?? []).flatMap((h) =>
    h.slots.filter((s) => s.chancePerMille !== undefined).map((s) => s.formId),
  ),
]);

/** Weathers the region can have: its climates' tables and the zone overrides in its areas. */
function regionWeathers(): Set<FieldWeather> {
  const out = new Set<FieldWeather>();
  const climates = Object.entries(REGION.climateMap)
    .filter(([, areas]) => areas.length > 0)
    .map(([c]) => c as keyof typeof CLIMATE_WEATHER);
  for (const c of climates) for (const w of CLIMATE_WEATHER[c]) out.add(w.weather);
  for (const a of AREAS.values())
    for (const z of a.meta.climateZones ?? []) for (const w of z.weather ?? []) out.add(w.weather);
  return out;
}

/** Why a catalog form can be obtained in Tidewater, or null. */
function obtainedBy(id: FormId, weathers: ReadonlySet<FieldWeather>): string | null {
  const f = form(id);
  if (f.obtain.includes('wild') && wildForms.has(id)) return 'wild';
  if (f.obtain.includes('legendary') && f.legendary) return 'legendary event';
  if (f.obtain.includes('evolution')) {
    for (const pre of CONTENT.forms.values()) {
      if (!CATALOG_FORMS.has(pre.id)) continue;
      const edge = pre.evolutions.find((e) => e.to === id);
      if (!edge) continue;
      const ok = edge.conditions.every((c) => {
        switch (c.kind) {
          case 'habitat':
            if (c.climate && REGION.climateMap[c.climate].length === 0) return false;
            if (c.habitatId && !TIDEWATER_HABITATS.some((h) => h.id === c.habitatId)) return false;
            if (c.underground && !TIDEWATER_HABITATS.some((h) => h.underground)) return false;
            return true;
          case 'weather':
            return weathers.has(c.weather);
          case 'catalyst':
            return CONTENT.items.has(c.itemId);
          default:
            return true;
        }
      });
      if (ok && obtainedBy(pre.id, weathers)) return `evolution from ${pre.id}`;
    }
  }
  return null;
}

describe('Tidewater wild tables', () => {
  it('spawns only catalog forms that are obtained wild (stage 1, not legendary)', () => {
    for (const { h, s } of slots) {
      const f = form(s.formId);
      const at = `${h.id} ${s.formId}`;
      expect(CATALOG_FORMS.has(s.formId), at).toBe(true);
      expect(f.obtain, at).toContain('wild');
      expect(f.stage, at).toBe(1);
      expect(f.legendary ?? false, at).toBe(false);
    }
  });

  it('places each form in a climate its brief names', () => {
    for (const { h, s } of slots) {
      const climates = FORM_CLIMATES.get(s.formId);
      expect(climates, s.formId).toBeDefined();
      expect(climates, `${h.id} (${h.climate}) ${s.formId}`).toContain(h.climate);
    }
  });

  it('makes every catalog form obtainable somewhere in the region', () => {
    const weathers = regionWeathers();
    const missing: string[] = [];
    const how = new Map<string, number>();
    for (const id of CATALOG_FORMS) {
      const by = obtainedBy(id, weathers);
      if (!by) missing.push(id);
      else {
        const k = by.split(' ')[0] as string;
        how.set(k, (how.get(k) ?? 0) + 1);
      }
    }
    expect(missing).toEqual([]);
    expect(CATALOG_FORMS.size).toBe(278);
    expect(Object.fromEntries(how)).toEqual({ wild: 94, evolution: 179, legendary: 5 });
  });

  it('keeps rarity sane: strong single-stage forms rare, rare weight at most 30% per habitat', () => {
    for (const h of TIDEWATER_HABITATS) {
      const total = h.slots.reduce((n, s) => n + s.weight, 0);
      const rare = h.slots.filter((s) => s.rarity !== 'common').reduce((n, s) => n + s.weight, 0);
      expect(rare / total, h.id).toBeLessThanOrEqual(0.3);
    }
    for (const { h, s } of slots) {
      const f = form(s.formId);
      const total = Object.values(f.base).reduce((a, b) => a + b, 0);
      if (f.final && f.stage === 1 && total >= 460)
        expect(s.rarity, `${h.id} ${s.formId}`).not.toBe('common');
    }
  });

  it('passes every region validator on the real catalog and brief climates', () => {
    const forms = new Map([...CONTENT.forms].map(([id, f]) => [id, { types: f.types }] as const));
    const issues = validateRegion({
      region: REGION,
      areas: AREAS,
      habitats: TIDEWATER_HABITATS,
      catalog: CATALOG,
      forms,
      formClimates: (id) => FORM_CLIMATES.get(id),
    });
    expect(issues).toEqual([]);
  });
});
