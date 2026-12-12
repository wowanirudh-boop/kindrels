// Catalog slot: sh-2-53; forms: humdrom=sh-2-53-a, humseer=sh-2-53-b, humspire=sw-rb-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('humdrom'),
  version: 1,
  concept:
    'A dreaming camel-giraffid of the dunes whose hump is a pale orb ringed with violet circles, where it keeps its dreams; it grows into a tall seer with a double orb hump and a crowned head, or, in Starwell, into a low-crouching horned drake with a plated back and a raised spade tail.',
  inspiration: [
    'dromedary camel: the hump, knobbed knees, two-toed feet, a calm half-closed gaze',
    'okapi and giraffe: ossicones, a long neck, long legs',
    'ripples spreading on still water, and dream-catcher rings',
  ],
  catalog: {
    kind: 'shared',
    home: 'starwell',
    tier: 4,
    regions: ['terrace', 'starwell', 'fjord', 'sky-shelf'],
  },
  habitats: ['the open dunes', 'oasis edges', 'the Starwell canyon rims (Humspire)'],
  plan: 'longneck',
  motion: 'sway idle with slow blinks; strike attack (Humspire slams)',
  typeLogic:
    'Psychic: concentric violet rings on the orb hump and a symmetric crest; it dreams aloud. Humspire leaves Psychic for Dragon: horns and triangular plates along its neck and hump.',
  palette: { base: '#D59AAE', second: '#F6E6D8', accent: '#8E5BB5', extra: '#6E4B5C' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'a round orb hump with concentric violet rings, a symmetric round-lobed crest',
    dragon: 'two swept horns, triangular violet plates along the neck, hump and tail, and a spade tail tip',
  },
  hook: 'a pale orb hump ringed with concentric violet circles',
  anchors: [
    'dusty rose coat with a cream muzzle and belly',
    'calm half-closed eyes',
    'two-toed dark hooves and knobbed knees',
  ],
  eyes: 'sleepy (half-closed, calm), two, violet irises; a short smile line',
  stages: [
    {
      formId: formId('humdrom'),
      name: 'Humdrom',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['psychic'],
      change:
        'base: a big-headed calf couched on the sand like a resting camel, its long knobbed legs folded under it, with one ringed orb hump and two ossicone knobs',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('humchime'),
      name: 'Humchime',
      stage: 2,
      from: formId('humdrom'),
      cls: 'm',
      scale: 1,
      types: ['psychic'],
      change: 'A developing crest and the emerging markings of Humseer',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('humseer'),
      name: 'Humseer',
      stage: 3,
      from: formId('humchime'),
      cls: 'l',
      scale: 1,
      types: ['psychic'],
      change: 'a tall upright neck, a double ringed orb hump and a symmetric three-lobed crest on the head',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('humspire'),
      name: 'Humspire',
      stage: 3,
      from: formId('humchime'),
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change:
        'it stands braced in a drake stance on splayed, bent legs; the long neck stays raised but arches up and forward with triangular plates along its back edge, two long swept horns replace the knobs, the ringed orb hump grows larger, and a thick tail rises in an S-curve ending in a spade',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
      branchNote:
        'Regional branch (Starwell only, slot sw-rb-03): Humdrom levelled up while holding a dragon scale on the Starwell canyon rims.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Ledgehorn and Hearthorn (ungulates): Humdrom is long-necked with an orb hump, no wool and no ringed horns.',
    'Archetypes avoided: a pink camel with a fire hump; a long-necked psychic giraffe with a tail head; a sauropod.',
    'The orb hump is part of the body (fur over it, rings as markings), never a ball it carries; no back flat enough to read as a seat.',
  ],
  nameNotes: 'Hum (a dreamy hum) + dromedary; hum + seer; hum + spire.',
  alternates: ['Dreamel', 'Orbhump'],
  lore: 'Caravans that camp beside a sleeping Humdrom wake remembering the same dream.',
};
