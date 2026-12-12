import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gloamray'),
  version: 1,
  concept:
    'The ghost of a fossil skate from the ancient sea that once covered the desert. It glides above the dunes at dusk, pale and see-through, its fossil spine and fin rays showing.',
  inspiration: [
    'skates and guitarfish: a rounded disc, a pointed snout and a whip tail',
    'fossil fish imprints in desert limestone, with the spine and fin rays laid bare',
    'evening fog drifting over dunes',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['Starwell dune sea at dusk', 'salt lake shore', 'fog coast'],
  plan: 'ray',
  motion: 'both hover and glide; both swoop to attack',
  typeLogic:
    'Ghost: the spirit of a long-dead sea creature, pale and see-through (gel finish), its bones showing, with a violet wisp at the tail tip and glowing eyes; the final has drifting, tattered fin edges.',
  palette: { base: '#9FD8CC', second: '#2F5A5C', accent: '#A68AF0', extra: '#EFE6D2' },
  typeCueSlot: 'accent',
  shapeCues: {
    ghost: 'a tapering violet tail wisp, no feet, see-through gel flesh, drifting tattered fin edges',
  },
  hook: 'a row of rounded bone thorn nubs (fossil vertebra knobs) spaced down the body midline, continuing as a vertebrae chain along the whip tail',
  anchors: [
    'pale seafoam see-through disc with a slate-teal underside',
    'bone thorns down the midline and vertebrae along the slate whip tail',
    'glowing eyes with violet irises on a pointed snout',
  ],
  eyes: 'glow-style eyes with ghost-violet irises set on top of the head behind the pointed rostrum, each with a spiracle behind it; a mouth line under the rostrum',
  stages: [
    {
      formId: formId('gloamray'),
      name: 'Gloamray',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a small pale skate gliding level, broad triangular wings above and below the body with faint cartilage rays, a pointed snout, spaced bone thorn nubs down the midline and a beaded whip tail with a violet wisp',
      anatomy: ['fins', 'tail', 'floating'],
    },
    {
      formId: formId('gloamfin'),
      name: 'Gloamfin',
      stage: 2,
      from: formId('gloamray'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Gloamtide',
      anatomy: ['fins', 'tail', 'floating'],
    },
    {
      formId: formId('gloamtide'),
      name: 'Gloamtide',
      stage: 3,
      from: formId('gloamfin'),
      cls: 'l',
      scale: 1,
      types: ['ghost'],
      change:
        'grows vast; the wing trailing edges tear and drift like fog (the new feature) and a violet glow band runs under the thorn row',
      anatomy: ['fins', 'tail', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a manta with a remora. This is a skate with a pointed snout and no head lobes, and nothing rides or clings to it.',
    'Must not read as Kiteray (teal ray dragon with a snout horn): no horn, no legs, pale seafoam and bone rather than deep teal and coral.',
    'Archetypes avoided: a fossil fish revived as a rock creature; a skeletal sea serpent.',
  ],
  nameNotes:
    'Slot sw-x2-11. Gloam (dusk, when it rises) + ray; gloam + tide (the sea that is gone). The stages share "Gloam".',
  alternates: ['Gloamskate', 'Dusktide'],
  lore: 'On still evenings the dunes ripple like a seabed, and the Gloamrays swim over them as if the water never left.',
};
