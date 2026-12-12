import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('narwee'),
  version: 4,
  concept:
    'A lean, torpedo-shaped tusked narwhal of the fjord: a dusky grey calf with a spiral ice tusk bud grows into a mottled grey-white adult that arches up through the pack ice, its long spiral tusk frozen into a tall ice spire.',
  inspiration: [
    'narwhal: a lean spotted Arctic whale with no dorsal fin, a small rounded head and one spiral tusk; calves are uniformly slate grey',
    'church spires and faceted ice towers on a frozen fjord',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['kelp forests', 'sea caves'],
  plan: 'swimmer',
  motion: 'swim idle; Narwee lunges tusk-first, Spirewhal slams down from its breach with the spire',
  typeLogic:
    'Water: a lean whale with flippers and a two-lobed fluke and no dorsal fin. Ice: the spiral tusk grows from frozen sea water, from a bud on the calf to a faceted crystal spire, and the adult breaks up through pack ice.',
  palette: { base: '#B9C1C9', second: '#F1F2EE', accent: '#8FE3F2', extra: '#3B4652' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'a long torpedo body, small flippers and a wide two-lobed fluke; no dorsal fin',
    ice: 'a spiral tusk that ends in a hexagonal faceted ice spire, and broken pack-ice slabs',
  },
  hook: 'a spiral tusk that freezes into a tall ice spire',
  anchors: [
    'mottled grey-white back with dark spots and a pale belly (the calf slate grey all over)',
    'small rounded head with no beak and a lean torpedo body',
    'wide two-lobed fluke, no dorsal fin',
  ],
  eyes: 'gentle (lower-lidded) with cyan irises, small and set low on the rounded head; a short smile line',
  stages: [
    {
      formId: formId('narwee'),
      name: 'Narwee',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'ice'],
      change:
        'base: a lean slate-grey calf swimming level, tail raised, with only a short spiral ice tusk bud',
      anatomy: ['fins', 'tail', 'noLegs', 'horns'],
    },
    {
      formId: formId('narcrest'),
      name: 'Narwhorl',
      stage: 2,
      from: formId('narwee'),
      cls: 'm',
      scale: 1,
      types: ['water', 'ice'],
      change: 'A developing crest and the emerging markings of Spirewhal',
      anatomy: ['fins', 'tail', 'noLegs', 'horns'],
    },
    {
      formId: formId('spirewhal'),
      name: 'Spirewhal',
      stage: 3,
      from: formId('narcrest'),
      cls: 'xl',
      scale: 1,
      types: ['water', 'ice'],
      change:
        'its long mottled body arches up out of broken pack ice; the spiral tusk freezes into a tall faceted ice spire',
      anatomy: ['fins', 'tail', 'noLegs', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other whales (Kystglim, a lantern whale); keep the narwhal lean, grey-mottled and without a dorsal fin, with the spire as the only vertical element.',
    'Archetypes avoided: a round blue ball-shaped whale with a cream belly; a whale blowing a water spout; a seal with a horn; a unicorn horse.',
    'The body is never round or blimp-like: a torpedo on the calf, a long arch on the adult.',
  ],
  nameNotes: 'Narwhal + wee (small); spire + whale. Single family name sound "wh/w".',
  alternates: ['Tuskling', 'Icespire'],
  lore: 'In hard winters a Spirewhal sleeps under the fjord ice and only its spire shows, like a lost steeple.',
};
