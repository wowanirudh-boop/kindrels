/**
 * A form's `obtain` against the game's real sources (track PILOT-OBTAIN). The wild tables are the
 * region packs' habitats, collected as the Catalog and Map screens collect them (`worldData`),
 * because `CONTENT.habitats` is empty by design.
 *
 * The 32 pilot roots (families outside the catalog, index 801 and up) say `wild` but spawn in no
 * habitat. That is pinned here as a known gap, awaiting the owner's decision
 * (planning/pilot-obtain/REPORT.md): any other form whose `obtain` says `wild` must spawn
 * somewhere, and the list may only shrink.
 */
import { describe, expect, it } from 'vitest';
import { CATALOG_EXTRA_FAMILIES } from '../../../content/catalog/regions';
import { CONTENT } from '../../../content/index';
import { allRegionStarterForms } from '../../../src/game/campaign/regions';
import { worldData } from '../../../src/game/ui/screens/map/regions';
import { outsideForms } from '../../../tools/catalog-report/main';

/** The pilot roots whose `obtain` says wild though no habitat places them (owner decision pending). */
const WILD_BUT_UNPLACED = [
  // pilot A
  'brimbub',
  'curlguard',
  'dripseed',
  'echolet',
  'kiteray',
  'narwee',
  'nutgrub',
  'puffwick',
  'raggard',
  'sandsift',
  'slateling',
  'zapsand',
  // pilot B
  'blarecalf',
  'fernokap',
  'forgling',
  'glacinip',
  'lofthop',
  'lumoris',
  'nocivet',
  'palipede',
  'pebclaw',
  'prongstat',
  'rimestilt',
  'sepiro',
  'sereclaw',
  'spangbask',
  'spindot',
  'thornash',
  'thumpot',
  'whirrmoth',
  'whorlip',
  'zingfish',
].sort();

const spawned = new Set<string>(
  [...worldData().habitats.values()].flatMap((h) => h.slots.map((s) => s.formId as string)),
);

describe('obtain against the real sources', () => {
  it('spawns every form whose obtain says wild, except the pinned pilot roots', () => {
    const unplaced = [...CONTENT.forms.values()]
      .filter((f) => f.obtain.includes('wild') && !spawned.has(f.id))
      .map((f) => f.id as string)
      .sort();
    expect(unplaced).toEqual(WILD_BUT_UNPLACED);
  });

  it('pins the gap to the roots of the families outside the catalog', () => {
    const roots = CATALOG_EXTRA_FAMILIES.map((id) => CONTENT.families.get(id)?.root as string).sort();
    expect(roots).toEqual(WILD_BUT_UNPLACED);
  });

  it('offers no form outside the catalog in a habitat or as a region’s first partner', () => {
    const outside = outsideForms();
    expect([...spawned].filter((id) => outside.has(id as never))).toEqual([]);
    expect(allRegionStarterForms().filter((id) => outside.has(id))).toEqual([]);
  });
});
