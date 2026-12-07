import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('charlug'),
  version: 2,
  concept:
    'A charcoal-burner hog: a sooty grey pig whose stiff spine bristles glow at the tips like embers, growing into a tusked boar that charges head-down behind ember-lit tusks.',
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
  motion: 'breathe idle with a slow ember flicker in the bristle tips; lunge attack (Chartusk and Croptusk slam)',
  typeLogic:
    'Normal: a plain, round-bodied farm and forest hog. Fire: no flames, only heat: the tips of its stiff dark bristles glow like coals and, on the adult, the tusk tips are ember-lit; the rest of the animal is sooty grey.',
  palette: { base: '#5E595D', second: '#D6AFA4', accent: '#F07A2A', extra: '#F7D98A' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain round barrel body and soft wedge snout',
    fire: 'stiff dark bristles along the spine with glowing ember-orange tips, and ember-lit tusk tips on the adult',
    grass: 'upright rice-blade leaves and drooping grain heads along the spine, in the accent slot only',
  },
  hook: 'a ridge of stiff dark bristles with ember-glowing tips along the spine, longer and more numerous each stage',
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
      change: 'base: a round piglet standing square, with a big head, stubby legs and a short tuft of ember-tipped bristles on the nape',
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
        'a lanky young boar on longer legs, head down rooting with a long snout; the ember-tipped bristle ridge runs from the nape to mid-back',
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
        'a heavy boar charging head-down, legs at full stretch and tail straight up, with a high shoulder hump under a mane of ember-tipped bristles; adds long upcurved tusks with ember-lit tips',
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
        'the same sooty boar with tusks, sitting back on its haunches in the paddy with its head raised to sniff the wind; the ember bristles have sprouted into green rice blades and drooping grain heads, and its legs are caked in paddy mud',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
      branchNote:
        'Regional branch: a Charsnout that wallows in the flooded Tidewater rice paddies at planting time grows rice instead of embers.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other hoofed and pig-like forms (the pilot yak line, Boilcalf, Tuffcub); keep the ember-tipped bristles as the fire cue, no flames, and the round barrel body.',
    'Archetypes avoided: a fiery bull or horse with a burning mane; a fire pig with a flame belly and a beard, or a dark pig with a flame crest on its back (so no flames at all: only glowing bristle tips and ember-lit tusks); a woolly ice boar.',
    'The glow sits at the bristle and tusk tips only, never on the head, tail or legs, so it never reads as a creature on fire.',
  ],
  nameNotes:
    'Char (charcoal) + lug; char + snout; char + tusk. Branch: crop + tusk. Shared sound: "char", with "-tusk" for both finals.',
  alternates: ['Kilnhog', 'Embersow'],
  lore: 'Charcoal burners leave a Charlug to sleep on a kiln overnight; by dawn the charcoal is done and the hog is warm.',
};
