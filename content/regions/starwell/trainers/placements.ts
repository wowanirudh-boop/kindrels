/**
 * Where each Starwell trainer stands (track T24). Coordinates are tiles of R3's areas, chosen on
 * floor tiles the region's reachability fill reaches with every travel item, away from warps and
 * habitat zones; `tests/sim/regions/starwell/trainers.test.ts` places them as people (which block
 * movement) and checks the whole region stays reachable and every trainer can be talked to.
 * Hall masters stand at the dais, their juniors along the hall.
 *
 * The area files are not edited: the trainer system reads this list. A trainer with `npc` is an
 * NPC R3 already placed (Dez Moreno is the prospector boss at the lava fields camp).
 * Championship battles (High Council, champion) happen at the arena and have no placement.
 */
import type { Direction } from '../../../../src/contracts/area';
import { STARWELL_DIFFICULTY_PLACEMENTS } from './difficulty';

export interface TrainerPlacement {
  /** The trainer id without the `starwell-` prefix. */
  trainer: string;
  area: string;
  x: number;
  y: number;
  facing: Direction;
  /** Set when the trainer is an existing area NPC with this object id. */
  npc?: string;
}

export const STARWELL_PLACEMENTS: readonly TrainerPlacement[] = [
  { trainer: 'oasis-caravan-kid', area: 'oasis-rest', x: 37, y: 25, facing: 'down' },
  { trainer: 'oasis-well-tender', area: 'oasis-rest', x: 18, y: 1, facing: 'down' },
  { trainer: 'dunes-runner', area: 'glass-dunes', x: 20, y: 25, facing: 'down' },
  { trainer: 'dunes-sand-skier', area: 'glass-dunes', x: 15, y: 2, facing: 'down' },
  { trainer: 'dunes-oasis-angler', area: 'glass-dunes', x: 5, y: 25, facing: 'down' },
  { trainer: 'steppe-herder', area: 'steppe-road', x: 2, y: 2, facing: 'down' },
  { trainer: 'steppe-kite-flier', area: 'steppe-road', x: 2, y: 21, facing: 'down' },
  { trainer: 'steppe-meadow-walker', area: 'steppe-road', x: 37, y: 22, facing: 'down' },
  { trainer: 'canyonmouth-rope-hand', area: 'canyonmouth', x: 37, y: 25, facing: 'down' },
  { trainer: 'canyonmouth-mason', area: 'canyonmouth', x: 33, y: 4, facing: 'down' },
  { trainer: 'salt-raker', area: 'salt-lake-shore', x: 2, y: 27, facing: 'down' },
  { trainer: 'salt-caravan-guard', area: 'salt-lake-shore', x: 21, y: 27, facing: 'down' },
  { trainer: 'salt-brine-diver', area: 'salt-lake-shore', x: 2, y: 8, facing: 'down' },
  { trainer: 'claim-digger-hosk', area: 'salt-lake-shore', x: 37, y: 27, facing: 'down' },
  { trainer: 'claim-digger-petra', area: 'salt-lake-shore', x: 14, y: 15, facing: 'down' },
  { trainer: 'grassreach-lamp-apprentice', area: 'grassreach', x: 37, y: 25, facing: 'down' },
  { trainer: 'grassreach-drover', area: 'grassreach', x: 37, y: 11, facing: 'down' },
  { trainer: 'forest-bark-reader', area: 'gallery-forest', x: 45, y: 27, facing: 'down' },
  { trainer: 'forest-ranger', area: 'gallery-forest', x: 43, y: 2, facing: 'down' },
  { trainer: 'forest-river-poler', area: 'gallery-forest', x: 11, y: 27, facing: 'down' },
  { trainer: 'canyon-ledge-runner', area: 'slot-canyon', x: 45, y: 21, facing: 'down' },
  { trainer: 'canyon-hermit', area: 'slot-canyon', x: 37, y: 6, facing: 'down' },
  { trainer: 'claim-runner-vik', area: 'slot-canyon', x: 28, y: 21, facing: 'down' },
  { trainer: 'tombs-lantern-bearer', area: 'sun-tombs', x: 31, y: 9, facing: 'down' },
  { trainer: 'observatory-tomb-recorder', area: 'sun-tombs', x: 8, y: 8, facing: 'down' },
  { trainer: 'claim-digger-lusk', area: 'sun-tombs', x: 4, y: 7, facing: 'down' },
  { trainer: 'claim-surveyor-brin', area: 'sun-tombs', x: 33, y: 11, facing: 'down' },
  { trainer: 'claim-foreman-rusk', area: 'sun-tombs', x: 5, y: 5, facing: 'down' },
  { trainer: 'coast-shore-fisher', area: 'fog-coast', x: 49, y: 4, facing: 'down' },
  { trainer: 'coast-beachcomber', area: 'fog-coast', x: 42, y: 19, facing: 'down' },
  { trainer: 'coast-reed-cutter', area: 'fog-coast', x: 33, y: 4, facing: 'down' },
  { trainer: 'fogwharf-dockhand', area: 'fogwharf', x: 30, y: 24, facing: 'up' },
  { trainer: 'fogwharf-sailor', area: 'fogwharf', x: 10, y: 22, facing: 'up' },
  { trainer: 'ember-kiln-worker', area: 'ember-fields', x: 22, y: 2, facing: 'down' },
  { trainer: 'ember-ash-walker', area: 'ember-fields', x: 11, y: 2, facing: 'down' },
  { trainer: 'claim-digger-mabb', area: 'ember-fields', x: 30, y: 9, facing: 'down' },
  { trainer: 'claim-digger-corrie', area: 'ember-fields', x: 45, y: 25, facing: 'down' },
  { trainer: 'claim-hauler-tib', area: 'ember-fields', x: 21, y: 12, facing: 'down' },
  { trainer: 'claim-digger-haska', area: 'crater-core', x: 33, y: 5, facing: 'down' },
  { trainer: 'claim-digger-venna', area: 'crater-core', x: 3, y: 5, facing: 'down' },
  { trainer: 'claim-foreman-dace', area: 'crater-core', x: 35, y: 8, facing: 'down' },
  { trainer: 'range-snow-walker', area: 'observatory-range', x: 45, y: 2, facing: 'down' },
  { trainer: 'range-ridge-climber', area: 'observatory-range', x: 25, y: 1, facing: 'down' },
  { trainer: 'starwell-telescope-tech', area: 'starwell', x: 45, y: 27, facing: 'down' },
  { trainer: 'observatory-astronomer', area: 'starwell', x: 45, y: 2, facing: 'down' },
  { trainer: 'observatory-archivist', area: 'starfall-vault', x: 3, y: 6, facing: 'down' },
  {
    trainer: 'claim-boss-moreno',
    area: 'ember-fields',
    x: 35,
    y: 19,
    facing: 'down',
    npc: 'prospector-boss',
  },
  { trainer: 'canyonmouth-master', area: 'canyonmouth-hall', x: 8, y: 2, facing: 'down' },
  { trainer: 'canyonmouth-climber', area: 'canyonmouth-hall', x: 2, y: 6, facing: 'right' },
  { trainer: 'canyonmouth-rockhound', area: 'canyonmouth-hall', x: 13, y: 6, facing: 'left' },
  { trainer: 'canyonmouth-wallguard', area: 'canyonmouth-hall', x: 7, y: 7, facing: 'right' },
  { trainer: 'grassreach-master', area: 'grassreach-hall', x: 8, y: 2, facing: 'down' },
  { trainer: 'grassreach-timekeeper', area: 'grassreach-hall', x: 2, y: 11, facing: 'right' },
  { trainer: 'grassreach-sundial', area: 'grassreach-hall', x: 13, y: 11, facing: 'left' },
  { trainer: 'grassreach-pacer', area: 'grassreach-hall', x: 7, y: 7, facing: 'right' },
  { trainer: 'nightwatch-master', area: 'nightwatch-hall', x: 8, y: 2, facing: 'down' },
  { trainer: 'nightwatch-watcher', area: 'nightwatch-hall', x: 2, y: 8, facing: 'right' },
  { trainer: 'nightwatch-snuffer', area: 'nightwatch-hall', x: 13, y: 8, facing: 'left' },
  { trainer: 'nightwatch-sentry', area: 'nightwatch-hall', x: 7, y: 7, facing: 'right' },
  { trainer: 'fogwharf-master', area: 'fogwharf-hall', x: 8, y: 2, facing: 'down' },
  { trainer: 'fogwharf-fisher', area: 'fogwharf-hall', x: 6, y: 7, facing: 'right' },
  { trainer: 'fogwharf-netmender', area: 'fogwharf-hall', x: 9, y: 9, facing: 'left' },
  { trainer: 'fogwharf-pilot', area: 'fogwharf-hall', x: 9, y: 5, facing: 'left' },
  { trainer: 'ember-master', area: 'ember-hall', x: 8, y: 2, facing: 'down' },
  { trainer: 'ember-kilnhand', area: 'ember-hall', x: 2, y: 6, facing: 'right' },
  { trainer: 'ember-cinderrunner', area: 'ember-hall', x: 13, y: 6, facing: 'left' },
  { trainer: 'ember-ashwalker', area: 'ember-hall', x: 7, y: 7, facing: 'right' },
  { trainer: 'starwell-master', area: 'starwell-hall', x: 8, y: 2, facing: 'down' },
  { trainer: 'starwell-stargazer', area: 'starwell-hall', x: 2, y: 9, facing: 'right' },
  { trainer: 'starwell-lensgrinder', area: 'starwell-hall', x: 13, y: 9, facing: 'left' },
  { trainer: 'starwell-domekeeper', area: 'starwell-hall', x: 7, y: 7, facing: 'right' },
  // Master-only trainers (GDD v0.76; `difficulty.ts`).
  ...STARWELL_DIFFICULTY_PLACEMENTS,
];
