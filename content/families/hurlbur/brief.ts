// Catalog slot: sh-2-02; forms: hurlbur=sh-2-02-a, hurlbramble=sh-2-02-b
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hurlbur'),
  version: 1,
  concept:
    'A tumbleweed hedgehog: its spines are a coat of springy green-gold stems; it has a pointed snout with a dark nose, small clawed feet and rolls with the desert wind. The final rears up on its hind feet: a tall bramble cape of curling stems and hooked seed burrs down its back, clawed arms raised and a bramble whip tail.',
  inspiration: [
    'hedgehogs (pointed snout, short legs, a domed spine coat that rolls into a ball)',
    'tumbleweeds and desert brambles that roll and scatter seed',
    'hooked seed burrs that catch on fur',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 2, regions: ['starwell', 'sky-shelf'] },
  habitats: ['Starwell dune scrub and wind gaps', 'Sky Shelf grassy ledges'],
  plan: 'round',
  motion: 'bob idle; pounce attack (it rolls into its target)',
  typeLogic:
    'Grass: its spines are living stems with leaf sprouts on their tips; the final grows bramble stems and seed burrs it scatters as it rolls.',
  palette: { base: '#A7B04A', second: '#EFE3C2', accent: '#5E9A34', extra: '#6A4630' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass:
      'a coat of springy stems with small leaf sprouts on their tips; bramble stems and seed burrs on the final',
  },
  hook: 'a domed coat of springy green-gold stems standing up like hedgehog spines',
  anchors: [
    'yellow-green stem coat',
    'cream face, snout and belly with a dark brown nose',
    'small leaf sprouts on the stem tips',
  ],
  eyes: 'round, two, bright and dark, just behind the snout',
  stages: [
    {
      formId: formId('hurlbur'),
      name: 'Hurlbur',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass'],
      change:
        'base: a small hedgehog whose spines are short springy stems with two leaf sprouts; a pointed cream snout and clawed feet',
      anatomy: ['legs', 'claws'],
    },
    {
      formId: formId('hurlbramble'),
      name: 'Hurlbramble',
      stage: 2,
      from: formId('hurlbur'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'it rears up on two hind feet with raised clawed arms; the coat becomes a tall bramble cape of curling stems and hooked seed burrs down its back, and a bramble whip tail curls on the ground',
      anatomy: ['legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Not a ball with a face: it keeps a hedgehog head with a long snout, an ear, a cream belly and clawed feet at every stage (the final stands upright on its hind feet and raises its clawed arms).',
    'Archetypes avoided: a blue spiny hedgehog runner and a green chestnut-shelled starter; this line is a yellow-green tumbleweed with stems, leaves and burrs, never a nut shell or quills.',
  ],
  nameNotes: 'Hurl (it is hurled by the wind) + bur; hurl + bramble.',
  alternates: ['Tumblehog', 'Burrabble'],
  lore: 'After a windy night the dunes are seeded in lines: the tracks of rolling Hurlbrambles.',
};
