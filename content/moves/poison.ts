/** Poison moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { cure, heal, MOVE_PROVENANCE, move, stages, status } from './_helpers';

const T = 'poison';

export const POISON_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'venom-prick', 'Venom Prick', 1, 'physical', 40, 100, 'basic', 'A small venomous prick. Often poisons.', {
    tags: ['contact'],
    effects: [status('poison', 30)],
  }),
  move(T, 'foul-mist', 'Foul Mist', 1, 'status', 0, 100, 'basic', 'A sour mist. Lowers the foe’s Special Defence.', {
    effects: [stages('spd', -1)],
    role: 'debuff',
  }),
  move(T, 'bile-spit', 'Bile Spit', 2, 'special', 50, 100, 'basic', 'Spits bitter bile. May poison.', {
    effects: [status('poison', 20)],
  }),
  move(T, 'gall-strike', 'Gall Strike', 2, 'physical', 55, 100, 'basic', 'A strike with a swollen, toxic limb. May poison.', {
    tags: ['contact'],
    effects: [status('poison', 10)],
  }),
  move(T, 'miasma-wave', 'Miasma Wave', 3, 'special', 70, 100, 'advanced', 'A rolling wave of foul air that reaches every foe. May poison.', {
    target: 'allFoes',
    effects: [status('poison', 10)],
  }),
  move(T, 'venom-dose', 'Venom Dose', 3, 'status', 0, 90, 'defensive', 'A measured dose of venom that worsens every turn.', {
    effects: [status('venom')],
    role: 'debuff',
    track: 'accuracy',
  }),
  move(T, 'corroding-claw', 'Corroding Claw', 4, 'physical', 85, 100, 'advanced', 'A claw that eats at armour. May lower the foe’s Defence.', {
    tags: ['contact'],
    effects: [stages('def', -1, 30)],
  }),
  move(T, 'blight-pulse', 'Blight Pulse', 4, 'special', 90, 100, 'advanced', 'A pulse of rot. May poison.', {
    effects: [status('poison', 20)],
  }),
  move(T, 'purge-draught', 'Purge Draught', 5, 'status', 0, null, 'defensive', 'Brews its own antidote. Cures its status and restores a quarter of maximum HP.', {
    target: 'self',
    tags: ['heal'],
    effects: [cure(), heal(0.25)],
    role: 'heal',
  }),
  move(T, 'rot-crush', 'Rot Crush', 5, 'physical', 100, 100, 'powerful', 'A crushing blow that leaves rot behind. Often poisons.', {
    tags: ['contact'],
    effects: [status('poison', 30)],
  }),
  move(T, 'venom-deluge', 'Venom Deluge', 6, 'special', 120, 85, 'powerful', 'Drowns the foe in venom. Often poisons.', {
    effects: [status('poison', 30)],
    track: 'accuracy',
  }),
  move(T, 'acid-maw', 'Acid Maw', 6, 'physical', 120, 90, 'powerful', 'A biting grip dripping with acid. May badly poison.', {
    tags: ['contact', 'bite'],
    effects: [status('venom', 20)],
    requires: ['jaws'],
    track: 'accuracy',
  }),
]);
