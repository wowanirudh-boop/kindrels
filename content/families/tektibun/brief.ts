import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tektibun'),
  version: 3,
  concept:
    'A long-eared desert hedgehog of the meteorite fields: sand-coloured with a dark mask, its short flat pale-tipped quills set with shards of black tektite glass that still hold an ember glow underneath. In the Iron Capital foundries the quills can set into a smooth dome of sheened meteoric metal with forged tektite studs.',
  inspiration: [
    'long-eared desert hedgehogs: big upright ears, a dark face mask, a low dome of short quills over a sandy body',
    'tektites: black glass drops and shards formed by meteorite impacts, with a violet sheen',
    'embers banked inside glass',
    'cut meteoric iron with its crosshatched etch pattern',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 4,
    regions: ['tidewater', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'impact craters on the Sky Shelf',
    'foundry yards of the Iron Capital',
    'night beaches',
    'First Wilds clearings',
  ],
  plan: 'round',
  motion: 'bobs and pounces; Tektiforge bobs heavily and slams',
  typeLogic:
    'Astra: teardrop shards of black tektite glass, born of a meteorite impact, set into the quill dome. Fire: a thin ember-red sheen under the lower shards, never flames on the back. The Iron Capital branch cools into Metal: the quills set as a smooth ridged dome of sheened meteoric metal with a few diamond tektite studs on the same sand body, and the ember stays only in the eyes.',
  palette: {
    base: '#D2A766',
    second: '#F1E4C6',
    accent: '#E5442C',
    extra: '#2E1F3C',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    astra: 'teardrop shards of near-black tektite glass with a violet sheen set into the quill dome',
    fire: 'a thin ember-red sheen under the lower glass shards and ember eyes on Tektiforge',
    metal:
      'a smooth ridged quill dome of sheened meteoric metal with forged plate seams and diamond tektite studs',
  },
  hook: 'big upright desert ears and a dark eye mask over a flat pale-tipped quill dome set with black tektite shards',
  anchors: [
    'big upright sand ears with pale inner ears',
    'sand hedgehog face with a dark mask around the eyes and a dark nose',
    'a low sand dome of short flat cream-tipped quills set with a few black tektite shards, the low ones ember-lit underneath',
    'sand legs with pale-clawed paws and a short tail',
  ],
  eyes: 'round eyes inside the dark mask; keen on Tektiflare; Tektiforge has stern eyes with an ember iris',
  stages: [
    {
      formId: formId('tektibun'),
      name: 'Tektibun',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['astra', 'fire'],
      change:
        'base: a big-eared hoglet half-curled under its quill dome, masked face tucked low, two tektite shards set in the quills, one ember-lit underneath',
      anatomy: ['legs', 'claws', 'tail'],
    },
    {
      formId: formId('tektihop'),
      name: 'Tektihop',
      stage: 2,
      from: formId('tektibun'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'fire'],
      change: 'A developing crest and the emerging markings of Tektiflare',
      anatomy: ['legs', 'claws', 'tail'],
    },
    {
      formId: formId('tektiflare'),
      name: 'Tektiflare',
      stage: 3,
      from: formId('tektihop'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'fire'],
      change:
        'uncurls and stands tall on long legs with the head raised on an alert neck; the dome spreads wider with more tektite shards',
      anatomy: ['legs', 'claws', 'tail'],
      branchNote: 'Suggested condition: level up while it is night.',
    },
    {
      formId: formId('tektiforge'),
      name: 'Tektiforge',
      stage: 3,
      from: formId('tektihop'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change:
        'Iron Capital regional branch: braces rump-high with its head lowered and ears flat back; the quills set into a smooth ridged dome of sheened meteoric metal with diamond tektite studs, face and legs in full view',
      anatomy: ['legs', 'claws', 'tail'],
      branchNote: 'Iron Capital regional branch: level up in the Iron Capital (foundry quench).',
    },
  ],
  lookAlikeWatch: [
    'Must not read as a rock with a face: a hedgehog face, legs and quills at every stage.',
    'Archetype avoided: a dark-backed, cream-faced fire hedgehog with flames erupting from its back, and a curled spiky ball. Tektibun is light sand with a dark mask and big ears; the fire is a sheen under glass shards, with no flames on the back, head or tail, and every stage shows its face and legs.',
    'Roster hedgehogs: Prongstat (lemon spark quills, rears up), Hurlbur (green stem quills, rears up), Pebblume (stone geode back), Vanacurl (gunmetal porcupine), Umbersnout (brown echidna). Tektibun is the light sand one with big ears, a dark mask and black glass shards.',
  ],
  nameNotes: 'Tektite + bun (small round); tekti- + flare; tekti- + forge (the Iron Capital foundry branch).',
  alternates: ['Tektipip', 'Tektimane', 'Tektisteel'],
  lore: 'Foundry workers say a Tektibun that wanders into the quench trough comes out with iron quills, and only its eyes still glow.',
};
