/** Normal moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { heal, MOVE_PROVENANCE, move, recoil, selfStages, stages, volatile } from './_helpers';

const T = 'normal';

export const NORMAL_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'shoulder-bump', 'Shoulder Bump', 1, 'physical', 40, 100, 'basic', 'A plain shove with the shoulder.', {
    tags: ['contact'],
  }),
  move(T, 'stare-down', 'Stare Down', 1, 'status', 0, 100, 'basic', 'A long hard look that saps the foe’s nerve. Lowers its Attack.', {
    effects: [stages('atk', -1)],
    role: 'debuff',
  }),
  move(T, 'quick-step', 'Quick Step', 2, 'physical', 40, 100, 'basic', 'A darting hit that almost always goes first.', {
    priority: 1,
    tags: ['contact', 'priority'],
  }),
  move(T, 'hold-fast', 'Hold Fast', 2, 'status', 0, null, 'defensive', 'Braces against everything this turn. Costs more each time in a row.', {
    priority: 3,
    target: 'self',
    tags: ['guard'],
    effects: [volatile('guarding', undefined, true)],
    role: 'defence',
    track: 'stamina',
  }),
  move(T, 'rolling-charge', 'Rolling Charge', 3, 'physical', 70, 100, 'advanced', 'Curls up and rolls into the foe.', {
    tags: ['contact'],
  }),
  move(T, 'steady-breath', 'Steady Breath', 3, 'status', 0, null, 'defensive', 'Slow, even breathing that restores half of maximum HP.', {
    target: 'self',
    tags: ['heal'],
    effects: [heal(0.5)],
    role: 'heal',
  }),
  move(T, 'crushing-hug', 'Crushing Hug', 4, 'physical', 85, 100, 'advanced', 'A tight squeeze that may hold the foe in place.', {
    tags: ['contact'],
    effects: [volatile('bound', 30)],
  }),
  move(T, 'echo-burst', 'Echo Burst', 4, 'special', 90, 100, 'advanced', 'A shout that bounces back louder than it left.', {
    tags: ['sound'],
  }),
  move(T, 'bracing-stance', 'Bracing Stance', 5, 'status', 0, null, 'defensive', 'Plants its feet. Raises Defence and Special Defence.', {
    target: 'self',
    effects: [selfStages('def', 1), selfStages('spd', 1)],
    role: 'defence',
  }),
  move(T, 'all-in-rush', 'All-In Rush', 5, 'physical', 100, 100, 'powerful', 'Holds nothing back and takes some of the blow itself.', {
    tags: ['contact', 'recoil'],
    effects: [recoil(0.25)],
  }),
  move(T, 'grand-clamour', 'Grand Clamour', 6, 'special', 120, 90, 'powerful', 'A deafening uproar that shakes the whole field.', {
    tags: ['sound'],
  }),
  move(T, 'titan-press', 'Titan Press', 6, 'physical', 120, 85, 'powerful', 'Brings its full weight down; the effort slows it.', {
    tags: ['contact'],
    effects: [selfStages('spe', -1)],
    track: 'accuracy',
  }),
]);
