// Catalog slot: ic-x3-01 (forms ic-x3-01-a, ic-x3-01-b, ic-x3-01-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sedgejab'),
  version: 2,
  concept:
    'A ruff, the sparring sandpiper of wet meadows: a downy sedge-green chick grows into a leaping, wing-raised juvenile and then a lekking male whose huge collar of sedge-blade feathers flares round his head like a harvest stook as he jabs with his bill.',
  inspiration: [
    'ruff males sparring at the lek: leaping, wings raised, bills jabbing, the ruff and ear tufts fanned',
    'sedge and grass blades, and the straw stooks stacked in canal-side hay meadows',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'farm plains (wet hay meadows along the canals)',
    'farm plains (flooded field margins by the old settling beds)',
  ],
  plan: 'wader',
  motion: 'bob idle; strike attack (a bill jab; Stookjab lunges with its ruff fanned)',
  typeLogic:
    'Grass: a meadow bird whose back plumage, ear tufts and ruff grow as sedge blades with midribs. Fighting: ruff males really spar at the lek, leaping with raised wings and jabbing with their bills.',
  palette: { base: '#9BBE5A', second: '#F2E8C8', accent: '#C4532F', extra: '#6E4E2E' },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'leaf ovals: sedge-blade feathers with a midrib on the back, ear tufts and the fanned ruff',
  },
  hook: 'a collar of sedge-blade feathers round the neck, from a few downy blades to a huge fanned ruff',
  anchors: [
    'orange-red legs and a rust bare face patch',
    'a short straight dark bill used for jabbing',
    'cream breast and a scalloped sedge-green back',
  ],
  eyes: 'keen (alert, a level upper lid), two, set on the side of a small round head; a dark bill',
  stages: [
    {
      formId: formId('sedgejab'),
      name: 'Sedgejab',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'fighting'],
      change:
        'base: a round downy chick crouched low on big orange feet, three sedge-blade down tufts on its crown',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
    {
      formId: formId('scythejab'),
      name: 'Scythejab',
      stage: 2,
      from: formId('sedgejab'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'fighting'],
      change:
        'long-legged and upright, leaping to spar: both wings raised high over the back like scythes, a first short collar of sedge blades',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
    {
      formId: formId('stookjab'),
      name: 'Stookjab',
      stage: 3,
      from: formId('scythejab'),
      cls: 'l',
      scale: 1,
      types: ['grass', 'fighting'],
      change:
        'a heavy lekking male hunched forward, bill down: a huge fanned stook-like ruff round the head, two tall ear tufts, wings drooped and tail cocked',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other waders and cranes (Fenstilt and the long-legged herons); keep the short jabbing bill, orange legs and the sedge-blade ruff together.',
    'Archetypes avoided: a fighting bird with a leek or stalk weapon; a crested fighting rooster. Its weapon is only its bill and its raised wings, no held objects.',
  ],
  nameNotes:
    'Sedge (the grass) + jab; scythe + jab (scythe-curved raised wings); stook (a stack of sheaves, like the fanned ruff) + jab. The shared "-jab" names the bill-jabbing sparrer.',
  alternates: ['Sedgeruff', 'Lekjab'],
  lore: 'Each spring the canal meadows fill with Stookjab leks, and lock keepers swear no two ruffs are ever the same colour.',
};
