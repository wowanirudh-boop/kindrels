/** Water moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { critStage, cure, heal, MOVE_PROVENANCE, move, stages, volatile, weather } from './_helpers';

const T = 'water';

export const WATER_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'spray-shot', 'Spray Shot', 1, 'special', 40, 100, 'basic', 'A quick squirt of water.'),
  move(T, 'tide-pull', 'Tide Pull', 1, 'status', 0, 100, 'basic', 'Drags at the foe like a receding tide. Lowers its Speed.', {
    effects: [stages('spe', -1)],
    role: 'control',
  }),
  move(T, 'current-ram', 'Current Ram', 2, 'physical', 50, 100, 'basic', 'Rides a current straight into the foe.', {
    tags: ['contact'],
  }),
  move(T, 'undertow', 'Undertow', 2, 'special', 55, 100, 'basic', 'A pull from below. May lower the foe’s Speed.', {
    effects: [stages('spe', -1, 20)],
  }),
  move(T, 'breaker-slam', 'Breaker Slam', 3, 'physical', 75, 100, 'advanced', 'Crashes down like a breaking wave.', {
    tags: ['contact'],
  }),
  move(T, 'rain-chant', 'Rain Chant', 3, 'status', 0, null, 'advanced', 'Sings down rain for five turns.', {
    target: 'field',
    tags: ['weather'],
    effects: [weather('rain')],
    role: 'element',
  }),
  move(T, 'fin-blade', 'Fin Blade', 4, 'physical', 85, 100, 'advanced', 'Slices with a stiffened fin. Lands critical hits more often.', {
    tags: ['contact'],
    effects: [critStage(1)],
    requires: ['fins'],
  }),
  move(T, 'deluge-beam', 'Deluge Beam', 4, 'special', 90, 100, 'advanced', 'A pressurised beam of water.', {
    tags: ['beam'],
  }),
  move(T, 'tidal-mend', 'Tidal Mend', 5, 'status', 0, null, 'defensive', 'Washes itself clean. Restores half of maximum HP and cures its status.', {
    target: 'self',
    tags: ['heal'],
    effects: [heal(0.5), cure()],
    role: 'heal',
  }),
  move(T, 'riptide-rush', 'Riptide Rush', 5, 'physical', 100, 100, 'powerful', 'A fast, heavy charge on a rip current.', {
    tags: ['contact'],
  }),
  move(T, 'abyss-geyser', 'Abyss Geyser', 6, 'special', 120, 85, 'powerful', 'Water from the deep bursts up beneath the foe.', {
    track: 'accuracy',
  }),
  move(T, 'maelstrom-crush', 'Maelstrom Crush', 6, 'physical', 120, 90, 'powerful', 'Drags the foe into a whirling crush. May hold it in place.', {
    tags: ['contact'],
    effects: [volatile('bound', 30)],
    track: 'accuracy',
  }),
]);
