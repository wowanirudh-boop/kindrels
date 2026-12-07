import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('spindot'),
  version: 1,
  concept:
    'An orb-weaver spider of the night sky whose abdomen carries a pale constellation; it grows to spin a silk orbit ring around itself.',
  inspiration: [
    'orb-weaver spiders with angular shoulder humps on a round abdomen and banded legs',
    'star charts: pale stars joined by fine lines, and planetary rings',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['observatory ruins', 'crater rims where webs catch dew at night'],
  plan: 'arachnid',
  motion: 'breathe idle on high-kneed legs; pounce attack',
  typeLogic:
    'Astra: indigo body with pale star dots linked into a constellation, and later a silk orbit ring with star beads. Bug: eight jointed, banded legs, a segmented spider body and fangs.',
  palette: { base: '#2F3470', second: '#CFC8F0', accent: '#FFE9A8', extra: '#8F78D8' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra: 'pale star dots linked into a constellation on the abdomen; an orbit ring of silk with star beads',
    bug: 'eight jointed legs with pale bands at the knees, a two-part spider body, fangs and palps',
  },
  hook: 'a round raised abdomen with two shoulder humps carrying a pale constellation',
  anchors: [
    'indigo body with lilac knee bands on every leg',
    'pale star dots joined by lines on the abdomen',
    'violet fangs and spinnerets',
  ],
  eyes: 'bead, glossy, two on Spindot and four on Spinorbit (allowed for bug and astra forms)',
  stages: [
    {
      formId: formId('spindot'),
      name: 'Spindot',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['astra', 'bug'],
      change: 'base: a small orb-weaver on arched banded legs, a constellation of five stars on the abdomen',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('spinorbit'),
      name: 'Spinorbit',
      stage: 2,
      from: formId('spindot'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'bug'],
      change:
        'a silk orbit ring with star beads circles the abdomen; it rears its front legs, has taller shoulder humps and four eyes',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Archetype avoided: a cute round spider with a face on the abdomen. The face is on the small front body, the abdomen carries only the star chart.',
    'Archetype avoided: a striped yellow-and-black garden spider or a red hourglass widow; this one is indigo with pale dots.',
    'Not a ringed planet with legs: the ring is thin silk around a clearly spider-shaped abdomen with spinnerets.',
  ],
  nameNotes: 'Spin + dot (a star dot); spin + orbit.',
  alternates: ['Webstar', 'Orbweave'],
  lore: 'Old sky-charts of the Starwell were copied from the backs of Spindots asleep in their webs.',
};
