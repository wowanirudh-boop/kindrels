import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('phosella'),
  version: 1,
  concept:
    'A fire salamander of the volcanic low islands: dark wine skin with glossy orange-yellow toxin glands and a nape crest of flame-tipped lobes; it grows into a heavy salamander whose gland ridge smoulders along the whole back.',
  inspiration: [
    'fire salamander, its toxic skin glands and the old legend that salamanders live in fire',
    'volcanic vents and embers glowing in cracked rock',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['volcanic low equatorial islands', 'warm vent crevices under the shelf rim'],
  plan: 'saurian',
  motion:
    'Phosella breathes low and lunges; Phosmander breathes slowly and lunges with its gland ridge flaring',
  typeLogic:
    'Poison: glossy toxin gland bulbs in orange-yellow on dark wine skin. Fire: flame-tipped crest lobes on the nape, which spread along the gland ridge at stage 2.',
  palette: { base: '#6B2A4C', second: '#F2A23A', accent: '#E8552A', extra: '#FFE07A' },
  typeCueSlot: 'second',
  shapeCues: {
    poison: 'raised glossy gland bulbs (a big parotoid gland behind the eye), warning orange on dark wine',
    fire: 'teardrop flame tips with a yellow core on the crest and gland ridge',
  },
  hook: 'a nape crest of flame-tipped lobes (stage 1), spread along the back as a smouldering ridge of gland bulbs, each with a flame tip (stage 2)',
  anchors: [
    'dark wine glossy skin',
    'orange-yellow toxin gland bulbs: a big parotoid gland behind each eye and blotches along the back',
    'broad flat head with a wide mouth line and bulging yellow-ringed eyes',
    'a pale yellow belly band with transverse seams, costal grooves along the flank',
    'sprawling legs with splayed round-tipped toes, a long tail',
  ],
  eyes: 'round, bulging on top of the head, yellow iris',
  stages: [
    {
      formId: formId('phosella'),
      name: 'Phosella',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison', 'fire'],
      change: 'base: a low salamander with toxin gland bulbs and a nape crest of three flame-tipped lobes',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('phosglow'),
      name: 'Phosglow',
      stage: 2,
      from: formId('phosella'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'fire'],
      change: 'A developing crest and the emerging markings of Phosmander',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('phosmander'),
      name: 'Phosmander',
      stage: 3,
      from: formId('phosglow'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'fire'],
      change:
        'a heavy, high-shouldered salamander; the gland bulbs line up into a ridge along the back, each smouldering with a flame tip',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: an orange bipedal fire lizard with a flame-tipped tail (this one is dark wine, low on four legs, and the tail never burns); a purple sludge creature; a fire newt with a flaming back.',
    'Roster: the sandstone lizard of the pilot (rose stone, glass tube); this one is glossy and soft-skinned with gland bulbs.',
  ],
  nameNotes: 'Phos (light, as in a glow) + salamander endings: -ella and -mander.',
  alternates: ['Phlegella', 'Pyrosal'],
  lore: 'On the low islands they say a Phosella that crosses your hearth means the vent below will wake within the year.',
};
