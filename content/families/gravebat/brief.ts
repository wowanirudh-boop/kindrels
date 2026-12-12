import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gravebat'),
  version: 1,
  concept:
    'A pale tomb bat of the desert tombs whose ears glow like hollow lanterns; it grows into a spectral bat whose wings fray like old burial linen.',
  inspiration: [
    'tomb bats and long-eared desert bats: finger-strutted membranes, big ears',
    'linen burial wrappings, frayed and torn',
    'paper lanterns glowing from inside',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['Starwell tombs (underground)', 'sun-clock pillar crevices at dusk'],
  plan: 'chiropter',
  motion: 'both hover and swoop; Graveshroud beats slower',
  typeLogic:
    'Ghost: no feet, the body tapers into a curling wisp, pale lilac fur and a ghost-cyan glow inside its ears; the wings fray like burial linen.',
  palette: { base: '#B7A3C8', second: '#5E5470', accent: '#7FE6EA', extra: '#EDE4CF' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost: 'a tapering tail wisp instead of feet, frayed wing edges, a lantern glow in the ears',
  },
  hook: 'finger-strutted wings with pale linen tatters on the trailing edge; on Graveshroud the edges tear into ragged teeth and the strips grow long',
  anchors: [
    'dusty lilac fur with a tail wisp and no feet',
    'tall ears glowing ghost-cyan inside',
    'violet-grey membranes with finger bones and a bone thumb claw',
  ],
  eyes: 'round eyes with ghost-cyan irises; keen lids on Graveshroud, set in a skull-pale mask',
  stages: [
    {
      formId: formId('gravebat'),
      name: 'Gravebat',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a small upright lilac bat with scalloped finger-strutted wings folded round it like a cloak, glowing ears, a tail wisp and a few linen tatters',
      anatomy: ['wings', 'jaws', 'floating'],
    },
    {
      formId: formId('gravewing'),
      name: 'Gravewing',
      stage: 2,
      from: formId('gravebat'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Graveshroud',
      anatomy: ['wings', 'jaws', 'floating'],
    },
    {
      formId: formId('graveshroud'),
      name: 'Graveshroud',
      stage: 3,
      from: formId('gravewing'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'levels out into a swooping glide: the wings sweep up and back, grow a fourth finger and tear into ragged teeth hung with long linen strips, the body trails off into a long wisp, and a skull-pale mask with a fang appears (the new feature)',
      anatomy: ['wings', 'jaws', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Must not read as Echolet or its branches: a slim head on a separate body, a tail wisp instead of feet, and lilac rather than mauve-grey.',
    'Archetypes avoided: an eyeless blue cave bat with a huge mouth; a round purple gas ghost with a grin; a mummy wrapped in bandages (the linen is only on the wing edges).',
  ],
  nameNotes: 'Slot sw-x2-10. Grave (a tomb) + bat; grave + wing. The stages share "Grave".',
  alternates: ['Tombflit', 'Gravelin'],
  lore: 'Tomb keepers say the lights that bob in the dark halls are not lamps but the ears of a Gravebat listening for thieves.',
};
