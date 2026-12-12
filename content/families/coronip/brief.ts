import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('coronip'),
  version: 1,
  concept:
    'A small ringed octopus of the mangrove pools whose glowing rings pulse to lull prey; grown, it coils its arms into a ring-studded mandala.',
  inspiration: [
    'blue-ringed octopus and its flashing warning rings',
    'circular temple mandalas and hypnotic ripple rings on still water',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangrove root pools', 'flooded stilt-town shallows'],
  plan: 'tentacled',
  motion: 'slow sway with a pulsing mantle; strikes with a flick of the arms',
  typeLogic:
    'Psychic: concentric rings and the symmetry of the coiled arms carry the trance. Poison: acid-green venom beads on every arm tip and bulb-like ring sacs.',
  palette: { base: '#D2508C', second: '#F7D2DE', accent: '#2C6CF0', extra: '#A6DC3A' },
  typeCueSlot: 'base',
  shapeCues: {
    psychic: 'concentric circles on raised ring sacs; the final arms coil into a symmetrical mandala',
    poison: 'round venom beads at the arm tips and bulb-like ring sacs',
  },
  hook: 'raised ring sacs studding the mantle rim, each a set of concentric glowing blue rings',
  anchors: [
    'rose mantle with a pale underside and sucker rows',
    'acid-green venom bead on each arm tip',
    'calm half-lidded eyes with blue irises',
  ],
  eyes: 'gentle (calm, half-lidded), two, on raised eye bulges at the front of the mantle; blue irises',
  stages: [
    {
      formId: formId('coronip'),
      name: 'Coronip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['psychic', 'poison'],
      change: 'base: a round rose mantle with three ring sacs, sprawling curled arms on the ground',
      anatomy: ['tentacles', 'noLegs'],
    },
    {
      formId: formId('corosprig'),
      name: 'Corosprig',
      stage: 2,
      from: formId('coronip'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'poison'],
      change: 'A developing crest and the emerging markings of Coronarch',
      anatomy: ['tentacles', 'noLegs'],
    },
    {
      formId: formId('coronarch'),
      name: 'Coronarch',
      stage: 3,
      from: formId('corosprig'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'poison'],
      change:
        'stands tall on its lower arms and coils four upper arms into a symmetrical mandala around the mantle; five ring sacs',
      anatomy: ['tentacles', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other tentacled and shelled forms; no shell, no hood, the rings stay raised sacs, not a halo object.',
    'Archetypes avoided: a squid with a spiral shell; a jellyfish with trailing stinging threads; a purple grinning gas cloud.',
    'The final arms curl symmetrically but stay arms with suckers and venom beads, never a wheel or a flower.',
  ],
  nameNotes: 'Corona (ring of light) + nip; corona + arch (ruler). Shared sound: "Coron-", the ring.',
  alternates: ['Ringlet', 'Halopus'],
  lore: "Waders who stare too long at a Coronarch's rings forget why they came into the water.",
};
