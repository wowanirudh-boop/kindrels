import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('eonfern'),
  version: 2,
  concept:
    'A dawn-age feathered runner dinosaur whose feathers are fern fronds and whose back carries mudstone plates from the fossil cliffs; it grows from a crested chick into a heavy fern-maned stomper.',
  inspiration: [
    'small feathered running dinosaurs and their crests',
    'tree-fern fronds and the coiled fiddlehead of a young fern',
    'layered mudstone from fossil cliffs',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 3,
    regions: ['terrace', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'First Wilds fossil cliffs and ancient grassland',
    'Terrace Valleys fern gullies',
    'Iron Capital quarry edges',
  ],
  plan: 'theropod',
  motion:
    'Eonfern bobs where it squats; Eonsprint darts like a running bird; Eonterran breathes heavily and stomps',
  typeLogic:
    'Grass: its feathers are fern fronds and its crest is a fiddlehead. Terra: it wallows in fossil-cliff mud that sets into flat mudstone plates on its back. The astra branch grows on starlit First Wilds plains: the fiddlehead unrolls into a comet streak with pale star dots, and its fronds turn into plain feathers (normal).',
  palette: { base: '#3F8A6A', second: '#C99A58', accent: '#A8D45A', extra: '#F2E6C8' },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'fern-frond leaflets on the tail tip, arms and mane; a coiled fiddlehead crest',
    terra: 'flat-bottomed ochre mudstone mounds along the back, with strata seams',
    normal: "Eoncomet: the line's teal hide and ochre belly with smooth unfronded limbs",
    astra: 'Eoncomet: an indigo comet streak and tail plume dotted with pale star clusters',
  },
  hook: 'a coiled fiddlehead fern crest on the crown (Eoncomet: trailing a comet streak)',
  anchors: [
    'flat-bottomed mudstone plates along the back, one more each stage up to four',
    'teal-green hide with an ochre belly, a long snout and three-toed clawed feet',
  ],
  eyes: 'round on Eonfern, keen on Eonsprint and Eoncomet, stern on Eonterran; two, set high on the skull; a jaw line along the snout',
  stages: [
    {
      formId: formId('eonfern'),
      name: 'Eonfern',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'terra'],
      change:
        'base: a big-headed hatchling squatting upright on folded legs, its pear-shaped body tall, its short frond tail resting on the ground; two mudstone plates and a coiled fiddlehead',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('eonsprint'),
      name: 'Eonsprint',
      stage: 2,
      from: formId('eonfern'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'terra'],
      change:
        'a level sprinter in full stride: body and stiff frond tail make one horizontal line, the near leg reaches forward while the far leg pushes off, the neck thrusts the head forward and the frond arms sweep back; three plates',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('eonterran'),
      name: 'Eonterran',
      stage: 3,
      from: formId('eonsprint'),
      cls: 'l',
      scale: 1,
      types: ['grass', 'terra'],
      change:
        'a front-heavy stomper: the back arches into a high hump of four large plates, the heavy-jawed head hangs low and forward like a charging bull, a fern frond sweeping back from each forearm, the legs are short wide-set columns and the thick tail drags on the ground',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('eoncomet'),
      name: 'Eoncomet',
      stage: 3,
      from: formId('eonsprint'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'astra'],
      change:
        "the fiddlehead stays curled on the crown and trails a long comet streak swept back from it, echoed by a streak plume on the tail; the line's teal hide and ochre belly",
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Regional branch, First Wilds only: Eonsprint levels up at night on the open First Wilds grassland.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Zapsand (low plated lizard) and other plated backs; Eonfern stands on two legs with a fern crest, never on four.',
    'Archetypes avoided: an orange two-legged fire lizard with a flaming tail tip; a green long-necked herbivore with a leaf collar; a green leaf-headed starter dinosaur. The crest is a coiled fiddlehead, never a single leaf, and there is no flame anywhere.',
    'Eoncomet keeps the teal body: only the crest and tail plume carry indigo.',
  ],
  nameNotes:
    'Eon (the dawn age) + fern; Eonsprint (runner), Eonterran (terra), Eoncomet (comet). Shared root eon-.',
  alternates: ['Eofern', 'Dawnfern'],
  lore: 'Eonterran herds leave mudstone flakes on the fossil cliffs; the oldest flakes hold fern prints.',
};
