import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('aerofuzz'),
  version: 1,
  concept:
    'A fluffy wind moth with big gold feathery antennae and swept crescent wings that ride updrafts; on First Wilds nights some grow into a star-marked night moth instead.',
  inspiration: [
    'silk moths and their feathery (bipectinate) antennae',
    'hook-tip moths’ swept crescent wings and swallowtail moths’ tails',
    'night sky charts and lamplit moths (branch)',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 3,
    regions: ['starwell', 'fjord', 'first-wilds'],
  },
  habitats: ['First Wilds ancient grassland updrafts', 'Starwell high meadows', 'Fjord Isles cliff tops'],
  plan: 'moth',
  motion: 'hover idle with soft wingbeats; swoop attack',
  typeLogic:
    'Bug: a furred moth body with banded abdomen, fine jointed legs and comb antennae. Air: sky-blue swept crescent wings that ride the wind and trailing silk tails. Regional branch: on clear First Wilds nights it turns deep blue and its wings grow star eyespots with dot clusters (astra) and gold radiant points along the rims (light).',
  palette: { base: '#BCD3F0', second: '#5E86C0', accent: '#E9B95C', extra: '#F7F9FC' },
  typeCueSlot: 'base',
  shapeCues: {
    bug: 'a banded furry abdomen, jointed legs and comb antennae',
    air: 'swept crescent wings with hooked tips, sky-blue and white',
    astra: 'a ringed star eyespot with a cluster of pale dots on each wing',
    light: 'gold radiant points along the wing rims',
  },
  hook: 'two big gold feathery (comb) antennae, kept at every stage',
  anchors: [
    'a fluffy furred thorax with a pale ruff under the head',
    'swept crescent forewings with hooked tips and fine veins',
  ],
  eyes: 'compound, large, with a blue iris glow; two',
  stages: [
    {
      formId: formId('aerofuzz'),
      name: 'Aerofuzz',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug', 'air'],
      change: 'base: a round fluffy moth, mostly thorax and head, small crescent wings and big gold antennae',
      anatomy: ['wings', 'floating'],
    },
    {
      formId: formId('aerotuft'),
      name: 'Aerotuft',
      stage: 2,
      from: formId('aerofuzz'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'air'],
      change: 'A developing crest and the emerging markings of Aerosilk',
      anatomy: ['wings', 'floating'],
    },
    {
      formId: formId('aerosilk'),
      name: 'Aerosilk',
      stage: 3,
      from: formId('aerotuft'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'air'],
      change: 'the wings grow long and swept; adds trailing silk tails on the hindwings',
      anatomy: ['wings', 'floating'],
    },
    {
      formId: formId('aerolumen'),
      name: 'Aerolumen',
      stage: 3,
      from: formId('aerotuft'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'light'],
      change:
        'turns deep night-blue and spreads its wings in a raised display; adds gold radiant rims, with a star eyespot and dot cluster on each wing',
      anatomy: ['wings', 'floating'],
      branchNote:
        'Regional branch, First Wilds only: evolves from Aerofuzz at night under a clear sky at level 24 or above.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster form: the moth yardstick and other moth-plan families. Aerofuzz is read by its gold comb antennae and its white ruff on a sky-blue body.',
    'Archetypes avoided: a purple fuzzy bug with big red compound eyes; a white silk moth with blue wings and a black body; a cocoon-to-butterfly line with a pale green pupa. Aerofuzz has no cocoon stage, a blue furred body and gold antennae.',
  ],
  nameNotes: 'Aero (air) + fuzz; aero + silk; aero + lumen (light). All three share the aero- root.',
  alternates: ['Gustmoth', 'Aerofluff'],
  lore: 'Herders on the grassland read the wind by the way Aerosilks drift; a still swarm means a storm.',
};
