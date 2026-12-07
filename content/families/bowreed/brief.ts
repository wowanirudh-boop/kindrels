import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bowreed'),
  version: 1,
  concept:
    'A reed-maze mantis whose jointed body mimics reed stems and leaf blades; its folded raptorial forelegs are reed blades that grow into curved scythes.',
  inspiration: [
    'grass and stick mantises that hide among stems by matching their nodes and blades',
    'common reed: jointed hollow stems with dark nodes, long strap leaves and a purple feathery plume',
    'a reaping hook for cutting reed thatch',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['reed mazes', 'rice-grass floodplain', 'the edges of tidal channels'],
  plan: 'mantid',
  motion: 'slow wind-sway like a reed; a lightning strike from the folded arms',
  typeLogic:
    'Bug: a mantis through and through. It never leaves its reeds, so it stays pure bug; the blades are its weapon, not an element.',
  palette: { base: '#A9C64A', second: '#557F34', accent: '#8C4E96', extra: '#F1EBC2' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'segmented stem thorax and banded abdomen, paired jointed legs and folded raptorial forelegs',
  },
  hook: 'folded raptorial forelegs shaped like reed blades, curving into scythes as it grows',
  anchors: [
    'a reed-stem thorax with dark node rings',
    'a triangular head with big compound eyes and reed-leaf antennae',
    'a banded leaf-blade abdomen',
  ],
  eyes: 'compound, wide-set at the corners of the triangular head, purple irises; tiny mandibles',
  stages: [
    {
      formId: formId('bowreed'),
      name: 'Bowreed',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug'],
      change:
        'base: a nymph with its abdomen curled up over its back and small blade forearms held in prayer',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('bowscythe'),
      name: 'Bowscythe',
      stage: 2,
      from: formId('bowreed'),
      cls: 's',
      scale: 1,
      types: ['bug'],
      change:
        'grows reed-leaf wing cases folded along a longer abdomen; the forearm blades lengthen and curve into scythes',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('bowreaper'),
      name: 'Bowreaper',
      stage: 3,
      from: formId('bowscythe'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change:
        'stands tall with both scythes raised; a purple reed plume sprouts on its crown like a seed head',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Bladedart (steel dragonfly) and Brookskip (water spider) in this region are other thin-limbed bugs; Bowreed is upright, green and stem-jointed, with no transparent wings.',
    'Archetypes avoided: a green mantis with blade arms that turn into actual metal sword blades; a mantis that becomes an armoured red insect with pincers. Bowreed stays plant-coloured, its blades are leaves, and it never turns metallic.',
  ],
  nameNotes: 'Bow (a bent reed, a bow) + reed; bow + scythe; bow + reaper.',
  alternates: ['Reedbow', 'Stemsickle'],
  lore: 'Thatchers leave the last row of reeds uncut, so the Bowreapers will keep the cutting paths free of pests.',
};
