/**
 * Tidewater scripts: functional lines only (the story is gated on owner decision M3, and
 * trainers are track T24's), plus the named, empty story hooks the story track fills (track
 * S4 and later). Hooks carry no dialogue; their scripts are empty lists.
 */
import type { InteractTrigger } from '../../../hub/world/scripts';

export const TIDEWATER_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'stiltmoor-boatwright',
    on: 'interact',
    areaId: 'stiltmoor',
    target: 'boatwright',
    region: 'tidewater',
    script: [
      {
        cmd: 'say',
        speaker: 'Boatwright',
        lines: ['Take a skiff from the rack. Stand up, paddle slow, and the channels are yours.'],
      },
    ],
  },
  {
    id: 'upriver-mill-millwright',
    on: 'interact',
    areaId: 'upriver-mill',
    target: 'millwright',
    region: 'tidewater',
    script: [
      {
        cmd: 'say',
        speaker: 'Millwright',
        lines: ['Take a hooked line from the counter. The headwater cliffs are a short climb with one.'],
      },
    ],
  },
  {
    id: 'saltreach-salt-trader',
    on: 'interact',
    areaId: 'saltreach',
    target: 'salt-trader',
    region: 'tidewater',
    script: [
      {
        cmd: 'say',
        speaker: 'Salt trader',
        lines: ['Wide soles for the dunes: take a pair from the counter, and the sand will not slow you.'],
      },
    ],
  },
];

/** A tile rectangle [x, y, w, h]. */
type HookRect = readonly [number, number, number, number];

/** What a hook is for, so the story track can find the one it needs. */
export type StoryHookKind = 'arrival' | 'faction' | 'clue' | 'landmark' | 'venue';

/** A named story hook: fires on entering an area or a tile rectangle; its script is empty. */
export type StoryHook = {
  id: string;
  kind: StoryHookKind;
  region: 'tidewater';
  areaId: string;
  /** Where in the area: the whole area, or a tile rectangle. */
  where: 'area' | HookRect;
  script: readonly never[];
};

const hook = (
  id: string,
  kind: StoryHookKind,
  areaId: string,
  where: 'area' | HookRect = 'area',
): StoryHook => ({
  id,
  kind,
  region: 'tidewater',
  areaId,
  where,
  script: [],
});

/**
 * The story hooks, named after the story bible's Tidewater beats ("The Sluice"): a hook for each
 * town's arrival, the market guild's and the Order cell's locations, the sluice, the catacomb
 * mosaic (the clue site), the three landmarks and the championship venue.
 */
export const TIDEWATER_HOOKS: readonly StoryHook[] = [
  hook('tidewater-arrive-stiltmoor', 'arrival', 'stiltmoor'),
  hook('tidewater-arrive-lantern-market', 'arrival', 'lantern-market'),
  hook('tidewater-arrive-saltreach', 'arrival', 'saltreach'),
  hook('tidewater-arrive-upriver-mill', 'arrival', 'upriver-mill'),
  hook('tidewater-arrive-delta-crown', 'arrival', 'delta-crown'),
  // Factions: the market guild building the sluice gates, the Order cell sabotaging them.
  hook('tidewater-site-market-guild', 'faction', 'lantern-market', [18, 19, 8, 5]),
  hook('tidewater-site-order-cell', 'faction', 'customs-cellars', [30, 2, 8, 6]),
  hook('tidewater-site-sluice', 'faction', 'eveningtide-flats', [34, 7, 12, 3]),
  // The escalation floods the catacombs; the clue is their mosaic.
  hook('tidewater-site-catacomb-flood', 'faction', 'drowned-catacombs'),
  hook('tidewater-clue-mosaic', 'clue', 'drowned-catacombs', [30, 3, 4, 2]),
  // Landmarks from the region sketch.
  hook('tidewater-landmark-customs-house', 'landmark', 'customs-cellars'),
  hook('tidewater-landmark-lighthouse', 'landmark', 'tidal-lighthouse'),
  hook('tidewater-landmark-mud-volcanoes', 'landmark', 'cinderfen', [10, 10, 34, 8]),
  // The championship venue.
  hook('tidewater-venue-arena', 'venue', 'delta-crown-arena'),
];
