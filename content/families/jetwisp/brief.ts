// Catalog slot: sh-3-46; forms: jetwisp=sh-3-46-a, jetswift=sh-3-46-b, jetcyclone=sh-3-46-c
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jetwisp'),
  version: 2,
  concept:
    'A dust-devil swift that rides desert whirlwinds: scythe-shaped swept crescent wings and a forked tail; the final trails long tail streamers that spiral like a small whirlwind.',
  inspiration: [
    'swifts (scythe wings, forked tail, tiny feet, a short gaping bill)',
    'desert dust devils and their spiralling sand columns',
  ],
  catalog: {
    kind: 'shared',
    home: 'starwell',
    tier: 4,
    regions: ['starwell', 'canopy', 'sky-shelf', 'iron-capital'],
  },
  habitats: [
    'Starwell dune thermals and dust devils',
    'Canopy Ruins treetop air',
    'Sky Shelf cliffs',
    'Iron Capital chimney updrafts',
  ],
  plan: 'avian',
  motion: 'hover idle (it never lands for long); swoop attack',
  typeLogic:
    'Air: it lives on the wing; every stage is drawn in flight with swept crescent wings, and the final pulls a whirlwind behind it with its spiralling tail streamers.',
  palette: { base: '#7DB3E0', second: '#F4F1EA', accent: '#2C4A80', extra: '#D9B77A' },
  typeCueSlot: 'base',
  shapeCues: {
    air: 'swept crescent wings like scythes, a forked tail, spiralling streamers on the final',
  },
  hook: 'scythe-shaped swept crescent wings with navy primaries',
  anchors: [
    'sky-blue back with a white throat and belly',
    'navy wing tips and tail fork',
    'sand-gold bill and tiny feet',
  ],
  eyes: 'wide on the chick, keen on the adults; two, set just behind the short bill',
  stages: [
    {
      formId: formId('jetwisp'),
      name: 'Jetwisp',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['air'],
      change:
        'base: a chubby swift chick fluttering upwards, body tipped up, short crescent wings raised in a V, feet dangling',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('jetswift'),
      name: 'Jetswift',
      stage: 2,
      from: formId('jetwisp'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change: 'a sleek adult: long scythe wings swept far back and a deep tail fork',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('jetcyclone'),
      name: 'Jetcyclone',
      stage: 3,
      from: formId('jetswift'),
      cls: 'l',
      scale: 1,
      types: ['air'],
      change:
        'wings swept fully back in a fast stoop; two long tail streamers curl in a spiral like a small whirlwind',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a small brown sparrow-like starter bird and a big crested hawk; this line is a blue swift with crescent wings and no crest.',
    'Not a swallow with long red throat; the throat is white and the bill is tiny.',
  ],
  nameNotes: 'Jet + wisp; jet + swift; jet + cyclone.',
  alternates: ['Dustswift', 'Whirlwing'],
  lore: 'A Jetcyclone that circles a dune long enough leaves a dust devil spinning after it has gone.',
};
