/** Ice moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { MOVE_PROVENANCE, move, selfStages, sideCondition, stages, status, weather } from './_helpers';

const T = 'ice';

export const ICE_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'frost-nip', 'Frost Nip', 1, 'physical', 40, 100, 'basic', 'A cold nip. May cause frostbite.', {
    tags: ['contact'],
    effects: [status('frostbite', 10)],
  }),
  move(T, 'biting-chill', 'Biting Chill', 1, 'status', 0, 100, 'basic', 'A cold that gets into the joints. Lowers the foe’s Speed.', {
    effects: [stages('spe', -1)],
    role: 'control',
  }),
  move(T, 'rime-dart', 'Rime Dart', 2, 'special', 50, 100, 'basic', 'A dart of hoarfrost. May cause frostbite.', {
    effects: [status('frostbite', 10)],
  }),
  move(T, 'glacier-glide', 'Glacier Glide', 2, 'physical', 40, 100, 'basic', 'Slides in on ice; almost always goes first.', {
    priority: 1,
    tags: ['contact', 'priority'],
  }),
  move(T, 'frost-armour', 'Frost Armour', 3, 'status', 0, null, 'defensive', 'Coats itself in ice. Sharply raises Defence.', {
    target: 'self',
    effects: [selfStages('def', 2)],
    role: 'defence',
  }),
  move(T, 'snow-song', 'Snow Song', 3, 'status', 0, null, 'advanced', 'Sings down snow for five turns.', {
    target: 'field',
    tags: ['weather'],
    effects: [weather('snow')],
    role: 'element',
  }),
  move(T, 'permafrost-maul', 'Permafrost Maul', 4, 'physical', 85, 100, 'advanced', 'Mauls with frozen claws. May cause frostbite.', {
    tags: ['contact'],
    effects: [status('frostbite', 10)],
    requires: ['claws'],
  }),
  move(T, 'frost-lance', 'Frost Lance', 4, 'special', 90, 100, 'advanced', 'A lance of ice. May cause frostbite.', {
    effects: [status('frostbite', 10)],
  }),
  move(T, 'cold-snap', 'Cold Snap', 5, 'special', 95, 100, 'powerful', 'A sudden deep freeze. May lower the foe’s Speed.', {
    effects: [stages('spe', -1, 30)],
  }),
  move(T, 'crystal-ward', 'Crystal Ward', 5, 'status', 0, null, 'defensive', 'Raises a wall of ice crystal that softens special hits on its side.', {
    target: 'ownSide',
    effects: [sideCondition('ward')],
    role: 'defence',
  }),
  move(T, 'whiteout', 'Whiteout', 6, 'special', 120, 85, 'powerful', 'A blinding blizzard that hits every foe.', {
    target: 'allFoes',
    track: 'accuracy',
  }),
  move(T, 'glacier-drop', 'Glacier Drop', 6, 'physical', 120, 90, 'powerful', 'Drops a slab of glacier on the foe.', {
    track: 'accuracy',
  }),
]);
