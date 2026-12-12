// Catalog slot: ic-leg-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sheafwyrm'),
  version: 1,
  concept:
    'The harvest dragon of the farm plains: a long-necked viridian dragon whose wings are fanned wheat sheaves, straw stalk ribs each tipped with a ripe grain head; it comes down on the fields once a year when the grain turns.',
  inspiration: [
    'harvest sheaves stooked in a field, and corn-dolly harvest figures',
    'four-legged winged dragons of heraldry with back plates and a long neck',
    'barley awns and the sickle used to cut them',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'farm plains (hinterland), over ripe fields at harvest',
    'the granary silos at the edge of the capital wards',
  ],
  plan: 'drake',
  motion: 'slow breathe idle, the sheaf wings rustling; swoop attack',
  typeLogic:
    'Dragon: an ancient four-legged winged wyrm with horns and triangular back plates. Grass: the wings, mane and the harvest itself grow from it; it is the grain field given a body.',
  palette: { base: '#1F6E63', second: '#D9A93C', accent: '#F2DFA0', extra: '#7A5230' },
  typeCueSlot: 'base',
  shapeCues: {
    dragon:
      'sickle-curved horns, triangular back plates along spine and tail, a long neck and four clawed legs',
    grass: 'grain heads (leaf ovals with kernel seams) on straw stalk ribs, a mane of barley awns',
  },
  hook: 'wings fanned like wheat sheaves: straw stalk ribs, each tipped with a ripe gold grain head',
  anchors: [
    'deep viridian hide with a pale straw belly',
    'gold grain heads on straw ribs',
    'husk-brown sickle horns',
  ],
  eyes: 'keen with gold irises; no brows; jaw seam and a nostril only',
  stages: [
    {
      formId: formId('sheaflet'),
      name: 'Sheafsprig',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['dragon', 'grass'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('strawcoil'),
      name: 'Strawwhorl',
      stage: 2,
      from: formId('sheaflet'),
      cls: 'm',
      scale: 1,
      types: ['dragon', 'grass'],
      change: 'A developing crest and the emerging markings of Sheafwyrm',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('sheafwyrm'),
      name: 'Sheafwyrm',
      stage: 3,
      from: formId('strawcoil'),
      cls: 'xl',
      scale: 1,
      types: ['dragon', 'grass'],
      change:
        'single legendary form: a four-legged viridian dragon with sheaf wings, a barley-awn mane, sickle horns and triangular back plates',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a green flying serpent dragon with no legs; this is a four-legged, plated, long-necked wyrm with gold sheaf wings.',
    'Archetypes avoided: a leafy long-necked herbivore with a flower ruff; a dragon made of a scarecrow; a plain green western dragon (the wing fan of grain heads is the read).',
  ],
  nameNotes: 'Sheaf (a bound bundle of cut grain) + wyrm (old word for dragon).',
  alternates: ['Harrowyrm', 'Gleanwing'],
  lore: 'Farmers leave the last sheaf of every harvest standing in the field; by morning a Sheafwyrm has taken it.',
};
