/**
 * Sky Shelf script hooks (world-regions draft §3.8): named and empty. The story bible (T12b)
 * and its tracks fill them; this track writes no dialogue. Each hook has the shape of the
 * script engine's trigger (`TriggerDef`), so a later track fills `script` in place and gives
 * the list to the engine. Nothing runs them yet.
 *
 *  - town arrival: one `enterArea` hook per town;
 *  - the Ascendancy laboratories: the Lattice Works door, and the lab core inside;
 *  - the clue site: the marker stone beside the gravity falls;
 *  - the championship venue: the gate of Halo Spire.
 */
import type { EventCmd } from '../../../../src/contracts/story';

interface HookBase {
  id: string;
  region: 'sky-shelf';
  /** What the hook is for, in the story tracks' words. */
  purpose: string;
  script: readonly EventCmd[];
}
export type SkyShelfHook = HookBase &
  ({ on: 'enterArea'; areaId: string } | { on: 'interact'; areaId: string; target: string });

const hook = (h: SkyShelfHook): SkyShelfHook => h;

export const SKY_SHELF_HOOKS: readonly SkyShelfHook[] = [
  hook({
    id: 'arrive-anchorrest',
    on: 'enterArea',
    areaId: 'anchorrest',
    region: 'sky-shelf',
    purpose: 'town arrival; first entry to the region',
    script: [],
  }),
  hook({
    id: 'arrive-driftmere',
    on: 'enterArea',
    areaId: 'driftmere',
    region: 'sky-shelf',
    purpose: 'town arrival',
    script: [],
  }),
  hook({
    id: 'arrive-lattice',
    on: 'enterArea',
    areaId: 'lattice',
    region: 'sky-shelf',
    purpose: 'town arrival; the town beside the laboratories',
    script: [],
  }),
  hook({
    id: 'arrive-undershore',
    on: 'enterArea',
    areaId: 'undershore',
    region: 'sky-shelf',
    purpose: 'town arrival',
    script: [],
  }),
  hook({
    id: 'arrive-halo-spire',
    on: 'enterArea',
    areaId: 'halo-spire',
    region: 'sky-shelf',
    purpose: 'town arrival; the venue',
    script: [],
  }),
  hook({
    id: 'lab-entry',
    on: 'enterArea',
    areaId: 'lattice-works',
    region: 'sky-shelf',
    purpose: 'faction location: the forced-evolution laboratory (entry beat)',
    script: [],
  }),
  hook({
    id: 'lab-core',
    on: 'interact',
    areaId: 'lattice-works',
    target: 'lab-core',
    region: 'sky-shelf',
    purpose: 'faction location: the laboratory core (reveal beat)',
    script: [],
  }),
  hook({
    id: 'clue-site',
    on: 'interact',
    areaId: 'gravity-falls',
    target: 'clue-stone',
    region: 'sky-shelf',
    purpose: 'the story clue site by the gravity waterfall',
    script: [],
  }),
  hook({
    id: 'championship-venue',
    on: 'interact',
    areaId: 'halo-spire',
    target: 'venue-gate',
    region: 'sky-shelf',
    purpose: 'the championship venue gate',
    script: [],
  }),
];
