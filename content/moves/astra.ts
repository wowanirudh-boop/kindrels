/** Astra moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { MOVE_PROVENANCE, move, selfStages, stages, weather } from './_helpers';

const T = 'astra';

export const ASTRA_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'stardust-flick', 'Stardust Flick', 1, 'special', 40, 100, 'basic', 'Flicks a pinch of glittering dust.'),
  move(T, 'orbit-shift', 'Orbit Shift', 1, 'status', 0, null, 'basic', 'Slips into a new orbit. Raises evasion.', {
    target: 'self',
    effects: [selfStages('evasion', 1)],
    role: 'defence',
  }),
  move(T, 'starshard-toss', 'Starshard Toss', 2, 'physical', 55, 100, 'basic', 'Throws a shard of fallen star.'),
  move(T, 'gravity-tug', 'Gravity Tug', 2, 'special', 50, 100, 'basic', 'Bends the pull on the foe. May lower its Speed.', {
    effects: [stages('spe', -1, 20)],
  }),
  move(T, 'star-alignment', 'Star Alignment', 3, 'status', 0, null, 'defensive', 'Lines itself up with the stars. Raises Special Attack and Special Defence.', {
    target: 'self',
    effects: [selfStages('spa', 1), selfStages('spd', 1)],
  }),
  move(T, 'ecliptic-swing', 'Ecliptic Swing', 3, 'physical', 75, 100, 'advanced', 'Swings round like a body on its path.', {
    tags: ['contact'],
  }),
  move(T, 'nebula-ray', 'Nebula Ray', 4, 'special', 90, 100, 'advanced', 'A soft, many-coloured beam.', {
    tags: ['beam'],
  }),
  move(T, 'bolide-crash', 'Bolide Crash', 4, 'physical', 85, 100, 'advanced', 'Comes down burning like a bright bolide.', {
    tags: ['contact'],
  }),
  move(T, 'starfall-rite', 'Starfall Rite', 5, 'status', 0, null, 'advanced', 'Brings down a shower of stars for five turns.', {
    target: 'field',
    tags: ['weather'],
    effects: [weather('starfall')],
    role: 'element',
  }),
  move(T, 'pulsar-burst', 'Pulsar Burst', 5, 'special', 100, 95, 'powerful', 'Beats out light in rapid pulses.'),
  move(T, 'nova-collapse', 'Nova Collapse', 6, 'special', 130, 90, 'powerful', 'Burns bright and collapses. Sharply lowers its Special Attack.', {
    effects: [selfStages('spa', -2)],
  }),
  move(T, 'singularity-crush', 'Singularity Crush', 6, 'physical', 120, 90, 'powerful', 'Crushes the foe toward a single point.', {
    tags: ['contact'],
    track: 'accuracy',
  }),
]);
