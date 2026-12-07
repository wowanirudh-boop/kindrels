import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gluedrip'),
  version: 1,
  concept:
    'A creeping sundew cushion of the fog coast: fleshy crimson leaves bristling with stalked hairs that bead with sticky dew, and a face tucked into a leaf-lip fold.',
  inspiration: [
    'sundews: rosettes of leaves with stalked, dew-tipped glandular hairs',
    'cushion plants and succulents of foggy desert coasts',
    'morning fog beading on spider silk',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['Starwell fog coast', 'damp hollows where the desert meets the sea'],
  plan: 'blob',
  motion: 'both pulse slowly and slam by flattening onto prey',
  typeLogic:
    'Grass: a living rosette of leaves with midribs, leaf hands and green undersides. Poison: its glue-dew stings; on Gluemire the dew turns a toxic violet.',
  palette: { base: '#A3243F', second: '#5E9A3C', accent: '#8E3FC4', extra: '#EEF6F4' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'dew bulbs on stalks, toxic violet drops',
    grass: 'leaf lobes with midribs, leaf hands, green leaf undersides',
  },
  hook: 'stalked tentacle-hairs each tipped with a dew drop, bristling from the leaf cushion',
  anchors: [
    'wine-crimson leaf lobes with midribs',
    'green leaf undersides and two leaf hands',
    'a face with a leaf-lip mouth fold and violet irises',
  ],
  eyes: 'two large eyes with violet irises above the leaf-lip mouth; gentle lids, then keen',
  stages: [
    {
      formId: formId('gluedrip'),
      name: 'Gluedrip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['poison', 'grass'],
      change:
        'base: a low cushion of three crimson leaf lobes, a crown of clear dew-tipped hairs and leaf hands',
      anatomy: ['noLegs', 'hands', 'tentacles'],
    },
    {
      formId: formId('gluemire'),
      name: 'Gluemire',
      stage: 2,
      from: formId('gluedrip'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'grass'],
      change:
        'spreads into a wide carnivorous mat; two long tentacle-leaves curl up from it (the new feature) and the dew turns toxic violet',
      anatomy: ['noLegs', 'hands', 'tentacles'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a purple sludge blob. The body is crimson leaves with midribs on green undersides, never violet ooze; violet is only the dew drops.',
    'Not a toothed trap plant: no snapping jaws or teeth; it catches with glue-hairs.',
    'Archetypes avoided: a walking flower bulb; a toxic gas cloud with a grin.',
  ],
  nameNotes:
    'Slot sw-x2-09. Glue + drip (its sticky drops; renamed from Gluedew, read as one syllable); glue + mire (a sticky bog). The stages share "Glue".',
  alternates: ['Gluedrop', 'Dewsnare'],
  lore: 'Fog-coast travellers who wake beside a Gluedrip find every midge for a mile stuck to it, and not one on themselves.',
};
