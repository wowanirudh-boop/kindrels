/** Ghost moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { critStage, drain, MOVE_PROVENANCE, move, recoil, selfStages, stages, staminaDrain, volatile } from './_helpers';

const T = 'ghost';

export const GHOST_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'spectral-tap', 'Spectral Tap', 1, 'physical', 40, 100, 'basic', 'A cold touch from nowhere.', {
    tags: ['contact'],
  }),
  move(T, 'eerie-whisper', 'Eerie Whisper', 1, 'status', 0, 100, 'basic', 'Whispers from behind. Lowers the foe’s Special Defence.', {
    tags: ['sound'],
    effects: [stages('spd', -1)],
    role: 'debuff',
  }),
  move(T, 'wisp-bolt', 'Wisp Bolt', 2, 'special', 55, 100, 'basic', 'Hurls a pale wisp.'),
  move(T, 'fade-out', 'Fade Out', 2, 'status', 0, null, 'basic', 'Grows faint and hard to see. Raises evasion.', {
    target: 'self',
    effects: [selfStages('evasion', 1)],
    role: 'defence',
  }),
  move(T, 'grave-grasp', 'Grave Grasp', 3, 'physical', 70, 100, 'advanced', 'Grabs from below. May hold the foe in place.', {
    tags: ['contact'],
    effects: [volatile('bound', 30)],
    requires: ['hands'],
  }),
  move(T, 'lingering-dread', 'Lingering Dread', 3, 'status', 0, 90, 'defensive', 'A dread that will not leave. Confuses the foe.', {
    effects: [volatile('confused')],
    role: 'control',
    track: 'accuracy',
  }),
  move(T, 'soul-siphon', 'Soul Siphon', 4, 'special', 80, 100, 'advanced', 'Draws at the foe’s spirit. Restores half the damage dealt.', {
    tags: ['drain'],
    effects: [drain(0.5)],
  }),
  move(T, 'wraith-raid', 'Wraith Raid', 4, 'physical', 85, 100, 'advanced', 'Passes through the foe’s guard. Lands critical hits more often.', {
    tags: ['contact'],
    effects: [critStage(1)],
  }),
  move(T, 'hollowing-gaze', 'Hollowing Gaze', 5, 'status', 0, 100, 'advanced', 'An empty stare that drains 30 of the foe’s stamina.', {
    effects: [staminaDrain(30)],
    role: 'debuff',
  }),
  move(T, 'phantom-surge', 'Phantom Surge', 5, 'special', 100, 95, 'powerful', 'A rush of restless spirits.'),
  move(T, 'wailing-tide', 'Wailing Tide', 6, 'special', 120, 90, 'powerful', 'A flood of wailing voices.', {
    tags: ['sound'],
    track: 'accuracy',
  }),
  move(T, 'spectre-crash', 'Spectre Crash', 6, 'physical', 120, 100, 'powerful', 'Crashes through the foe and comes out torn.', {
    tags: ['contact', 'recoil'],
    effects: [recoil(0.25)],
  }),
]);
