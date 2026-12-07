// Catalog slot: sh-3-04; forms: hailcub=sh-3-04-a, hailbrawn=sh-3-04-b, hailcrater=sh-3-04-c
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hailcub'),
  version: 2,
  concept:
    'A ratel-like digger that eats fallen meteorites: its pale back mantle sets into pitted iron-stone plates flecked with star dots.',
  inspiration: [
    'honey badger (ratel): pale back mantle over a dark body, heavy digging claws, fearless temper',
    'stony-iron meteorites with pitted, thumbprinted crusts and impact craters',
  ],
  catalog: {
    kind: 'shared',
    home: 'starwell',
    tier: 6,
    regions: ['tidewater', 'starwell', 'fjord', 'canopy', 'sky-shelf', 'first-wilds'],
  },
  habitats: ['meteor-strewn desert flats', 'crater rims', 'scree slopes under the observatory range'],
  plan: 'heavy',
  motion: 'slow breathe idle; slams with its forepaws (Hailcub pounces)',
  typeLogic:
    'Rock for the iron-stone plates it grows from the meteorites it eats; Astra for the star-dot flecks and, on the final, the impact craters of fallen stars on its hump.',
  palette: { base: '#5E6479', second: '#D3CCBC', accent: '#F0D274', extra: '#2E3047' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'angular polygon plates with pits and plate seams',
    astra: 'star-gold dot clusters on the plates; ringed crater rims on the final hump',
  },
  hook: 'a pale mantle of pitted, angular iron-stone plates along the back, flecked with star-gold dots',
  anchors: [
    'slate-blue fur with a pale stone mantle from crown to rump',
    'blunt pale muzzle with a dark nose',
    'heavy forepaws with pale digging claws',
    'star-gold dot clusters on the plates',
  ],
  eyes: 'stern, small and close to the muzzle, star-gold irises',
  stages: [
    {
      formId: formId('hailcub'),
      name: 'Hailcub',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock', 'astra'],
      change:
        'base: a round, big-headed cub sitting up on its haunches on short clawed legs, a stub tail on the ground and a pale mantle from crown to rump topped with three small plates',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('hailbrawn'),
      name: 'Hailbrawn',
      stage: 2,
      from: formId('hailcub'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'astra'],
      change:
        'a lunging brawler stance: the shoulders hunch into a raised hump ridged with five plates, the longer snout swings low and forward and the hind legs drive back; huge digging claws',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('hailcrater'),
      name: 'Hailcrater',
      stage: 3,
      from: formId('hailbrawn'),
      cls: 'l',
      scale: 1,
      types: ['rock', 'astra'],
      change:
        'rears up on its hind legs, forepaws raised with huge claws and head high; the pale mantle grows into a hump down its back pocked with ringed impact craters',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other heavy-plan diggers; the pale plated mantle over a dark body is its only hook (no spikes, no horns).',
    'Archetypes avoided: a rock-armoured rhino; a stone-shelled tortoise; a cave bear with a moon mark.',
    'The plates rise as a ridge and a hump, never as a flat platform, so the back never reads as a seat.',
  ],
  nameNotes:
    'Hail (falling stones) + cub; + brute; + crater. The shared sound is the hailstone/meteorite idea.',
  alternates: ['Starbadger', 'Ironmantle'],
  lore: 'Stargazers follow a Hailcrater after a meteor shower: it always reaches the fallen stone first.',
};
