import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('boughkin'),
  version: 1,
  concept:
    'A mangrove monkey whose fur is living leafy moss and whose tail is a prop root; its soft drooping nose grows longer with every stage, and the elder becomes a pot-bellied grove-keeper with a mane of leaves.',
  inspiration: [
    'long-nosed mangrove monkeys with pot bellies and pendulous noses',
    'mangrove prop roots arching into the mud, and moss-grown branches',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangrove delta canopy', 'stilt-town rooftops at the mangrove edge'],
  plan: 'climber',
  motion: 'sway idle; pounce attack (Boughsage slams)',
  typeLogic:
    'Grass: moss fur with leaf tufts, a prop-root tail that drinks from the tidal mud, and finally a mane of mangrove leaves.',
  palette: { base: '#4E9A47', second: '#F1C9A5', accent: '#B9E36A', extra: '#7A4E3C' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'leaf-oval tufts on the crown and shoulders, a woody root tail with rootlets, a mane of leaves',
  },
  hook: 'a woody prop-root tail with bark rings and rootlets, curled on the young and planted in the mud on the adults',
  anchors: [
    'moss-green leafy fur with lime leaf tufts on the crown',
    'peach face, hands and feet',
    'a soft pendulous peach nose that grows each stage',
  ],
  eyes: 'round, warm amber irises; a calm face with a small mouth under the nose',
  stages: [
    {
      formId: formId('boughkin'),
      name: 'Boughkin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass'],
      change:
        'base: a big-headed young monkey knuckle-walking on long arms, a button nose, two crown leaves and a curled root tail',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('boughnose'),
      name: 'Boughnose',
      stage: 2,
      from: formId('boughkin'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'the nose droops past the mouth; the root tail now arches down and plants in the mud with rootlets, like a mangrove prop root',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('boughsage'),
      name: 'Boughsage',
      stage: 3,
      from: formId('boughnose'),
      cls: 'l',
      scale: 1,
      types: ['grass'],
      change:
        'a pot-bellied elder with a great hanging nose; a mane of mangrove leaves grows around its head and shoulders',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Not a grass monkey with a broccoli or tree tuft on the head: the leaves are a low crown and later a mane, the tail is a root, and the nose is the face read.',
    'Not a gorilla or ape with a leaf cape: hunched long-armed climber with a monkey tail, a peach long nose and a pot belly.',
    'Nearest batch watch: Bristlepig (snout) and Bogwhelp (tail) differ in plan; keep the nose soft and pendulous, never a snout disc.',
  ],
  nameNotes: 'Bough + kin; bough + nose; bough + sage (the elder of the grove).',
  alternates: ['Mosskin', 'Rootnose', 'Groveelder'],
  lore: 'Fishers say a Boughsage plants its tail in the mud where the tide will never reach, and the stilt towns are built where it sits.',
};
