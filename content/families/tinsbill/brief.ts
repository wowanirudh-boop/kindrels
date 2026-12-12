import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tinsbill'),
  version: 1,
  concept:
    'A night heron that fishes after dark: a glowing star-tipped crest plume dangles over its bill as a lure, and a luminous throat pouch lights the water below.',
  inspiration: [
    'black-crowned night herons (hunched posture, dark cap, long white head plumes)',
    'deep-sea anglerfish lures and harbour lamps on long poles',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 6,
    regions: ['tidewater', 'terrace', 'fjord', 'canopy', 'sky-shelf', 'iron-capital'],
  },
  habitats: ['canal locks and harbour walls at night', 'shallow reed margins', 'lamp-lit quays'],
  plan: 'wader',
  motion: 'bob idle with the lure swinging; strike attack, the bill stabbing under the lure',
  typeLogic:
    'Light: the crest lure is a radiant star and the throat pouch glows. Electric: the lure crackles, so its plume kinks in a zigzag; on the final the plumes shimmer with charge.',
  palette: { base: '#DEC06A', second: '#FBF7EA', accent: '#7FD8F0', extra: '#3B4A6B' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'a radiant star-pointed lure at the plume tip and a glowing round throat pouch',
    electric: 'a zigzag kink in the crest plume',
  },
  hook: 'long white nape plumes arching forward over the crown, a glowing star lure at the tip of the longest',
  anchors: [
    'navy cap and back over pale gold plumage',
    'dagger bill in navy',
    'cyan glowing throat pouch',
    'jointed stilt legs with long splayed toes',
  ],
  eyes: 'round, two, large night-hunter eyes with a cyan iris under the navy cap',
  stages: [
    {
      formId: formId('tinsbill'),
      name: 'Tinsbill',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['light', 'electric'],
      change:
        'base: a hunched heron chick with down tufts, a long dagger bill and jointed stilts; nape plumes carry one lure',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('tinstork'),
      name: 'Tinstork',
      stage: 2,
      from: formId('tinsbill'),
      cls: 'm',
      scale: 1,
      types: ['light', 'electric'],
      change: 'A developing crest and the emerging markings of Tinselstilt',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('tinselstilt'),
      name: 'Tinselstilt',
      stage: 3,
      from: formId('tinstork'),
      cls: 'l',
      scale: 1,
      types: ['light', 'electric'],
      change:
        'stands tall on long stilts with the neck stretched in an S to hunt; adds long shimmering back plumes trailing past the tail; the crest carries two lures',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other waders and long-billed birds; keep the dangling lure as the only hook.',
    'Archetypes avoided: a glowing firefly bird; an electric crane with lightning wings; an anglerfish with legs.',
    'No glow on the wings or legs; the light lives in the lure and the throat.',
  ],
  nameNotes: 'Tinsel (glitter) + bill; tinsel + stilt. Shared "tins/tinsel" sound.',
  alternates: ['Tinlure', 'Tapersnipe'],
  lore: 'Canal folk hang no lamps on the lock gates where a Tinselstilt fishes; it brings its own.',
};
