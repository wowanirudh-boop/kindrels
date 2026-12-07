// Catalog slot: fj-x3-05
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kolskink'),
  version: 1,
  concept:
    'A black-sand monitor lizard whose back scales are hexagonal basalt; with age they rise into columns and, at last, a crown.',
  inspiration: [
    'desert monitor lizards and their long, low sprawl',
    'hexagonal basalt columns where lava cooled on a black-sand shore',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['black-sand lava desert', 'geothermal vents at Steamholt'],
  plan: 'saurian',
  motion: 'slow breathe with a tail sway; lunge attack (Kolossaur slams)',
  typeLogic:
    'Terra: it basks on black sand and its scales are cooled lava rock; ochre belly and flat-topped basalt columns carry the cue.',
  palette: { base: '#4A4A55', second: '#C98A48', accent: '#F0702C', extra: '#7D7B8E' },
  typeCueSlot: 'second',
  shapeCues: {
    terra:
      'flat-topped hexagonal basalt scales and columns over an ochre belly, an ochre soil band along the flank, broad ochre digging claws and kicked-up dust',
  },
  hook: 'hexagonal basalt scales in rows along the back',
  anchors: [
    'long flat monitor head with an ochre jaw and ember slit eyes',
    'ochre-banded tail and ochre belly',
    'sprawled legs with ochre claws',
  ],
  eyes: 'slit (stern at the final stage), ember iris; a small hex scale on the crown of the head',
  stages: [
    {
      formId: formId('kolskink'),
      name: 'Kolskink',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra'],
      change:
        'base: a low, sprawling monitor with its head held low, a row of pale hex scales and three short basalt column stubs along the back',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('kolcrag'),
      name: 'Kolcrag',
      stage: 2,
      from: formId('kolskink'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change:
        'its spine scales rise into raised basalt columns, warm from the sun on the black sand; it is longer and higher on its legs',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('kolossaur'),
      name: 'Kolossaur',
      stage: 3,
      from: formId('kolcrag'),
      cls: 'xl',
      scale: 1,
      types: ['terra'],
      change:
        'massive and deep-bodied; it rears its chest up on braced, straight forelegs with the head held high, and adds a fanned crown of basalt columns around the neck',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Zapsand (sandstone lizard with glass on the back); Kolskink keeps a long monitor head, a dark basalt body and hex cells, never angular plates.',
    'Archetypes avoided: a rock-armoured horned dinosaur; a lava salamander with a flame tail; a stegosaur with back plates (columns are flat-topped hex prisms, not plates).',
  ],
  nameNotes: 'Kol (coal, black rock) + skink, crag, colossus/saur. Shared root: Kol-.',
  alternates: ['Hexskink', 'Basalisk'],
  lore: 'Fishers in the black-sand coves say every column on a Kolossaur marks a century of cooling.',
};
