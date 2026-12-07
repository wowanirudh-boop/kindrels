/** Fighting moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { heal, MOVE_PROVENANCE, move, restoreStamina, selfStages, stages } from './_helpers';

const T = 'fighting';

export const FIGHTING_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'snap-jab', 'Snap Jab', 1, 'physical', 40, 100, 'basic', 'A short, fast jab.', {
    tags: ['contact'],
  }),
  move(T, 'battle-cry', 'Battle Cry', 1, 'status', 0, null, 'basic', 'A cry that fires it up. Raises Attack.', {
    target: 'self',
    tags: ['sound'],
    effects: [selfStages('atk', 1)],
  }),
  move(T, 'sweep-kick', 'Sweep Kick', 2, 'physical', 55, 100, 'basic', 'A low kick at the legs. May lower the foe’s Speed.', {
    tags: ['contact'],
    effects: [stages('spe', -1, 30)],
  }),
  move(T, 'inner-force', 'Inner Force', 2, 'special', 50, 100, 'basic', 'Pushes out a wave of focused will.'),
  move(T, 'iron-stance', 'Iron Stance', 3, 'status', 0, null, 'defensive', 'Sets a solid stance. Raises Attack and Defence.', {
    target: 'self',
    effects: [selfStages('atk', 1), selfStages('def', 1)],
  }),
  move(T, 'rising-knee', 'Rising Knee', 3, 'physical', 75, 100, 'advanced', 'Springs up with a knee to the chin.', {
    tags: ['contact'],
  }),
  move(T, 'guard-breaker', 'Guard Breaker', 4, 'physical', 80, 100, 'advanced', 'A blow aimed at the guard. May lower the foe’s Defence.', {
    tags: ['contact'],
    effects: [stages('def', -1, 30)],
  }),
  move(T, 'grapple-throw', 'Grapple Throw', 4, 'physical', 90, 100, 'advanced', 'Waits for the foe to commit, then throws it. Moves last.', {
    priority: -1,
    tags: ['contact'],
    requires: ['hands'],
    role: 'counter',
  }),
  move(T, 'second-wind', 'Second Wind', 5, 'status', 0, null, 'defensive', 'Gets its breath back. Restores half of maximum HP and 20 stamina.', {
    target: 'self',
    tags: ['heal'],
    effects: [heal(0.5), restoreStamina(20)],
    role: 'heal',
    track: 'stamina',
  }),
  move(T, 'mountain-breaker', 'Mountain Breaker', 5, 'physical', 100, 90, 'powerful', 'A blow meant to split stone.', {
    tags: ['contact'],
    track: 'accuracy',
  }),
  move(T, 'vanguard-smash', 'Vanguard Smash', 6, 'physical', 120, 100, 'powerful', 'Commits everything to the attack. Lowers its Defence and Special Defence.', {
    tags: ['contact'],
    effects: [selfStages('def', -1), selfStages('spd', -1)],
  }),
  move(T, 'spirit-cannon', 'Spirit Cannon', 6, 'special', 120, 80, 'powerful', 'Fires a sphere of fighting spirit. Hard to aim.', {
    track: 'accuracy',
  }),
]);
