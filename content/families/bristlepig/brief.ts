import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bristlepig'),
  version: 2,
  concept:
    'A delta forest pig that swims from island to island; its upper tusks grow up through the top of its snout and curl back towards its brow, and a bristly crest rises along its back.',
  inspiration: [
    'the babirusa: upper tusks that pierce the snout and curl back over the face',
    'striped wild piglets and bristle-maned forest hogs',
    'mangrove islands crossed by swimming pigs at low tide',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangrove islands', 'rice-grass floodplain', 'reed mazes'],
  plan: 'heavy',
  motion: 'breathe idle with a snout twitch; slam attack (a head-down tusk shove)',
  typeLogic:
    'Normal: a plain, sturdy forest pig in warm mauve-grey with soft rounded masses; no element, just tusks, bristles and stubbornness.',
  palette: { base: '#A88F96', second: '#4E3F55', accent: '#F4EAD6', extra: '#E6A2A6' },
  typeCueSlot: 'base',
  shapeCues: {
    normal: 'plain rounded pig masses and soft wedges in warm mauve-grey',
  },
  hook: 'ivory tusks that grow up through the top of the snout and curl back towards the eyes',
  anchors: [
    'a dark bristle crest along the spine',
    'a long snout ending in a pink disc nose',
    'dark cloven trotters',
  ],
  eyes: 'small and bright, two, set high behind the snout; the piglet has round eyes, the boar stern ones',
  stages: [
    {
      formId: formId('bristlepig'),
      name: 'Bristlepig',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal'],
      change:
        'base: a round, pale-striped piglet on short stubby legs, standing alert with its snout raised; a low soft bristle crest, a curly tail and two small tusk curls just breaking through the snout',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('bristlehog'),
      name: 'Bristleback',
      stage: 2,
      from: formId('bristlepig'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Bristletusk',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('bristletusk'),
      name: 'Bristletusk',
      stage: 3,
      from: formId('bristlehog'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change:
        'a long-legged boar caught mid-charge: head lowered, a high shoulder hump sloping to the rump, a tall swept-back bristle mane from nape to mid-back and the tail raised stiff; the stripes fade, the upper tusks curl right back over the brow and a lower pair sweeps up from the jaw',
      anatomy: ['legs', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the hot-spring buffalo line (that one has horns on the head, long legs and a slate hide; this one is low, snouted and tusked).',
    'Archetypes avoided: a shaggy ice pig whose fur hides its eyes; a fire pig with a flaming beard; a round pink balloon pig.',
    'Keep the tusks growing out of the snout, never out of the forehead like horns.',
  ],
  nameNotes: 'Bristle (crest) + pig; bristle + tusk. Shared morpheme "bristle".',
  alternates: ['Curltusk', 'Isleboar'],
  lore: "A Bristletusk's tusks never stop curling; the old ones are said to grow a full circle and stare through their own tusk-rings.",
};
