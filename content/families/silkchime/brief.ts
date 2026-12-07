// Catalog slot: ic-x3-02 (forms ic-x3-02-a, ic-x3-02-b, ic-x3-02-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('silkchime'),
  version: 2,
  concept:
    'A clock-tower moth whose wing eyespots are drawn like dial faces; it hypnotises with slow, even wingbeats and grows pendulum tails that swing in time.',
  inspiration: [
    'emperor and silk moths: furred bodies, feathery antennae and concentric eyespots',
    'moon moths and their long hindwing tails',
    'old clock-tower dials, with gold rims, cream faces and dark hands, and swinging pendulums',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'clock towers and belfries of the capital wards',
    'lamplit canal bridges at night',
    'the bunker ventilation shafts, where it shelters by day',
  ],
  plan: 'moth',
  motion:
    'a slow, metronome-even hover (Silkchime bobs where it rests); swoops in to attack; Swaychime and Solemnchime swing their tails like pendulums',
  typeLogic:
    'Psychic: eyespots hypnotise predators. Drawn as concentric dial circles in a symmetric pattern, with a steady, rhythmic beat that lulls a foe.',
  palette: { base: '#8A6BC8', second: '#F3E6C8', accent: '#E8B53A', extra: '#4A3570' },
  typeCueSlot: 'base',
  shapeCues: {
    psychic: 'concentric circular dial eyespots, set symmetrically on round wings; round pendulum bobs',
  },
  hook: 'clock-dial eyespots on the wings: gold rim, cream face, plum hub and two hands',
  anchors: ['violet wings and fur', 'cream feathery antennae and chest fur', 'gold-rimmed dial eyespots'],
  eyes: 'round, dark with gold irises; calm, unblinking',
  stages: [
    {
      formId: formId('silkchime'),
      name: 'Silkchime',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['psychic'],
      change:
        'base: a plump furred moth at rest on six short legs, its wings folded back over the body like a roof, one dial eyespot on the folded forewing and big feathery comb antennae swept back',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('swaychime'),
      name: 'Swaychime',
      stage: 2,
      from: formId('silkchime'),
      cls: 's',
      scale: 1,
      types: ['psychic'],
      change:
        'takes to the air and hovers upright: the forewings rise high over the back, and the hindwings draw out into two long moon-moth tails that hang and swing below, each ending in a gold lens bob',
      anatomy: ['wings', 'floating', 'legs', 'tail'],
    },
    {
      formId: formId('solemnchime'),
      name: 'Solemnchime',
      stage: 3,
      from: formId('swaychime'),
      cls: 'm',
      scale: 1,
      types: ['psychic'],
      change:
        'glides level with all four wings spread wide and flat: big dial eyespots on fore and hind wing, a thick cream fur ruff at the neck, and the pendulum tails swung back behind it in an arc',
      anatomy: ['wings', 'floating', 'legs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Choirwing (psychic, violet scalloped bat wings); Silkchime has feathered antennae, dial eyespots and moth wing pairs, never membranes.',
    'Archetypes avoided: a fuzzy white silk-larva moth with ice wings; a big-eyed blue butterfly with red eyes; a poison moth with spotted lavender wings.',
    'The dials are wing patterns only (no numerals, no clock body), so it never reads as an object with a face.',
  ],
  nameNotes:
    'Silk (silk moth) + chime (a clock chime); sway (pendulum swing) + chime; solemn (slow tolling) + chime.',
  alternates: ['Dialmoth', 'Tollwing'],
  lore: 'Tower keepers set the city clocks by a Solemnchime’s wingbeat; it has never been a second wrong.',
};
