import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('chillcurl'),
  version: 1,
  concept:
    'A glacier millipede of the headwaters: every body ring carries a hexagonal ice plate, and it curls into a frosted wheel when disturbed.',
  inspiration: [
    'pill millipedes and giant millipedes that coil up for defence',
    'hexagonal ice crystals and the blue of glacier crevasses',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 2, regions: ['tidewater', 'terrace'] },
  habitats: ['snowy headwater mountains', 'meltwater gullies under glacier ice'],
  plan: 'myriapod',
  motion: 'slither idle with a ripple of legs; strike attack (Chillipede lashes down from its raised front)',
  typeLogic:
    'Bug: a segmented body with a pair of jointed legs on every ring. Ice: a white hexagonal ice plate on every ring and a deep frost-blue shell.',
  palette: { base: '#3D68A8', second: '#EAF6FF', accent: '#8FE3F0', extra: '#22396A' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'a chain of body rings, each with a pair of jointed legs',
    ice: 'a white hexagonal ice plate standing on every ring',
  },
  hook: 'a hexagonal white ice plate standing proud on every body ring, a crystal crest down the back',
  anchors: [
    'deep frost-blue rounded body rings',
    'pale ice-cyan jointed legs, one pair per ring',
    'a rounded head with short clubbed antennae and small mandibles',
  ],
  eyes: 'bead, two, glossy and dark on the side of the rounded head',
  stages: [
    {
      formId: formId('chillcurl'),
      name: 'Chillcurl',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug', 'ice'],
      change:
        'base: a short millipede whose rear half is rolled up into a frosted wheel behind its walking front',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('chillcoil'),
      name: 'Chillspiral',
      stage: 2,
      from: formId('chillcurl'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'ice'],
      change: 'A developing crest and the emerging markings of Chillipede',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('chillipede'),
      name: 'Chillipede',
      stage: 3,
      from: formId('chillcoil'),
      cls: 'l',
      scale: 1,
      types: ['bug', 'ice'],
      change:
        'uncurls into a long millipede that raises its front half high; adds long hooked ice-crystal mandibles',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other arthropods (the hooded spider, the snapping shrimp, the beetles); the ice-plate crest is unique to this line.',
    'Archetypes avoided: a purple poison centipede with a horned head; a rolling armoured woodlouse ball; a segmented rock serpent.',
    'Never a smooth serpent: every ring keeps its legs and plate, and the rings stay distinct.',
  ],
  nameNotes: 'Chill + curl; chill + centipede/millipede. The "chill" sound carries the line.',
  alternates: ['Frostcoil', 'Rimepede'],
  lore: 'Ice cutters say a Chillcurl rolled up in a crevasse is the only ice that never melts in summer.',
};
