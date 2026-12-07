import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mushrime'),
  version: 1,
  concept:
    'A frost mushroom sprite from the frost-capped table-mountain summit: a waddling stem body on stubby feet under an ice-blue cap whose gills have frozen into a fringe of icicles.',
  inspiration: [
    'ice-cold summit fungi and real hoarfrost that grows feathery spikes on cold surfaces overnight',
    'icicles hanging from eaves, and the gill rings under a mushroom cap',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['frost-capped table-mountain summit', 'cold mist hollows of the summit ruins'],
  plan: 'fungus',
  motion: 'sways on its stubby feet; slams down with its cap, shaking icicles loose',
  typeLogic:
    'Ice: its cap is frozen through, its gills hang as icicles and hoarfrost spikes grow on the cap; it breathes cold spores.',
  palette: { base: '#7FD3E8', second: '#F4E8CF', accent: '#2E5E9E', extra: '#D2F3FF' },
  typeCueSlot: 'extra',
  shapeCues: {
    ice: 'a fringe of glossy icicles hanging from the cap rim; faceted hoarfrost spikes on top at stage 2',
  },
  hook: 'the ice-blue cap with a fringe of icicles hanging from its rim',
  anchors: [
    'ice-cyan domed cap with pale frost spots',
    'deep blue gill ring under the cap',
    'cream stem body with the face under the cap, nub arms and stubby clawless feet',
    'pale glossy icicles along the cap rim',
  ],
  eyes: 'round, glossy, deep-blue iris; set on the stem just under the gill ring',
  stages: [
    {
      formId: formId('mushrime'),
      name: 'Mushrime',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ice'],
      change:
        'base: a squat stem body on two stubby feet with nub arms, a domed ice-blue cap with a gill ring and an icicle fringe',
      anatomy: ['legs', 'hands'],
    },
    {
      formId: formId('mushfrost'),
      name: 'Mushfrost',
      stage: 2,
      from: formId('mushrime'),
      cls: 'm',
      scale: 1,
      types: ['ice'],
      change: 'grows a taller stem, and the cap stacks into two tiers crowned with hoarfrost spikes',
      anatomy: ['legs', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: none on the fungus plan yet; Brimbub (a round fire blob with nub arms) shares the stubby limbs only.',
    'Archetypes avoided: a red-capped spotted toadstool with a face; a spore-puffing grass mushroom crab; an ice cone or snowman with a face (the stem has feet, arms and a gill ring; the cap is a real mushroom cap with gills).',
  ],
  nameNotes: 'Mush(room) + rime (frost); mush + frost.',
  alternates: ['Rimecap', 'Frostgill'],
  lore: 'On the summit, a ring of Mushrime around a ruin stone means the night will freeze hard.',
};
