// Catalog slot: fj-x2-05
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('quagback'),
  version: 1,
  concept:
    'A moor-bog tortoise whose shell is a stack of cut peat blocks, sprouting heather and cotton grass; it grows into a walking burial mound.',
  inspiration: [
    'land tortoises with domed, ridged shells and scaly clawed legs',
    'peat stacks cut and dried on northern moors, and grass-covered burial mounds ringed with standing stones',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['heath and moor', 'bog pools under the pine islands'],
  plan: 'shelled',
  motion: 'slow breathe idle; slam attack (it drops its shell on the foe)',
  typeLogic:
    'Terra: its shell is cut earth, peat stacked like a farmer stacks turf, and the final stage carries a whole barrow of earth and stone.',
  palette: { base: '#6E5038', second: '#A39E88', accent: '#B0569A', extra: '#F3F0E4' },
  typeCueSlot: 'base',
  shapeCues: {
    terra:
      'a flat-bottomed mound of stacked, flat-topped peat blocks in umber; a grassy barrow on the final stage',
  },
  hook: 'a stepped shell of cut peat blocks topped with heather and cotton grass',
  anchors: [
    'peat-block shell with spade-cut seams',
    'grey scaly legs with dark claws and a hooked beak',
    'pink heather and white cotton-grass tufts on top',
  ],
  eyes: 'sleepy (heavy-lidded, patient), two, set behind the beak',
  stages: [
    {
      formId: formId('quagback'),
      name: 'Quagback',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra'],
      change: 'base: a small tortoise under a three-tier stack of peat blocks',
      anatomy: ['shell', 'legs', 'claws', 'beak', 'tail'],
    },
    {
      formId: formId('quagbarrow'),
      name: 'Quagbarrow',
      stage: 2,
      from: formId('quagback'),
      cls: 'l',
      scale: 1,
      types: ['terra'],
      change:
        'the peat stack grows into a domed burial-mound hump, with standing-stone scutes rising from its crown',
      anatomy: ['shell', 'legs', 'claws', 'beak', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a blue turtle with back cannons. Quagback is brown and grey, a land tortoise, and nothing on its back is a tube or a weapon.',
    'Danger list: a quadruped with a plant bulb on its back. The plants are low moor tufts on blocks of earth, never a bulb or a tree.',
    'Archetypes avoided: a tortoise with a tree on its back; a turtle whose shell is a volcano or a castle.',
  ],
  nameNotes: 'Quag (bog) + back; quag + barrow (burial mound).',
  alternates: ['Turfshell', 'Peatback'],
  lore: 'Crofters once cut peat from a sleeping Quagbarrow, and it carried their winter fuel home for them.',
};
