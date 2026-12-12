import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-19 (forms: sh-2-19-a = folihop, sh-2-19-b = foliscythe, te-rb-01 = folighast), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('folihop'),
  version: 1,
  concept:
    'A leaf mantis whose wings are broad green leaves with midribs and veins; it glides between terraces on them and strikes with spined scythe forelegs.',
  inspiration: [
    'dead-leaf and orchid mantises with leafy pronotum shields',
    'maple samaras spinning down on one wing',
    'skeleton leaves left after rot (the ghost branch)',
  ],
  catalog: {
    kind: 'shared',
    home: 'terrace',
    tier: 6,
    regions: ['tidewater', 'terrace', 'fjord', 'canopy', 'sky-shelf', 'iron-capital'],
  },
  habitats: ['terrace hedgerows', 'tea bushes on the valley slopes', 'windy ridge tops'],
  plan: 'mantid',
  motion: 'sway idle; strike attack with the scythe forelegs (the nymph pounces)',
  typeLogic:
    'Air: it glides on its leaf wings like a samara. Grass: the wings and shield are living leaves. The Terrace branch Folighast is Ghost: a skeleton leaf with only pale veins left (branch palette base #C2C0CE, second #F2F0FA, accent #8E86B8, extra #6FE3D6).',
  palette: { base: '#B5D33D', second: '#F3F7D8', accent: '#4E8A2E', extra: '#E86A8A' },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'two broad swept leaf wings spread like a glider',
    grass: 'leaf ovals with midribs and veins, a leaf-shaped shield over the thorax',
    ghost: 'open lacy vein wings, a tapering wisp of an abdomen, hollow glowing eyes',
  },
  hook: 'two broad leaf wings with deep green midribs and veins',
  anchors: [
    'triangular head with big compound eyes',
    'spined raptorial forelegs with pink inner faces',
    'leafy shield over the thorax',
  ],
  eyes: 'compound, big, on the upper corners of a triangular head; the ghost has glowing eyes',
  stages: [
    {
      formId: formId('folihop'),
      name: 'Folihop',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['air', 'grass'],
      change: 'base: a big-headed hopping nymph, abdomen curled up, two leaf sprouts as wing buds',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('folispring'),
      name: 'Folispring',
      stage: 2,
      from: formId('folihop'),
      cls: 'm',
      scale: 1,
      types: ['air', 'grass'],
      change: 'A developing crest and the emerging markings of Foliscythe',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('foliscythe'),
      name: 'Foliscythe',
      stage: 3,
      from: formId('folispring'),
      cls: 'm',
      scale: 1,
      types: ['air', 'grass'],
      change: 'stands tall; the wing buds open into two broad leaf wings spread wide; scythe forelegs raised',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('folighast'),
      name: 'Folighast',
      stage: 3,
      from: formId('folispring'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'a skeleton leaf of a mantis: pale lavender body, the wings only an open net of veins held up in a V, the abdomen thinning into a wisp, hollow glowing eyes',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
      branchNote:
        'Terrace Highlands only: Folihop levels up among the cloud-forest ferns (climate forest; the cloudwood-ferns habitat once Terrace habitats are registered).',
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab also has leaf wings; here the leaves are spread flat as glider wings on an upright mantis, never held as wing cases.',
    'Archetypes avoided: a green mantis with blade arms (the forelegs are spined grasping legs, never blades); a leaf-winged moth.',
    'Folighast avoids a skeleton-bone ghost: its "skeleton" is leaf veins, not bones.',
  ],
  nameNotes: 'Foli (foliage) + hop; foli + scythe; foli + ghast (a ghost). All share "foli".',
  alternates: ['Leafhop', 'Samantis'],
  lore: 'On autumn evenings, Foliscythe drift from terrace to terrace and are mistaken for falling leaves.',
};
