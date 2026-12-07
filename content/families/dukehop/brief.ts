import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dukehop'),
  version: 2,
  concept:
    'A boxing mountain hare with woolly red-brown fur that crackles with static and big charcoal fist-paws; it spars on the terrace walls.',
  inspiration: [
    'mountain hares boxing in spring (rearing up and trading blows with the forepaws)',
    'static electricity crackling in dry winter wool',
    'old prize-fight boxing stances',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['grassy terrace steps', 'windy ridges above the fields'],
  plan: 'hopper',
  motion: 'bob idle on its springy hind legs; pounce attack (a hop and a jab)',
  typeLogic:
    'Fighting: a hare that boxes, with heavy fist-like forepaws. Electric: its dry wool builds static, shown as yellow zigzag ear tips and, later, sparks.',
  palette: { base: '#B7412F', second: '#2E2A30', accent: '#FFD23F', extra: '#F3E3CF' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting:
      'big round charcoal fist-paws held up in a guard; broad trapezoid shoulders on the later stages',
    electric: 'yellow zigzag ear tips; zigzag sparks from the ears and crest on the final stage',
  },
  hook: 'two big charcoal fist-paws held up in a boxing guard',
  anchors: [
    'long upright ears with yellow zigzag tips',
    'cream muzzle, chest and fluffy scut',
    'long hind feet with toe seams',
    'amber eyes',
  ],
  eyes: 'two keen amber eyes set high on the head, a frowning brow from stage 2',
  stages: [
    {
      formId: formId('dukehop'),
      name: 'Dukehop',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting', 'electric'],
      change:
        'base: a woolly leveret crouched low like a loaf on its long hind feet, ears laid back along its back, fist-paws tucked under the chin',
      anatomy: ['legs', 'jaws', 'hands'],
    },
    {
      formId: formId('dukejab'),
      name: 'Dukejab',
      stage: 2,
      from: formId('dukehop'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'electric'],
      change:
        'rises upright onto its hind legs in a sparring stance, feet apart and ears straight up, one fist jabbing straight out; adds a woolly ruff on the chest',
      anatomy: ['legs', 'jaws', 'hands'],
    },
    {
      formId: formId('dukevolt'),
      name: 'Dukevolt',
      stage: 3,
      from: formId('dukejab'),
      cls: 'l',
      scale: 1,
      types: ['fighting', 'electric'],
      change:
        'a burly hare-boxer caught in a leaping kick: leaning back on one leg, the other foot driving forward, long ears streaming back; adds heavy shoulders and a fur crest, and its ear tips and crest throw yellow zigzag sparks',
      anatomy: ['legs', 'jaws', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Dashember and Dashbrawler (a red panda that rears up to fight) and Platefist (an upright brawler); keep the long ears, long hind feet and the cream scut.',
    'Archetypes avoided: a kangaroo boxer with a pouch; a rabbit with fluffy wrist cuffs and drooping ears; an electric yellow rodent with red cheeks; a fighting rabbit with worn boxing gloves or shorts.',
    'The fist-paws are furred paws with knuckle seams and a cream pad, never worn gloves.',
  ],
  nameNotes: 'Duke (to "put up your dukes", to box) + hop; duke + jab; duke + volt. Shared morpheme: "Duke".',
  alternates: ['Sparhop', 'Jabbit'],
  lore: 'Herders say two Dukejabs boxing in the frost can light the dry grass with their sparks.',
};
