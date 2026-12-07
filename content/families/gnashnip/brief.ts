import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gnashnip'),
  version: 1,
  concept:
    'A hairy sun-spider of the dunes that hunts at a sprint, holding a huge pair of pincer jaws out in front like shears.',
  inspiration: [
    'sun-spiders (solifuges): huge chelicerae, leg-like pedipalps with sticky tips, a segmented abdomen',
    'sheep shears and tin snips',
    'desert sprinters that dash between patches of shade',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['Starwell dune sea', 'slot canyons', 'sun-clock pillar shade'],
  plan: 'arachnid',
  motion: 'Gnashnip breathes low and pounces; Gnashfang rears in threat and lunges',
  typeLogic:
    'Bug: an arachnid with a banded, segmented abdomen and paired jointed legs. The bug-green accent sits only on its eyes and the sticky pads of its pedipalps.',
  palette: { base: '#E0622A', second: '#3B2620', accent: '#7FBF3A', extra: '#F3E3C2' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'a banded segmented abdomen, paired jointed legs with dark joints, pincer jaws',
  },
  hook: 'a huge pair of pincer jaws held forward, umber-tipped with cream teeth; they cross like shears on the final',
  anchors: [
    'bright terracotta body with umber abdomen bands',
    'long leg-like pedipalps with green sticky tips',
    'a dark eye mound with two small bead eyes',
  ],
  eyes: 'two small bead eyes with green irises on a dark eye mound; keen lids on the final',
  stages: [
    {
      formId: formId('gnashnip'),
      name: 'Gnashnip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug'],
      change:
        'base: a hairy sun-spider with a plated head and dark eye mound, pincer jaws gaping forward and jointed legs with small bristle tufts arching high',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('gnashfang'),
      name: 'Gnashfang',
      stage: 2,
      from: formId('gnashnip'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change:
        'rears up in a threat pose with a front leg and both pedipalps raised; the jaws grow enormous and cross like shears (the new feature: the scissoring cross)',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Not a true spider: no spinnerets, no web, no fangs under the face; the jaws point forward.',
    'Not a scorpion: no tail, no stinger, no claws on the arms; the pedipalps are thin feelers.',
    'Archetypes avoided: a red-and-yellow web spider with a face on its back; a purple scorpion with a hooked tail.',
  ],
  nameNotes:
    'Slot sw-x2-08. Gnash (grinding jaws) + nip; gnash + fang. The stages share "Gnash", which reads as the jaws.',
  alternates: ['Gnashsnip', 'Shearnip'],
  lore: 'Caravan drivers say a Gnashnip can outrun a camel for the length of one dune, and then has to rest in its shadow.',
};
