import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('prowlasp'),
  version: 1,
  concept:
    'A violet flying tree snake of the orchard islands that flattens its ribs into scalloped flaps to glide between trees and islands; acid-green bands warn of a venom that drips from its fangs.',
  inspiration: [
    'flying tree snakes, which spread their ribs to flatten the body and glide',
    'warning-banded venomous snakes and the scalloped edge of a kite or glider wing',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['orchard island canopies', 'wind-lift updrafts between islands'],
  plan: 'serpent',
  motion: 'Prowlasp slithers and strikes; Prowlglider hovers on its spread frill and strikes from the air',
  typeLogic:
    'Poison: violet scales with acid-green warning bands, venom drips from the fangs and drop-tipped rib flaps.',
  palette: { base: '#9A5FC0', second: '#EDE1F2', accent: '#A8D43A', extra: '#4A2A63' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison:
      'violet and acid-green warning bands, venom drips from the fangs, drop-shaped tips on the rib flaps',
  },
  hook: 'a scalloped rib-flap frill with visible ribs: a short sail along the back (stage 1), spread into a broad glide frill above and below the body (stage 2)',
  anchors: [
    'violet scales with acid-green cross bands',
    'pale lilac belly band with scute seams',
    'wedge head with a dark crest of three spikes, an open jaw and two venom-dripping fangs',
    'green slit eyes',
  ],
  eyes: 'slit, green iris, under a brow ridge',
  stages: [
    {
      formId: formId('prowlasp'),
      name: 'Prowlasp',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison'],
      change: 'base: a coiled tree snake with its neck raised, a short ribbed sail of flaps along the back',
      anatomy: ['noLegs', 'jaws', 'tail'],
    },
    {
      formId: formId('prowlsting'),
      name: 'Prowlsting',
      stage: 2,
      from: formId('prowlasp'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change: 'A developing crest and the emerging markings of Prowlglider',
      anatomy: ['noLegs', 'jaws', 'tail'],
    },
    {
      formId: formId('prowlglider'),
      name: 'Prowlglider',
      stage: 3,
      from: formId('prowlsting'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change:
        'longer; the rib flaps spread into a broad scalloped glide frill above and below the whole body, and it glides',
      anatomy: ['noLegs', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the terra sand serpent of the pilot (terracotta, spotted, no frill); this one is violet, banded and frilled.',
    'Archetypes avoided: a purple coiled cobra with a patterned hood (no hood: the frill runs along the body, not behind the head); a winged sky serpent dragon (no legs, no horns, no feathered wings).',
  ],
  nameNotes: 'Prowl + asp; prowl + glider. Both keep "Prowl".',
  alternates: ['Pleatasp', 'Pliglide'],
  lore: 'Orchard keepers on the Sky Shelf leave the highest fruit to Prowlglider; it lands there anyway.',
};
