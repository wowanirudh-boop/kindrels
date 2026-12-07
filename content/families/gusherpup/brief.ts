import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gusherpup'),
  version: 1,
  concept:
    'A geyser seal of the hot springs where the lava fields meet the fog coast: blowhole vents along its back puff steam, one more vent and a taller plume each stage.',
  inspiration: [
    'elephant seal bulls and their inflatable proboscis',
    'hot-spring geysers and fumarole cones on a volcanic shore',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['hot springs where the lava fields meet the fog coast', 'the fog coast'],
  plan: 'pinniped',
  motion: 'breathe idle with the steam puffs swelling; slam attack (belly-flop onto the foe)',
  typeLogic:
    'Fire: the seal’s blubber is heated by the springs it basks in, and its vents run hot. Water: a sea mammal of the fog coast; the steam is boiled sea water.',
  palette: { base: '#4E7C8A', second: '#F0E4CC', accent: '#EC7434', extra: '#F7FAFB' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'ember-orange cone vents with teardrop steam plumes',
    water: 'flippers, fanned hind flippers and a long curved body',
  },
  hook: 'ember-rimmed blowhole vents along the back puffing steam; more vents and a taller plume each stage',
  anchors: [
    'slate-teal glossy hide with a cream belly and muzzle',
    'fanned hind flippers and clawed fore flippers',
    'wide eyes with ember irises',
  ],
  eyes: 'wide, two, ember-orange irises, near the front of a round head; the bull’s turn stern',
  stages: [
    {
      formId: formId('gusherpup'),
      name: 'Gusherpup',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire', 'water'],
      change:
        'base: a plump pup lying flat on its belly, round head resting low and forward, two small steaming vents',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('gushspout'),
      name: 'Gushspout',
      stage: 2,
      from: formId('gusherpup'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'water'],
      change:
        'sits bolt upright on long straight fore flippers with the hind flippers tucked under, muzzle up; three vents climb its back',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('geyserbull'),
      name: 'Geyserbull',
      stage: 3,
      from: formId('gushspout'),
      cls: 'l',
      scale: 1,
      types: ['fire', 'water'],
      change:
        'a massive bull that rears its front half high off a long heavy rear on the ground, chest shield folded; adds an inflated proboscis drooping over the open mouth that vents a tall geyser plume; four vents in all',
      anatomy: ['fins', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Narwee/Spirewhal (sea mammal, blue body); keep the seal posture, flippers and vents, no tusk or fluke.',
    'Archetypes avoided: a ball-nosed circus seal; a white horned sea lion; a whale spouting from a head blowhole.',
    'The steam always rises from orange cones on the back, never from a head blowhole.',
  ],
  nameNotes:
    'Slot sw-x3-01. Gey (geyser) + pup; gey + spout; geyser + bull (an elephant-seal male). Shared sound: the "gey" root.',
  alternates: ['Ventseal', 'Steampup'],
  lore: 'Fog-coast fishers read the weather from Geyserbull plumes: a straight column means a calm sea.',
};
