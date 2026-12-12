import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-23 (forms: sh-2-23-a = inkwisp, sh-2-23-b = inkwraith), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('inkwisp'),
  version: 1,
  concept:
    'The ghost of a carp painted in ink wash, swimming through mountain mist: a real fish head and hand-like fins, its rear body dissolving into curling ink mist instead of a tail.',
  inspiration: [
    'koi and river carp: barbels, gill covers, big rounded scales',
    'ink-wash brush painting of fish and mist',
    'mist rolling over mountain terraces at dawn',
  ],
  catalog: { kind: 'shared', home: 'terrace', tier: 2, regions: ['terrace', 'fjord'] },
  habitats: ['misty terrace ponds', 'fog-filled valleys at dawn', 'fjord sea mist'],
  plan: 'floater',
  motion: 'hover idle with a slow swimming bob; swoop attack',
  typeLogic:
    'Ghost: a carp spirit that swims in air; it has no tail, only ink mist that unwinds into curls. The spirit-cyan eyes and fin edges carry the glow.',
  palette: { base: '#8E86B8', second: '#E6E4F2', accent: '#2E2A4F', extra: '#6FE3D6' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost:
      'a rear body trailing off into hanging smoke tongues and a spiral mist curl, no feet, lavender-grey',
  },
  hook: 'the ink-mist curls where the tail should be',
  anchors: [
    'carp head with a gill cover, round lips and barbels',
    'rounded scale rows on a lavender body with a pale mist belly',
    'hand-like pectoral fins with cyan edges',
  ],
  eyes: 'glow (spirit cyan), two, set high on the head behind the lips',
  stages: [
    {
      formId: formId('inkwisp'),
      name: 'Inkwisp',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a short round carp spirit, an ink-mist spiral for a tail, its rear trailing off into hanging smoke tongues, a billowing ink-cloud dorsal fin',
      anatomy: ['floating', 'noLegs', 'fins'],
    },
    {
      formId: formId('inkhaze'),
      name: 'Inkhaze',
      stage: 2,
      from: formId('inkwisp'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Inkwraith',
      anatomy: ['floating', 'noLegs', 'fins'],
    },
    {
      formId: formId('inkwraith'),
      name: 'Inkwraith',
      stage: 3,
      from: formId('inkhaze'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'a long arched ghost carp with long barbels and flowing fins; the ink-cloud dorsal fin billows up tall, the smoke tongues hang longer and the mist tail winds into a big spiral',
      anatomy: ['floating', 'noLegs', 'fins'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Raggard and Pennantom are cloth ghosts; here the rear is ink mist curls, never cloth.',
    'Archetypes avoided: a carp that becomes a sea serpent (it stays short and carp-shaped); a flopping golden fish; a balloon ghost.',
  ],
  nameNotes: 'Ink + wisp; ink + wraith. Shared "ink" root.',
  alternates: ['Mistkoi', 'Sumicarp'],
  lore: 'On misty mornings the terrace ponds look empty; the carp have gone swimming in the fog.',
};
