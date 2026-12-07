import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dukehop'),
  version: 3,
  concept:
    'A boxing brown hare of the terrace walls: warm grey-brown agouti fur with a pale belly and black ear tips, long narrow ears laid back, and big furred fist-paws that crackle with blue-white static. It fights from a heavy, wide, low crouch on long hind feet planted flat, and grows from a crouching leveret into a stocky heavyweight with hunched shoulders.',
  inspiration: [
    'brown hares boxing in spring (rearing up and trading blows with the forepaws)',
    "a heavyweight boxer's low, wide, flat-footed stance with the shoulders hunched over the chin",
    'static electricity crackling in dry winter fur',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['grassy terrace steps', 'windy ridges above the fields'],
  plan: 'hopper',
  motion: 'bob idle low on its flat feet; pounce attack (a lunge and a hook), the heavyweight slams',
  typeLogic:
    'Fighting: a hare that boxes, with heavy furred fist-paws and a low, planted stance. Electric: its dry fur builds static that jumps off the fist-paws as blue-white bolts.',
  palette: { base: '#9C7E62', second: '#26232A', accent: '#BFEAFF', extra: '#EFE6D8' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting:
      'big round furred fist-paws held up in a guard; a wide, low stance on long flat feet; hunched heavy shoulders on the final stage',
    electric: 'blue-white zigzag bolts crackling off the fist-paws',
  },
  hook: 'two big furred fist-paws held up in a boxing guard, crackling with blue-white static',
  anchors: [
    'warm grey-brown agouti fur with a pale belly, muzzle and scut',
    'long, narrow ears laid back along the head, with solid black tips',
    'very long hind feet planted flat, with toe seams and dark claws',
    'blue-white static bolts at the fists only',
  ],
  eyes: 'two keen dark eyes set high on the head, a frowning brow from stage 2',
  stages: [
    {
      formId: formId('dukehop'),
      name: 'Dukehop',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting', 'electric'],
      change:
        'base: a grey-brown leveret crouched low like a loaf on its long hind feet, black-tipped ears laid back along its back, fist-paws tucked under the chin',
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
        'rises into a heavy, wide, low boxing crouch: long feet planted flat and far apart, knees bent, head tucked behind a high guard of both fists, ears still laid back; static now crackles off both fists',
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
        'a stocky heavyweight: massive hunched shoulders over a low head, thick legs planted wide on long flat feet, leaning in behind huge fist-paws that throw bigger blue-white bolts',
      anatomy: ['legs', 'jaws', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Dashember and Dashbrawler (a red panda that rears up to fight) and Platefist (an upright brawler); keep the long laid-back ears, long flat hind feet and the pale scut.',
    'Archetypes avoided: a slim, tall, red-and-white athletic rabbit with upright yellow-tipped ears and sporty feet (this line is a grey-brown agouti hare with black-tipped ears laid back, in a heavy, low, wide crouch on bare furred feet); a kangaroo boxer with a pouch; a rabbit with fluffy wrist cuffs and drooping ears; a fighting rabbit with worn gloves, wraps or shorts.',
    'The fist-paws are furred paws with knuckle seams and a pale palm pad, never worn gloves or wraps; the feet have no pads, bands or stripes that could read as shoes.',
  ],
  nameNotes:
    'Duke (to "put up your dukes", to box) + hop; duke + jab; duke + volt. Shared morpheme: "Duke". The v3 redesign (brown hare palette, laid-back ears, low heavy stance) keeps all three names.',
  alternates: ['Sparhop', 'Jabbit'],
  lore: 'Herders say two Dukejabs boxing in the frost can light the dry grass with their sparks, and that a Dukevolt never takes a step back.',
};
