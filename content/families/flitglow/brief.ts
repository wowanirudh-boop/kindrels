import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-3-34 (forms: sh-3-34-a = flitglow, sh-3-34-b = flitbeam, sh-3-34-c = flitcorona), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('flitglow'),
  version: 1,
  concept:
    'A dawn fruit bat with a fox face and a ruff of sun-ray fur round it; its wing membranes are banded apricot to pink like a sunrise, and its ruff grows into a full corona.',
  inspiration: [
    'flying foxes: fruit bats with fox-like muzzles, big eyes and small round ears',
    'sunrise colour bands over the terraces',
    'the solar corona seen round an eclipse',
  ],
  catalog: { kind: 'shared', home: 'terrace', tier: 2, regions: ['tidewater', 'terrace'] },
  habitats: ['orchard terraces at dawn', 'mangrove fruit groves of the delta'],
  plan: 'chiropter',
  motion: 'hover idle (Flitglow sways as it hangs) with slow wing beats; swoop attack',
  typeLogic:
    'Light: it flies at first light and its ruff of rays glows like the rising sun. Air: a strong flier on wide wings.',
  palette: { base: '#F2A93B', second: '#5A3A66', accent: '#FFF0A8', extra: '#F7A6B4' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'a radial ruff of pointed white-gold fur rays round the face, a full corona at the final',
    air: 'wide swept membrane wings raised in flight',
  },
  hook: 'the sun-ray fur ruff round the face, larger each stage',
  anchors: [
    'plum fur body and fox-like muzzle with a pink nose',
    'apricot wing membranes banded with dawn pink, finger bones dividing the bands',
    'small round ears and big round eyes',
  ],
  eyes: 'round and large with apricot irises (a dusk-and-dawn flier); a short mouth line under the muzzle',
  stages: [
    {
      formId: formId('flitglow'),
      name: 'Flitglow',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['light', 'air'],
      change:
        'base: a plum bat pup that hangs by its feet with its wings wrapped round its body, a small ray ruff round the face peeking out below',
      anatomy: ['wings', 'jaws', 'floating'],
    },
    {
      formId: formId('flitbeam'),
      name: 'Flitbeam',
      stage: 2,
      from: formId('flitglow'),
      cls: 's',
      scale: 1,
      types: ['light', 'air'],
      change: 'flies with its wings half open; the ruff tufts lengthen into beams',
      anatomy: ['wings', 'jaws', 'floating'],
    },
    {
      formId: formId('flitcorona'),
      name: 'Flitcorona',
      stage: 3,
      from: formId('flitbeam'),
      cls: 'm',
      scale: 1,
      types: ['light', 'air'],
      change: 'very wide wings raised high; the ruff closes into a full corona of rays round the head',
      anatomy: ['wings', 'jaws', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet/Choirwing (grey mouse-bat with huge ears); this line is apricot and plum, fox-faced, with small ears and a ray ruff.',
    'Archetypes avoided: a blue cave bat with no eyes and a huge mouth; a purple bat with a crossed-wing body; a sun-maned lion.',
    'The ruff is fur, never a separate sun disc or crown.',
  ],
  nameNotes: 'Flit (quick flight) + glow; flit + beam; flit + corona. Shared root: flit-.',
  alternates: ['Dawnwing', 'Sunfox'],
  lore: 'Orchard keepers say the sun rises late on days the Flitcoronas sleep in.',
};
