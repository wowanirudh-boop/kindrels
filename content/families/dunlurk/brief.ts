import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dunlurk'),
  version: 2,
  concept:
    'A flat crevice lizard of the dry-stone terrace walls that slips into the gaps between the stones; grown, it gulps air and puffs its body round, bracing its legs against the wall so nothing can pull it out.',
  inspiration: [
    'the chuckwalla, a desert lizard that wedges into rock crevices by gulping air and inflating its body',
    'dry-stone terrace walls: flat stones laid in courses with staggered joints, no mortar',
    'the loose neck and flank skin folds of crevice-dwelling lizards',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the gaps of dry-stone terrace walls', 'sun-warmed scree slopes below the high pass'],
  plan: 'saurian',
  motion: 'Dunlurk breathes slowly and lunges; Dunbloat breathes deep (it is full of air) and slams',
  typeLogic:
    'Rock: slate pebble scales on its back, which grow into big stones set in the stretched skin of Dunbloat like the stones of a dry-stone wall. Terra: a digger of the soil behind the walls, with ochre claws and an ochre-banded tail.',
  palette: { base: '#8C8478', second: '#E9DAB8', accent: '#C47A34', extra: '#5F6673' },
  typeCueSlot: 'extra',
  shapeCues: {
    rock: 'slate pebble scales on the back that grow into big slate pebbles standing proud along the spine',
    terra: 'ochre digging claws on splayed feet and an ochre-banded tail',
  },
  hook: 'a wide, blunt lizard head over loose neck folds, on a flat body with splayed clawed legs',
  anchors: [
    'wide, blunt-snouted lizard head with loose skin folds at the neck',
    'splayed legs with ochre claws, elbows and knees out to the side',
    'thick, blunt, ochre-banded tail',
    'slate pebble scales along the back, set apart in bare skin (never a continuous shell)',
  ],
  eyes: 'keen, two, with an ochre iris (lizard eyes, lids heavy on Dunbloat)',
  stages: [
    {
      formId: formId('dunlurk'),
      name: 'Dunlurk',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock', 'terra'],
      change:
        'base: a flat, low lizard with its body pressed to the stone and its forelegs propped to raise a wide head; loose skin folds on neck and flank, splayed legs and a thick, ochre-banded tail; slate pebble scales along the back',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('dunshade'),
      name: 'Dunshade',
      stage: 2,
      from: formId('dunlurk'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'terra'],
      change: 'A developing crest and the emerging markings of Dunbloat',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('dunbloat'),
      name: 'Dunbloat',
      stage: 3,
      from: formId('dunshade'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'terra'],
      change:
        'the inflated defensive posture: the body gulped full of air into a tall dome of stretched skin with stretch lines on the flank, legs spread wide and braced, head held low and forward with the jaw and throat showing, the tail thick, ochre-banded and raised behind; the back pebbles have grown into big slate stones standing proud along the spine',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Kolskink (a long basalt monitor with hexagon scales) is the nearest lizard; Dunlurk stays short, flat and wide-headed with skin folds, and Dunbloat is a puffed dome, never a long monitor.',
    'Archetypes avoided: a rock or boulder with a face; a horned toad; a tortoise or armadillo (so the stones stay separate pebbles in skin, never a continuous arch or carapace). The head, splayed clawed legs and tail must always show, and the stones are scales on a living body, never a shell.',
  ],
  nameNotes:
    'Dun (a dry-stone wall fort; the dun colour of terrace stone) + lurk (it hides in the gaps); dun + bloat (it gulps air and bloats to wedge itself into the wall). Shared morpheme: "dun".',
  alternates: ['Dunwedge', 'Dunpuff'],
  lore: 'Pull a Dunbloat from the wall and the wall comes with it; terrace farmers just build around it.',
};
