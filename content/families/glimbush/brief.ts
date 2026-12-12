import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('glimbush'),
  version: 1,
  concept:
    'A star-gazing night galago of the observatory range: huge round eyes, big ears, long fingers and a long curling tail that ends in a gold comet tuft; its fur is speckled with constellation dots.',
  inspiration: [
    'bushbabies (galagos): huge night eyes, mobile ears, long fingers, long hind legs and tail',
    'star charts and comets seen from a mountain observatory',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the snow-capped observatory range', 'the gallery forest at night'],
  plan: 'climber',
  motion: 'sway idle (ears and tail twitch); pounce attack (a leaping hop)',
  typeLogic:
    'Astra: it reads the night sky; star-gold dot clusters and a comet tail on indigo fur. Normal: an ordinary small primate under the stars.',
  palette: { base: '#2F3A7E', second: '#F3E6C8', accent: '#F5C842', extra: '#B9A2E8' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra: 'indigo fur with star-gold dot clusters, a comet-tufted tail curling in an orbit',
    normal: 'plain round head, soft rounded body',
  },
  hook: 'a long curling tail ending in a gold comet tuft, the fur dotted with constellations',
  anchors: [
    'huge round gold-ringed eyes',
    'big lilac-lined ears',
    'long fingers with round pads',
    'cream face and belly',
  ],
  eyes: 'wide (huge, round night eyes), two, with gold irises',
  stages: [
    {
      formId: formId('glimbush'),
      name: 'Glimbush',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['astra', 'normal'],
      change: 'base: a small crouching galago with a huge head and eyes, tail curled up behind',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('glimhedge'),
      name: 'Glimthicket',
      stage: 2,
      from: formId('glimbush'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'normal'],
      change: 'A developing crest and the emerging markings of Glimseer',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('glimseer'),
      name: 'Glimseer',
      stage: 3,
      from: formId('glimhedge'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'normal'],
      change:
        'stands tall on long hind legs, one hand raised to the sky; adds a starry cape of long shoulder fur; the tail arcs overhead with a larger comet tuft',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet (huge ears on a round head); keep the indigo star-dot fur, long fingers and comet tail as the read.',
    'Archetypes avoided: a sleepy pink psychic monkey; a purple long-tailed monkey with a hand on its tail tip; a big-eyed tarsier that hangs from trees.',
  ],
  nameNotes:
    'Slot sw-x2-05. Glim (a glimmer of starlight) + bush (bushbaby); glim + seer (one who watches the sky). Shared morpheme: "glim".',
  alternates: ['Glimkin', 'Stargalo'],
  lore: 'Observatory keepers say a Glimseer can point to a new comet nights before the telescopes find it.',
};
