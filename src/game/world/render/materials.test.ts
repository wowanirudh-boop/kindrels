/**
 * Environment art coverage (track E1): every tile key the authored legends use has art, by
 * name in the material table or by a name rule, never by the flag fallback; every region has a
 * style; and the table only names painters that exist.
 */
import { describe, expect, it } from 'vitest';
import {
  GROUND_PAINTERS,
  MASS_PAINTERS,
  MATERIALS,
  type MaterialSpec,
  materialOf,
  PROP_PAINTERS,
  REGION_OVERRIDES,
  REGION_STYLES,
  SPECIAL_PAINTERS,
} from '../../../../content/art/environment';
import { REGION_IDS } from '../../../contracts/ids';
import { contentAreaSources } from '../areas';
import { REGIONAL_PROPS } from './paint/regional';

const PAINTERS = new Set<string>([
  ...GROUND_PAINTERS,
  ...PROP_PAINTERS,
  ...MASS_PAINTERS,
  ...SPECIAL_PAINTERS,
]);

function check(spec: MaterialSpec, where: string): void {
  expect(PAINTERS.has(spec.paint), `${where}: painter ${spec.paint}`).toBe(true);
  if (spec.solid) check(spec.solid, `${where}.solid`);
  if (spec.cluster) check(spec.cluster, `${where}.cluster`);
  if (spec.paint === 'regional')
    expect(REGIONAL_PROPS[spec.variant ?? ''], `${where}: regional prop ${spec.variant}`).toBeDefined();
}

describe('environment materials', () => {
  it('names only existing painters', () => {
    for (const [key, spec] of Object.entries(MATERIALS)) check(spec, key);
    for (const [region, table] of Object.entries(REGION_OVERRIDES))
      for (const [key, spec] of Object.entries(table)) check(spec, `${region}/${key}`);
  });

  it('covers every tile key of every authored legend', () => {
    const missing = new Set<string>();
    for (const area of contentAreaSources().values())
      for (const entry of Object.values(area.legend)) {
        const flags = new Set(entry.flags ?? []);
        const { fallback } = materialOf(
          entry.tile,
          {
            solid: flags.has('SOLID'),
            water: flags.has('WATER'),
            encounter: flags.has('ENCOUNTER'),
            sand: flags.has('DEEP_SAND'),
            climb: flags.has('CLIMB'),
            stairs: flags.has('STAIRS'),
          },
          REGION_OVERRIDES[area.regionId],
        );
        if (fallback) missing.add(entry.tile);
      }
    expect([...missing]).toEqual([]);
  });

  it('has a style for every region and the hub', () => {
    for (const id of [...REGION_IDS, 'hub' as const]) expect(REGION_STYLES[id]).toBeDefined();
  });
});
