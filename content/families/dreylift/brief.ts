import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dreylift'),
  version: 1,
  concept:
    'A cloud-forest giant flying squirrel that rides the mist between terrace trees on a furred gliding membrane; it grows into a broad glider whose membrane is edged in pale cloud-white fur.',
  inspiration: [
    'giant flying squirrels (rufous fur, a patagium from wrist to ankle with a cartilage wrist spur, a flat rudder tail, big night eyes)',
    'cloud-forest mist rolling over terraced valleys',
    'kites and sail cloth catching the wind',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['cloud forest above the terraces', 'tall trees on terrace edges'],
  plan: 'chiropter',
  motion: 'Dreylift breathes and pounces from a crouch; Dreysail hovers in a steady glide and swoops',
  typeLogic:
    'Air: it lives on the updrafts of the valley, steering long glides with its membrane and flat tail; the swept crescent of the spread membrane and its cloud-white fur edge carry the type.',
  palette: { base: '#C65A3A', second: '#F3E3CF', accent: '#EEF4F8', extra: '#3B2622' },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'a swept, crescent-edged gliding membrane spread between the limbs, rimmed with cloud-white fur on Dreysail',
  },
  hook: 'a furred gliding membrane stretched from wrist to ankle, braced by a pale wrist spur',
  anchors: [
    'rufous fur with a cream belly and muzzle',
    'big dark round eyes and short rounded ears',
    'a flat, bushy rudder tail',
  ],
  eyes: 'round, two, large and dark (a night glider); a cream muzzle with a dark nose and two pale incisors',
  stages: [
    {
      formId: formId('dreylift'),
      name: 'Dreylift',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['air'],
      change:
        'base: a young flying squirrel crouched on the ground, head up, forepaws gripping forward and flat tail out behind; the membrane hangs folded along its flank with the pale wrist spur showing',
      anatomy: ['wings', 'jaws', 'legs', 'tail', 'claws'],
    },
    {
      formId: formId('dreyglide'),
      name: 'Dreyglide',
      stage: 2,
      from: formId('dreylift'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change: 'A developing crest and the emerging markings of Dreysail',
      anatomy: ['wings', 'jaws', 'legs', 'tail', 'claws'],
    },
    {
      formId: formId('dreysail'),
      name: 'Dreysail',
      stage: 3,
      from: formId('dreyglide'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change:
        'a large glider in full flight, four limbs spread; the wider membrane is edged in pale cloud-white fur',
      anatomy: ['wings', 'jaws', 'tail', 'claws', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet and its line (membrane wings on a round furred body). Keep this a squirrel: four furred limbs joined by the membrane, no finger struts, a squirrel head with incisors and a flat rudder tail.',
    'Archetypes avoided: a bat with finger-strutted wings; a sugar-glider pet with an electric cheek; a flying squirrel with a scarf or goggles. No worn items.',
  ],
  nameNotes: 'Drey (a squirrel nest) + lift; drey + sail. Shared morpheme: "drey".',
  alternates: ['Mistglider', 'Dreykite'],
  lore: 'Terrace children say the mist on the high fields is a Dreysail resting on the air.',
};
