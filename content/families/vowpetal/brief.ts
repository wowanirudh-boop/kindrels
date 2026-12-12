// Catalog slot: fw-x2-09
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('vowpetal'),
  version: 1,
  concept:
    'An orchid mantis of the wind cliffs that sits for hours with its forelegs raised as if in prayer, reading the wind; it grows large pale wings and a petal crest and rides the updrafts.',
  inspiration: [
    'orchid mantises (petal-shaped leg lobes, pink and white)',
    'meditating monks with hands pressed together',
    'orchid and sweet-pea flowers swaying on a cliff',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: [
    'First Wilds fossil cliffs (windward ledges)',
    'First Wilds ancient grassland (flowering edges)',
  ],
  plan: 'mantid',
  motion: 'both sway gently in place like a flower in the wind and strike with the forelegs',
  typeLogic:
    'Air: it lives on the windy cliff ledges and stage 2 spreads large wings to ride the updrafts. Psychic: it meditates and is said to hear the wind’s thoughts; the colour cue is orchid pink with a violet heart petal.',
  palette: { base: '#E08CB8', second: '#FAF0F4', accent: '#8E5CC8', extra: '#7CC88A' },
  typeCueSlot: 'base',
  shapeCues: {
    air: 'long pale swept wings rising like crescents behind it',
    psychic: 'a calm, symmetrical praying pose and round compound eyes; a violet heart petal in the crest',
  },
  hook: 'petal-shaped lobes on its pink legs, so it stands like a flower',
  anchors: [
    'orchid-pink body with white bands on a curled-up abdomen edged with petals',
    'a long thin upright neck (prothorax) under a big triangular head with eyes on its corners',
    'white petal lobes on the mid and hind femurs',
    'raised, folded praying forelegs with white inner blades',
    'a triangular head with green compound eyes and two short antennae',
    'pale wings with fine veins',
  ],
  eyes: 'compound, leaf-green',
  stages: [
    {
      formId: formId('vowpetal'),
      name: 'Vowpetal',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['air', 'psychic'],
      change:
        'base: a small orchid mantis with petal-lobed legs, praying forelegs, a curled petal abdomen and short folded wings',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('vowbloom'),
      name: 'Vowbloom',
      stage: 2,
      from: formId('vowpetal'),
      cls: 'm',
      scale: 1,
      types: ['air', 'psychic'],
      change: 'A developing crest and the emerging markings of Vowzephyr',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('vowzephyr'),
      name: 'Vowzephyr',
      stage: 3,
      from: formId('vowbloom'),
      cls: 'm',
      scale: 1,
      types: ['air', 'psychic'],
      change:
        'grows larger and raises large pale veined wings; a crest of petals with a violet heart grows from the head (the one new feature)',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
      branchNote: 'Suggested condition: level up on a windy cliff with high friendship.',
    },
  ],
  lookAlikeWatch: [
    'Not a green blade-armed mantis with scythes: the forelegs are folded in prayer, the body is orchid pink, and the legs carry petal lobes.',
    'Not a pink flower-fairy with leaf arms: it is clearly an insect with six jointed legs, a triangular head and compound eyes.',
    'Archetypes avoided: a pink leaf-armed mantis with a flower on its head held like a hat; a red mantis with pincers.',
  ],
  nameNotes: 'Vow (a quiet prayer) + petal; vow + zephyr (a soft west wind). Shared "Vow" prefix.',
  alternates: ['Prayblossom', 'Orchimantle'],
  lore: 'Climbers who see a Vowzephyr with its wings raised on a ledge wait before crossing: it only spreads them when the wind is about to turn.',
};
