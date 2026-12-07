import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('twinkcap'),
  version: 1,
  concept:
    'A rooftop mushroom creature that grows in chimney soot; its indigo cap is freckled with spore pores that glint like stars, and it walks on root-toed feet.',
  inspiration: [
    'ink-cap and parasol mushrooms: gills under the cap, a ring (annulus) on the stem, mycelium threads',
    'a night sky over smoky rooftops, its stars seen through the soot',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['soot-filled gutters and chimney pots', 'mossy roof slates'],
  plan: 'fungus',
  motion: 'sway idle with the cap rocking; slam attack (a cap-first bow that shakes out spores)',
  typeLogic:
    'Grass: a fungus that roots in soot, with moss sprouts on its cap and rootlet toes. Astra: its cap is a night sky of star-pores, and the stem ring circles it like an orbit.',
  palette: { base: '#3F3F8F', second: '#E8E4F4', accent: '#F6D25A', extra: '#7EA85A' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'moss sprouts on the cap, mycelium arms and rootlet toes',
    astra: 'a star-speckled dark cap (dot clusters) and the ring round the stem',
  },
  hook: 'a broad indigo cap freckled with gold star-pores, with a frilled gill rim',
  anchors: [
    'pale lavender stem with a frilled ring',
    'branching mycelium arms ending in rootlet fingers',
    'root-toed feet',
  ],
  eyes: 'round, two, on the stem under the ring; gold irises; a small mouth line below',
  stages: [
    {
      formId: formId('twinkcap'),
      name: 'Twinkcap',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'astra'],
      change:
        'single form: a stout walking mushroom with a star-freckled cap, mycelium arms and rootlet feet',
      anatomy: ['legs', 'hands', 'roots'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other fungus-plan forms; the indigo star cap and the stem ring are its read.',
    'Archetypes avoided: a red-capped spotted toadstool sprite; a crab carrying mushrooms on its back; a mushroom ball that mimics an item.',
    'The cap is indigo with gold specks, never red with white spots.',
  ],
  nameNotes: 'Twinkle + cap. Single form.',
  alternates: ['Twinkspore', 'Tinkcap'],
  lore: 'On a clear night a whole roof of Twinkcaps looks like a second sky fallen onto the slates.',
};
