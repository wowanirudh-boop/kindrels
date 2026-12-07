import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('crestwyrm'),
  version: 1,
  concept:
    'The mangrove dragon: a long-necked delta dragon that wades the channels on webbed feet and browses the mangrove crowns, gold plates down its back.',
  inspiration: [
    'long-necked browsing animals and wading water monitors',
    'dragon carvings on delta temple roofs, with swept horns and frilled crests',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangrove channels', 'the tidal lighthouse shallows'],
  plan: 'longneck',
  motion: 'slow neck sway; strikes down from height',
  typeLogic:
    'Dragon: swept-back horns, a frilled crest and gold triangular plates down the neck, back and tail, on a deep saturated teal body.',
  palette: { base: '#1E7568', second: '#C6E6C4', accent: '#EAB43E', extra: '#C2466E' },
  typeCueSlot: 'base',
  shapeCues: { dragon: 'triangular gold plates, swept-back horns, a spined frill' },
  hook: 'a row of gold triangular plates running from the frilled crest down the neck, back and tail',
  anchors: [
    'swept-back gold horns behind a rose-webbed frill',
    'webbed, clawed feet on straight wading legs',
    'pale jade throat and belly',
  ],
  eyes: 'keen, two, on the side of a long muzzle; gold irises',
  stages: [
    {
      formId: formId('crestwyrm'),
      name: 'Crestwyrm',
      stage: 1,
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change: 'single form: long neck raised to browse, plated back, long tail, webbed feet',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other longnecks and drakes; the plates are gold triangles, the frill is webbed rose, no wings.',
    'Archetypes avoided: a sea serpent rising from waves; a plain long-necked dinosaur; a winged fire dragon.',
    'It stands on four legs with webbed feet; the neck is long but the body is never a coil.',
  ],
  nameNotes: 'Crest (its frill and plates) + wyrm (dragon).',
  alternates: ['Mangrovyrm', 'Deltadrake'],
  lore: 'Stilt-town children leave the top mangrove leaves for the Crestwyrm, so it will not eat the roofs.',
};
