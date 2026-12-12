// Catalog slot: ic-x2-05 (forms ic-x2-05-a, ic-x2-05-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sunpray'),
  version: 1,
  concept:
    'A lamplighter mantis of the gas-lit streets: it holds its raptorial forearms raised with glowing filament tips like street lamps, a sunburst crest of star points behind its head; it grows into a fencer with sabre forearms.',
  inspiration: [
    'praying mantises and their folded raptorial forelegs',
    'lamplighters and gas street lamps with glowing filaments',
    'fencing: the en-garde stance and the sabre',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'the gas-lit capital wards at dusk',
    'canal towpaths under street lamps',
    'farm plains hedges (hinterland)',
  ],
  plan: 'mantid',
  motion: 'sway idle, the lamp tips glowing; strike attack',
  typeLogic:
    'Fighting: an ambush striker that becomes a duellist, with trapezoid forearm guards and a fencer’s stance. Light: its forearm tips glow like lamp filaments and its crest radiates star points.',
  palette: { base: '#F2E6A0', second: '#56692A', accent: '#FFFBE6', extra: '#C8402F' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting:
      'raptorial striking forearms; on Sunsabre a red trapezoid guard at each elbow and a lunging fencer’s stance',
    light:
      'a radial star-point crest with a white-gold inner star; glowing filament bulbs and star flares at the forearm tips',
  },
  hook: 'a radial star-point crest behind the head; forearm tips that glow like lamp filaments',
  anchors: [
    'pale gold chitin with olive wing cases and abdomen bands',
    'the radial star crest',
    'compound eyes with red irises',
  ],
  eyes: 'compound with red irises; mandibles as a small olive mouthpart',
  stages: [
    {
      formId: formId('sunpray'),
      name: 'Sunpray',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting', 'light'],
      change:
        'base: a mantis with a triangular head, a long thin prothorax and a star crest; its spined forelegs are folded in the praying pose with a glowing lamp-filament bulb at each tibia hook',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('sunflare'),
      name: 'Sunglint',
      stage: 2,
      from: formId('sunpray'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'light'],
      change: 'A developing crest and the emerging markings of Sunsabre',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('sunsabre'),
      name: 'Sunsabre',
      stage: 3,
      from: formId('sunflare'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'light'],
      change:
        'the forearms lengthen into sabres with star flares at the tips and red trapezoid elbow guards, held in a lunging fencer’s guard',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a green mantis with scythe blades for arms. Sunsabre is pale gold, its blades are narrow sabres ending in star flares, and it stands en garde.',
    'Archetypes avoided: a sun-disc halo (the crest is a spiky star of chitin, not a ring); a knight in armour (no worn guards: the trapezoids are the forearm’s own segments).',
  ],
  nameNotes: 'Sun + pray (the mantis’s posture, and its prey); sun + sabre.',
  alternates: ['Lampmantis', 'Wickstrike'],
  lore: 'Old lamplighters swear the street lamps on Canal Row are lit each dusk before they get there.',
};
