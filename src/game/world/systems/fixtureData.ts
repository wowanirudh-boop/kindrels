/**
 * World-systems data for T6's fixture areas (fx-meadow, fx-lane): habitats, a sight trigger,
 * an interaction script, a gondola and a small quest. Test data only; region content comes
 * with the region tracks. Pure, so the unit tests and the browser spec share it.
 */
import { bandFor } from '../../../contracts/bands';
import type { AreaId, FormId, HabitatId, QuestId } from '../../../contracts/ids';
import type { HabitatDef, WildEncounter } from '../../../contracts/world';
import { createRng } from '../../../engine/rng';
import type { QuestDef, TriggerDef } from '../../../engine/script';
import { type EncounterContext, EncounterTracker, periodAt } from '../../../engine/world/encounters';
import type { CompiledArea } from '../../../engine/world/format';
import type { TransportLine } from '../../../engine/world/traversal';

const slot = (formId: string, weight: number, extra: Partial<HabitatDef['slots'][number]> = {}) => ({
  formId: formId as FormId,
  weight,
  relLevel: [40, 120] as const,
  rarity: 'common' as const,
  ...extra,
});

export const FIXTURE_HABITATS: readonly HabitatDef[] = [
  {
    id: 'fx-meadow-grass' as HabitatId,
    regionId: 'tidewater',
    climate: 'plains',
    biome: 'meadow',
    underground: false,
    method: 'walk',
    slots: [
      slot('reed-pup', 40),
      slot('mud-skink', 30),
      slot('burr-hopper', 20),
      slot('glint-wren', 10, { rarity: 'rare' }),
      slot('dusk-moth', 25, { periods: ['night'] }),
    ],
  },
  {
    id: 'fx-lane-grass' as HabitatId,
    regionId: 'tidewater',
    climate: 'plains',
    biome: 'lane',
    underground: false,
    method: 'walk',
    slots: [
      slot('reed-pup', 50),
      slot('burr-hopper', 50),
      slot('storm-kite', 20, { weather: ['rain', 'wind'] }),
    ],
  },
];

export const FIXTURE_TRIGGERS: readonly TriggerDef[] = [
  {
    id: 'fx-lane-walker-sees',
    on: 'sight',
    areaId: 'fx-lane',
    actor: 'lane-walker',
    range: 3,
    once: true,
    region: 'tidewater',
    script: [
      { cmd: 'say', speaker: 'Walker', lines: ['Mind the tall grass. Things live in it.'] },
      { cmd: 'emit', event: 'walker-warned' },
    ],
  },
  {
    id: 'fx-lane-walker-talk',
    on: 'interact',
    areaId: 'fx-lane',
    target: 'lane-walker',
    region: 'tidewater',
    script: [
      { cmd: 'var', name: 'walker-talks', add: 1 },
      { cmd: 'say', speaker: 'Walker', lines: ['The gondola by the trees runs all day.'] },
    ],
  },
];

export const FIXTURE_QUESTS: readonly QuestDef[] = [
  {
    id: 'fx-lane-chat' as QuestId,
    region: 'tidewater',
    startWhen: { event: 'walker-warned', count: 1 },
    stages: [{ label: 'Talk to the walker twice', objective: { var: 'walker-talks', atLeast: 2 } }],
  },
];

/** A gondola from a tree stump in the meadow to one in the lane. */
export const FIXTURE_TRANSPORT: readonly TransportLine[] = [
  {
    id: 'fx-gondola',
    kind: 'gondola',
    name: 'meadow gondola',
    msPerLeg: 600,
    stops: [
      { id: 'meadow', areaId: 'fx-meadow' as AreaId, x: 3, y: 3, exit: 'down', name: 'Meadow' },
      { id: 'lane', areaId: 'fx-lane' as AreaId, x: 6, y: 3, exit: 'down', name: 'Lane' },
    ],
  },
];

/** The browser spec's seed: from (4, 6) walking right, an encounter starts within four grass steps. */
export const FIXTURE_ENCOUNTER_SEED = 0;

export interface FixtureClock {
  hour: number;
  day: number;
}

/**
 * The first encounter a player walking `path` (from a fresh game, no grace steps) meets, as
 * the world systems roll it: the root stream from `seed`, forked as `encounters`.
 */
export function firstEncounterAlong(
  area: CompiledArea,
  path: readonly { x: number; y: number }[],
  seed: number,
  clock: FixtureClock,
): { index: number; encounter: WildEncounter } | null {
  const rng = createRng(seed).fork('encounters');
  const tracker = new EncounterTracker();
  const habitats = new Map(FIXTURE_HABITATS.map((h) => [h.id, h]));
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    if (!p) continue;
    const ctx: EncounterContext = {
      area,
      x: p.x,
      y: p.y,
      habitats,
      band: bandFor(0),
      period: periodAt(clock.hour * 60),
      day: clock.day,
      seed,
    };
    const encounter = tracker.step(ctx, rng);
    if (encounter) return { index: i, encounter };
  }
  return null;
}
