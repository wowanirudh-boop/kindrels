/** Grass moves (track T9). Learn tiers I–VI, two moves per tier. */
import { defineContent } from '../_lib';
import { drain, MOVE_PROVENANCE, move, recoil, selfStages, stages, status, terrain } from './_helpers';

const T = 'grass';

export const GRASS_MOVES = defineContent('move', MOVE_PROVENANCE, [
  move(T, 'thorn-flick', 'Thorn Flick', 1, 'physical', 40, 100, 'basic', 'Flicks a sharp thorn at the foe.'),
  move(T, 'sticky-sap', 'Sticky Sap', 1, 'status', 0, 100, 'basic', 'Smears clinging sap. Lowers the foe’s Speed.', {
    effects: [stages('spe', -1)],
    role: 'control',
  }),
  move(T, 'leaf-dart', 'Leaf Dart', 2, 'special', 50, 100, 'basic', 'Throws a stiff leaf edge-first.'),
  move(T, 'sap-sip', 'Sap Sip', 2, 'special', 40, 100, 'basic', 'Draws out the foe’s strength. Restores half the damage dealt.', {
    tags: ['drain'],
    effects: [drain(0.5)],
  }),
  move(T, 'bramble-swipe', 'Bramble Swipe', 3, 'physical', 75, 100, 'advanced', 'Rakes with thorny claws.', {
    tags: ['contact'],
    requires: ['claws'],
  }),
  move(T, 'drowsy-pollen', 'Drowsy Pollen', 3, 'status', 0, 75, 'defensive', 'A cloud of heavy pollen that puts the foe to sleep.', {
    tags: ['powder'],
    effects: [status('sleep')],
    role: 'control',
    track: 'accuracy',
  }),
  move(T, 'timber-fall', 'Timber Fall', 4, 'physical', 85, 100, 'advanced', 'Topples onto the foe like a felled trunk.', {
    tags: ['contact'],
  }),
  move(T, 'canopy-beam', 'Canopy Beam', 4, 'special', 90, 100, 'advanced', 'Gathers green light and fires it.', {
    tags: ['beam'],
  }),
  move(T, 'wildwood-rite', 'Wildwood Rite', 5, 'status', 0, null, 'advanced', 'Makes the ground overgrown for five turns.', {
    target: 'field',
    tags: ['terrain'],
    effects: [terrain('overgrowth')],
    role: 'element',
  }),
  move(T, 'verdant-siphon', 'Verdant Siphon', 5, 'special', 90, 100, 'powerful', 'A deep draw of life. Restores half the damage dealt.', {
    tags: ['drain'],
    effects: [drain(0.5)],
  }),
  move(T, 'forest-fury', 'Forest Fury', 6, 'special', 130, 90, 'powerful', 'The whole forest lashes out. Sharply lowers its Special Attack.', {
    effects: [selfStages('spa', -2)],
  }),
  move(T, 'ironbark-ram', 'Ironbark Ram', 6, 'physical', 120, 100, 'powerful', 'A ram as hard as old bark, which jars the user.', {
    tags: ['contact', 'recoil'],
    effects: [recoil(0.25)],
  }),
]);
