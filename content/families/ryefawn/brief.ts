// Catalog slot: sh-2-29 (sh-2-29-a, sh-2-29-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('ryefawn'),
  version: 1,
  concept:
    'A leaf-green meadow grazer of the island pastures whose neck grows a mane of ripe grain ears; grown, it stands tall on long legs to browse the tallest stalks.',
  inspiration: [
    'gerenuk (long neck, huge ears) blended with a giraffe (long legs, deep body, horn nubs)',
    'rye and barley ears nodding in a hilltop field',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 4,
    regions: ['terrace', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: ['meadow islands', 'terraced grain fields', 'park lawns'],
  plan: 'longneck',
  motion: 'sways its neck; strikes with a quick head butt',
  typeLogic:
    'Grass: a grazer whose mane is literally a crop: grain ears and leaf blades grow from its neck, and its ears are leaf-shaped.',
  palette: { base: '#8DBF5A', second: '#F2E8C4', accent: '#D9A53A', extra: '#4E6B33' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass:
      'a mane of golden grain ears and leaf blades along the neck, leaf-shaped ears, leaf-tufted horn nubs',
  },
  hook: 'a mane of golden grain ears running down the back of the neck',
  anchors: [
    'leaf-green coat with darker dapples',
    'cream muzzle, belly and inner ears',
    'big leaf-shaped ears',
    'dark green hooves',
  ],
  eyes: 'oval and gentle, set high at the front of a narrow head, under the ears',
  stages: [
    {
      formId: formId('ryefawn'),
      name: 'Ryefawn',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass'],
      change:
        'base: a leggy fawn standing alert, big leaf ears, three grain ears sprouting along a short neck',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('ryebuck'),
      name: 'Ryebuck',
      stage: 2,
      from: formId('ryefawn'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change: 'A developing crest and the emerging markings of Ryeloft',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('ryeloft'),
      name: 'Ryeloft',
      stage: 3,
      from: formId('ryebuck'),
      cls: 'l',
      scale: 1,
      types: ['grass'],
      change:
        'grows giraffe-tall on long slim legs, the neck reaching high to browse; five grain ears run the whole neck; adds leaf-tufted horns',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Ledgehorn (ungulate, rears up) is woolly cream and slate; Ryeloft is green, giraffe-tall and long-necked with a grain mane.',
    'Archetypes avoided: a green deer with a flower crown; a grass-maned horse; a plain giraffe with a leaf on its head.',
  ],
  nameNotes: 'Rye (the grain) + fawn; rye + loft (lofty, reaching up). Shared morpheme "rye".',
  alternates: ['Ryekid', 'Ryetall'],
  lore: 'Farmers leave the tallest stalks at the field edge so Ryelofts will browse there and leave the rest.',
};
