/** Metal moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { MOVE_PROVENANCE, move, selfStages, sideCondition, stages } from './_helpers';

const T = 'metal';

export const METAL_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'rivet-tap', 'Rivet Tap', 1, 'physical', 40, 100, 'basic', 'A hard little tap, like a rivet hammer.', {
    tags: ['contact'],
  }),
  move(T, 'burnish', 'Burnish', 1, 'status', 0, null, 'basic', 'Polishes its plating. Raises Speed.', {
    target: 'self',
    effects: [selfStages('spe', 1)],
  }),
  move(T, 'gear-grind', 'Gear Grind', 2, 'physical', 55, 100, 'basic', 'Grinds the foe between moving parts.', {
    tags: ['contact'],
  }),
  move(T, 'chime-pulse', 'Chime Pulse', 2, 'special', 50, 100, 'basic', 'A ringing tone that hits like a bell.', {
    tags: ['sound'],
  }),
  move(T, 'plate-up', 'Plate Up', 3, 'status', 0, null, 'defensive', 'Locks its plates together. Sharply raises Defence.', {
    target: 'self',
    effects: [selfStages('def', 2)],
    role: 'defence',
  }),
  move(T, 'alloy-lash', 'Alloy Lash', 3, 'physical', 75, 100, 'advanced', 'Lashes with a metal-plated tail. May lower the foe’s Defence.', {
    tags: ['contact'],
    effects: [stages('def', -1, 20)],
    requires: ['tail'],
  }),
  move(T, 'forge-hammer', 'Forge Hammer', 4, 'physical', 90, 90, 'advanced', 'Waits for the foe, then hammers like a forge. Moves last.', {
    priority: -1,
    tags: ['contact'],
    role: 'counter',
    track: 'accuracy',
  }),
  move(T, 'magnetic-lance', 'Magnetic Lance', 4, 'special', 85, 100, 'advanced', 'A lance of magnetic force.', {
    tags: ['beam'],
  }),
  move(T, 'bulwark-plating', 'Bulwark Plating', 5, 'status', 0, null, 'defensive', 'Lays plating across its side that softens physical hits.', {
    target: 'ownSide',
    effects: [sideCondition('barrier')],
    role: 'defence',
  }),
  move(T, 'piston-drive', 'Piston Drive', 5, 'physical', 100, 100, 'powerful', 'A blow driven like a piston.', {
    tags: ['contact'],
  }),
  move(T, 'coilgun-blast', 'Coilgun Blast', 6, 'special', 120, 85, 'powerful', 'Fires a slug down magnetic coils.', {
    tags: ['beam'],
    track: 'accuracy',
  }),
  move(T, 'anvil-drop', 'Anvil Drop', 6, 'physical', 120, 90, 'powerful', 'Drops like an anvil.', {
    track: 'accuracy',
  }),
]);
