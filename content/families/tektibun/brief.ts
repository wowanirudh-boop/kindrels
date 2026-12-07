import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tektibun'),
  version: 3,
  concept:
    'A long-eared desert hedgehog of the meteorite fields: sand-coloured with a dark mask, its short flat quills studded with beads of black tektite glass that still hold an ember glow inside. In the Iron Capital foundries the quills can set into pale meteoric iron with forged tektite studs.',
  inspiration: [
    'long-eared desert hedgehogs: big upright ears, a dark face mask, a low dome of short quills over a sandy body',
    'tektites: black glass beads formed by meteorite impacts, with a violet sheen',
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
    'Astra: black tektite glass beads, born of a meteorite impact, set in the quill dome. Fire: an ember-red glow banked inside the lower beads, never flames on the back. The Iron Capital branch cools into Metal: the quills set as a raised pale-iron dome with a metal sheen and a lattice of diamond tektite studs on the same sand body, and the ember stays only in the eyes.',
  palette: {
    base: '#D2A766',
    second: '#F1E4C6',
    accent: '#E5442C',
    extra: '#2E1F3C',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    astra: 'round beads of near-black tektite glass with a violet sheen studding the quill dome',
    fire: 'ember-red glow inside the lower glass beads and ember eyes on Tektiforge',
    metal: 'a raised pale-iron quill dome with a metal sheen and a lattice of diamond tektite studs',
  },
  hook: 'big upright desert ears and a dark face mask over a flat cream quill dome studded with black tektite glass',
  anchors: [
    'big upright sand ears with dark inner ears',
    'sand hedgehog face with a dark mask over the eyes and snout bridge, and a dark nose',
    'a low cream dome of short flat quills studded with black tektite beads, the low ones glowing ember red',
    'sand legs with dark-clawed paws and a short tail',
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
        'base: a big-eared hoglet half-curled under its cream quill dome, masked face tucked low, a few tektite beads glowing ember at the rim',
      anatomy: ['legs', 'claws', 'tail'],
    },
    {
      formId: formId('tektiflare'),
      name: 'Tektiflare',
      stage: 2,
      from: formId('tektibun'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'fire'],
      change:
        'uncurls and stands tall on long legs with the head raised on an alert neck; the dome spreads wider with more glowing tektite beads',
      anatomy: ['legs', 'claws', 'tail'],
      branchNote: 'Suggested condition: level up while it is night.',
    },
    {
      formId: formId('tektiforge'),
      name: 'Tektiforge',
      stage: 2,
      from: formId('tektibun'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change:
        'Iron Capital regional branch: braces rump-high with its head lowered and ears flat back; the quills rise into a pale-iron dome set with diamond tektite studs, face and legs in full view',
      anatomy: ['legs', 'claws', 'tail'],
      branchNote: 'Iron Capital regional branch: level up in the Iron Capital (foundry quench).',
    },
  ],
  lookAlikeWatch: [
    'Must not read as a rock with a face: a hedgehog face, legs and quills at every stage.',
    'Archetype avoided: a dark-backed, cream-faced fire hedgehog with flames erupting from its back, and a curled spiky ball. Tektibun is light sand with a dark mask and big ears; the fire is a glow inside glass beads, with no flames on the back, head or tail, and every stage shows its face and legs.',
    'Roster hedgehogs: Prongstat (lemon spark quills, rears up), Hurlbur (green stem quills, rears up), Pebblume (stone geode back), Vanacurl (gunmetal porcupine), Umbersnout (brown echidna). Tektibun is the light sand one with big ears, a dark mask and black glass beads.',
  ],
  nameNotes: 'Tektite + bun (small round); tekti- + flare; tekti- + forge (the Iron Capital foundry branch).',
  alternates: ['Tektipip', 'Tektimane', 'Tektisteel'],
  lore: 'Foundry workers say a Tektibun that wanders into the quench trough comes out with iron quills, and only its eyes still glow.',
};
