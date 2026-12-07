import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('elmsprig'),
  version: 2,
  concept:
    'A moss-tinged wombat burrower whose rump is a round bark shield: it backs into its burrow and plugs the entrance with it, as a real wombat does. Growth rings mark the shield, bracket fungus shelves and moss grow on its rim, and elm-leaf tufts fringe the cheeks and ears.',
  inspiration: [
    'the wombat: a stocky clawed digger that blocks its burrow with a hard, armoured rump plate',
    'cut elm logs and stumps: growth rings, bark rims, bracket fungus shelves and moss caps',
    'hedgerow elms, whose leaves fringe the burrow banks',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 6,
    regions: ['tidewater', 'terrace', 'starwell', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: ['ancient grassland burrows', 'giant-tree forest edges', 'hedge banks between fields'],
  plan: 'quadruped',
  motion:
    'breathe idle; lunge attack (Elmbastion braces and slams its rump shield into the foe)',
  typeLogic:
    'Grass throughout: elm-leaf tufts grow from its cheeks and ears, moss grows in its fur and on its shield, and fungus shelves root in the bark. It stays a single type because the line is about the shield growing old like a stump, not about changing element.',
  palette: { base: '#76765A', second: '#5A3B28', accent: '#7DB547', extra: '#E8D4A6' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'elm-leaf tufts fringing the cheeks and ear tips; a scalloped moss cap on the bark shield',
  },
  hook: 'the rump shield: a small bark disc, then a ringed bark plate with a fungus shelf, then a huge ringed shield with fungus shelves and a moss cap',
  anchors: [
    'a blocky wombat head with a broad flat bark-brown nose pad, a cream chin and small rounded ears tipped with elm leaves',
    'elm-leaf tufts fanning back from the cheeks',
    'brown-grey fur with a moss tint, a cream belly, and short legs on bark-brown digging paws with cream claws',
  ],
  eyes: 'gentle, two, small and set high on the blocky head (sleepy on Elmbastion); a short mouth seam under the nose pad',
  stages: [
    {
      formId: formId('elmsprig'),
      name: 'Elmsprig',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass'],
      change:
        'base: a round cub caught digging, head and forepaws down in a scrape, rump raised, a small bark disc on its rump',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('elmbarrow'),
      name: 'Elmbarrow',
      stage: 2,
      from: formId('elmsprig'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'a low, plodding walker with the head up; the rump disc grows into a ringed bark plate with a bracket fungus shelf on its rim',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('elmbastion'),
      name: 'Elmbastion',
      stage: 3,
      from: formId('elmbarrow'),
      cls: 'xl',
      scale: 1,
      types: ['grass'],
      change:
        'a massive, sturdy wombat braced side-on with its rump turned out: the shield is now huge, ringed like an old stump, with fungus shelves and a moss cap; it looks back over its shoulder at the foe',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Slateling line (woolly quadruped with a back feature): Elmsprig carries nothing on its back; its feature is the rump shield, never a ridge.',
    'Archetypes avoided: a quadruped with a plant bulb or a tree on its back (the back is bare fur; no plant grows upward from it); a big tortoise or turtle carrying a tree (furred mammal, no shell, no tree; the bark is a disc on the rump, seen end-on in the final).',
    'The face stays a wombat (broad flat nose pad, small rounded ears), never a frog, reptile or bear; the green is limited to leaf tufts and moss.',
  ],
  nameNotes:
    'Elm + sprig (the young one); elm + barrow (a burrow mound); elm + bastion (the rump shield that holds the burrow). Shared root: "elm". The names still fit: the elm now lives in the leaf tufts and the ringed bark shield.',
  alternates: ['Ringbarrow', 'Stumpwomb'],
  lore: 'Travellers who find a mossy stump blocking a bank burrow learn to walk on: the stump is an Elmbastion, and it is watching them over its shoulder.',
};
