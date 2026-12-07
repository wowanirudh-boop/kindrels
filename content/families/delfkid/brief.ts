import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('delfkid'),
  version: 2,
  concept:
    'A cliff ibex whose horns grow as ridged stone, ring upon ring of strata, and whose hooves are knapped flint; it climbs the sheer walls above the terraces.',
  inspiration: [
    'wild mountain ibex and their ringed, back-curving horns on sheer cliffs',
    'layered sedimentary strata and knapped flint tools',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['cliff faces above the terraces', 'the high pass', 'scree slopes'],
  plan: 'ungulate',
  motion: 'breathe idle with an ear flick; lunge attack (a horn-first butt)',
  typeLogic:
    'Rock: an animal of sheer cliffs whose horns grow as banded stone and whose hooves are flint; the stone horns carry the Rock cue.',
  palette: { base: '#A88E6E', second: '#EADFCB', accent: '#8C8E96', extra: '#323844' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'ridged grey stone horns with angular strata rings; a stone crag under the final stage',
  },
  hook: 'back-curving grey stone horns ringed with strata ridges, longer each stage',
  anchors: [
    'lean tan body with a short coat, a cream belly and a cream muzzle',
    'dark flint hooves',
    'a cream throat bib',
    'small upright tail with a dark tip',
  ],
  eyes: 'two calm oval eyes with warm tan irises, set high on a long narrow head',
  stages: [
    {
      formId: formId('delfkid'),
      name: 'Delfkid',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change:
        'base: a frisky big-headed kid with two tiny ringed stone horn nubs, bucking in play: forehooves planted, rump and hind legs kicked up behind',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('delfbuck'),
      name: 'Delfbuck',
      stage: 2,
      from: formId('delfkid'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change:
        'a lean buck rearing up on its hind legs with its forehooves tucked, head high; the horns grow into long swept-back arcs with more strata rings',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('delfcrag'),
      name: 'Delfcrag',
      stage: 3,
      from: formId('delfbuck'),
      cls: 'l',
      scale: 1,
      types: ['rock'],
      change:
        'a heavy climber perched on a crag with all four hooves gathered on its top; enormous thick scimitar stone horns sweep back over the body; adds a long dark chin beard and a shaggy throat and belly fringe',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Slateling, Ledgehorn and Tierback (a woolly yak with stepped slate ledges); Delfkid stays lean and short-coated with scimitar horns, no wool and no stepped back.',
    'Archetypes avoided: a ram with curled spiral horns; a goat with a leafy mane; a deer with branching antlers; a rock-armoured rhino.',
    'The horns curve back as one long scimitar arc, never a spiral curl.',
  ],
  nameNotes:
    'Delf (an old word for a quarry or dug pit) + kid; delf + buck; delf + crag. Shared morpheme: "Delf".',
  alternates: ['Strathorn', 'Quarrybex'],
  lore: 'Quarrymen read the age of a Delfcrag from its horn rings, one stratum for every winter.',
};
