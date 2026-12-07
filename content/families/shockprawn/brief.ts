// Catalog slot: ic-x2-02 (forms ic-x2-02-a, ic-x2-02-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('shockprawn'),
  version: 1,
  concept: 'x',
  inspiration: ['mantis shrimp', 'x'],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['x'],
  plan: 'crustacean',
  motion: 'x',
  typeLogic: 'x',
  palette: { base: '#E07A3A', second: '#2E8C8A', accent: '#FFE14A', extra: '#FBEBD0' },
  typeCueSlot: 'base',
  shapeCues: { fighting: 'x', electric: 'x' },
  hook: 'x',
  anchors: ['x'],
  eyes: 'x',
  stages: [
    {
      formId: formId('shockprawn'),
      name: 'Shockprawn',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting', 'electric'],
      change: 'x',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('smashprawn'),
      name: 'Smashprawn',
      stage: 2,
      from: formId('shockprawn'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'electric'],
      change: 'x',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
  ],
  lookAlikeWatch: ['x'],
  nameNotes: 'x',
  alternates: ['x', 'y'],
  lore: 'x',
};
