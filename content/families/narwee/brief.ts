import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('narwee'),
  version: 3,
  concept: 'A tusked whale whose spiral tusk freezes into a tall ice spire as it grows.',
  inspiration: ['narwhal and its spiral tusk', 'church spires and faceted ice towers on a frozen fjord'],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['kelp forests', 'sea caves'],
  plan: 'swimmer',
  motion: 'swim idle; Narwee lunges, Spirewhal slams with the spire',
  typeLogic: 'Water: a whale. Ice: the tusk grows from frozen sea water into a crystal spire.',
  palette: { base: '#4F8FBF', second: '#EAF4F7', accent: '#7FE0F5' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'a long curved body, flipper and tail fluke',
    ice: 'a hexagonal faceted spire in pale cyan',
  },
  hook: 'a spiral tusk that becomes an ice spire',
  anchors: ['blue-grey body with a white belly', 'two-lobed tail fluke', 'cyan tusk on the brow'],
  eyes: 'gentle (lower-lidded) with cyan irises, set back from the snout; a small smile line',
  stages: [
    {
      formId: formId('narwee'),
      name: 'Narwee',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'ice'],
      change: 'base: a round calf, nearly all head, with a short grooved ice tusk',
      anatomy: ['fins', 'tail', 'noLegs', 'horns'],
    },
    {
      formId: formId('spirewhal'),
      name: 'Spirewhal',
      stage: 2,
      from: formId('narwee'),
      cls: 'xl',
      scale: 1,
      types: ['water', 'ice'],
      change: 'breaching pose with the fluke raised; the tusk becomes a tall faceted ice spire',
      anatomy: ['fins', 'tail', 'noLegs', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other whales; keep the spire as the only vertical element.',
    'Archetypes avoided: a seal with a horn and a fish tail; a whale blowing water from a spout; a unicorn horse.',
  ],
  nameNotes: 'Narwhal + wee (small); spire + whale. Single family name sound "wh/w".',
  alternates: ['Tuskling', 'Icespire'],
  lore: 'In hard winters a Spirewhal sleeps under the fjord ice and only its spire shows, like a lost steeple.',
};
