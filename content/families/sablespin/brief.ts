// Catalog slot: ic-x2-06 (forms ic-x2-06-a, ic-x2-06-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sablespin'),
  version: 1,
  concept:
    'A bunker spider with black-iron legs ribbed like rebar and a raised abdomen marked with a silver crescent; it grows a bevelled plated dome.',
  inspiration: [
    'trapdoor and orb-weaver spiders with a high, rounded abdomen',
    'ribbed reinforcing bar and the ring couplings that join it in bunker concrete',
    'a crescent moon seen through a bunker slit',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['the old bunkers', 'metro service tunnels'],
  plan: 'arachnid',
  motion: 'tense breathe idle, legs flexing; pounce attack with the fangs',
  typeLogic:
    'Metal for its black-iron rebar legs and plated dome; Dark for a hunter of unlit bunkers, marked with a crescent and armed with hooked fangs.',
  palette: { base: '#3C4250', second: '#C9CFD9', accent: '#A3304A', extra: '#6A7384' },
  typeCueSlot: 'base',
  shapeCues: {
    metal: 'rebar legs with straight ribs and ring joints; a bevelled plate dome at stage 2',
    dark: 'a silver crescent on the abdomen and hooked crescent fangs',
  },
  hook: 'a high raised abdomen with a big silver crescent, plated into a bevelled dome at stage 2',
  anchors: [
    'gunmetal black-iron legs ribbed like rebar with crimson knee bands',
    'silver crescent mark with a crimson inner edge on the abdomen',
    'hooked silver fangs with crimson tips under crimson eyes',
  ],
  eyes: 'bead, two large crimson-irised eyes on the front of the head with a smaller crimson pair above them',
  stages: [
    {
      formId: formId('sablespin'),
      name: 'Sablespin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal', 'dark'],
      change: 'base: a round-bodied spider with a high rounded abdomen and a silver crescent',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('sabletrap'),
      name: 'Sabletrap',
      stage: 2,
      from: formId('sablespin'),
      cls: 'l',
      scale: 1,
      types: ['metal', 'dark'],
      change:
        'the abdomen hardens into a bevelled plated dome with a bigger crescent; rears up with the front legs raised over long hooked fangs',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other arachnid forms; keep the abdomen high and crescent-marked, the legs ribbed like rebar.',
    'Archetypes avoided: a red-and-black widow with an hourglass; a fuzzy tarantula; a spider with a face pattern on its back.',
    'The dome is grown shell, never a helmet or a carried lid.',
  ],
  nameNotes: 'Sable (black) + spin; sable + trap. The shared "Sable-" carries the line.',
  alternates: ['Rebarachne', 'Crescentrap'],
  lore: 'Bunker guards learned to read the silver crescent in the dark as a warning, not a moon.',
};
