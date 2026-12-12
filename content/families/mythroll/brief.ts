import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mythroll'),
  version: 1,
  concept:
    'A three-banded armadillo whose shell bands grew carved with ruin glyphs where it slept in the step-pyramid; it rolls half into a ball to think, and a glyph eye on its head shield glows when it foresees something.',
  inspiration: [
    'the three-banded armadillo: the only armadillo that rolls into a near-perfect ball, its head and tail shields closing the gap',
    'carved step-and-glyph friezes on overgrown step-pyramids',
    'oracle stones and third-eye symbols of seers',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'overgrown step-pyramid ruins',
    'savanna at the forest edge',
    'dry rock shelves above the great sinkhole',
  ],
  plan: 'round',
  motion: 'bob idle (rocking on its ball shell); pounce attack, rolling into the foe',
  typeLogic:
    'Psychic: a glowing third-eye glyph on the head shield that sees ahead; the final form opens a great carved eye on its shell. Rock: stone-hard banded shell plates carved like ruin masonry, with seams and angular step glyphs.',
  palette: { base: '#C48BB0', second: '#F4E2E8', accent: '#5FE0D6', extra: '#7A4468' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic:
      'a glowing teal third-eye glyph on the head shield, with small rays; a large carved glowing eye on the final shell',
    rock: 'stone shell plates with seams, three bands carved with angular step glyphs, stepped plate edges',
  },
  hook: 'a ball-shaped shell of three glyph-carved bands',
  anchors: [
    'mauve stone shell bands with carved step glyphs',
    'pale pink skin on the snout, ears and feet',
    'the glowing teal third-eye glyph on the head shield',
  ],
  eyes: 'small, keen, half-lidded eyes under the head shield (a seer’s look)',
  stages: [
    {
      formId: formId('mythroll'),
      name: 'Mythroll',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['psychic', 'rock'],
      change:
        'base: an armadillo half rolled into a ball of three glyph-carved bands, snout and feet peeking out',
      anatomy: ['legs', 'shell', 'claws', 'tail'],
    },
    {
      formId: formId('mythtumble'),
      name: 'Mythtumble',
      stage: 2,
      from: formId('mythroll'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'rock'],
      change: 'A developing crest and the emerging markings of Mythseer',
      anatomy: ['legs', 'shell', 'claws', 'tail'],
    },
    {
      formId: formId('mythseer'),
      name: 'Mythseer',
      stage: 3,
      from: formId('mythtumble'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'rock'],
      change:
        'stands up on four clawed legs; the shell plates rise into a stepped dome with a large carved eye glyph that glows',
      anatomy: ['legs', 'shell', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: pilot Curlguard and Platefist (red-brown pangolins with shingled scales): Mythroll has broad carved bands, not overlapping scales, and is mauve.',
    'Archetypes avoided: a yellow sand-rolling ground mammal with spiky back; a rolling boulder with a face; a spiked ball. It keeps a snout, ears, clawed feet and a tail.',
  ],
  nameNotes:
    'Myth (oracle lore) + roll (it rolls into a ball); myth + seer. Renamed from Mythoracle (four syllables).',
  alternates: ['Mythball', 'Glyphdillo', 'Mysteroll'],
  lore: 'Pilgrims roll a Mythroll down the pyramid steps; the glyph band that faces up when it stops is read as the year’s omen.',
};
