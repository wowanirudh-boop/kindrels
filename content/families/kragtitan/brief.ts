// Catalog slot: fj-leg-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kragtitan'),
  version: 1,
  concept:
    'An ancient walrus-titan, the stone Keeper of the Sound, raised on knuckled fore-flippers in a boxer’s crouch under two huge ringed tusks.',
  inspiration: [
    'an old bull walrus hauled out on a rock, with its tusks, moustache and neck folds',
    'a bare-knuckle boxer’s crouch with wrapped forearms',
    'the whale-bone arch of the Fjord Isles as a gate it keeps',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['the whale-bone arch', 'sea cliffs'],
  plan: 'pinniped',
  motion: 'slow heavy breathe idle; slam attack with the tusks and fists',
  typeLogic:
    'Fighting: it stands its ground with knuckled fists and wrapped scar plates, the stone Keeper who never yields. Normal: a plain, ancient animal of hide, tusk and bristle, without any element.',
  palette: { base: '#B07468', second: '#EBDDBF', accent: '#4A3034', extra: '#8E9E98' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting: 'big knuckled fists with dark pads, wrapped forearm plates, a trapezoid boxer stance',
    normal: 'plain rounded hide masses, soft folds, ivory tusks',
  },
  hook: 'two huge ringed ivory tusks hanging past a bristle moustache',
  anchors: [
    'rose-umber hide with wrinkled neck folds',
    'knuckled fore-flippers with dark pads and wrapped scar plates',
    'slate barnacle clusters on the shoulders',
    'fanned hind flippers',
  ],
  eyes: 'stern, small and deep-set above the moustache pads, slate irises',
  stages: [
    {
      formId: formId('kraglet'),
      name: 'Kragcub',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['fighting', 'normal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'jaws', 'tail', 'horns'],
    },
    {
      formId: formId('massrock'),
      name: 'Massrock',
      stage: 2,
      from: formId('kraglet'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'normal'],
      change: 'A developing crest and the emerging markings of Kragtitan',
      anatomy: ['fins', 'jaws', 'tail', 'horns'],
    },
    {
      formId: formId('kragtitan'),
      name: 'Kragtitan',
      stage: 3,
      from: formId('massrock'),
      cls: 'colossal',
      scale: 1,
      types: ['fighting', 'normal'],
      change: 'single form (legendary): the stone Keeper of the Sound',
      anatomy: ['fins', 'jaws', 'tail', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other pinnipeds and the tusked whale calf of the fjord; the knuckle stance and moustache keep it apart.',
    'Archetypes avoided: an ice-type walrus with a white mane; a sea-lion with a clown nose; a boxing kangaroo.',
    'No worn wraps: the forearm bands are grown scar plates of hide.',
  ],
  nameNotes: 'Krag (crag, stone) + tusk. Legendary: exempt from the family sound rule.',
  alternates: ['Skjoldtusk', 'Archtusk'],
  lore: 'One of the Three Keepers of the Sound. It has sat under the whale-bone arch since the arch was a living whale, and no ship passes it without a bow.',
};
