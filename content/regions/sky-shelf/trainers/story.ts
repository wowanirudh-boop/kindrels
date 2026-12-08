/**
 * Sky Shelf trainers that only the region's story scenes battle (track GAP-STORYIDS): no tile,
 * no faction battle row. The scenes name them in `SKY_SHELF_TRAINERS` (story/spine.ts).
 *
 * - **Cassia** at the Lattice (`sky-shelf-lattice`): a rival's fixed battle, built like the
 *   standard regions' rival slots, so her career roster comes out. The scene falls between the
 *   academy and the laboratory's supervisor (band 460–490), so her window sits just below it.
 * - **Rig boss Harrow** at the Undershore root door (`sky-shelf-root-door`): the academy's
 *   contractor who runs the core carts. The scene falls after the hollow core's cutters (620–660)
 *   and before Strand (680–720), so Harrow sits between them, with the core crew's families.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { rivalStoryTrainerDef } from '../../../story/rivalTeams';
import { member, trainer } from './common';
import { ASCENDANCY } from './factions';

const REGION = 'sky-shelf' as RegionId;

export const SKY_SHELF_STORY_CASSIA: TrainerDef = rivalStoryTrainerDef(REGION, 'cassia', {
  rel: [420, 450],
  story: 420,
  members: 5,
});

export const SKY_SHELF_RIG_BOSS: TrainerDef = trainer({
  id: 'sky-shelf-rig-boss',
  name: 'Harrow',
  title: 'Rig boss',
  role: 'factionAdmin',
  relLevel: [650, 680],
  storyPos: 640,
  aiProfile: 'aggressor',
  classId: 'combat-specialist',
  members: [member('umbersnout'), member('pagofin'), member('purlgob'), member('pendusk'), member('poxpuff')],
  intro: 'The academy pays by the core. Every cart you stop costs my crew a day.',
  defeat: 'All right. The carts stay put.',
  factionId: ASCENDANCY,
});

/** The Sky Shelf trainers only a story scene battles, from the region's catalog. */
export const SKY_SHELF_STORY_TRAINERS: readonly TrainerDef[] = [SKY_SHELF_RIG_BOSS];

/** The rival a story scene battles here (outside the catalog checks, as every rival trainer). */
export const SKY_SHELF_RIVAL_STORY_TRAINERS: readonly TrainerDef[] = [SKY_SHELF_STORY_CASSIA];
