/** Fire moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { MOVE_PROVENANCE, move, recoil, selfStages, stages, status, weather } from './_helpers';

const T = 'fire';

export const FIRE_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'cinder-flick', 'Cinder Flick', 1, 'special', 40, 100, 'basic', 'Flicks a hot cinder. May burn.', {
    effects: [status('burn', 10)],
  }),
  move(T, 'kindle', 'Kindle', 1, 'status', 0, null, 'basic', 'Stokes an inner flame. Raises Special Attack.', {
    target: 'self',
    effects: [selfStages('spa', 1)],
  }),
  move(T, 'hot-paw', 'Hot Paw', 2, 'physical', 50, 100, 'basic', 'A blow with a smouldering limb. May burn.', {
    tags: ['contact'],
    effects: [status('burn', 10)],
  }),
  move(T, 'ash-cloud', 'Ash Cloud', 2, 'status', 0, 100, 'basic', 'Fills the air with ash. Lowers the foe’s accuracy.', {
    effects: [stages('accuracy', -1)],
    role: 'debuff',
  }),
  move(T, 'flare-lash', 'Flare Lash', 3, 'physical', 75, 100, 'advanced', 'Whips a burning tail. May burn.', {
    tags: ['contact'],
    effects: [status('burn', 10)],
    requires: ['tail'],
  }),
  move(T, 'searing-brand', 'Searing Brand', 3, 'status', 0, 85, 'defensive', 'A slow, sure heat that burns the foe.', {
    effects: [status('burn')],
    role: 'control',
    track: 'accuracy',
  }),
  move(T, 'blaze-rush', 'Blaze Rush', 4, 'physical', 85, 100, 'advanced', 'Charges wrapped in flame. May burn.', {
    tags: ['contact'],
    effects: [status('burn', 10)],
  }),
  move(T, 'furnace-breath', 'Furnace Breath', 4, 'special', 90, 100, 'advanced', 'A long breath of furnace heat. May burn.', {
    effects: [status('burn', 10)],
  }),
  move(T, 'sun-call', 'Sun Call', 5, 'status', 0, null, 'advanced', 'Calls up harsh sunlight for five turns.', {
    target: 'field',
    tags: ['weather'],
    effects: [weather('sun')],
    role: 'element',
  }),
  move(T, 'magma-surge', 'Magma Surge', 5, 'special', 100, 95, 'powerful', 'A wave of molten rock. Often burns.', {
    effects: [status('burn', 20)],
  }),
  move(T, 'pyre-burst', 'Pyre Burst', 6, 'special', 130, 90, 'powerful', 'Spends its whole fire at once. Sharply lowers its Special Attack.', {
    effects: [selfStages('spa', -2)],
  }),
  move(T, 'kiln-crash', 'Kiln Crash', 6, 'physical', 120, 100, 'powerful', 'Slams in white-hot and is scorched by the impact.', {
    tags: ['contact', 'recoil'],
    effects: [recoil(0.33)],
  }),
]);
