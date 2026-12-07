// Catalog slot: sh-2-43; forms: husknip=sh-2-43-a, huskstilt=sh-2-43-b
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('husknip'),
  version: 2,
  concept:
    'A pale ghost crab of the moonlit tomb beaches: a square bone-white shell on tiptoe legs, tall black eye stalks, and cyan wisps that trail from its shell when it runs; the adult stalks on stilt legs with horned eyes and a veil of wisps.',
  inspiration: [
    'ghost crabs (pale square shells, tall eye stalks with horn-like stylets, running on tiptoe and vanishing on the sand)',
    'shed crab husks left whole on the beach, like an empty ghost of the crab',
    'will-o-the-wisp lights over the shore at night',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 3, regions: ['starwell', 'terrace', 'fjord'] },
  habitats: ['moonlit salt beaches by the cliff tombs', 'cave mouths on the shore', 'tide-line wrack'],
  plan: 'crustacean',
  motion: 'breathe idle on tiptoe; strike with the claws, the adult slams down its great claw',
  typeLogic:
    'Ghost: a crab named for how it vanishes; its shell is pale as a shed husk and it trails tapering cyan wisps from the back of the shell, a veil of them on the adult.',
  palette: { base: '#DCD8EC', second: '#6E6488', accent: '#8FE8DA', extra: '#F6F4FB' },
  typeCueSlot: 'accent',
  shapeCues: {
    ghost: 'tapering cyan wisps trail from the back of a bone-pale shell; on the adult a veil of three',
  },
  hook: 'tall black eye stalks on a pale square shell that trails cyan wisps',
  anchors: [
    'bone-pale lilac square shell with a dusk-violet underside and mouth frame',
    'tall eye stalks with big dark eyes (horned on the adult)',
    'tiptoe walking legs with violet knee bands',
  ],
  eyes: 'round, two, on top of tall eye stalks; cyan iris',
  stages: [
    {
      formId: formId('husknip'),
      name: 'Husknip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a low, wide pale crab on splayed tiptoe legs, two small claws, tall eye stalks and two wisps',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('huskstilt'),
      name: 'Huskstilt',
      stage: 2,
      from: formId('husknip'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'rises high on long stilt legs with knees above the shell; horn stylets on the eyes, one great claw raised over its head, and a veil of three wisps',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Not an object with a face: a crab with jointed legs, claws and eye stalks; no face on the shell.',
    'Nearest roster forms: the crustacean-plan crabs (Glintnip, Pebclaw, Halnip). Husknip is the only pale ghost crab: tall eye stalks, a square shell, wisps instead of a crest.',
    'Archetypes avoided: a sheet ghost, a hermit crab in a skull.',
  ],
  nameNotes: 'Husk (a pale shed shell) + nip; husk + stilt (its stilt legs).',
  alternates: ['Wispcrab', 'Palestalk'],
  lore: 'Beachcombers who follow a Huskstilt along the tide line at night find only a row of tiptoe prints that ends in the middle of the sand.',
};
