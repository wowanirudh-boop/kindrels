import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('denrime'),
  version: 1,
  concept:
    'A rock hyrax of the frozen waterfall: frost-pale fur, padded feet, and a cluster of ice crystals growing from a grey rock slab on its back.',
  inspiration: [
    'rock hyraxes basking in colonies on cliff ledges (stubby, round-eared, padded soles)',
    'frozen mountain waterfalls and hexagonal ice crystals on wet rock',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['frozen waterfalls above the terraces', 'cold rock ledges in the high pass'],
  plan: 'mineral',
  motion: 'pulse idle (crystals glint as it breathes); slam attack (a body-check with the crystal back)',
  typeLogic:
    'Ice: hexagonal ice crystals and icicles grow on its back where spray freezes. Rock: it lives on and is partly grown into the grey cliff rock that carries the crystals.',
  palette: { base: '#A9D6E8', second: '#5E6670', accent: '#5EC4EE', extra: '#2C2F38' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'pointed hexagonal crystal prisms with facet lines; hanging icicles on the final stage',
    rock: 'an angular grey rock slab with seams on the back',
  },
  hook: 'a cluster of faceted ice crystals growing from a grey rock slab on its back',
  anchors: [
    'stubby round body with small round ears',
    'short blunt snout with a dark nose',
    'dark padded soles on short legs',
    'frost-pale blue fur',
  ],
  eyes: 'two round dark eyes with ice-cyan irises, set forward on a rounded head',
  stages: [
    {
      formId: formId('denrime'),
      name: 'Denrime',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ice', 'rock'],
      change:
        'base: a stubby hyrax pup lying low with its chin on its paws, a rock slab and three ice crystals on its back',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('densleet'),
      name: 'Densleet',
      stage: 2,
      from: formId('denrime'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'rock'],
      change: 'A developing crest and the emerging markings of Dendricle',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('dendricle'),
      name: 'Dendricle',
      stage: 3,
      from: formId('densleet'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'rock'],
      change:
        'bigger and up on long braced forelegs like a sentinel, head raised on a longer snout; the crystals fan into a wide crown and a frozen cascade hangs over the rump',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Zapsand and Glasstorm (stone animals with glass on the back), Rockpika (a round grey pika); keep the frost-blue fur, the round ears and the ice prisms, never glass branches or pebbles.',
    'Archetypes avoided: a crystal golem with a face; an ice-cube creature; a rock-shelled turtle; a spiky ice hedgehog.',
    'The crystals grow from a rock slab on a furred animal with legs, eyes and a snout, so it never reads as a crystal object.',
  ],
  nameNotes:
    'Den (a rock den) + rime (frost); den + dendrite and icicle (branching ice). Shared morpheme: "Den".',
  alternates: ['Rimehyr', 'Frostden'],
  lore: 'When the waterfall freezes, Denrimes sleep in heaps under it and wake with new crystals.',
};
