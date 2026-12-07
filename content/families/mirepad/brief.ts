import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mirepad'),
  version: 1,
  concept:
    'A slow river manatee of the flooded forest that lets a giant rimmed water lily grow on its back; the old ones carry a whole floating lily garden with a white-to-pink flower.',
  inspiration: [
    'the Amazonian manatee: a smooth grey-blue river grazer with a blunt bristly snout, paddle tail and small flippers',
    'the giant water lily: huge round floating pads with an upturned red-backed rim and a notch, and a flower that opens white and turns pink',
    'the walkway towns of the Canopy Ruins, which moor their rafts beside lily beds',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'the mangrove and reef river mouth',
    'the flooded forest under the vine-choked aqueduct',
    'river caves',
  ],
  plan: 'pinniped',
  motion: 'breathe idle (a slow rise and fall); slam attack with the tail paddle',
  typeLogic:
    'Water: a river manatee, smooth and glossy, with a paddle tail and flippers. Grass: giant water lily pads root in the algae on its back and grow into a flowering garden.',
  palette: { base: '#6E9DB0', second: '#DCE8E4', accent: '#5FA347', extra: '#C2456B' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'a smooth glossy river-blue manatee body with a round paddle tail, flippers and a pale belly',
    grass: 'a giant round green lily pad with an upturned red-backed rim and radial veins on its back',
  },
  hook: 'a giant rimmed lily pad growing on its back',
  anchors: [
    'river blue-grey manatee body with a pale belly and skin folds',
    'blunt round snout with nostrils and a split upper lip',
    'the rimmed lily pad with a red outer rim and a notch',
  ],
  eyes: 'small, gentle, low-set eyes with slightly heavy lids, as a manatee',
  stages: [
    {
      formId: formId('mirepad'),
      name: 'Mirepad',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['water', 'grass'],
      change: 'base: a young manatee carrying one rimmed lily pad on its back',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('mirebloom'),
      name: 'Mirebloom',
      stage: 2,
      from: formId('mirepad'),
      cls: 'xl',
      scale: 1,
      types: ['water', 'grass'],
      change: 'a heavy adult carrying a lily garden of pads, with a white-to-pink lily flower rising from it',
      anatomy: ['fins', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: pilot Narwee and Spirewhal (round blue whales with a tusk): Mirepad is low and grey-blue with a blunt snout, a paddle tail and a plant on its back, no tusk.',
    'Archetypes avoided: a turtle or tortoise with a pond or tree on its shell; a blue seal with a ruff; a lily pad with a face (the manatee body, flippers and tail carry the anatomy).',
  ],
  nameNotes: 'Mire (river mud) + pad (lily pad); mire + bloom.',
  alternates: ['Mirelily', 'Padsea', 'Meadowcalf'],
  lore: 'Boat children in the walkway towns lay their wishes on a Mirebloom’s pads; if the flower turns pink by morning the wish is kept.',
};
