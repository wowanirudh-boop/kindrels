// Catalog slot: sh-3-11 (branch fj-rb-05: Leachmaul)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('loamsnout'),
  version: 3,
  concept:
    'A velvet pocket gopher that churns the loam with long spade claws and carries what it digs in fur-lined cheek pouches; the pouches swell each stage and its shoulders crust over with packed earth.',
  inspiration: [
    'pocket gophers: external fur-lined cheek pouches, ever-growing orange incisors, long curved foreclaws, a short near-naked tail',
    'gopher mounds and the packed, layered loam of turf banks',
  ],
  catalog: {
    kind: 'shared',
    home: 'fjord',
    tier: 6,
    regions: ['tidewater', 'terrace', 'fjord', 'canopy', 'sky-shelf', 'iron-capital'],
  },
  habitats: ['peat meadows above the fjord', 'turf banks and grassy mounds'],
  plan: 'quadruped',
  motion: 'breathe idle with a chewing jaw; lunge attack (Loamhulk and Leachmaul slam)',
  typeLogic:
    'Terra: a burrower that lives in the soil; its orange claws, the dark loam clods stuffed in its pouches and the earth crust on its shoulders carry the cue. Leachmaul digs into the sulphur vents of the fjord: its pouches fill with sulphur and its back leaches into a crust of poison blisters.',
  palette: { base: '#B8602F', second: '#F4D2B6', accent: '#F2A52A', extra: '#4A3024' },
  typeCueSlot: 'accent',
  shapeCues: {
    terra:
      'orange digging claws, dark loam clods packed into the cheek pouches and a ruff of packed earth and stones',
    poison: 'an acid crust studded with sulphur blisters, sulphur stuffed in the pouches, and a drip',
  },
  hook: 'bulging cheek pouches packed with loam under orange incisors, larger every stage',
  anchors: [
    'rufous velvet fur with a short nap and a pale buff belly',
    'pale spade palms with long orange claws',
    'a blunt muzzle with a pale nose, long orange-yellow incisors outside the lips, tiny round ears and a short naked tail',
  ],
  eyes: 'sleepy (small, squinting, heavy-lidded), two, high on the head',
  stages: [
    {
      formId: formId('loamsnout'),
      name: 'Loamsnout',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra'],
      change:
        'base: a small round pup with a big head, sitting up on its haunches, stuffing its bulging cheek pouches with its spade hands',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('loambore'),
      name: 'Loambore',
      stage: 2,
      from: formId('loamsnout'),
      cls: 's',
      scale: 1,
      types: ['terra'],
      change:
        'a long, stretched digging pose, rump high on pushing hind feet, spade paws driven into a mound of earth, incisors and pouch at the mound',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('loamhulk'),
      name: 'Loamhulk',
      stage: 3,
      from: formId('loambore'),
      cls: 'l',
      scale: 1,
      types: ['terra'],
      change:
        'a high-shouldered bulldozer with huge elbowed shovel forelimbs and long orange claws, head low between them and the pouches swollen with earth; adds clods and stones of packed earth caught in a shoulder ruff',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('leachmaul'),
      name: 'Leachmaul',
      stage: 3,
      from: formId('loambore'),
      cls: 'l',
      scale: 1,
      types: ['poison'],
      change:
        'long and low instead of high-shouldered: splayed shovel forelimbs, the head thrust forward with sulphur-stuffed pouches, the tail raised, and the spine leached into a ridge of acid-green crust with sulphur blisters and a drip',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Regional branch (fjord only): a Loambore that levels up while dug into the sulphur vents of the fjord hot springs becomes Leachmaul instead of Loamhulk.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Chasmole (the star-nosed mole kept for that concept); no nose star, no mole spade hands turned outwards. Elmsprig (wombat), Fieldbore (hog-badger), Hailcub (ratel) and Tuffcub (badger-bear) are the other diggers: Loamsnout is a rodent, with incisors and cheek pouches, rufous velvet (Chasmole is plum-black), and no stripes or plates.',
    'Archetypes avoided: a cartoon gopher popping out of a hole; a beaver with a flat tail; a sludge blob.',
    'The earth is clods in the pouches and caught in the fur, never a cap, shell or spikes.',
  ],
  nameNotes:
    'Loam + snout (the blunt digging snout that pushes the soil); loam + bore; loam + hulk; leach (toxins leaching from the vent) + maul. Shared sound: "loam/l-". Name and ids kept when the concept moved from a star-nosed mole to a pocket gopher: the name still fits a snout-first digger, and region tables use the ids.',
  alternates: ['Pouchloam', 'Lodegnaw'],
  lore: 'Peat cutters follow a Loamsnout to dry ground: it never digs where the bog is deep, and it carries the best loam home in its cheeks.',
};
