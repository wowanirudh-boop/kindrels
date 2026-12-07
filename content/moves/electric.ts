/** Electric moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { MOVE_PROVENANCE, move, recoil, stages, status, terrain, weather } from './_helpers';

const T = 'electric';

export const ELECTRIC_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'static-nip', 'Static Nip', 1, 'physical', 40, 100, 'basic', 'A nip with a crackle. May paralyse.', {
    tags: ['contact'],
    effects: [status('paralysis', 10)],
  }),
  move(T, 'static-hum', 'Static Hum', 1, 'status', 0, 100, 'basic', 'An itchy buzz. Lowers the foe’s Special Defence.', {
    tags: ['sound'],
    effects: [stages('spd', -1)],
    role: 'debuff',
  }),
  move(T, 'spark-arc', 'Spark Arc', 2, 'special', 50, 100, 'basic', 'A short arc of current. May paralyse.', {
    effects: [status('paralysis', 10)],
  }),
  move(T, 'jolt-dash', 'Jolt Dash', 2, 'physical', 40, 100, 'basic', 'A charged dash that almost always goes first.', {
    priority: 1,
    tags: ['contact', 'priority'],
  }),
  move(T, 'numbing-pulse', 'Numbing Pulse', 3, 'status', 0, 90, 'defensive', 'A weak, steady current that paralyses the foe.', {
    effects: [status('paralysis')],
    role: 'control',
    track: 'accuracy',
  }),
  move(T, 'coil-lash', 'Coil Lash', 3, 'physical', 75, 100, 'advanced', 'Lashes with a charged tail. May paralyse.', {
    tags: ['contact'],
    effects: [status('paralysis', 20)],
    requires: ['tail'],
  }),
  move(T, 'arc-lance', 'Arc Lance', 4, 'special', 90, 100, 'advanced', 'A spear of lightning. May paralyse.', {
    effects: [status('paralysis', 10)],
  }),
  move(T, 'storm-call', 'Storm Call', 4, 'status', 0, null, 'advanced', 'Calls a thunderstorm for five turns.', {
    target: 'field',
    tags: ['weather'],
    effects: [weather('storm')],
    role: 'element',
  }),
  move(T, 'surge-ram', 'Surge Ram', 5, 'physical', 100, 100, 'powerful', 'Rams with a full charge and takes some of the shock.', {
    tags: ['contact', 'recoil'],
    effects: [recoil(0.25)],
  }),
  move(T, 'charged-field', 'Charged Field', 5, 'status', 0, null, 'advanced', 'Charges the ground for five turns.', {
    target: 'field',
    tags: ['terrain'],
    effects: [terrain('charged')],
    role: 'element',
  }),
  move(T, 'tempest-arc', 'Tempest Arc', 6, 'special', 120, 85, 'powerful', 'A storm’s worth of lightning. Often paralyses.', {
    effects: [status('paralysis', 30)],
    track: 'accuracy',
  }),
  move(T, 'overload-crash', 'Overload Crash', 6, 'physical', 120, 100, 'powerful', 'Overloads and crashes in, scorching itself.', {
    tags: ['contact', 'recoil'],
    effects: [recoil(0.33)],
  }),
]);
