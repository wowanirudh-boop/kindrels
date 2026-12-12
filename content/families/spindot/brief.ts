import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('spindot'),
  version: 2,
  concept:
    'A spiny orb-weaver of the night sky: its hard abdomen is a pale star-shaped plate with six violet spines and an indigo constellation of dots; grown, it hangs head-down at the hub of its orb web, beaded with gold dew stars.',
  inspiration: [
    'spiny orb-weavers (kite spiders): a hard abdomen wider than long, rimmed with spines and dotted with dark sigilla; they rest head-down at the web hub',
    'star charts: dark star dots on a pale chart, and the rings and spokes of an orrery',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['observatory ruins', 'crater rims where webs catch dew at night'],
  plan: 'arachnid',
  motion: 'breathe idle on short splayed legs; pounce attack',
  typeLogic:
    'Astra: a star-shaped plate with six points carrying a constellation of dots, and later an orb web beaded with gold stars. Bug: eight jointed, banded legs, a two-part spider body and fangs.',
  palette: { base: '#2F3470', second: '#E4DEF8', accent: '#FFD970', extra: '#8F78D8' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra: 'a six-pointed star plate with a constellation of dots; an orb web with gold dew stars on its rim',
    bug: 'eight jointed legs with pale bands below the knees, a two-part spider body and fangs',
  },
  hook: 'a wide pale abdomen plate with six violet spines like star points and an indigo constellation',
  anchors: [
    'indigo body and legs with pale lilac knee bands',
    'pale star plate with violet spines and indigo dots',
    'gold fang tips and dew stars',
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
      change:
        'base: a small spiny orb-weaver on short splayed banded legs, a pale six-spined star plate with five dots',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('spincoil'),
      name: 'Spinhelix',
      stage: 2,
      from: formId('spindot'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'bug'],
      change: 'A developing crest and the emerging markings of Spinorbit',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('spinorbit'),
      name: 'Spinorbit',
      stage: 3,
      from: formId('spincoil'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'bug'],
      change:
        'hangs head-down at the hub of an orb web with gold dew stars, legs spread on the spokes; four eyes',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Archetype avoided: a cute round spider with a face on the abdomen. The face is on the small front body, the abdomen carries only the star chart.',
    'Archetype avoided: a striped yellow-and-black garden spider or a red hourglass widow; this one is indigo with a pale star plate.',
    'Not a wheel or a shield: the web is open rings and spokes with the spider at the hub; the plate has a spider body and legs around it.',
  ],
  nameNotes: 'Spin + dot (a star dot); spin + orbit (the web is its orbit).',
  alternates: ['Webstar', 'Orbweave'],
  lore: 'Old sky-charts of the Starwell were copied from the backs of Spindots asleep in their webs.',
};
