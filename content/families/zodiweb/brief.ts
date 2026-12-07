import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zodiweb'),
  version: 1,
  concept:
    'A night orb-weaver whose raised abdomen carries a constellation of pale dots and crescent hooks; it grows into a web-caster holding an orb of silk, or, in First Wilds storms, into a lightning-striped storm spider.',
  inspiration: [
    'orb-weaver spiders and their patterned abdomens',
    'net-casting spiders that hold their web between the front legs',
    'star charts and constellation lines',
  ],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 2, regions: ['tidewater', 'first-wilds'] },
  habitats: ['First Wilds tidal estuary reeds at night', 'Tidewater pier pilings'],
  plan: 'arachnid',
  motion: 'breathe idle low on its legs; pounce attack',
  typeLogic:
    'Dark: a near-black plum night hunter with crescent hook marks and hooked fangs. Astra: its abdomen is a star chart, pale dots joined by constellation lines, and Zodispinner holds an orbit-ring of silk. Regional branch: in First Wilds thunderstorms the dots fade and the abdomen lights with zigzag bolts ending in a forked spark (electric).',
  palette: { base: '#3A2B4A', second: '#8C6FA6', accent: '#EDE6FF' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'pale crescent hooks on a near-black plum abdomen, hooked fangs',
    astra: 'a constellation of pale dots joined by lines, and an orbit ring of silk',
    electric: 'zigzag lightning stripes and a forked spark at the spinnerets',
  },
  hook: 'the big raised plum abdomen with crescent hook marks, kept on every branch',
  anchors: ['eight long plum legs with mauve knee bands', 'four eyes and two mauve hooked fangs'],
  eyes: 'four bead eyes in two rows (bug and astra forms may have four); Zodivolt uses keen eyes with yellow irises',
  stages: [
    {
      formId: formId('zodiweb'),
      name: 'Zodiweb',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['dark', 'astra'],
      change:
        'base: a small orb-weaver with a round raised abdomen showing a four-star constellation and two crescents',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('zodispinner'),
      name: 'Zodispinner',
      stage: 2,
      from: formId('zodiweb'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'astra'],
      change:
        'the abdomen tilts up tall with a five-star constellation; adds an orb web held up between its front legs',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('zodivolt'),
      name: 'Zodivolt',
      stage: 2,
      from: formId('zodiweb'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'electric'],
      change:
        'the abdomen stretches long and low; adds lightning: lit zigzag stripes that end in a forked spark at the spinnerets',
      anatomy: ['legs', 'jaws'],
      branchNote:
        'Regional branch, First Wilds only: evolves from Zodiweb during a thunderstorm at level 25 or above.',
    },
  ],
  lookAlikeWatch: [
    'No arachnid-plan family in the roster yet; nearest silhouettes are long-legged insects (Seedroller). Eight legs, four eyes and the raised abdomen keep it apart.',
    'Archetypes avoided: a green-and-red spider with a face pattern on its back; a yellow electric tick that clings to others. The abdomen carries stars and crescents, never a face, and the body stays plum.',
    'The plan’s default stinger is left out: a spider has none (anatomy legs and jaws only).',
  ],
  nameNotes: 'Zodi- (zodiac) + web; zodi + spinner; zodi + volt. All three share the zodi- root.',
  alternates: ['Starweave', 'Zodiorb'],
  lore: 'Estuary fishers say every Zodispinner carries one constellation, and no two webs in a reed bed share a sky.',
};
