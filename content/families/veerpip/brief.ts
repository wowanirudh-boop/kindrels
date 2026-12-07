// Catalog slot: fw-x3-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('veerpip'),
  version: 2,
  concept:
    'A fuzzy pterosaur of the fossil cliffs whose skull crest is layered rock: a ground-walking chick with a stub of slate grows into a glider crowned by a tall stone spire.',
  inspiration: [
    'crested pterosaurs: fuzzy bodies, a long fourth wing finger and toothy beaks',
    'layered red-rock cliffs and sandstone spires shaped by wind',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['the fossil cliffs', 'red-rock desert updrafts'],
  plan: 'chiropter',
  motion:
    'Veerpip bobs as it walks on its folded wings; Veercrag hangs on updrafts; Veerspire banks and glides; all swoop to attack',
  typeLogic:
    'Rock: the crest grows in slate strata like the cliffs it nests on. Air: membrane wings on a long finger ride cliff updrafts.',
  palette: { base: '#C8764E', second: '#F1D6BC', accent: '#5F6F86', extra: '#FFF3DE' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'a crest of stacked slate plates with strata seams, sweeping back from the skull',
    air: 'wide pale membrane wings on a long finger bone, held up or spread in a glide',
  },
  hook: 'a slate rock crest that grows from a stub into a tall spire',
  anchors: [
    'terracotta fuzz with a pale sandstone belly and membranes',
    'a long toothy beak with two ivory teeth showing',
    'slate-blue layered crest',
  ],
  eyes: 'round on the chick, keen then stern later; slate irises',
  stages: [
    {
      formId: formId('veerpip'),
      name: 'Veerpip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock', 'air'],
      change:
        'base: a fuzzy chick walking on all fours as pterosaurs did on the ground: the wings fold into front legs with the long finger furled up over the back, body low and level, neck raised, a two-plate crest',
      anatomy: ['legs', 'wings', 'jaws', 'claws'],
    },
    {
      formId: formId('veercrag'),
      name: 'Veercrag',
      stage: 2,
      from: formId('veerpip'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'air'],
      change:
        'takes to the air: hangs upright in an updraft on the upstroke, legs dangling with claws open and both broad wings raised high behind it in a deep V; the crest gains a third plate',
      anatomy: ['wings', 'jaws', 'floating', 'claws'],
      branchNote: 'Suggested condition: level.',
    },
    {
      formId: formId('veerspire'),
      name: 'Veerspire',
      stage: 3,
      from: formId('veercrag'),
      cls: 'l',
      scale: 1,
      types: ['rock', 'air'],
      change:
        'a banking glider: the body is long and level with the legs trailing straight back, the far wing rises behind and the near wing sweeps low into a wide arrowhead span; the crest stacks up into a tall upright spire of slate',
      anatomy: ['wings', 'jaws', 'floating', 'claws'],
      branchNote: 'Suggested condition: level.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Echolet and Choirwing (membrane wings): this line has no ears, a long beak and a rock crest instead.',
    'Archetypes avoided: a grey stone-skinned fanged pterosaur; a purple big-eared bat. The body stays terracotta and fuzzy, the crest replaces ears, and the beak is long and slim.',
  ],
  nameNotes: 'Veer (to swerve in the air) + pip; veer + crag; veer + spire.',
  alternates: ['Cragpip', 'Spireveer'],
  lore: 'Cliff dwellers read the weather from Veerspire crests: when they hum in the wind, a storm is a day away.',
};
