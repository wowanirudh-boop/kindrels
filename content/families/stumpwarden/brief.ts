// Catalog slot: ic-leg-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('stumpwarden'),
  version: 2,
  concept:
    'The spirit of the clear-cut logging forest: an ancient long-necked browser whose back carries a crown of sawn stumps, each sprouting a sapling.',
  inspiration: [
    'giraffe and okapi browsers, with the bulk and pillar legs of a long-necked sauropod',
    'clear-cut stumps with their growth rings, and the saplings that regrow from a felled forest',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['logging forest (the oldest clear-cut)', 'northern mountains (tree line)'],
  plan: 'longneck',
  motion: 'slow sway idle with the saplings nodding; slam attack (stamps its root feet)',
  typeLogic:
    'Grass: a living forest on four legs. Its hide is moss, its legs are bark-plated trunks rooted at the toes, and every stump the loggers left regrows on its back.',
  palette: { base: '#4F7F3E', second: '#6A4A30', accent: '#A9D65C', extra: '#E2A54A' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'leaf ovals: sprouting saplings, a leafy mane, a leaf-tufted tail; root toes',
  },
  hook: 'a crown of three sawn stumps on the back, growth rings showing, each sprouting a sapling',
  anchors: [
    'moss-green hide with bark fissure stripes on the rump; jointed legs, bark below the knee, on splayed root toes',
    'a leafy mane down the long neck',
    'a crown of branching twig antlers on a broad browser head',
  ],
  eyes: 'gentle (calm, heavy lower lid), two, amber iris (the sap colour), set high on a small browser head',
  stages: [
    {
      formId: formId('stumpip'),
      name: 'Stumpip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['grass'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'horns', 'roots'],
    },
    {
      formId: formId('groveguard'),
      name: 'Glenward',
      stage: 2,
      from: formId('stumpip'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change: 'A developing crest and the emerging markings of Stumpwarden',
      anatomy: ['legs', 'tail', 'jaws', 'horns', 'roots'],
    },
    {
      formId: formId('stumpwarden'),
      name: 'Stumpwarden',
      stage: 3,
      from: formId('groveguard'),
      cls: 'colossal',
      scale: 1,
      types: ['grass'],
      change: 'single legendary form',
      anatomy: ['legs', 'tail', 'jaws', 'horns', 'roots'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other leafy quadrupeds; the hook is the sawn stumps with growth rings, never a flower or a bulb.',
    'Archetypes avoided: a quadruped carrying a plant bulb on its back; a moss-covered grazing goat; a tree-shelled tortoise. Keep the long neck, the stumps (cut flat, rings showing) and the twig ossicones.',
  ],
  nameNotes: 'Stump (the felled tree) + warden (keeper of the forest). Two syllables plus a clear role word.',
  alternates: ['Ringwarden', 'Fellstride'],
  lore: 'Loggers count the rings on its back stumps and leave that many trees standing.',
};
