import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cowlspin'),
  version: 1,
  concept:
    'A raft-fishing spider of the mangrove pools: a hooded front body, hooked fangs and pale crescent markings on a near-black back.',
  inspiration: [
    'raft and fishing spiders that sit on the water film and sense ripples with their legs',
    'a monk’s hooded cowl drawn forward over the face',
    'the thin crescent of a new moon over dark water',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 6,
    regions: ['tidewater', 'terrace', 'starwell', 'fjord', 'canopy', 'first-wilds'],
  },
  habitats: ['mangrove pools', 'still water under stilt towns'],
  plan: 'arachnid',
  motion:
    'breathe idle with legs tapping the water film; pounce attack (Cowlfang strikes down with its fangs)',
  typeLogic:
    'Dark: a night hunter that waits unseen under its hood. Crescents on the hood rim and back, hooked fangs, a near-black and plum body.',
  palette: { base: '#3A2C44', second: '#EADCC8', accent: '#C2569A', extra: '#8E7FA6' },
  typeCueSlot: 'base',
  shapeCues: { dark: 'hooked crescent fangs, a hood with a crescent rim and pale crescent markings' },
  hook: 'a hooded front body: the carapace arches forward over the eyes like a cowl with a pale crescent rim',
  anchors: [
    'two pale hooked fangs under the hood',
    'pale crescent markings on a near-black plum abdomen',
    'long jointed legs with lilac knee bands',
  ],
  eyes: 'keen, two, set deep under the hood with plum-magenta irises; no brows',
  stages: [
    {
      formId: formId('cowlspin'),
      name: 'Cowlspin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change:
        'base: a small hooded spider standing low on eight arching legs, two pale crescents on its back',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('cowlfang'),
      name: 'Cowlfang',
      stage: 2,
      from: formId('cowlspin'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change:
        'rears up on its back legs with the front legs raised; the fangs grow into long hooks and a full crescent moon marks the abdomen',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other arthropods (mantis, shrimp, millipede, beetles); the hood and crescents are unique to this line.',
    'Archetypes avoided: a striped yellow-and-black orb weaver; a red-and-black spider with a face on its abdomen; a hairy brown tarantula.',
    'Keep the colours near-black and plum with pale crescents: no red hourglass, no web held as a prop.',
  ],
  nameNotes: 'Cowl (hood) + spin; cowl + fang. The hood names both stages.',
  alternates: ['Hoodrift', 'Monkspin'],
  lore: 'Barge children say a Cowlspin under the pier counts every footstep; by the hundredth it knows you.',
};
