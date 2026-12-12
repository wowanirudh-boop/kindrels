// Catalog slot: fj-x1-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('leewing'),
  version: 1,
  concept:
    'A small cliff pterosaur that hangs in the updraft on the lee of the sea cliffs, steering by a tall crest that turns into the wind like a vane.',
  inspiration: [
    'small crested pterosaurs and their single long wing finger',
    'weather vanes and wind socks on fjord harbour roofs',
    'fulmars riding the updraft along a cliff face',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['the lee side of high sea cliffs', 'gusty headlands above the fjord mouth'],
  plan: 'chiropter',
  motion: 'hover idle, hanging still in the updraft; swoop attack',
  typeLogic:
    'Air: it barely flaps; its wings are swept crescents held on one long finger strut, and its vane crest reads the wind.',
  palette: { base: '#6C8DB5', second: '#E9EFF4', accent: '#EE8A4C', extra: '#2C3A55' },
  typeCueSlot: 'base',
  shapeCues: {
    air: 'wings swept back into crescents on a long finger strut; a vane crest pointing into the wind',
  },
  hook: 'a tall coral vane crest swept back from the head like a weather vane',
  anchors: [
    'slate-blue wings with dark finger struts and fine wing fibres',
    'pale sky-white belly and lower jaw',
    'a long narrow beak and a small diamond vane on the tail tip',
  ],
  eyes: 'keen (narrowed into the wind), two, with coral irises',
  stages: [
    {
      formId: formId('leepuff'),
      name: 'Leepuff',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['air'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['wings', 'jaws', 'floating', 'legs', 'tail'],
    },
    {
      formId: formId('breezepin'),
      name: 'Breezepin',
      stage: 2,
      from: formId('leepuff'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change: 'A developing crest and the emerging markings of Leewing',
      anatomy: ['wings', 'jaws', 'floating', 'legs', 'tail'],
    },
    {
      formId: formId('leewing'),
      name: 'Leewing',
      stage: 3,
      from: formId('breezepin'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change:
        'single form: a light pterosaur hanging in the updraft, wings raised in swept crescents, legs tucked and the vane crest turned back',
      anatomy: ['wings', 'jaws', 'floating', 'legs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet and its line are the bats; Leewing has no fur, no big ears, one long finger strut per wing and a beak.',
    'Archetypes avoided: a rock-skinned fossil flying reptile with a jagged jaw; a hook-crested pteranodon with a fish pouch; a bird with a feathered crest.',
    'The crest is a smooth vane blade, never a horn or a flag.',
  ],
  nameNotes: 'Lee (the sheltered side of a cliff) + wing. Plain compound in the batch letter.',
  alternates: ['Vanewing', 'Updrift'],
  lore: 'Fjord sailors watch which way the Leewings face on the cliffs before they leave harbour.',
};
