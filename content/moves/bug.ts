/** Bug moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { MOVE_PROVENANCE, move, multiHit, selfStages, sideCondition, stages, status } from './_helpers';

const T = 'bug';

export const BUG_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'mandible-nip', 'Mandible Nip', 1, 'physical', 40, 100, 'basic', 'A quick pinch with the mouthparts.', {
    tags: ['contact', 'bite'],
  }),
  move(T, 'silk-snare', 'Silk Snare', 1, 'status', 0, 100, 'basic', 'Wraps the foe’s legs in silk. Lowers its Speed.', {
    effects: [stages('spe', -1)],
    role: 'control',
  }),
  move(T, 'chitter', 'Chitter', 2, 'special', 50, 100, 'basic', 'A grating chitter. May lower the foe’s Special Attack.', {
    tags: ['sound'],
    effects: [stages('spa', -1, 10)],
  }),
  move(T, 'swarm-darts', 'Swarm Darts', 2, 'physical', 20, 100, 'basic', 'Fires two to four tiny darts in a row.', {
    effects: [multiHit(2, 4)],
  }),
  move(T, 'swarm-signal', 'Swarm Signal', 3, 'status', 0, null, 'advanced', 'Signals like a whole swarm. Sharply raises Speed.', {
    target: 'self',
    effects: [selfStages('spe', 2)],
  }),
  move(T, 'stinger-thrust', 'Stinger Thrust', 3, 'physical', 75, 100, 'advanced', 'Drives in a stinger. May poison.', {
    tags: ['contact'],
    effects: [status('poison', 20)],
    requires: ['stinger'],
  }),
  move(T, 'husk-breaker', 'Husk Breaker', 4, 'physical', 85, 100, 'advanced', 'Cracks shells open. May lower the foe’s Defence.', {
    tags: ['contact'],
    effects: [stages('def', -1, 30)],
  }),
  move(T, 'drone-wave', 'Drone Wave', 4, 'special', 90, 100, 'advanced', 'A droning wave of wingbeats. May lower the foe’s Special Defence.', {
    tags: ['sound'],
    effects: [stages('spd', -1, 10)],
  }),
  move(T, 'thread-trap', 'Thread Trap', 5, 'status', 0, null, 'advanced', 'Strings sticky threads across the foe’s side that catch each newcomer.', {
    target: 'foeSide',
    tags: ['hazard'],
    effects: [sideCondition('caltrops')],
    role: 'control',
  }),
  move(T, 'locust-storm', 'Locust Storm', 5, 'special', 95, 100, 'powerful', 'A storm of insects that hits every foe.', {
    target: 'allFoes',
  }),
  move(T, 'hive-onslaught', 'Hive Onslaught', 6, 'physical', 120, 100, 'powerful', 'The whole hive’s fury in one charge.', {
    tags: ['contact'],
  }),
  move(T, 'chrysalis-flare', 'Chrysalis Flare', 6, 'special', 120, 90, 'powerful', 'Bursts out of a shell of light. Lowers its Special Defence.', {
    effects: [selfStages('spd', -1)],
    track: 'accuracy',
  }),
]);
