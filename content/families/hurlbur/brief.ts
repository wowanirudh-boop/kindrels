// Catalog slot: sh-2-02; forms: hurlbur=sh-2-02-a, hurlbramble=sh-2-02-b
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hurlbur'),
  version: 1,
  concept:
    'A tumbleweed hedgehog: its coat is a round ball of tangled dry straw-gold stems with green leaf sprouts, with a long russet snout, a dark nose and small clawed feet poking out; it rolls with the desert wind. The final grows long legs and bounds along on all fours at full stretch under a great tumbleweed of stems and hooked seed burrs, with a bramble whip tail.',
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
    'Grass: its coat is a tangle of living stems with green leaf sprouts on the loops; the final grows bramble stems and seed burrs it scatters as it rolls.',
  palette: { base: '#D6B45E', second: '#9A5636', accent: '#4E9A36', extra: '#3E261A' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'a round tumbleweed coat of tangled stems with green leaf sprouts; seed burrs on the final',
  },
  hook: 'a round tumbleweed coat of tangled straw-gold stems with green leaf sprouts',
  anchors: [
    'round straw-gold tumbleweed coat of tangled stems and loops',
    'russet face, long snout, belly and legs with a dark brown nose',
    'green leaf sprouts on the stem loops',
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
        'base: a small round tumbleweed ball of tangled stems with three leaf sprouts; a long russet snout and tiny clawed feet poke out',
      anatomy: ['legs', 'claws'],
    },
    {
      formId: formId('hurlspine'),
      name: 'Hurlspine',
      stage: 2,
      from: formId('hurlbur'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change: 'A developing crest and the emerging markings of Hurlbramble',
      anatomy: ['legs', 'claws'],
    },
    {
      formId: formId('hurlbramble'),
      name: 'Hurlbramble',
      stage: 3,
      from: formId('hurlspine'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'it grows long legs and bounds along on all fours at full stretch; the coat becomes a great tumbleweed with hooked seed burrs and loose stem loops, and a bramble whip tail curls up behind (posture change)',
      anatomy: ['legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Not a ball with a face: it keeps a head with a long snout, an ear and clawed feet at every stage (the final bounds on four long legs).',
    'Archetypes avoided: a blue spiny hedgehog runner, a green chestnut-shelled starter, a small cream hedgehog with a mat of greenery on its back and an upright spiny grass hedgehog; this line is a round straw-gold tumbleweed of tangled stems on a russet animal, never spines, a mat, a nut shell or quills, and it never stands upright.',
  ],
  nameNotes: 'Hurl (it is hurled by the wind) + bur; hurl + bramble.',
  alternates: ['Tumblehog', 'Burrabble'],
  lore: 'After a windy night the dunes are seeded in lines: the tracks of rolling Hurlbrambles.',
};
