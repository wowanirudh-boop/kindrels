/** Terra moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { MOVE_PROVENANCE, move, selfStages, sideCondition, stages } from './_helpers';

const T = 'terra';

export const TERRA_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'mud-fling', 'Mud Fling', 1, 'special', 40, 100, 'basic', 'Flings mud in the foe’s eyes. Lowers its accuracy.', {
    effects: [stages('accuracy', -1)],
  }),
  move(T, 'dig-in', 'Dig In', 1, 'status', 0, null, 'basic', 'Settles into the ground. Raises Defence.', {
    target: 'self',
    effects: [selfStages('def', 1)],
    role: 'defence',
  }),
  move(T, 'clod-hurl', 'Clod Hurl', 2, 'physical', 55, 95, 'basic', 'Hurls a hard clod of earth.', {
    track: 'accuracy',
  }),
  move(T, 'dust-spiral', 'Dust Spiral', 2, 'special', 50, 100, 'basic', 'A spinning column of dust. May lower the foe’s accuracy.', {
    effects: [stages('accuracy', -1, 20)],
  }),
  move(T, 'furrow-charge', 'Furrow Charge', 3, 'physical', 75, 100, 'advanced', 'Charges low, ploughing up the ground.', {
    tags: ['contact'],
  }),
  move(T, 'quicksand-trap', 'Quicksand Trap', 3, 'status', 0, 100, 'defensive', 'Turns the ground to sucking sand. Sharply lowers the foe’s Speed.', {
    effects: [stages('spe', -2)],
    role: 'control',
  }),
  move(T, 'fault-line', 'Fault Line', 4, 'physical', 90, 100, 'advanced', 'Splits the ground under everyone else, ally included.', {
    target: 'allOthers',
  }),
  move(T, 'bedrock-pulse', 'Bedrock Pulse', 4, 'special', 90, 100, 'advanced', 'A pulse of force up through the bedrock.'),
  move(T, 'jagged-ground', 'Jagged Ground', 5, 'status', 0, null, 'advanced', 'Breaks up the foe’s ground so each newcomer is hurt.', {
    target: 'foeSide',
    tags: ['hazard'],
    effects: [sideCondition('caltrops')],
    role: 'control',
  }),
  move(T, 'tremor-stomp', 'Tremor Stomp', 5, 'physical', 100, 100, 'powerful', 'A stomp that sends a tremor through the foe.', {
    requires: ['legs'],
  }),
  move(T, 'tectonic-crush', 'Tectonic Crush', 6, 'physical', 120, 90, 'powerful', 'The ground folds over every foe.', {
    target: 'allFoes',
    track: 'accuracy',
  }),
  move(T, 'core-eruption', 'Core Eruption', 6, 'special', 120, 85, 'powerful', 'Heat from far below bursts up.', {
    track: 'accuracy',
  }),
]);
