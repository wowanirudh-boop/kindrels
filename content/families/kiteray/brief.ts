import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kiteray'),
  version: 1,
  concept:
    'A sky manta-dragon: a kite-shaped hatchling, a winged drake, and a giant glider that rides the island updrafts.',
  inspiration: [
    'manta rays and their diamond outline',
    'diamond kites with tail streamers',
    'winged dragons',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['island edges', 'updraft cliffs'],
  plan: 'drake',
  motion: 'Kiteray and Vaultmanta hover; Raydrake breathes; all swoop to attack',
  typeLogic:
    'Dragon: horned, winged, saturated violet with orange horns. Air: it flies on updrafts like a kite.',
  palette: { base: '#6A4FA8', second: '#F2E4C8', accent: '#F28A2E' },
  typeCueSlot: 'base',
  shapeCues: {
    dragon: 'swept horns and triangular diamond plates in deep violet',
    air: 'a diamond wing outline and a kite tail',
  },
  hook: 'a diamond wing outline with swept horns',
  anchors: ['deep violet body with a cream underside', 'orange swept horns', 'a diamond tail tip'],
  eyes: 'keen with orange irises (bold, confident); a small mouth line',
  stages: [
    {
      formId: formId('kiteray'),
      name: 'Kiteray',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dragon'],
      change: 'base: a diamond kite body with a big head, stub feet and a kite tail',
      anatomy: ['wings', 'tail', 'jaws', 'horns', 'floating'],
    },
    {
      formId: formId('raydrake'),
      name: 'Raydrake',
      stage: 2,
      from: formId('kiteray'),
      cls: 'l',
      scale: 1,
      types: ['dragon', 'air'],
      change: 'lands on four legs with a long neck; the diamond splits into two raised wings',
      anatomy: ['wings', 'tail', 'jaws', 'horns', 'legs', 'claws'],
    },
    {
      formId: formId('vaultmanta'),
      name: 'Vaultmanta',
      stage: 3,
      from: formId('raydrake'),
      cls: 'xl',
      scale: 1,
      types: ['dragon', 'air'],
      change:
        'the wings fuse into one vast diamond; it banks into a climb with its legs folded away; the horns grow long like fins',
      anatomy: ['wings', 'tail', 'jaws', 'horns', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a manta with a remora. There is no second fish and no blue; the palette is violet, cream and orange.',
    'Archetypes avoided: a blue sea dragon with fins; an orange flying lizard with a flame tail; a bat-winged drake.',
  ],
  nameNotes: 'Kite + ray; ray + drake; vault (leap and arch) + manta. Shared "ray/manta" sound.',
  alternates: ['Skyray', 'Kitewyrm'],
  lore: 'Island children fly diamond kites on festival days to call the Vaultmantas home.',
};
