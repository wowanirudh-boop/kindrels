import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cometfly'),
  version: 1,
  concept:
    'A mangrove firefly whose lantern holds a little constellation; whole trees of them flash in time like a slow-turning sky.',
  inspiration: [
    'synchronous fireflies flashing together in mangrove trees',
    'star charts and orbit rings of an orrery',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangrove canopies at night', 'lantern-barge markets'],
  plan: 'insect',
  motion: 'light bob; pounces with the lantern flaring',
  typeLogic:
    'Astra: indigo wing cases with pale star dots, a dot-cluster constellation in the lantern and a small orbit ring around it. Bug: a segmented body, six jointed legs and antennae.',
  palette: { base: '#2E2F72', second: '#F6DE84', accent: '#DCE4FF', extra: '#E3703F' },
  typeCueSlot: 'base',
  shapeCues: {
    astra: 'pale star dots on indigo, a dot-cluster constellation, an orbit ring',
    bug: 'segmented lantern abdomen, six jointed legs, antennae',
  },
  hook: 'a glowing segmented lantern abdomen holding a constellation, circled by a small orbit ring',
  anchors: [
    'indigo wing cases dotted with pale stars',
    'hooded pronotum with an amber edge over the head',
    'long beaded antennae',
  ],
  eyes: 'round, two, large and dark under the pronotum hood; pale irises',
  stages: [
    {
      formId: formId('cometfly'),
      name: 'Cometfly',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['astra', 'bug'],
      change: 'single form: starry wing cases lifted, glowing lantern abdomen with an orbit ring',
      anatomy: ['legs', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other insects and moths; the lantern is segmented and the ring is thin, never a planet.',
    'Archetypes avoided: a beetle rolling a ball; a bee with a stinger; a glowing round light bug with a face on the bulb.',
    'The face stays on the head under the hood; the lantern has no face.',
  ],
  nameNotes: 'Comet + fly (firefly).',
  alternates: ['Starlantern', 'Glimmerfly'],
  lore: 'Barge pilots read the night by the Cometflies: when the whole bank flashes at once, the tide has turned.',
};
