/**
 * Rare expeditions (design document §4 v0.56, §23 v0.45; owner answer M4b; track LEGENDS): the
 * content of the 40 expeditions, one per legendary site (`./legendaries.ts`).
 *
 * - **Destination.** The site area; the board shows `title` and `lead`. A lead names the place
 *   and the sign the legendary leaves there, never the legendary (the catalog stays unseen
 *   until it is met).
 * - **Unlocks.** The site's `requires` (`./legendaries.ts`): the global championship; for a
 *   story legendary, its story battle; for a region's apex, the region's other four captures.
 * - **Approach.** The approach battles meet wildlife drawn from the site area's own habitats
 *   (`approachHabitats`: its walking and water habitats, never its dig spots).
 * - **Rewards.** The legendary itself, plus a first-capture reward (track LEGENDS minor decision):
 *   one evolution catalyst matching the legendary's first type; an apex adds a Comet Fragment.
 *   Expeditions never pay money (owner answer M6); a captured site never reopens, so the reward
 *   comes once.
 */
import type { ExpeditionDef, ExpeditionReward } from '../../src/contracts/endgame';
import { habitatId, itemId } from '../../src/contracts/ids';

/** The evolution catalysts (content/items/catalysts.ts) a first capture can bring. */
const CATALYSTS = [
  'kindling-core',
  'brine-pearl',
  'verdant-seed',
  'thunder-quartz',
  'rime-crystal',
  'gloam-feather',
  'halo-prism',
  'wyrmhide-flake',
  'echo-shell',
  'growth-knot',
  'starfall-shard',
] as const;

/** What an apex adds to its catalyst. */
export const APEX_EXTRA_REWARD = 'comet-fragment';

type Catalyst = (typeof CATALYSTS)[number];

function exp(
  slot: string,
  title: string,
  lead: string,
  habitats: readonly string[],
  catalyst: Catalyst,
  apex = false,
): ExpeditionDef {
  const reward: ExpeditionReward[] = [{ itemId: itemId(catalyst), count: 1 }];
  if (apex) reward.push({ itemId: itemId(APEX_EXTRA_REWARD), count: 1 });
  return Object.freeze({
    slot,
    title,
    lead,
    approachHabitats: Object.freeze(habitats.map((h) => habitatId(h))),
    reward: Object.freeze(reward),
  });
}

/** All 40 expeditions, in the sites' order. */
export const EXPEDITIONS: readonly ExpeditionDef[] = Object.freeze([
  // Tidewater
  exp(
    'tw-leg-01',
    'The fog at the delta mouth',
    'Deep in the Fogreed Maze, something watches through the mist with a hundred eyes.',
    ['fogreed-maze'],
    'halo-prism',
  ),
  exp(
    'tw-leg-02',
    'Night on Eveningtide',
    'Fishers on Eveningtide Flats see a falling star go back up out of the water.',
    ['eveningtide-saltgrass', 'eveningtide-lagoon'],
    'starfall-shard',
  ),
  exp(
    'tw-leg-03',
    'The squall line',
    'Over Glasswater Flats a red lantern rides the storm front, crackling.',
    ['glasswater-saltgrass', 'glasswater-lagoon'],
    'thunder-quartz',
  ),
  exp(
    'tw-leg-04',
    'The walking shore',
    'A stretch of the Rootwater Mangrove moved in the night, roots and oysters and all.',
    ['rootwater-reeds'],
    'brine-pearl',
  ),
  exp(
    'tw-leg-05',
    'The steaming fen',
    'One of the Cinderfen mud cones has started breathing.',
    ['cinderfen-hotmud', 'cinderfen-springs'],
    'growth-knot',
    true,
  ),
  // Terrace Highlands
  exp(
    'te-leg-01',
    'The Elder’s cellar',
    'The keepers have opened the monastery cellars: the Elder will receive one visitor.',
    ['cellar-galleries'],
    'verdant-seed',
  ),
  exp(
    'te-leg-02',
    'The aqueduct spring',
    'Water runs uphill along the Broken Aqueduct, and bronze glints in the channel.',
    ['aqueduct-shingle'],
    'growth-knot',
  ),
  exp(
    'te-leg-03',
    'The torn wind',
    'The prayer flags on the ridge are all streaming the wrong way.',
    ['ridge-flags'],
    'echo-shell',
  ),
  exp(
    'te-leg-04',
    'The herd-mother',
    'Fresh furrows have appeared across the Barley Terraces, too wide for any plough.',
    ['barley-grass', 'barley-lower-meadow'],
    'echo-shell',
  ),
  exp(
    'te-leg-05',
    'The wall that walks',
    'A dry-stone wall on the Dustwind Plateau was standing somewhere else last week.',
    ['dustwind-scrub', 'dustwind-dunes'],
    'growth-knot',
    true,
  ),
  // Starwell Desert
  exp(
    'sw-leg-01',
    'The shadow clock',
    'At midnight the sun-clock pillars on the Glass Dunes cast a shadow with no sun.',
    ['glass-dunes-scrub', 'glass-dunes-drift', 'glass-dunes-oasis'],
    'gloam-feather',
  ),
  exp(
    'sw-leg-02',
    'The walking grove',
    'A flat-topped tree in bloom crosses the Steppe Road at dawn and is gone by noon.',
    ['steppe-road-tallgrass', 'steppe-road-flowers'],
    'verdant-seed',
  ),
  exp(
    'sw-leg-03',
    'Dry lightning',
    'Lightning strikes the same spot of the Salt Lake Shore night after night, from a clear sky.',
    ['salt-lake-crust', 'salt-lake-brine'],
    'thunder-quartz',
  ),
  exp(
    'sw-leg-04',
    'The guardian’s dais',
    'Under the sun tombs the guardian stirs again, and this time it waits for you.',
    ['sun-tombs-galleries'],
    'growth-knot',
  ),
  exp(
    'sw-leg-05',
    'The burning seam',
    'A light like a cooling meteor moves through the lava tubes of the crater core.',
    ['crater-core-tubes'],
    'kindling-core',
    true,
  ),
  // Fjord Isles
  exp(
    'fj-leg-01',
    'The drifting bell',
    'A bell of light, wider than a boat, drifts over Kelp Sound on the slack tide.',
    ['kelp-islet', 'kelp-water'],
    'growth-knot',
  ),
  exp(
    'fj-leg-02',
    'The stone keeper',
    'Something heavy has hauled out on Harrow Strand and cracked the rocks under it.',
    ['strand-shore', 'strand-tide'],
    'growth-knot',
  ),
  exp(
    'fj-leg-03',
    'Curtains of light',
    'The aurora over the Glacier Field hangs low enough to touch, and has wings.',
    ['glacier-snow', 'glacier-melt'],
    'starfall-shard',
  ),
  exp(
    'fj-leg-04',
    'The old light',
    'On the Cliff Walk a lighthouse beam sweeps the sea where no lighthouse stands.',
    ['cliff-thrift'],
    'halo-prism',
  ),
  exp(
    'fj-leg-05',
    'Lanterns in the deep',
    'Rows of lights move in the sea-cave pools, far below the tide line.',
    ['sea-cave-galleries', 'sea-cave-pools'],
    'brine-pearl',
    true,
  ),
  // Canopy Reaches
  exp(
    'ca-leg-01',
    'The dry-season king',
    'The Caldera Rim glows at night where basalt plates shift and settle.',
    ['caldera-ash'],
    'kindling-core',
  ),
  exp(
    'ca-leg-02',
    'The rain-bringer',
    'The river caves are flooding out of season, and something pink swims the current.',
    ['river-caves-pool', 'river-caves-gallery'],
    'brine-pearl',
  ),
  exp(
    'ca-leg-03',
    'The loom chamber',
    'The Loom is still, but its old guardian walks the great sinkhole again.',
    ['sinkhole-galleries'],
    'starfall-shard',
  ),
  exp(
    'ca-leg-04',
    'The hooded night',
    'Along the Fernroot Trail the canopy goes dark, then two gold eyes open in it.',
    ['fernroot-undergrowth'],
    'gloam-feather',
  ),
  exp(
    'ca-leg-05',
    'Moonlight on the ruins',
    'On Lianaway, something leaps between the ruin pillars by moonlight and leaves mist behind.',
    ['lianaway-ruins', 'lianaway-grove'],
    'gloam-feather',
    true,
  ),
  // Sky Shelf
  exp(
    'sk-leg-01',
    'The headland',
    'A crag of Astra stone has broken off the Shattered Isle, and water falls up from it.',
    ['shard-fields'],
    'wyrmhide-flake',
  ),
  exp(
    'sk-leg-02',
    'The blossoming hump',
    'An orchard on Orchard Rise flowered overnight, and then it walked.',
    ['orchard-groves', 'orchard-deepwood'],
    'verdant-seed',
  ),
  exp(
    'sk-leg-03',
    'The halo',
    'Rings of light hang over the Meadow Steps at dusk and do not fade.',
    ['meadow-tallgrass', 'meadow-blooms'],
    'halo-prism',
  ),
  exp(
    'sk-leg-04',
    'Weather that walks',
    'Under the shelf, three small clouds move against the wind over the Undershore.',
    ['undershore-shingle', 'undershore-sea'],
    'echo-shell',
  ),
  exp(
    'sk-leg-05',
    'The steel eyrie',
    'Blade-sharp feathers line the upper galleries of the hollow core.',
    ['core-upper-galleries'],
    'growth-knot',
    true,
  ),
  // Iron Capital
  exp(
    'ic-leg-01',
    'The stump crown',
    'Saplings have sprouted from every stump on the Sawmill Trail in a single night.',
    ['sawmill-fern'],
    'verdant-seed',
  ),
  exp(
    'ic-leg-02',
    'The thaw-breaker',
    'The tarn at Frostline Pass has frozen solid around a pair of huge tusks.',
    ['frostline-drift', 'frostline-tarn'],
    'rime-crystal',
  ),
  exp(
    'ic-leg-03',
    'The gale-walker',
    'Dockers at the Tideway Cut swear the squall came in on two legs.',
    ['tideway-flats', 'tideway-channel'],
    'echo-shell',
  ),
  exp(
    'ic-leg-04',
    'The harvest dragon',
    'The grain on Harvest Lane has turned gold a month early, and the farmers are watching the sky.',
    ['harvest-meadow'],
    'wyrmhide-flake',
  ),
  exp(
    'ic-leg-05',
    'The mother of the mines',
    'A new tunnel has opened in the deep mines, its walls polished smooth.',
    ['mines-galleries'],
    'growth-knot',
    true,
  ),
  // First Wilds
  exp(
    'fw-leg-01',
    'The first one',
    'At the Origin Tree the Firstborn has come up from the roots again, to see who has changed.',
    ['origintree-roots'],
    'halo-prism',
  ),
  exp(
    'fw-leg-02',
    'The elder of strength',
    'Three great claw marks score the rock of Redrock Mesa, fresh this morning.',
    ['redrock-dunes', 'redrock-scrub'],
    'growth-knot',
  ),
  exp(
    'fw-leg-03',
    'The elder of wind',
    'The long grass of Dawnstep Plain lies flat in a path a mile wide, as if a wing passed over.',
    ['dawnstep-longgrass', 'dawnstep-meadow'],
    'echo-shell',
  ),
  exp(
    'fw-leg-04',
    'The elder of frost',
    'The Glacier Steps are growing again, and ice spires stand where none stood.',
    ['glacier-tarn', 'glacier-icefield'],
    'rime-crystal',
  ),
  exp(
    'fw-leg-05',
    'The cliff ghost',
    'A pale cone of light drifts along the Fossil Cliffs, through the stone.',
    ['fossil-grit'],
    'gloam-feather',
    true,
  ),
]);

/** The expedition of a slot. */
export function expeditionOf(slot: string): ExpeditionDef | undefined {
  return EXPEDITIONS.find((e) => e.slot === slot);
}
