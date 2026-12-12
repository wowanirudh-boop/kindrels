import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pomagrove'),
  version: 1,
  concept:
    'A colossal ground sloth of the orchard islands: moss-furred, with dried clay clods plating its back, long hooked digging claws, and blossoming fruit boughs growing out of its shoulder hump as a mane.',
  inspiration: [
    'giant ground sloths and sloth bears (knuckle-walking on hooked claws, a long mobile snout)',
    'old orchard trees in blossom and fruit',
    'sun-dried clay clods of a ploughed field',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the orchard islands', 'meadow islands in spring'],
  plan: 'heavy',
  motion:
    'slow breathing with the boughs swaying; slam attack, rearing onto its hind legs and bringing the claws down',
  typeLogic:
    'Grass: its mane is living fruit boughs with leaves and blossom, and its fur is moss. Terra: it digs the orchard soil, and clods of sun-dried clay have set on its back as plates.',
  palette: { base: '#5E8C3A', second: '#8E5F38', accent: '#F28CA8', extra: '#EFE3C2' },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'leaf-oval clusters and sprouting boughs rising from the shoulder hump, moss-green fur',
    terra: 'flat-bottomed umber clay mounds plating the back, with dried cracks',
  },
  hook: 'blossoming fruit boughs that grow from the shoulder hump as a mane, over a back plated with clay clods',
  anchors: [
    'moss-green fur with a cream-ivory muzzle and umber face mask',
    'three long ivory hooked claws on each forepaw',
    'umber clay clods on the back',
  ],
  eyes: 'gentle, small and dark under a heavy brow, set above the long snout',
  stages: [
    {
      formId: formId('pomapip'),
      name: 'Pomapip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['grass', 'terra'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('orchardle'),
      name: 'Orchardle',
      stage: 2,
      from: formId('pomapip'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'terra'],
      change: 'A developing crest and the emerging markings of Pomagrove',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('pomagrove'),
      name: 'Pomagrove',
      stage: 3,
      from: formId('orchardle'),
      cls: 'xl',
      scale: 1,
      types: ['grass', 'terra'],
      change:
        'single form: a knuckle-walking ground sloth with a shoulder hump; the hump fur grows into blossoming fruit boughs, the lower back carries clay clods',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Promontyr (something rising from the back) and Plodavan (its legendary pair, also a giant grazer) - Pomagrove stays low, furred and green, with boughs, never stone or wool.',
    'Not a turtle or a quadruped carrying a tree or a bulb: there is no shell or pot; the boughs grow out of the fur of the hump like a mane and are swept back.',
    'Archetypes avoided: a continent turtle with a tree on its shell; a green quadruped with a flower bulb on its back.',
  ],
  nameNotes: 'Pomum (fruit) + grove. Pronounced POM-a-grove.',
  alternates: ['Pomandrel', 'Plowsloth', 'Pippinmaw'],
  lore: "Orchard islanders leave the first fruit of the year at the edge of the grove; where Pomagrove has slept, the next spring's trees come up in a ring.",
};
