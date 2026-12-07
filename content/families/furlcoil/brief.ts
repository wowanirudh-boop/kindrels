import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-3-14 (forms: sh-3-14-a = furlcoil, sh-3-14-b = furlshell, sh-3-14-c = furlfrond, te-rb-03 = furlspring), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('furlcoil'),
  version: 1,
  concept:
    'A garden snail whose shell is a living fiddlehead fern: a tight green crozier with rusty fuzz that slowly unfurls into fronds as it grows.',
  inspiration: [
    'fiddlehead fern croziers and their rusty papery scales',
    'garden snail with eye stalks and a frilled foot',
    'clock and watch mainsprings (the Terrace branch)',
  ],
  catalog: { kind: 'shared', home: 'terrace', tier: 2, regions: ['terrace', 'iron-capital'] },
  habitats: ['damp terrace walls under ferns', 'Iron Capital rain gutters and park beds'],
  plan: 'shelled',
  motion: 'slow breathe with the eye stalks swaying; slam attack (the coil swings down)',
  typeLogic:
    'Grass: the shell is a fern crozier that grows and unfurls. The Terrace branch winds its coil so tight on the old mill gears that it sets into a riveted iron spring (Metal).',
  palette: { base: '#5FA34A', second: '#E3DCB8', accent: '#2F6B3A', extra: '#9A5A3A' },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'a curled green crozier with leaflet bumps and unfurling pinnae',
    metal: 'a banded steel spring coil with round rivets and a copper inner edge',
  },
  hook: 'the fiddlehead coil shell, its spiral readable at icon size',
  anchors: [
    'a tight spiral coil rising from the back of the foot',
    'pale olive foot with a frilled skirt',
    'two eye stalks and two short lower feelers',
  ],
  eyes: 'round, on the tips of two eye stalks (the far stalk shorter); a small closed mouth under the feelers',
  stages: [
    {
      formId: formId('furlcoil'),
      name: 'Furlcoil',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass'],
      change: 'base: a small snail with a tight fuzzy crozier coil and big eye stalks',
      anatomy: ['shell', 'noLegs', 'tentacles'],
    },
    {
      formId: formId('furlshell'),
      name: 'Furlshell',
      stage: 2,
      from: formId('furlcoil'),
      cls: 's',
      scale: 1,
      types: ['grass'],
      change: 'a bigger, taller coil; the first pinnae unfurl from its outer edge',
      anatomy: ['shell', 'noLegs', 'tentacles'],
    },
    {
      formId: formId('furlfrond'),
      name: 'Furlfrond',
      stage: 3,
      from: formId('furlshell'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'the coil opens into a crown of three unfurled fronds rising above the shell; the core stays coiled; a mossy frill on the foot',
      anatomy: ['shell', 'noLegs', 'tentacles'],
    },
    {
      formId: formId('furlspring'),
      name: 'Furlspring',
      stage: 3,
      from: formId('furlshell'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change:
        'the coil sets into a banded, riveted steel spring with a copper inner edge; the foot turns dark grey',
      anatomy: ['shell', 'noLegs', 'tentacles'],
      branchNote:
        'Terrace Highlands only: Furlshell levels up on the shingle under the broken aqueduct (climate coast; the aqueduct-shingle habitat once Terrace habitats are registered).',
    },
  ],
  lookAlikeWatch: [
    'Roster: Curlguard (a curled armoured roller); Furlcoil has no limbs and a plant coil, not plates.',
    'Archetypes avoided: a snail with a spiral stone shell; a slug that wears a leaf; a coiled ammonite fossil creature.',
    'The coil is a stem that rises from the foot and curls inward, so it reads as a fern, not a seashell.',
  ],
  nameNotes: 'Furl (to roll up, as a fern) + -in; furl + shell; furl + frond; furl + spring.',
  alternates: ['Crozail', 'Fernsnail'],
  lore: 'Terrace farmers leave the fiddleheads with eyes alone; they unroll into the best shade ferns.',
};
