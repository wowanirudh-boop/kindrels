import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('chandlewisp'),
  version: 1,
  concept:
    'A nodding ghost-pipe mushroom bud of the flooded catacombs that drifts on wisps instead of roots, luring with a bead of marsh-gas flame at its cap tip.',
  inspiration: [
    'ghost pipe, the pale waxy plant whose flower nods like a shepherd crook',
    'will-o-the-wisp marsh gas glowing over still water',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['flooded catacombs', 'dark reed mazes at dusk'],
  plan: 'fungus',
  motion: 'slow sway as it drifts; slams the cap down',
  typeLogic:
    'Poison: acid-green spore bulbs line the frilled gill rim. Ghost: no feet, the stem frays into tapering wisps and the body is pale and waxy.',
  palette: { base: '#EAE6F2', second: '#9F8FC6', accent: '#9EDB42', extra: '#4E3E66' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'acid-green spore bulbs along the frilled gill rim, a marsh-gas flame',
    ghost: 'the stem tapers into three curling wisps; no feet',
  },
  hook: 'a nodding hooked cap whose lowest tip holds a floating bead of green marsh-gas flame',
  anchors: [
    'pale waxy cap with lavender gill folds',
    'two little root-arms with fingerlets',
    'wispy stem with no feet',
  ],
  eyes: 'round, two, wide and watchful, under the front of the cap brim; lavender irises',
  stages: [
    {
      formId: formId('chandlewisp'),
      name: 'Chandlewisp',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison', 'ghost'],
      change: 'single form: nodding waxy cap, root-arms, wisp stem, marsh-gas bead',
      anatomy: ['floating', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other fungus and ghost forms; the cap nods forward like a crook, never a round spotted dome.',
    'Archetypes avoided: a candle or lamp with a face; a purple grinning gas ghost; a spotted toadstool on stubby feet.',
    'The flame floats off the cap tip as a lure and never sits on top like a wick.',
  ],
  nameNotes: 'Candle (its waxy pallor and floating flame) + cap.',
  alternates: ['Pipewisp', 'Waxnod'],
  lore: 'Lantern-barge pilots steer away from green lights low on the water: they are Candlecaps, and they follow.',
};
