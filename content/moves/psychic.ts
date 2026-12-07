/** Psychic moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { cure, heal, MOVE_PROVENANCE, move, selfStages, stages, terrain, volatile } from './_helpers';

const T = 'psychic';

export const PSYCHIC_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'mind-prod', 'Mind Prod', 1, 'special', 40, 100, 'basic', 'A small mental nudge that stings.'),
  move(T, 'dim-thoughts', 'Dim Thoughts', 1, 'status', 0, 100, 'basic', 'Clouds the foe’s mind. Lowers its Special Attack.', {
    effects: [stages('spa', -1)],
    role: 'debuff',
  }),
  move(T, 'thought-lance', 'Thought Lance', 2, 'special', 55, 100, 'basic', 'A sharp thought pushed into the foe. May confuse.', {
    effects: [volatile('confused', 10)],
  }),
  move(T, 'read-intent', 'Read Intent', 2, 'status', 0, null, 'basic', 'Reads the foe’s next move. Raises evasion.', {
    target: 'self',
    effects: [selfStages('evasion', 1)],
    role: 'defence',
  }),
  move(T, 'kinetic-shove', 'Kinetic Shove', 3, 'physical', 70, 100, 'advanced', 'Shoves the foe with an unseen force.'),
  move(T, 'calm-focus', 'Calm Focus', 3, 'status', 0, null, 'defensive', 'Settles its mind. Raises Special Attack and Special Defence.', {
    target: 'self',
    effects: [selfStages('spa', 1), selfStages('spd', 1)],
  }),
  move(T, 'mind-spike', 'Mind Spike', 4, 'special', 90, 100, 'advanced', 'Drives a spike of thought. May lower the foe’s Special Defence.', {
    effects: [stages('spd', -1, 20)],
  }),
  move(T, 'mindfield-weave', 'Mindfield Weave', 4, 'status', 0, null, 'advanced', 'Weaves a field of thought over the ground for five turns.', {
    target: 'field',
    tags: ['terrain'],
    effects: [terrain('mindfield')],
    role: 'element',
  }),
  move(T, 'clear-mind', 'Clear Mind', 5, 'status', 0, null, 'defensive', 'Clears everything away. Restores half of maximum HP and cures its status.', {
    target: 'self',
    tags: ['heal'],
    effects: [heal(0.5), cure()],
    role: 'heal',
  }),
  move(T, 'telekinetic-slam', 'Telekinetic Slam', 5, 'physical', 100, 90, 'powerful', 'Lifts the foe and slams it down.', {
    track: 'accuracy',
  }),
  move(T, 'mind-tempest', 'Mind Tempest', 6, 'special', 130, 90, 'powerful', 'Unleashes a storm of thought. Sharply lowers its Special Attack.', {
    effects: [selfStages('spa', -2)],
  }),
  move(T, 'neural-tide', 'Neural Tide', 6, 'special', 110, 100, 'powerful', 'A tide of thought that floods every foe. May confuse.', {
    target: 'allFoes',
    effects: [volatile('confused', 20)],
  }),
]);
