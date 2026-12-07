import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('clodskip'),
  version: 2,
  concept:
    'A mudskipper of the tidal flats that props itself up on its pectoral fins, raises a tall spotted dorsal fin, and finally carries little mud volcanoes on its back.',
  inspiration: [
    'mudskippers: goggle eyes on top of the head, fin-walking, sail-like dorsal fins with blue spots',
    'the mud volcanoes and bubbling vents of delta flats',
    'clods of drying estuary mud',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 2, regions: ['tidewater', 'canopy'] },
  habitats: ['tidal mud flats', 'mangrove creek banks', 'mud-volcano fields'],
  plan: 'hopper',
  motion: 'breathe idle with a dorsal-fin flick; pounce attack (Clodcrater and Clodwyrm slam)',
  typeLogic:
    'Terra: a fish that lives on the mud. Its colours are ochre and umber, its back is dabbed with dark mud, and the final carries flat-bottomed mud-volcano cones.',
  palette: { base: '#B98A45', second: '#EFDDB8', accent: '#6E4A2C', extra: '#3FA6C4' },
  typeCueSlot: 'accent',
  shapeCues: {
    terra: 'flat-bottomed umber mud dabs and, on the final, flat-bottomed mud-volcano cones',
    dragon: 'swept-back horns and a row of triangular back plates in deep teal',
  },
  hook: 'a tall umber dorsal fin with blue spots, raised like a sail behind the head',
  anchors: [
    'goggle eyes on turrets on top of a blunt head',
    'fan-tipped pectoral fins it props itself up on, like arms',
    'a tapering tail resting on the mud with a fan tail fin',
  ],
  eyes: 'round, two, close together on raised turrets on top of the head, umber iris; a wide flat mouth line',
  stages: [
    {
      formId: formId('clodskip'),
      name: 'Clodskip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra'],
      change: 'base: a big-headed fry lying on the mud with a small dorsal fin and stubby pectoral fins',
      anatomy: ['fins', 'tail', 'jaws'],
    },
    {
      formId: formId('clodfin'),
      name: 'Clodfin',
      stage: 2,
      from: formId('clodskip'),
      cls: 's',
      scale: 1,
      types: ['terra'],
      change:
        'props its front up high on the pectoral fins; the dorsal fin grows tall; adds a low second dorsal fin',
      anatomy: ['fins', 'tail', 'jaws'],
    },
    {
      formId: formId('clodcrater'),
      name: 'Clodcrater',
      stage: 3,
      from: formId('clodfin'),
      cls: 'l',
      scale: 1,
      types: ['terra'],
      change:
        'a heavy, broad-headed adult; two small mud-volcano cones grow on its back behind the dorsal fin',
      anatomy: ['fins', 'tail', 'jaws'],
    },
    {
      formId: formId('clodwyrm'),
      name: 'Clodwyrm',
      stage: 3,
      from: formId('clodfin'),
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change:
        'drops into a long, low forward lunge, head down and jaws first; the dorsal fin grows into a great sail along the whole back, fired brick red; adds swept-back horns; the ochre hide stays, with a crust of soil along the belly',
      anatomy: ['fins', 'tail', 'jaws', 'horns'],
      branchNote:
        'Regional branch: a Clodfin that basks on the hot mud volcanoes of the Tidewater flats fires hard like brick and becomes a dragon.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other amphibious and frog-like hoppers; keep the long tapering fish tail and the fin-arms so it never reads as a frog or toad.',
    'Archetypes avoided: a blue mud fish with orange gills; a round brown ground fish with whiskers; a desert ground dragon.',
    "The final's cones are small and flat-bottomed, sitting low on the back, never cannons or a shell.",
  ],
  nameNotes: 'Clod + skip; clod + fin; clod + crater. Branch: clod + wyrm. Shared sound: "clod".',
  alternates: ['Mudgoggle', 'Flatskipper'],
  lore: "On the evening flats, a Clodcrater's cones smoke when the tide comes in, and fishers row home.",
};
