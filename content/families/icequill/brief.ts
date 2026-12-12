import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-26 (forms: sh-2-26-a = icequill, sh-2-26-b = icenettle), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('icequill'),
  version: 1,
  concept:
    'A glacier-lake octopus whose arms carry frozen venom quills: rows of ice needles along each arm, suckers beneath, and a frosty mantle with toxic violet rings.',
  inspiration: [
    'blue-ringed octopus and its warning rings',
    'stinging nettle hairs',
    'needle ice and hoarfrost crystals on a frozen lake shore',
  ],
  catalog: {
    kind: 'shared',
    home: 'terrace',
    tier: 4,
    regions: ['tidewater', 'terrace', 'starwell', 'canopy'],
  },
  habitats: ['glacier lakes above the terraces', 'cold tide pools', 'meltwater streams'],
  plan: 'tentacled',
  motion: 'sway idle with the arms rippling; strike attack with a quilled arm',
  typeLogic:
    'Poison: the quills hold venom and the violet rings warn of it, like a blue-ringed octopus. Ice: the quills are needles of frozen water that grow in the glacier lake.',
  palette: { base: '#7FD3E0', second: '#E8F8FA', accent: '#8A4FB0', extra: '#2E5E8C' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'violet warning rings on a bulb-shaped mantle, violet stinging tips',
    ice: 'faceted hexagonal ice needles in rows along the arms, a crown of ice spikes',
  },
  hook: 'rows of faceted ice quills along the arms',
  anchors: [
    'glacial aqua mantle with violet rings',
    'deep blue suckers along the arm undersides',
    'big round eyes under the mantle and a side siphon',
  ],
  eyes: 'round, large, with deep blue irises, set on the head below the mantle',
  stages: [
    {
      formId: formId('icequill'),
      name: 'Icequill',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison', 'ice'],
      change: 'base: a small octopus on four curled arms, each with a row of ice quills',
      anatomy: ['tentacles', 'noLegs'],
    },
    {
      formId: formId('iceplume'),
      name: 'Iceplume',
      stage: 2,
      from: formId('icequill'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'ice'],
      change: 'A developing crest and the emerging markings of Icenettle',
      anatomy: ['tentacles', 'noLegs'],
    },
    {
      formId: formId('icenettle'),
      name: 'Icenettle',
      stage: 3,
      from: formId('iceplume'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'ice'],
      change:
        'grows a tall mantle with a crown of ice spikes; long arms spread wide with quill rows and violet stinging tips',
      anatomy: ['tentacles', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: no other octopus; keep the jellyfish side to the frosty mantle colour only (no bell, no trailing threads).',
    'Archetypes avoided: a jellyfish with red gems; a spiked ice ball; a squid with a crystal on its head.',
  ],
  nameNotes: 'Ice + quill; ice + nettle (the stinging plant). Shared "ice" root.',
  alternates: ['Frostinkle', 'Rimepus'],
  lore: 'Lake ice that forms in needles overnight is said to be a sleeping Icenettle breathing out.',
};
