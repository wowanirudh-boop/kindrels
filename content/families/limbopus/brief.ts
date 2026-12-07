// Catalog slot: fj-x1-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('limbopus'),
  version: 1,
  concept:
    'A pale ghost octopus that haunts a drowned church in the fjord; its suckers burn like candle flames and its mantle trails off into a wisp.',
  inspiration: [
    'deep-sea dumbo and glass octopuses, pale and see-through',
    'votive candles flickering in a flooded stone nave',
    'will-o-the-wisp lights over cold water',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['the drowned church under the fjord', 'cold, still harbour depths at night'],
  plan: 'tentacled',
  motion: 'sway idle, drifting a little above the floor; strike attack with the candle arms',
  typeLogic:
    'Ghost: it floats with no feet, its mantle tapering into a curling wisp and its arms into thin trailing tips; the cold candle-flame suckers are its ghost-light.',
  palette: { base: '#C4ECE3', second: '#2E5560', accent: '#FFB648', extra: '#9A92C8' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost: 'a mantle that tapers into a curling wisp, arm tips that thin into wisps, no feet',
  },
  hook: 'amber candle-flame suckers burning along the curled arms',
  anchors: [
    'pale mint-white mantle with faint lavender mottles',
    'deep teal far arms and webbing shadow',
    'glowing amber oval eyes',
  ],
  eyes: 'oval, two, low on the mantle above the arms, with amber irises that glow like the suckers',
  stages: [
    {
      formId: formId('limbopus'),
      name: 'Limbopus',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'single form: a drifting octopus with its mantle swept back into a wisp, four near arms curling and a candle flame on each sucker row',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other tentacled forms; Limbopus is the only pale, flame-lit one, and its mantle ends in a wisp.',
    'Archetypes avoided: a sheet ghost with arms; a jellyfish with a crown; a cannon-mouthed octopus.',
    'The flames sit on the suckers, never as held candles or a lantern object.',
  ],
  nameNotes: 'Limbo + -opus (octopus). Plain compound in the batch letter.',
  alternates: ['Candlepus', 'Naveling'],
  lore: 'Divers who see candlelight in the drowned nave say a Limbopus is keeping vigil for the bell that sank.',
};
