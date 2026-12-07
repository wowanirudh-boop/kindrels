/** Dark moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { critStage, MOVE_PROVENANCE, move, selfStages, stages, volatile } from './_helpers';

const T = 'dark';

export const DARK_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'sly-nip', 'Sly Nip', 1, 'physical', 40, 100, 'basic', 'A nip when the foe is not looking.', {
    tags: ['contact', 'bite'],
  }),
  move(T, 'sneer', 'Sneer', 1, 'status', 0, 100, 'basic', 'A contemptuous look. Lowers the foe’s Special Attack.', {
    effects: [stages('spa', -1)],
    role: 'debuff',
  }),
  move(T, 'shade-swipe', 'Shade Swipe', 2, 'physical', 55, 100, 'basic', 'A swipe from the shadows. Lands critical hits more often.', {
    tags: ['contact'],
    effects: [critStage(1)],
  }),
  move(T, 'cheap-shot', 'Cheap Shot', 2, 'physical', 40, 100, 'basic', 'A dirty hit that almost always goes first.', {
    priority: 1,
    tags: ['contact', 'priority'],
  }),
  move(T, 'gloom-pulse', 'Gloom Pulse', 3, 'special', 75, 100, 'advanced', 'A pulse of dread. May make the foe flinch.', {
    effects: [volatile('flinch', 20)],
  }),
  move(T, 'goad', 'Goad', 3, 'status', 0, 100, 'defensive', 'Needles the foe until it can only attack.', {
    effects: [volatile('provoked')],
    role: 'control',
  }),
  move(T, 'ambush-maul', 'Ambush Maul', 4, 'physical', 85, 100, 'advanced', 'Leaps from cover with claws out. Lands critical hits more often.', {
    tags: ['contact'],
    effects: [critStage(1)],
    requires: ['claws'],
  }),
  move(T, 'umbral-wave', 'Umbral Wave', 4, 'special', 90, 100, 'advanced', 'A wave of deep shadow. May lower the foe’s Special Defence.', {
    effects: [stages('spd', -1, 20)],
  }),
  move(T, 'dark-scheme', 'Dark Scheme', 5, 'status', 0, null, 'advanced', 'Plots something nasty. Sharply raises Special Attack.', {
    target: 'self',
    effects: [selfStages('spa', 2)],
  }),
  move(T, 'eclipse-rend', 'Eclipse Rend', 5, 'physical', 100, 100, 'powerful', 'Tears at the foe as the light goes out.', {
    tags: ['contact'],
  }),
  move(T, 'midnight-requiem', 'Midnight Requiem', 6, 'special', 120, 90, 'powerful', 'A dirge sung in the dark.', {
    tags: ['sound'],
    track: 'accuracy',
  }),
  move(T, 'grim-reckoning', 'Grim Reckoning', 6, 'physical', 120, 90, 'powerful', 'Settles every score in one blow.', {
    tags: ['contact'],
    track: 'accuracy',
  }),
]);
