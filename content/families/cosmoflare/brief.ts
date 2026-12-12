import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cosmoflare'),
  version: 1,
  concept:
    'A mangrove firefly whose lantern holds a little constellation; whole trees of them flash in time like a slow-turning sky.',
  inspiration: [
    'synchronous fireflies flashing together in mangrove trees',
    'star charts and their dot-and-line constellations',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangrove canopies at night', 'lantern-barge markets'],
  plan: 'insect',
  motion: 'light bob; pounces with the lantern flaring',
  typeLogic:
    'Astra: indigo wing cases with pale star dots and a five-star constellation, joined by fine lines, glowing in the lantern. Bug: a segmented body, six jointed legs and antennae.',
  palette: { base: '#2E2F72', second: '#F6DE84', accent: '#DCE4FF', extra: '#E3703F' },
  typeCueSlot: 'base',
  shapeCues: {
    astra: 'pale star dots on indigo and a dot-cluster constellation joined by lines',
    bug: 'segmented lantern abdomen, six jointed legs, antennae',
  },
  hook: 'a long glowing segmented lantern abdomen holding a five-star constellation',
  anchors: [
    'indigo wing cases dotted with pale stars',
    'hooded pronotum with an amber edge over the head',
    'short clubbed antennae',
  ],
  eyes: 'round, two, large and dark under the pronotum hood; pale irises',
  stages: [
    {
      formId: formId('starbit'),
      name: 'Starbit',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['astra', 'bug'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'wings'],
    },
    {
      formId: formId('novabloom'),
      name: 'Novabloom',
      stage: 2,
      from: formId('starbit'),
      cls: 's',
      scale: 1,
      types: ['astra', 'bug'],
      change: 'A developing crest and the emerging markings of Cosmoflare',
      anatomy: ['legs', 'jaws', 'wings'],
    },
    {
      formId: formId('cosmoflare'),
      name: 'Cosmoflare',
      stage: 3,
      from: formId('novabloom'),
      cls: 's',
      scale: 1,
      types: ['astra', 'bug'],
      change:
        'single form: starry wing case slightly lifted over a membranous hindwing, long glowing constellation lantern',
      anatomy: ['legs', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other insects and moths; the lantern is segmented and carries the constellation, never a planet ring.',
    'Archetypes avoided: a beetle rolling a ball; a bee with a stinger; a glowing round light bug with a face on the bulb.',
    'The face stays on the head under the hood; the lantern has no face.',
  ],
  nameNotes: 'Cosmos + lamp (the firefly lantern holds a star cluster).',
  alternates: ['Starlantern', 'Glimmerfly'],
  lore: 'Barge pilots read the night by the Cosmolamps: when the whole bank flashes at once, the tide has turned.',
};
