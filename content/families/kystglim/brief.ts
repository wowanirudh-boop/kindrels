// Catalog slot: fj-leg-05
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kystglim'),
  version: 1,
  concept:
    'A vast lantern-whale of the fjord deeps, the sea Keeper of the Sound, with rows of light organs on its flanks and a glowing lure-fin on its brow.',
  inspiration: [
    'humpback and fin whales, with their throat grooves and long ridged flippers',
    'deep-sea anglerfish lures and the photophore rows of lanternfish',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['fjords', 'kelp forests', 'the drowned church'],
  plan: 'swimmer',
  motion: 'slow swim idle with the lure swaying; slam attack with the fluke',
  typeLogic:
    'Water: a great whale of the deep fjords. Light: it makes its own light in living organs, the only light in the deep Sound at night.',
  palette: { base: '#1F5E7A', second: '#CFE3E0', accent: '#FFE27A', extra: '#7FC9D6' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'a long curved whale body, a ridged pectoral fin and a raised fluke',
    light: 'gold light organs in rows and a star-pointed glowing lure bulb',
  },
  hook: 'a glowing lure-fin arching forward from the brow, a living light organ',
  anchors: [
    'deep teal-navy back with a pale grooved throat',
    'two rows of gold light organs along the flank',
    'a long pectoral fin with a pale ray seam',
    'a raised two-lobed fluke',
  ],
  eyes: 'gentle, small and set back above the long mouth line, gold irises',
  stages: [
    {
      formId: formId('kystlet'),
      name: 'Kystlet',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['water', 'light'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
    {
      formId: formId('shoreglow'),
      name: 'Shoreglow',
      stage: 2,
      from: formId('kystlet'),
      cls: 'm',
      scale: 1,
      types: ['water', 'light'],
      change: 'A developing crest and the emerging markings of Kystglim',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
    {
      formId: formId('kystglim'),
      name: 'Kystglim',
      stage: 3,
      from: formId('shoreglow'),
      cls: 'colossal',
      scale: 1,
      types: ['water', 'light'],
      change: 'single form (legendary): the sea Keeper of the Sound',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Spirewhal (the tusked whale with an ice spire); Kystglim has no tusk and no spire, a long grooved jaw instead of a round melon, and its brow organ is a soft fin with a bulb.',
    'Archetypes avoided: a giant blue whale balloon; an anglerfish with a lamp on a rod; a whale wearing a lantern.',
  ],
  nameNotes: 'Kyst (coast) + glim (gleam). Legendary: exempt from the family sound rule.',
  alternates: ['Lanthval', 'Deepglim'],
  lore: 'One of the Three Keepers of the Sound. Fishers who lose their way at night follow the lights under the water home.',
};
