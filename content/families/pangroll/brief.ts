import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pangroll'),
  version: 1,
  concept:
    'A three-banded armadillo whose middle bands are bevelled steel rings; it curls into a ball and spins along the gondola cables between islands, and grows a flywheel ring that keeps it upright.',
  inspiration: [
    'three-banded armadillo, which rolls into a near-perfect ball',
    'gondola cable pulleys and a gyroscope flywheel with riveted rim',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['gondola stations and cable pylons', 'meadow island burrows'],
  plan: 'round',
  motion:
    'Pangroll bobs on its toes and pounces as a rolling ball; Pangyron bobs and slams with its flywheel',
  typeLogic:
    'Metal: the armour bands are forged steel rings with bevelled edges; at stage 2 they fuse into one riveted flywheel ring.',
  palette: { base: '#6F8A96', second: '#EBD3C2', accent: '#C3D2DA', extra: '#D6A04A' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'straight-edged steel bands with bevels, a riveted ring, gunmetal and brass',
  },
  hook: 'three bevelled steel bands set into the middle of a domed shell between its front and rear shields (stage 1), fused into one riveted flywheel ring around the body (stage 2)',
  anchors: [
    'gunmetal domed shell with tiled front and rear shields',
    'pink-tan face with a long tapering snout and tall upright ears',
    'short legs with long pale digging claws on the forefeet',
    'a short ringed tail',
  ],
  eyes: 'small round eyes with a brass iris, set high on the head behind the snout',
  stages: [
    {
      formId: formId('pangroll'),
      name: 'Pangroll',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal'],
      change: 'base: a high-domed armadillo on short clawed legs with three raised steel bands',
      anatomy: ['legs', 'claws', 'tail'],
    },
    {
      formId: formId('pangyron'),
      name: 'Pangyron',
      stage: 2,
      from: formId('pangroll'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change:
        'the three bands fuse into one tall flywheel ring with brass rivets standing around its middle; the body grows heavier',
      anatomy: ['legs', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the pangolin brawler of the iron capital (shingled red scales, standing upright); keep this one on four legs, with smooth tiled shields and straight steel bands, never shingles.',
    'Archetypes avoided: a ball-rolling armadillo with a spiked shell; a sand shrew with a ridged back; a round steel ball with eyes. It always shows its snout, ears, legs and claws.',
  ],
  nameNotes: 'Pangolin-adjacent "pang" + roll; pang + gyro + -on. Both keep the "Pang" anchor.',
  alternates: ['Pulleydillo', 'Pinwheeler'],
  lore: 'Gondola keepers grease the cables for Pangroll; a station without one is said to have bad winds.',
};
