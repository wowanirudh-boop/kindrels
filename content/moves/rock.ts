/** Rock moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { critStage, MOVE_PROVENANCE, move, recoil, selfStages, sideCondition, weather } from './_helpers';

const T = 'rock';

export const ROCK_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'pebble-shot', 'Pebble Shot', 1, 'physical', 40, 100, 'basic', 'Pings a pebble at the foe.'),
  move(T, 'granite-set', 'Granite Set', 1, 'status', 0, null, 'basic', 'Sets hard as granite. Raises Defence.', {
    target: 'self',
    effects: [selfStages('def', 1)],
    role: 'defence',
  }),
  move(T, 'rubble-toss', 'Rubble Toss', 2, 'physical', 55, 90, 'basic', 'Tosses a handful of rubble.', {
    track: 'accuracy',
  }),
  move(T, 'geode-glint', 'Geode Glint', 2, 'special', 50, 100, 'basic', 'Light glints sharply off crystal.'),
  move(T, 'boulder-roll', 'Boulder Roll', 3, 'physical', 75, 100, 'advanced', 'Rolls like a loose boulder.', {
    tags: ['contact'],
  }),
  move(T, 'shard-scatter', 'Shard Scatter', 3, 'status', 0, null, 'advanced', 'Scatters sharp shards on the foe’s side that cut each newcomer.', {
    target: 'foeSide',
    tags: ['hazard'],
    effects: [sideCondition('shards')],
    role: 'control',
  }),
  move(T, 'crag-crash', 'Crag Crash', 4, 'physical', 85, 90, 'advanced', 'Crashes down like a falling crag. Lands critical hits more often.', {
    effects: [critStage(1)],
    track: 'accuracy',
  }),
  move(T, 'crystal-ray', 'Crystal Ray', 4, 'special', 90, 100, 'advanced', 'Focuses light through crystal.', {
    tags: ['beam'],
  }),
  move(T, 'sand-call', 'Sand Call', 5, 'status', 0, null, 'advanced', 'Whips up a sandstorm for five turns.', {
    target: 'field',
    tags: ['weather'],
    effects: [weather('sandstorm')],
    role: 'element',
  }),
  move(T, 'monolith-drop', 'Monolith Drop', 5, 'physical', 100, 90, 'powerful', 'Drops a standing stone on the foe.', {
    track: 'accuracy',
  }),
  move(T, 'landslip-barrage', 'Landslip Barrage', 6, 'physical', 120, 85, 'powerful', 'A slope gives way over every foe.', {
    target: 'allFoes',
    track: 'accuracy',
  }),
  move(T, 'obsidian-ram', 'Obsidian Ram', 6, 'physical', 130, 90, 'powerful', 'Rams with a horn of volcanic glass and is jarred by it.', {
    tags: ['contact', 'recoil'],
    effects: [recoil(0.33)],
    requires: ['horns'],
    track: 'accuracy',
  }),
]);
