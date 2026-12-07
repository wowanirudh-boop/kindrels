import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('charlug'),
  version: 1,
  concept:
    'A charcoal-burner hog: a sooty grey pig whose spine bristles glow like embers, growing into a tusked boar with a smouldering mane.',
  inspiration: [
    'wild boar and its stiff dorsal bristle crest',
    'charcoal kilns smouldering under turf, glowing along the seams',
    'village pigs that root through the ash of burnt fields',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 8,
    regions: [
      'tidewater',
      'terrace',
      'starwell',
      'fjord',
      'canopy',
      'sky-shelf',
      'iron-capital',
      'first-wilds',
    ],
  },
  habitats: ['charcoal clearings at forest edges', 'kiln yards of stilt towns', 'burnt stubble fields'],
  plan: 'ungulate',
  motion: 'breathe idle with a slow ember flicker in the crest; lunge attack (Chartusk and Croptusk slam)',
  typeLogic:
    'Normal: a plain, round-bodied farm and forest hog. Fire: only the bristle ridge burns, as flame tips glowing from a pale core; the rest of the animal is sooty grey.',
  palette: { base: '#5E595D', second: '#D6AFA4', accent: '#F07A2A', extra: '#F7D98A' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain round barrel body and soft wedge snout',
    fire: 'teardrop flame tips with pale cores along the spine',
    grass: 'upright rice-blade leaves and drooping grain heads along the spine',
  },
  hook: 'a ridge of ember bristles along the spine, flame-tipped, longer and more numerous each stage',
  anchors: [
    'sooty grey barrel body on short hoofed legs',
    'pink-grey snout disc with a pale under-jaw line',
    'pointed ears tipped forward and a curly tail',
  ],
  eyes: 'round, two, ember iris, small and set high behind the snout; no brows',
  stages: [
    {
      formId: formId('charlug'),
      name: 'Charlug',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal', 'fire'],
      change: 'base: a round piglet with a big head, stubby legs and three ember bristle tufts',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('charsnout'),
      name: 'Charsnout',
      stage: 2,
      from: formId('charlug'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'fire'],
      change:
        'longer legs and a long rooting snout; the ridge runs from the nape to mid-back with five flames',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('chartusk'),
      name: 'Chartusk',
      stage: 3,
      from: formId('charsnout'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'fire'],
      change:
        'a heavy boar with a high shoulder hump and the head carried low; adds upcurved tusks; the ridge becomes a smouldering mane over the hump',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('croptusk'),
      name: 'Croptusk',
      stage: 3,
      from: formId('charsnout'),
      cls: 'l',
      scale: 1,
      types: ['grass'],
      change:
        'the same heavy boar build with tusks, but the ember bristles have sprouted into green rice blades and drooping grain heads, and its legs are caked in paddy mud',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
      branchNote:
        'Regional branch: a Charsnout that wallows in the flooded Tidewater rice paddies at planting time grows rice instead of embers.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other hoofed and pig-like forms (the pilot yak line); keep the flame ridge as the only fire cue and the round barrel body.',
    'Archetypes avoided: a fiery bull or horse with a burning mane; a fire pig with a flame belly and a beard; a woolly ice boar.',
    'Flames stand on the spine only, never on the head, tail or legs, so it never reads as a creature on fire.',
  ],
  nameNotes:
    'Char (charcoal) + lug; char + snout; char + tusk. Branch: crop + tusk. Shared sound: "char", with "-tusk" for both finals.',
  alternates: ['Kilnhog', 'Embersow'],
  lore: 'Charcoal burners leave a Charlug to sleep on a kiln overnight; by dawn the charcoal is done and the hog is warm.',
};
