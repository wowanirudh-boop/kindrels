// Catalog slot: sh-1-17
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lodestride'),
  version: 1,
  concept:
    'A small bipedal raptor forged of meteoric iron: its armour plates show the etched crosshatch of a cut meteorite, and a crest of star shards points the way north like a lodestone.',
  inspiration: [
    'small running raptors with a raised sickle claw and a stiff balancing tail',
    'iron meteorites, whose cut faces show a crosshatch of crystal bands, and lodestone compasses',
  ],
  catalog: {
    kind: 'shared',
    home: 'fjord',
    tier: 4,
    regions: ['starwell', 'fjord', 'canopy', 'iron-capital'],
  },
  habitats: ['meteor craters in the fjord uplands', 'iron-rich scree under the northern lights'],
  plan: 'theropod',
  motion: 'breathe idle with a quick head tilt; lunge attack (a sickle-claw kick)',
  typeLogic:
    'Metal: its plates are meteoric iron with straight, bevelled edges. Astra: it fell from the sky, so its crest is a cluster of star shards and pale star dots run along its tail.',
  palette: { base: '#4B3F8C', second: '#C9CCE0', accent: '#8FA6CF', extra: '#F2D27A' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'straight-edged, bevelled armour plates with an etched crosshatch',
    astra: 'a radial cluster of star shards on the crest and a line of pale star dots along the tail',
  },
  hook: 'a crest of gold star shards fanning back from the skull like a compass rose',
  anchors: [
    'deep indigo-violet hide with a pale steel belly',
    'steel-blue meteorite plates etched with crosshatch lines',
    'raised gold sickle claw on each foot',
  ],
  eyes: 'keen (narrow, upper lid), two, with gold irises',
  stages: [
    {
      formId: formId('lodeling'),
      name: 'Lodegrain',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['metal', 'astra'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('magnetrot'),
      name: 'Magnetrot',
      stage: 2,
      from: formId('lodeling'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'astra'],
      change: 'A developing crest and the emerging markings of Lodestride',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('lodestride'),
      name: 'Lodestride',
      stage: 3,
      from: formId('magnetrot'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'astra'],
      change: 'single form: a running raptor with etched shoulder and tail plates and a star-shard crest',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Zapsand and Glasstorm (red rock with crystal crests); keep the crest gold and radial, the body indigo and plated with flat bevels.',
    'Archetypes avoided: an orange fire lizard with a flame tail; a steel dinosaur robot; a feathered blue raptor with a long head crest.',
    'The crest is a star cluster, never a horn, so the head never reads as a drill.',
  ],
  nameNotes: 'Lode (lodestone, the iron that points north) + stride (a running raptor).',
  alternates: ['Ironstar', 'Starstride'],
  lore: 'Lost walkers on the fjord heights follow a Lodestride north; its crest always turns towards the pole star.',
};
