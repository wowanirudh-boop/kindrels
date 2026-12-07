import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cogwhorl'),
  version: 2,
  concept:
    'A giant wheel animalcule of the delta mouth: a glassy, vase-shaped body in a brass armour lorica, a corona of beating cilia that turns like brass cog-wheels on its head, and a violet jaw-organ that glows through its glassy head like a thinking engine; it anchors on a telescoping two-toed foot in the flooded catacombs and reads the tides.',
  inspiration: [
    'rotifers (wheel animalcules): a ciliated corona that looks like spinning wheels, a hard lorica, a visible chewing jaw-organ (mastax) and a telescoping foot with two toes',
    'brass gear trains, orrery wheels and glass-domed calculating engines',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 3, regions: ['tidewater', 'starwell', 'fjord'] },
  habitats: [
    'flooded catacombs',
    'deep channels at the delta mouth',
    'the dune belt (in dried-out pools, dormant)',
  ],
  plan: 'plant',
  motion:
    'sway idle from the anchored foot while the cog-wheels turn; strike attack: it leans in on its telescoping foot and the corona wheels whirr into the foe',
  typeLogic:
    'Metal: the brass lorica plates and the straight-edged cog-teeth of the corona wheels. Psychic: the violet jaw-organ glowing inside the glassy head like a calm thinking engine, and the symmetric paired wheels of the later stages.',
  palette: { base: '#C9A04C', second: '#BFE4DC', accent: '#9A5FD8', extra: '#6B4A2C' },
  typeCueSlot: 'base',
  shapeCues: {
    metal:
      'straight-edged brass cog-teeth around round wheels, a bevelled brass lorica with plate seams and rim spines',
    psychic:
      'a glowing violet oval (the jaw-organ) seen through the glassy head; a symmetric pair of wheels on the final',
  },
  hook: 'brass cog-wheels of beating cilia turning on top of a glassy head',
  anchors: [
    'a vase-shaped brass lorica with a dark bronze rim band',
    'a glassy pale-teal head with the violet jaw-organ glowing inside',
    'a telescoping glassy foot ringed with brass collars, ending in two brass toes',
  ],
  eyes: 'gentle, two, on the front of the glassy head; violet irises; calm and attentive',
  stages: [
    {
      formId: formId('cogwhorl'),
      name: 'Cogwhorl',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['metal', 'psychic'],
      change:
        'base: small and upright on a short two-segment foot; one cog-wheel turns behind a big glassy head, and the plain lorica is a squat cup',
      anatomy: ['jaws', 'shell', 'noLegs'],
    },
    {
      formId: formId('cogchamber'),
      name: 'Cogchamber',
      stage: 2,
      from: formId('cogwhorl'),
      cls: 's',
      scale: 1,
      types: ['metal', 'psychic'],
      change:
        'the corona splits into twin cog-wheels; the body leans forward on a longer, bent four-segment foot, and the lorica gains plate seams',
      anatomy: ['jaws', 'shell', 'noLegs'],
    },
    {
      formId: formId('cogsage'),
      name: 'Cogsage',
      stage: 3,
      from: formId('cogchamber'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'psychic'],
      change:
        'stately and upright, anchored on a long five-segment telescoped foot with wide-set toes; the twin wheels grow large and spread like a crown, and the lorica grows rim spines and engraved plates',
      anatomy: ['jaws', 'shell', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other plant-plan forms (stalked flowers, sundews); the brass wheels on a glassy head over a vase body are the read, never petals or leaves.',
    'Archetypes avoided: a coiled-shell fossil with a beaked face; a clockwork robot or gear golem (here a soft glassy animal with a visible jaw-organ, wheels made of cilia); a cup-shaped trophy or vase with a face.',
    'No spiral or coiled shell anywhere; the lorica is a straight-sided vase.',
  ],
  nameNotes:
    'Cog + whorl (the whirl of the ciliary wheel); chamber for the jaw-organ chamber; sage for the calm psychic final. The names still fit: a whorl is also a turning wheel.',
  alternates: ['Rotacog', 'Wheelmote'],
  lore: 'Catacomb keepers say a Cogsage turns its wheels a little faster before every flood tide, and they set their bells by it.',
};
