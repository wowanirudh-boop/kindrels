import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('croakbrawl'),
  version: 1,
  concept:
    'An upright cane-toad wrestler of the lantern-barge docks: a squat warty olive body on bent webbed legs, huge wedge forearms ending in knuckled fists, a wide jaw, and swollen violet poison glands behind the eyes and on the shoulders that bead with venom when it squares up.',
  inspiration: [
    'the cane toad: warty olive hide, bony brow ridges and big parotoid venom glands behind the eyes',
    'dockside wrestlers and stevedores with heavy forearms and a low, wide stance',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 2, regions: ['tidewater', 'iron-capital'] },
  habitats: [
    'the floating lantern-barge market',
    'dock pilings and mooring posts',
    'canal locks of the iron capital',
  ],
  plan: 'biped',
  motion: 'sway idle, rocking from foot to foot with the fists up; strike attack',
  typeLogic:
    'Poison: swollen violet gland bulbs behind the eyes and on the shoulders, beading with drips. Fighting: wedge-shaped (trapezoid) forearms, big knuckled fists and a wide, low stance.',
  palette: { base: '#6E7F3A', second: '#E6DCA6', accent: '#8A4FC2', extra: '#46521F' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'swollen round gland bulbs with hanging venom drips',
    fighting: 'trapezoid forearms widening to big knuckled fists, wide planted feet',
  },
  hook: 'huge wedge forearms ending in knuckled fists, with swollen violet venom glands behind the eyes',
  anchors: [
    'swollen violet parotoid glands behind the eyes and smaller ones on the shoulders, beading with drips',
    'warty moss-olive hide with a cream belly and chin',
    'a very wide jaw under bony brow ridges',
  ],
  eyes: 'stern (bony brow ridge as the lid), two, high on the head, with a pale gold iris',
  stages: [
    {
      formId: formId('croakbrawl'),
      name: 'Croakbrawl',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['poison', 'fighting'],
      change:
        'single stage: a squat upright toad in a wrestler’s stance, one fist forward and one raised in guard',
      anatomy: ['hands', 'legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the scaled boxer (Platefist) and the reef boxer shrimp (Clackfist); Croakbrawl is a soft warty amphibian with violet glands, no scales or shell.',
    'Archetypes avoided: a blue frog with a plant bulb on its back; a blue-black boxing frog with a red throat sac; a purple sludge. No throat sac, no plants, and the venom stays in round glands and small drips.',
    'The fists are its own hands with knuckle seams, never gloves or wraps.',
  ],
  nameNotes: 'Croak + brawl. Single-stage form shared with the iron capital docks.',
  alternates: ['Toadgrapple', 'Wartbrawn'],
  lore: 'Barge hands settle disputes by whose Croakbrawl blinks first; nobody touches the loser’s shoulders for a day.',
};
