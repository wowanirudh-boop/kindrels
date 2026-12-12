import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('blarecalf'),
  version: 1,
  concept:
    'A fjord elephant seal. The pups lie in fat rows on the shingle and wail for milk; the bulls rear up chest-high and inflate a trunk-like nose to bellow across the whole fjord.',
  inspiration: [
    'elephant seal weaners: round silver pups with huge dark eyes and whisker pads',
    'elephant seal bulls: an inflatable trunk-nose, a calloused chest shield, rearing to roar',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['shingle beaches in the fjords', 'cold kelp shallows'],
  plan: 'pinniped',
  motion: 'Both stages breathe heavily and slam with the chest; the bull rears before it slams',
  typeLogic:
    'Water: a glossy wet hide with an aqua sheen streak along the back, flippers. Normal (stage 2): plain heavy rounds, a bellowing voice, the chest shield of an ordinary brawler.',
  palette: { base: '#3F6E73', second: '#D9E3DE', accent: '#8ED6DE', extra: '#1F3436' },
  typeCueSlot: 'accent',
  shapeCues: {
    water:
      'a glossy wet hide with a long aqua sheen streak, flippers with digit seams, a body made of long curves',
    normal: 'plain heavy rounds and soft wedges: the barrel body, the round head and the hanging trunk-nose',
  },
  hook: 'a round furry pup head with huge dark eyes and whisker pads at stage 1; a drooping trunk-nose over a bellowing mouth at stage 2',
  anchors: [
    'slate-teal hide with a silver-cream belly',
    'an aqua wet sheen along the back',
    'fore flippers with dark nails and digit seams',
  ],
  eyes: 'huge round dark pup eyes at stage 1; small stern eyes under the trunk at stage 2',
  stages: [
    {
      formId: formId('blarecalf'),
      name: 'Blarecalf',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water'],
      change:
        'base: a plump pup lying low, propped on its fore flippers, with a round furry head, huge eyes, fat whisker pads and whiskers',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
    {
      formId: formId('blarebell'),
      name: 'Blaringong',
      stage: 2,
      from: formId('blarecalf'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change: 'A developing crest and the emerging markings of Blarehorn',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
    {
      formId: formId('blarehorn'),
      name: 'Blarehorn',
      stage: 3,
      from: formId('blarebell'),
      cls: 'l',
      scale: 1,
      types: ['water', 'normal'],
      change:
        'grows into a bull that rears chest-high; the nose swells into a hanging trunk over an open mouth and a cream chest shield with deep folds covers the neck',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Not a walrus: no tusks; the bull is told apart by the trunk-nose and the chest shield.',
    'Archetypes avoided: a white seal with a horn on its head; a sea lion balancing a ball on its nose; a sea-cow with a fish tail.',
    'The pup keeps a seal body with flippers, not a round blob with eyes.',
  ],
  nameNotes: 'Bellow + pup; bellow + horn (the trunk is its horn: the voice).',
  alternates: ['Wailpup', 'Trunkbull'],
  lore: 'In spring a single Blarehorn can be heard on every farm along the fjord.',
};
