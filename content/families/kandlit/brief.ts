// Catalog slot: fj-x2-06
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kandlit'),
  version: 1,
  concept:
    'A heath firefly beetle under a rose-pink shield whose ringed tail is a lantern; it grows into a flier that lights the moor at dusk.',
  inspiration: [
    'firefly beetles: a shield-like pronotum hiding the head, ribbed soft wing cases and a glowing tail',
    'candle lanterns and the ringed glass of a lighthouse lamp',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['heath and moor', 'Beaconholm lighthouse', 'pine islands at dusk'],
  plan: 'insect',
  motion: 'bob idle (the lantern pulses with the bob); pounce attack (Kandlewing swoops)',
  typeLogic:
    'Light: a living lantern; the gold tail and its star of light are the type cue. A beetle, so the body is segmented on six jointed legs.',
  palette: { base: '#2F3A4A', second: '#E07A93', accent: '#F6C744', extra: '#FFF1B8' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'a radial star of light behind a gold ringed lantern tail',
  },
  hook: 'a gold lantern tail with segment rings, haloed by a pale star of light',
  anchors: [
    'charcoal-blue ribbed wing cases',
    'a rose-pink shield over the head with a dark centre spot',
    'long jointed antennae and six slim dark legs',
  ],
  eyes: 'bead (large, glossy), two, on the small head under the shield',
  stages: [
    {
      formId: formId('kandlit'),
      name: 'Kandlit',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['light'],
      change: 'base: a small firefly with closed wing cases and a lantern tail',
      anatomy: ['legs', 'jaws', 'wings'],
    },
    {
      formId: formId('kandlewing'),
      name: 'Kandlewing',
      stage: 2,
      from: formId('kandlit'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change:
        'the wing cases lift and the pale flight wings fan open behind them; the lantern is larger and brighter',
      anatomy: ['legs', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab and Seedroller (insect plan): green oval beetles raised on long legs with a horn. Kandlit is long, low and dark, with no horn, a pink shield and a lit tail.',
    'Archetypes avoided: a round red-and-yellow bug with a glowing tail and a bow-tie pattern; a firefly with a human face. Kandlit keeps beetle proportions and no markings beyond the shield spot.',
  ],
  nameNotes: 'Kandle (candle) + lit; kandle + wing.',
  alternates: ['Lanternet', 'Heathglim'],
  lore: 'On midsummer nights the heath above Beaconholm is lit by Kandlewings guiding the late boats in.',
};
