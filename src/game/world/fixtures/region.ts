/**
 * The fixture region for the validator check on the fixtures: a partial slice (meadow, lane,
 * gatehouse) with only plains areas, so the six-climate codes are skipped for it.
 */
import type { RegionDef } from '../../../contracts/world';
import type { ValidationCode } from '../../../engine/world/validate';

export const FIXTURE_REGION = {
  id: 'tidewater',
  tier: 'standard',
  name: 'Fixture delta',
  signature: 'plains',
  climateMap: { hot: [], cold: [], plains: ['fx-meadow', 'fx-lane'], arid: [], coast: [], forest: [] },
  hubArea: 'fx-meadow',
  venueArea: 'fx-meadow',
  hallIds: [],
  travelItems: [{ capability: 'water', itemId: 'reed-skiff' }],
} as unknown as RegionDef;

/**
 * The codes a partial slice is allowed to fail: the full six-climate rule and its habitats,
 * and the region-wide type diversity.
 */
export const PARTIAL_SLICE_SKIP: readonly ValidationCode[] = [
  'missing-climate',
  'climate-no-habitat',
  'coast-no-water-habitat',
  'too-few-wild-types',
  'too-few-early-types',
  'type-over-share',
];
