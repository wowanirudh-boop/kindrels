import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('moonwisp'),
  version: 1,
  concept:
    'A colossal spectral tarsier that leaps between the ruin pillars by moonlight: enormous moon eyes ringed in glow, bat-like ears, long fingers with disc pads, and lower legs and tail that fade into mist tatters.',
  inspiration: [
    'tarsiers (huge eyes, bat-like ears, long fingers with disc pads, long folded hind legs, a long thin tufted tail)',
    'moon halos and the mist that rises off the canopy at night',
    'will-o-the-wisp lights seen between ruined pillars',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['the ruin pillars of the step-pyramid plaza at night', 'the canopy crown under a full moon'],
  plan: 'hopper',
  motion:
    'hovers mid-leap with long legs folded and fingers spread, trailing mist; pounces in one silent leap',
  typeLogic:
    'Ghost: its lower legs and tail dissolve into pale mist tatters, it hovers instead of standing, and its moon eyes glow in the dark.',
  palette: { base: '#A9B4E0', second: '#EEF0FB', accent: '#FFE28A', extra: '#4B4A8E' },
  typeCueSlot: 'second',
  shapeCues: {
    ghost:
      'pale mist tatters instead of feet and a tail tip, a hovering crouch, and two huge glowing moon eyes',
  },
  hook: 'twin enormous glowing moon eyes in a huge round moon-white face under giant ears',
  anchors: [
    'pale periwinkle fur with a moon-white face disc',
    'large bat-like ears with indigo insides',
    'long fingers ending in round disc pads',
    'a long thin tail ending in a wisp',
  ],
  eyes: 'huge glowing moon eyes: dark orbs with a gold glowing core, set in a round moon-white face disc',
  stages: [
    {
      formId: formId('moonfleck'),
      name: 'Moonfleck',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['ghost'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'hands', 'tail', 'floating'],
    },
    {
      formId: formId('wanelight'),
      name: 'Wanelight',
      stage: 2,
      from: formId('moonfleck'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Moonwisp',
      anatomy: ['legs', 'jaws', 'hands', 'tail', 'floating'],
    },
    {
      formId: formId('moonwisp'),
      name: 'Moonwisp',
      stage: 3,
      from: formId('wanelight'),
      cls: 'l',
      scale: 1,
      types: ['ghost'],
      change:
        'single legendary form: an upright furred tarsier with moon eyes, hovering on mist-tattered legs',
      anatomy: ['legs', 'jaws', 'hands', 'tail', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Nearest P09 form: Mizzlet (a frog on the same plan): Moonwisp is furred, upright and big-eared, with fingers and a tail.',
    'Nearest roster forms: Echolet (round bat with huge ears): Moonwisp has a slim upright body, long folded legs, finger pads and a long tail.',
    'Archetypes avoided: a sheet-shaped ghost, a purple gas-cloud ghost with a grin, a big-eyed electric mouse, a psychic owl.',
  ],
  nameNotes: 'Moon (its eyes and hour) + wisp (its mist). 8 letters.',
  alternates: ['Moonleap', 'Mistarsi', 'Moongaze'],
  lore: 'Pillar-keepers leave the plaza lamps unlit on full-moon nights so Moonwisp can find its way between the pillars by its own eyes.',
};
