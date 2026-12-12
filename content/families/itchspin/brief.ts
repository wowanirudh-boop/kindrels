import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-37 (forms: sh-2-37-a = itchspin, sh-2-37-b = itchweaver, te-rb-05 = itchpounce), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('itchspin'),
  version: 2,
  concept:
    'A terrace field mite: one round plush body with no waist, velvet red, with cream bristle tufts that puff an itching dust. It grows into a spider-mite matriarch sitting on top of the silk tent it spins over its brood, or on the terraces into a big velvet mite that rears up with its front legs raised.',
  inspiration: [
    'red velvet mites: a plush scarlet body with no waist and short legs, the front pair raised to feel the way',
    'spider mites, which spin fine silk tents over leaves and live in colonies under them',
    'urticating (itching) bristles of hairy arthropods',
  ],
  catalog: {
    kind: 'shared',
    home: 'terrace',
    tier: 4,
    regions: ['terrace', 'starwell', 'fjord', 'sky-shelf'],
  },
  habitats: ['terrace field margins', 'dry-stone walls', 'tall grass on ridge tops'],
  plan: 'arachnid',
  motion: 'breathe idle; pounce attack (Itchpounce bobs on its rear legs)',
  typeLogic:
    'Poison: the cream bristle tufts shed an itching, stinging dust, shown as lilac puffs drifting off their tips. Itchpounce, the Terrace branch, keeps the type and the colours but hunts by rearing and lunging.',
  palette: { base: '#C8343A', second: '#F3E3C6', accent: '#3E1A22', extra: '#B884E6' },
  typeCueSlot: 'second',
  shapeCues: {
    poison: 'cream bristle tufts on the round back puffing lilac irritant dust',
  },
  hook: 'one round plush velvet-red body with no waist, cream bristle tufts puffing lilac irritant dust',
  anchors: [
    'one round velvet-red body with no waist and a small dark snout in front',
    'short bent red legs with cream bands',
    'cream bristle tufts with lilac puffs',
  ],
  eyes: 'two small dark bead eyes at the front of the round body, just above the snout',
  stages: [
    {
      formId: formId('itchspin'),
      name: 'Itchspin',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['poison'],
      change:
        'base: a tiny plush red velvet mite, one round body with no waist, short splayed legs and three bristle tufts',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('itchwhirl'),
      name: 'Itchwhirl',
      stage: 2,
      from: formId('itchspin'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change: 'A developing crest and the emerging markings of Itchweaver',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('itchweaver'),
      name: 'Itchweaver',
      stage: 3,
      from: formId('itchwhirl'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change:
        'a spider-mite matriarch: an oval red body with two dark side blotches sitting on top of a pale draped silk tent, its legs gripping the dome and red brood under the silk; the silhouette becomes a dome',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('itchpounce'),
      name: 'Itchpounce',
      stage: 3,
      from: formId('itchwhirl'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change:
        'a big plush velvet mite rearing up on its rear legs, the front legs raised high to quest and a fluffy bristle crest on its back; same colours',
      anatomy: ['legs', 'jaws'],
      branchNote:
        'Terrace Highlands only: Itchspin levels up in the barley terraces (climate plains; the barley-grass habitat once Terrace habitats are registered).',
    },
  ],
  lookAlikeWatch: [
    'Roster: other arachnids all have a waist between head-thorax and abdomen; this line is one round body with no waist. Noxfuzz is a hairy tarantula and Tenebrit a plum harvestman: keep this line velvet red, never purple.',
    'Archetypes avoided: a red-and-yellow spider with a face pattern on its back; a spider with a horn; a cute ball with eight stubs (the legs stay long enough to bend and splay).',
  ],
  nameNotes:
    'Itch + spin; itch + weaver (the silk tent); itch + pounce. All share "itch". "Spin" now fits the mite less than a spider, but spider mites do spin silk.',
  alternates: ['Bristlespin', 'Pruritick'],
  lore: 'Terrace farmers wear long sleeves at harvest because Itchspin nest in the stubble.',
};
