import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('eiderpuff'),
  version: 1,
  concept:
    'A downy sea-duck chick with frost-faceted wing tips that grows into a long-winged eider-albatross whose swept crescent wings end in icicle facets.',
  inspiration: [
    'eider ducks: sloping wedge bill, dark cap, eiderdown',
    'albatross: long narrow swept wings and dynamic soaring',
    'icicles and hexagonal frost facets on a fjord cliff',
  ],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 2, regions: ['fjord', 'first-wilds'] },
  habitats: ['fjord sea cliffs', 'primeval glacier edges', 'cold coastal surf'],
  plan: 'avian',
  motion: 'bob idle (Eiderglide rocks with its wings raised); swoop attack',
  typeLogic:
    'Ice: frost facets and icicles form on its wing tips (hexagonal facets, pale cyan). Air: a sea bird that soars on swept crescent wings (sky, white).',
  palette: { base: '#C9D7E3', second: '#44576D', accent: '#8FE6F2', extra: '#D8B45C' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'faceted icicle shards hanging from the wing tips, pale cyan',
    air: 'swept crescent wings with layered primaries, pale sky grey',
  },
  hook: 'icicle-faceted wing tips, kept on both stages',
  anchors: [
    'a sloping golden wedge bill that runs up into the forehead under a slate cap',
    'pale blue-grey eiderdown with webbed golden feet',
  ],
  eyes: 'round and bright on the chick, keen on the final; two eyes behind the bill wedge',
  stages: [
    {
      formId: formId('eiderpuff'),
      name: 'Eiderpuff',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ice', 'air'],
      change:
        'base: a round downy chick with a fluffy crown, a slate cap, a wedge bill and stub wings tipped with three icicle facets',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('eiderdown'),
      name: 'Eiderdown',
      stage: 2,
      from: formId('eiderpuff'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'air'],
      change: 'A developing crest and the emerging markings of Eiderglide',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('eiderglide'),
      name: 'Eiderglide',
      stage: 3,
      from: formId('eiderdown'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'air'],
      change:
        'adds long swept crescent wings raised over the back with layered primaries, icicles along the trailing edge; the chest fills out and a frost-cyan nape patch appears under the slate cap',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Puffwick (round navy puffin with a banded beak); Eiderpuff stays pale with a small wedge bill and spread icy wing tips.',
    'Archetypes avoided: a blue ice bird with long streaming tail plumes; a round white snow chick that grows a frost crown.',
  ],
  nameNotes: 'Eider (sea duck) + puff; Eider + glide. Shared "Eider".',
  alternates: ['Frostdown', 'Icewing'],
  lore: 'Fjord villagers hang Eiderpuff down over cradles; the chicks shed it every spring when their icicles first form.',
};
