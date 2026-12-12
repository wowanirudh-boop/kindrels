import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dashember'),
  version: 1,
  concept:
    'A red panda brawler of the geothermal gorge whose ringed tail glows like banked embers; it grows into a rearing boxer that flares its tail when it squares up.',
  inspiration: [
    'red panda (white face mask, dark legs, ringed bushy tail, the rearing threat display)',
    'banked embers and hot-spring vents in a mountain gorge',
    'a boxer squaring up with both guards raised',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['geothermal gorge', 'warm bamboo slopes above the terraces'],
  plan: 'quadruped',
  motion: 'Dashember breathes and pounces; Dashbrawler breathes in its rearing guard and lunges',
  typeLogic:
    'Fire: it sleeps curled on warm vent rocks and its tail rings hold the heat as glowing embers, flaring at the tip. Fighting: red pandas rear up on their hind legs with claws raised to look bigger; even the cub squares up on broad dark fists, and Dashbrawler turns that bluff into real boxing.',
  palette: { base: '#D9572B', second: '#3A2320', accent: '#FFB23C', extra: '#F7EEDF' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'ember-glowing rings along a bushy tail ending in a teardrop flame tip',
    fighting: 'broad dark forepaws with claws, raised like fists in a rearing guard',
  },
  hook: 'a big bushy tail ringed with glowing embers, ending in a flame tip',
  anchors: [
    'russet coat with a white face mask, cheek patches and white-rimmed ears',
    'dark legs and broad dark clawed paws',
    'ember-ringed tail with a flame tip',
  ],
  eyes: 'round (Dashember) then stern (Dashbrawler), two, dark, above russet tear stripes; a small dark nose on a white muzzle',
  stages: [
    {
      formId: formId('dashember'),
      name: 'Dashember',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire', 'fighting'],
      change: 'base: a small red panda on all fours with its ember-ringed tail curled high over its back',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('dashcoal'),
      name: 'Dashcoal',
      stage: 2,
      from: formId('dashember'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'fighting'],
      change: 'A developing crest and the emerging markings of Dashbrawler',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('dashbrawler'),
      name: 'Dashbrawler',
      stage: 3,
      from: formId('dashcoal'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'fighting'],
      change:
        'rears up on its hind legs into a boxing guard, both clawed forepaws raised; the tail flares behind',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other russet quadrupeds; keep the white mask, dark legs and glowing tail rings together.',
    'Archetypes avoided: a fire fox with many tails; a fire monkey with a flaming crown; a red cat-bear mascot with worn gear. No worn items: the fists are its own dark paws.',
    'The flame stays at the tail tip only; the body never burns.',
  ],
  nameNotes: 'Dash (a quick rush) + ember; dash + brawler. Shared morpheme: "dash".',
  alternates: ['Emberpaw', 'Gorgeflare'],
  lore: 'Gorge herders bank their night fires next to a sleeping Dashember; the coals never go out.',
};
