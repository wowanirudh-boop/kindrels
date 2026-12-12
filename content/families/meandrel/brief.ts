import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('meandrel'),
  version: 1,
  concept:
    'A giant pink river dolphin of the flooded forest that brings the rains: a long toothed beak, a bulging melon, broad paddle flippers trailing river weed, and a meandering wave pattern along its flanks.',
  inspiration: [
    'the pink river dolphin of flooded rainforests (long beak, bulging melon, flexible neck, paddle flippers, a low ridge for a dorsal fin)',
    'river meanders seen from above and the wave-key friezes carved on ruin walls',
    'hanging river weed and mangrove root streamers',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'the flooded forest in the rainy season',
    'the mangrove river mouth',
    'the vine-choked aqueduct pools',
  ],
  plan: 'swimmer',
  motion: 'swims in place with slow body waves; lunges beak first',
  typeLogic:
    'Water: a river dolphin of the floods, with teal river-wave markings and dripping weed; it is the rainy-season partner of Mantlegrip.',
  palette: { base: '#E88AA4', second: '#FBE2E4', accent: '#2C8C8E', extra: '#7C9A3A' },
  typeCueSlot: 'accent',
  shapeCues: {
    water:
      'a dolphin body with paddle flippers and a fluke, a teal meander wave along the flank, weed streamers dripping from the flippers',
  },
  hook: 'a long narrow toothed beak under a bulging melon, and a teal meander wave along the whole body',
  anchors: [
    'river-dolphin pink with a pale blush belly',
    'a teal spiral glyph on the flank where the meander wave begins (the same carved spiral as Mantlegrip)',
    'olive river-weed streamers trailing from the back of the head and the flippers',
  ],
  eyes: 'gentle and small for its size, with a teal iris, set low behind the beak',
  stages: [
    {
      formId: formId('meanderling'),
      name: 'Meanderling',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['water'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('bendfin'),
      name: 'Bendfin',
      stage: 2,
      from: formId('meanderling'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change: 'A developing crest and the emerging markings of Meandrel',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('meandrel'),
      name: 'Meandrel',
      stage: 3,
      from: formId('bendfin'),
      cls: 'xl',
      scale: 1,
      types: ['water'],
      change:
        'single legendary form: a long pink river dolphin with a beak, a melon, paddle flippers and weed streamers',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Narwee and Spirewhal (round blue whales with a tusk). Meandrel is slim and long, pink, and has a toothed beak, not a tusk or spire.',
    'Archetypes avoided: a round blue sea mammal with a horn, a pink axolotl-like water mascot, and a long blue sea serpent with fins.',
    'No crest, no tall dorsal fin, no shell or jewel: the beak, melon and wave pattern carry the read.',
  ],
  nameNotes: 'Meander (the winding river) + -el. 8 letters.',
  alternates: ['Mirebeak', 'Meanderin', 'Melonfin'],
  lore: 'When the floods rise the ruin towns hear Meandrel singing under the walkways; the same spiral the builders carved on Mantlegrip is carved on its flank, for the dry season and the rains.',
};
