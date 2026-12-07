/**
 * Fjord Isles scripts: functional lines only (the story bible is gated on owner decision M3
 * and is written in parallel; trainers are later tracks'), plus the named, empty story hooks
 * the story track fills in (`FJORD_STORY_HOOKS`).
 */
import type { InteractTrigger } from '../../../hub/world/scripts';

export const FJORD_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'harrowhaven-boatwright',
    on: 'interact',
    areaId: 'harrowhaven',
    target: 'boatwright',
    region: 'fjord',
    script: [
      {
        cmd: 'say',
        speaker: 'Boatwright',
        lines: ['Take a skiff from the rack. Stand up, paddle slow, and the fjord is yours.'],
      },
    ],
  },
  {
    id: 'beaconholm-keeper',
    on: 'interact',
    areaId: 'beaconholm',
    target: 'lighthouse-keeper',
    region: 'fjord',
    script: [
      {
        cmd: 'say',
        speaker: 'Keeper',
        lines: ['The spare lantern by the tower is yours to carry. The caves are dark.'],
      },
    ],
  },
];

/** What a story hook marks. The story track attaches scripts to these ids; none has content yet. */
export type FjordHookKind = 'arrival' | 'faction' | 'clue' | 'venue';

export interface FjordStoryHook {
  /** Stable id: the story track binds its scripts to it. */
  id: string;
  kind: FjordHookKind;
  /** The area the hook lives in; the object (if any) is an id in that area. */
  areaId: string;
  /** The area object the player meets there, when there is one. */
  objectId?: string;
  /** What the sketch or the story bible's outline puts here. */
  note: string;
}

export const FJORD_STORY_HOOKS: readonly FjordStoryHook[] = [
  { id: 'fjord.arrive.harrowhaven', kind: 'arrival', areaId: 'harrowhaven', note: 'Region gate: arrival.' },
  { id: 'fjord.arrive.pinecrest', kind: 'arrival', areaId: 'pinecrest', note: 'Town arrival.' },
  { id: 'fjord.arrive.beaconholm', kind: 'arrival', areaId: 'beaconholm', note: 'Town arrival.' },
  { id: 'fjord.arrive.steamholt', kind: 'arrival', areaId: 'steamholt', note: 'Town arrival.' },
  { id: 'fjord.arrive.northsound', kind: 'arrival', areaId: 'northsound', note: 'Town arrival.' },
  {
    id: 'fjord.faction.beacon',
    kind: 'faction',
    areaId: 'beaconholm',
    objectId: 'lighthouse-keeper',
    note: 'The lighthouse: the Liberation Front frees its Kindrels; the light goes dark.',
  },
  {
    id: 'fjord.faction.church',
    kind: 'faction',
    areaId: 'kelp-sound',
    objectId: 'church-sign',
    note: 'The drowned church: a Front lieutenant waits there.',
  },
  {
    id: 'fjord.faction.mine',
    kind: 'faction',
    areaId: 'copper-mine',
    objectId: 'rail-sign',
    note: 'The old copper mine: a fishing cartel works Kindrels to exhaustion.',
  },
  {
    id: 'fjord.clue.isolated-lineage',
    kind: 'clue',
    areaId: 'sea-caves',
    objectId: 'clue-site',
    note: 'The sea-cave grotto: Kindrels that evolved differently in isolation.',
  },
  {
    id: 'fjord.venue.northsound',
    kind: 'venue',
    areaId: 'northsound',
    objectId: 'arena-sign',
    note: 'The championship venue: the arena yard.',
  },
];
