import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zincoil'),
  version: 1,
  concept:
    'A pill-rolling millipede whose body rings are bevelled zinc plates fixed with brass rivets: it rolls into a wheel when alarmed, and grows into a rearing column of armour that keeps its tail coiled.',
  inspiration: [
    'giant millipedes that curl into a tight spiral when threatened',
    'riveted ring-plate armour and the bevelled rims of zinc-plated machine parts',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 4,
    regions: ['terrace', 'starwell', 'fjord', 'first-wilds'],
  },
  habitats: ['primordial caverns', 'fossil cliffs', 'damp leaf litter under the giant trees'],
  plan: 'myriapod',
  motion:
    'bob idle with the head antennae swaying (Zincrawl and Zincrampart slither); strike attack (Zincrampart slams)',
  typeLogic:
    'Bug: a many-legged, segmented millipede. Metal: its rings are mineral-hard zinc plates it builds from the ores it eats in the caverns, with brass rivets and bevels.',
  palette: { base: '#5E8C8F', second: '#D6E0DA', accent: '#D4A742', extra: '#2C3E44' },
  typeCueSlot: 'base',
  shapeCues: {
    bug: 'segments and many paired, jointed legs; antennae',
    metal: 'bevelled ring plates with straight edges, brass rivets, a hub ring',
  },
  hook: 'the body rolled into a wheel of bevelled zinc rings around a brass hub; later stages keep the tail coiled as that wheel',
  anchors: [
    'bevelled steel-teal ring plates with brass rivets',
    'a round helmet head with a pale lip, two elbowed slate antennae and small brass mandibles',
    'pale jointed legs in a row under the body',
  ],
  eyes: 'bead, two, wide and dark at the front of the helmet (stern on Zincrampart)',
  stages: [
    {
      formId: formId('zincoil'),
      name: 'Zincoil',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug', 'metal'],
      change:
        'base: rolled into a full wheel on the ground, only the head and a few legs lifted out of the coil',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('zincrawl'),
      name: 'Zincrawl',
      stage: 2,
      from: formId('zincoil'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'metal'],
      change:
        'uncoils into a long, low crawler; only the tail stays curled as the wheel; adds side keels: a saw edge of bevelled flanges along the back',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('zincrampart'),
      name: 'Zincrampart',
      stage: 3,
      from: formId('zincrawl'),
      cls: 'l',
      scale: 1,
      types: ['bug', 'metal'],
      change:
        'thicker rings; the front half rears up into an armoured column; the keels harden into brass (no new feature)',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Nutgrub (green segmented grub) and the serpents: Zincoil keeps hard metal rings, rivets and many legs, never a smooth tube.',
    'Archetypes avoided: a purple poisonous centipede that curls into a spiked wheel (no spikes, no poison colours, zinc and brass only); a rock snake of boulders (rings are bevelled plates on a legged bug).',
    'The rearing pose stays a millipede column on a coiled tail, not a cobra hood.',
  ],
  nameNotes: 'Zinc + coil; zinc + crawl; zinc + rampart (an armoured wall). Shared root: "zinc".',
  alternates: ['Zincurl', 'Rivetpede'],
  lore: 'Miners listen for the rattle of a Zincoil rolling down a shaft: it means a fresh ore seam below.',
};
