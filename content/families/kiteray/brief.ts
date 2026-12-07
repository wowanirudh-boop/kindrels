import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kiteray'),
  version: 2,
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
    'Dragon: horned and winged, in deep teal with an ivory horn and coral fins. Air: it flies on updrafts like a kite, and the wings stay a diamond outline.',
  palette: { base: '#23767A', second: '#F2EAD6', accent: '#F2735C' },
  typeCueSlot: 'base',
  shapeCues: {
    dragon: 'a curved snout horn and diamond wing plates',
    air: 'a diamond wing outline and a kite tail',
  },
  hook: 'a diamond wing outline with an ivory snout horn',
  anchors: [
    'deep teal body with an ivory underside',
    'one ivory horn curving up from the snout',
    'a whip tail with a coral fin',
  ],
  eyes: 'oval with coral irises; a wide manta mouth line',
  stages: [
    {
      formId: formId('kiteray'),
      name: 'Kiteray',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dragon'],
      change: 'base: a rounded diamond body with a big head, a small snout horn, stub feet and a whip tail',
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
      change:
        'stands on two strong hind legs and reaches forward with a low neck; the diamond becomes two wings held level and swept back; the horn grows',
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
    'Danger list: a manta with a remora. There is no second fish and no blue; the palette is deep teal, ivory and coral.',
    'Avoid a purple dragon with swept-back orange horns standing on four legs: teal body, one forward snout horn, a two-legged reaching stance.',
    'Archetypes avoided: a blue sea dragon with fins; an orange flying lizard with a flame tail; a bat-winged drake.',
  ],
  nameNotes: 'Kite + ray; ray + drake; vault (leap and arch) + manta. Shared "ray/manta" sound.',
  alternates: ['Skyray', 'Kitewyrm'],
  lore: 'Island children fly diamond kites on festival days to call the Vaultmantas home.',
};
