import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gnashnip'),
  version: 2,
  concept:
    'A hairy sun-spider of the dunes that hunts at a sprint: a big domed head with a huge two-part jaw thrust forward, leg-like palps raised ahead with pale sticky pads, and eight long legs fanned out from one thorax.',
  inspiration: [
    'sun-spiders (solifuges): huge two-part chelicerae, leg-like pedipalps with adhesive tips held up while running, a hairy segmented abdomen',
    'sheep shears and tin snips',
    'desert sprinters that dash between patches of shade',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['Starwell dune sea', 'slot canyons', 'sun-clock pillar shade'],
  plan: 'arachnid',
  motion: 'Gnashnip breathes low and pounces; Gnashfang rears in threat and lunges jaws first',
  typeLogic:
    'Bug: an arachnid with a banded, segmented hairy abdomen and paired jointed legs. The pale lime accent sits only on the sticky pads of its palps.',
  palette: { base: '#E0622A', second: '#3B2620', accent: '#C6E070', extra: '#F3E3C2' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'a banded segmented abdomen, paired jointed legs with dark joints, pincer jaws',
  },
  hook: 'a huge two-part jaw thrust forward from the head, umber fingers with cream teeth; on the final the jaws gape and cross like shears',
  anchors: [
    'bright terracotta body with umber abdomen bands',
    'a big domed head with a dark eye mound and two forward jaws with umber fingers',
    'long leg-like palps raised ahead with pale lime pads',
    'eight long legs fanned out from one thorax, with cream bands',
  ],
  eyes: 'two bead eyes on a dark eye mound atop the head; keen on the final',
  stages: [
    {
      formId: formId('gnashnip'),
      name: 'Gnashnip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug'],
      change:
        'base: a low sprint, legs fanned wide from one thorax, the big jaw thrust forward and both palps raised ahead',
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
        'rears the front half high on its hind legs, palps flung up and a front leg lifted; the jaws grow enormous, gape wide and cross like shears (posture change)',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Not a true spider: no spinnerets, no web, no fangs under the face; the jaws point forward.',
    'Not a scorpion: no tail, no stinger, no claws on the arms; the pedipalps are leg-like feelers with pads.',
    'Archetypes avoided: a red-and-yellow web spider with a face on its back; a purple scorpion with a hooked tail.',
  ],
  nameNotes:
    'Slot sw-x2-08. Gnash (grinding jaws) + nip; gnash + fang. The stages share "Gnash", which reads as the jaws.',
  alternates: ['Gnashsnip', 'Shearnip'],
  lore: 'Caravan drivers say a Gnashnip can outrun a camel for the length of one dune, and then has to rest in its shadow.',
};
