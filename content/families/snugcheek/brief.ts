// Catalog slot: ic-x2-04 (forms ic-x2-04-a, ic-x2-04-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('snugcheek'),
  version: 3,
  concept:
    'A field hamster of the farm plains in three bold colours, a russet back, white cheek and flank blazes and a black belly, with no tail at all; it stuffs its cheeks with grain and, cornered, rears up on its hind legs to bare its black belly.',
  inspiration: [
    'the wild field hamster of farmland, with its reverse colouring: a black belly under a russet back and white cheek patches',
    'the threat display of a cornered hamster: it rears upright, puffs its cheeks, raises its forepaws and hisses',
    'the grain hoards that field hamsters carry home in their cheek pouches to their burrows',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['farm plains (granaries and barns)', 'capital wards (bakery cellars and flour mills)'],
  plan: 'round',
  motion: 'bob idle with a slow chew; pounce attack (Snugcheek) and an upright slam (Stashcheek)',
  typeLogic:
    'Normal: a plain, homely rodent of fields and barns built from soft rounds; its only tricks are a full pair of cheeks and a bold rearing bluff.',
  palette: { base: '#C25A2C', second: '#2B2528', accent: '#E3929A', extra: '#F3EEE6' },
  typeCueSlot: 'base',
  shapeCues: {
    normal:
      'plain rounds and soft wedges: a ball body, round ears, round puffed cheeks, only a short stub of a tail',
  },
  hook: 'a stub-tailed round hamster in three colours: russet back, white cheek and flank blazes, a black belly and chest',
  anchors: [
    'russet back and crown; a black belly and chest; white cheek, flank and foot blazes',
    'small round ears with pink insides, a pink nose, a short russet tail stub',
    'glossy dark bead eyes over a short blunt white muzzle',
  ],
  eyes: 'bead (glossy, dark), two, set high above the white cheek; a blunt short muzzle with a pink nose',
  stages: [
    {
      formId: formId('snugcheek'),
      name: 'Snugcheek',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['normal'],
      change:
        'base: a low round hamster crouched on all fours, one white cheek half-stuffed with grain, the black belly showing beneath',
      anatomy: ['legs', 'jaws', 'hands'],
    },
    {
      formId: formId('snugruff'),
      name: 'Snugruff',
      stage: 2,
      from: formId('snugcheek'),
      cls: 's',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Stashcheek',
      anatomy: ['legs', 'jaws', 'hands'],
    },
    {
      formId: formId('stashcheek'),
      name: 'Stashcheek',
      stage: 3,
      from: formId('snugruff'),
      cls: 's',
      scale: 1,
      types: ['normal'],
      change:
        'rears straight up on its hind legs in a threat pose: the black chest and belly bared, both forepaws raised high with digging claws spread, both cheeks puffed and the mouth open in a hiss',
      anatomy: ['legs', 'jaws', 'hands', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the other cheek-pouch rodents (a pika and a pocket gopher); this line is told apart by its three-colour coat with the black belly, by having only a short tail stub, and by the rearing threat pose.',
    'Archetypes avoided: a brown-and-cream cheek-stuffing squirrel with a big curled tail (only a short stub here, no brown-cream scheme); a small yellow electric rodent with red cheek circles (these cheeks are white fur, never coloured discs); a round pink balloon singer.',
  ],
  nameNotes:
    'Snug + cheek; stash (a hidden hoard) + cheek. Shared "-cheek". Catalog slot ic-x2-04; form slots ic-x2-04-a (Snugcheek), ic-x2-04-b (Stashcheek).',
  alternates: ['Grainpouch', 'Hoardle'],
  lore: 'Farmhands say never to corner a Stashcheek: it stands up, shows its black belly and will not back down, even to a plough horse.',
};
