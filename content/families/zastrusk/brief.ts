import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zastrusk'),
  version: 1,
  concept:
    'A primeval walrus of the First Wilds glacier: long faceted tusks of glacier ice, a broad whiskerless snout crusted with hexagonal frost, and heavy blubber folds.',
  inspiration: [
    'walrus: tusks, broad muzzle pad, blubber folds, hauling out on fore flippers',
    'glacier ice and avalanche debris (the name)',
    'ice-age megafauna',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['primeval glacier shore', 'ice floes off the fossil cliffs'],
  plan: 'pinniped',
  motion: 'breathe idle with a slow heave of the blubber; slam attack (drives its tusks down)',
  typeLogic:
    'Ice: tusks of glacier ice and hexagonal frost on the snout (facets, pale cyan). Normal: a plain, heavy walrus body in slate grey (plain rounds).',
  palette: { base: '#7D8FA0', second: '#DCE6EE', accent: '#9FE8F6', extra: '#3C4A5A' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'two long faceted ice tusks and hexagonal frost platelets on the snout',
    normal: 'a plain, rounded slate body with soft blubber folds',
  },
  hook: 'two long faceted tusks of glacier ice',
  anchors: ['a broad pale snout pad crusted with hexagonal frost', 'blubber folds across the neck and chest'],
  eyes: 'small sleepy eyes with heavy slate lids, two',
  stages: [
    {
      formId: formId('zastrusk'),
      name: 'Zastrusk',
      stage: 1,
      cls: 'l',
      scale: 1,
      types: ['ice', 'normal'],
      change: 'single form: a hauled-out walrus raised on its fore flippers, ice tusks to the ground',
      anatomy: ['fins', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Narwee and Spirewhal (whales with an ice horn); Zastrusk lies on flippers and has paired downward tusks.',
    'Archetypes avoided: a white sea lion with a horn; a round seal that balances a ball; an upright round blue walrus with a white fur moustache and mane (Zastrusk is whiskerless, slate grey, lies low and its tusks are faceted ice).',
  ],
  nameNotes: 'Zastrugi (wind-carved snow ridges) + tusk. Single form.',
  alternates: ['Avalusk', 'Glaciusk'],
  lore: 'An old Zastrusk can split a floe with one heave of its tusks; the glacier herders build their winter camps on the pieces.',
};
