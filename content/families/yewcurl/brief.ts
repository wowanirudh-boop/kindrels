// Catalog slot: fw-x3-07
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('yewcurl'),
  version: 1,
  concept:
    'A tree-fern sprite of the giant-tree forest: a little fern creature on root feet with a fiddlehead rolled over its top, which unrolls into an arching frond and frond arms, and finally grows into a walking tree-fern with a shaggy trunk and a crown of fronds.',
  inspiration: [
    'tree ferns, a living-fossil plant group older than the dinosaurs',
    'fiddleheads (croziers) of young fern fronds and the scroll of a violin head',
    'forest spirits that walk on their roots in folk tales',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds giant-tree forest floor', 'damp ravines around the origin tree'],
  plan: 'plant',
  motion: 'sway idle from the roots; strikes with a frond; Yewtower slams with its crown',
  typeLogic:
    'Grass: a fern from fiddlehead to tree-fern, green fronds and a brown fibrous trunk, rooted feet.',
  palette: { base: '#5E9E4A', second: '#7A5232', accent: '#B8D878', extra: '#C0703A' },
  typeCueSlot: 'base',
  shapeCues: {
    grass:
      'a fern-green body, pale green pinnate leaflets along arching fronds, a rolled fiddlehead, root toes',
  },
  hook: 'a fiddlehead (crozier) rolled into a spiral, fuzzed with rusty scale hairs; kept as the curl at the frond tip and the new crozier in the crown',
  anchors: [
    'fern-green body with a face on its front',
    'brown jointed root legs with splayed rootlet toes',
    'pale green pinnate leaflets once the fronds unroll',
  ],
  eyes: 'round, large and glossy, set on the front of the body; a small smile',
  stages: [
    {
      formId: formId('yewcurl'),
      name: 'Yewcurl',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass'],
      change:
        'base: a pear-shaped fern sprite on two root legs, a big fiddlehead rolled over its top, two tiny curled arms',
      anatomy: ['roots', 'legs', 'hands'],
    },
    {
      formId: formId('yewfrond'),
      name: 'Yewfrond',
      stage: 2,
      from: formId('yewcurl'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'grows tall as its fiddlehead unrolls into an arching frond and its little arms open into fronds; the fiddlehead unrolls into an arching frond (its tip still curled) beside a new crozier, and the arms open into pinnate frond arms',
      anatomy: ['roots', 'legs', 'hands'],
      branchNote: 'Suggested condition: level up.',
    },
    {
      formId: formId('yewtower'),
      name: 'Yewtower',
      stage: 3,
      from: formId('yewfrond'),
      cls: 'l',
      scale: 1,
      types: ['grass'],
      change:
        'becomes a tree-fern: a tall shaggy brown trunk of old frond bases on three root feet, a crown of arching fronds and a new fiddlehead curling up from its centre',
      anatomy: ['roots', 'legs'],
      branchNote: 'Suggested condition: level up in the giant-tree forest.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Dropod line (a leafy pod on root legs); Yewcurl differs with the rolled crozier, no leaf head, and a face on the body.',
    'Archetypes avoided: a bulb-backed green quadruped; a palm-tree long-neck with fruit under its chin; a potted plant or stump with a face.',
    'The face sits on a living body with legs and arms, never on a pot or a log.',
  ],
  nameNotes: 'Yew (an ancient tree) + curl; yew + frond; yew + tower. All share the Yew- prefix.',
  alternates: ['Crozling', 'Fiddlefern', 'Scrollsprout'],
  lore: 'Yewtowers stand so still among the giant trees that travellers shelter under them, and wake to find they have been walked a mile.',
};
