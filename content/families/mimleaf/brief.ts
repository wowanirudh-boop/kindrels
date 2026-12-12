import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mimleaf'),
  version: 2,
  concept:
    'A frost leaf-tailed gecko of the cold cloud-forest summit: a flat, mottled lizard with a leaf-shaped tail, huge lidless eyes and splayed toe pads, whose frilled skin fringe along jaw, flanks and limbs is rimed into icicles so it vanishes against frosted bark.',
  inspiration: [
    'leaf-tailed geckos: flat bodies, a flattened leaf-shaped tail, a frilled skin fringe along the jaw and flanks, huge lidless eyes, and a gaping threat display with a bright mouth',
    'rime ice: feathery frost that grows on the windward side of summit twigs and bark overnight',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['frost-capped table-mountain summit', 'cold mist hollows of the summit ruins'],
  plan: 'saurian',
  motion: 'clings and breathes slowly; lunges from stillness with the mouth wide',
  typeLogic:
    'Ice: a cold-summit camouflage specialist whose skin fringes and tail edge are rimed into icicles and whose skin is frost-cyan with slate mottling, like frosted bark.',
  palette: { base: '#7FD3E8', second: '#EEF8FB', accent: '#E8607A', extra: '#2E5E9E' },
  typeCueSlot: 'base',
  shapeCues: {
    ice: 'a skin fringe along jaw, flanks and limbs rimed into a row of icicle points; frost spikes over the eyes and along the back at stage 2',
  },
  hook: 'a leaf-tailed gecko whose jaw and flank fringes are rimed into icicles',
  anchors: [
    'frost-cyan skin with slate-blue dapples and a rime-white belly',
    'a flat, veined, leaf-shaped tail with a rimed edge',
    'a rime-white icicle fringe along the jaw and flanks',
    'one huge lidless eye with a coral iris and a slit pupil, frost spikes on the brow',
    'splayed toes with round white toe pads',
  ],
  eyes: 'huge, lidless, coral iris with a vertical slit pupil, under a brow of small frost spikes',
  stages: [
    {
      formId: formId('mimleaf'),
      name: 'Mimleaf',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ice'],
      change:
        'base: a low, flat gecko pressed to the ground, legs sprawled on splayed toe pads, the leaf tail held out behind and the icicle fringes lying flat along jaw and flanks',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('mimfrond'),
      name: 'Mimflower',
      stage: 2,
      from: formId('mimleaf'),
      cls: 'm',
      scale: 1,
      types: ['ice'],
      change: 'A developing crest and the emerging markings of Mimfrost',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('mimfrost'),
      name: 'Mimfrost',
      stage: 3,
      from: formId('mimfrond'),
      cls: 'm',
      scale: 1,
      types: ['ice'],
      change:
        'rears up in a threat display on straight forelegs, the head tipped up with the mouth gaping to show a coral tongue, the jaw and flank fringes spread wide, a row of frost spikes along the back and the much larger leaf tail curled up and over behind',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: other sprawling saurian-plan lizards (a basalt skink, newts); this line has a leaf-shaped flat tail, one huge lidless eye and white icicle fringes, and no columns, gills or crest sail.',
    'Archetypes avoided: a frilled lizard with a round neck frill (the fringe here is a row of icicle points along the jaw and flanks, not a ruff); an ice dragon (no wings, no horns); a chameleon (no curled prehensile tail, no turret eyes).',
  ],
  nameNotes:
    'Mim(ic, for its bark camouflage) + leaf (its leaf-shaped tail); mim + frost. Renamed from Mushrime/Mushfrost when the concept changed from a mushroom to a gecko (Mimrime was dropped: too close to Imprime).',
  alternates: ['Rimeleaf', 'Frostfringe'],
  lore: 'Summit guides swear the frosted bark on the ruin trees blinks at them; a Mimleaf has been there all night.',
};
