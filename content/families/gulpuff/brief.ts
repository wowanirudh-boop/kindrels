import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gulpuff'),
  version: 1,
  concept:
    'A fumarole toad of the meteor-crater lava fields whose warts are little sulfur vents; the final carries a smoking caldera on its back.',
  inspiration: [
    'cane toads and their warty skin, paratoid glands and throat sac',
    'volcanic fumaroles and sulfur-crusted vents around a crater rim',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['lava fields by the meteor crater', 'the meteor crater underground'],
  plan: 'hopper',
  motion: 'breathe idle with the throat sac pulsing; pounce attack (Gulcrater slams down)',
  typeLogic:
    'Fire: its warts are live vents fed by the lava fields, glowing ember at the mouth. Poison: the fumes are toxic sulfur gas, and its yellow skin with crimson spots warns off predators.',
  palette: { base: '#E2D43A', second: '#8C2438', accent: '#8B4FC6', extra: '#F47A2C' },
  typeCueSlot: 'extra',
  shapeCues: {
    fire: 'cone vents with glowing ember mouths, an ember pool in the caldera',
    poison: 'violet fume clouds and a bulging gel throat sac',
  },
  hook: 'sulfur-wart vents on the back puffing violet fumes; more and bigger vents each stage, a caldera ring at the end',
  anchors: [
    'sulfur-yellow glossy skin with crimson warning spots',
    'wide toad head with raised eye bumps and bar pupils',
    'violet throat sac',
  ],
  eyes: 'bar (horizontal pupils), two, on raised bumps, ember irises; the final’s turn stern',
  stages: [
    {
      formId: formId('gulpuff'),
      name: 'Gulpuff',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire', 'poison'],
      change: 'base: a squat toadlet with three wart vents and a small throat sac',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('gulvapor'),
      name: 'Gulvapor',
      stage: 2,
      from: formId('gulpuff'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'poison'],
      change: 'sits up tall; four bigger vents, two of them fuming; the throat sac swells',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('gulcrater'),
      name: 'Gulcrater',
      stage: 3,
      from: formId('gulvapor'),
      cls: 'l',
      scale: 1,
      types: ['fire', 'poison'],
      change:
        'a hulking low toad; adds a caldera cone on the back, its crimson rim ringed with smoking vents',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Brimbub/Brimboil (fire/poison blob); keep a real toad body with folded legs and toes, never a round blob.',
    'Archetypes avoided: a toad with a flower bulb on its back; a blue frog with water cannons; a smoking coal tortoise.',
    'The back growth is a crater ring of vents, never a plant, shell or cannon.',
  ],
  nameNotes:
    'Slot sw-x3-02. Gul (gulp, gular throat sac) + puff; gul + vapor; gul + crater. Shared sound: the "gul" root.',
  alternates: ['Ventoad', 'Sulfgulp'],
  lore: 'Crater miners follow old Gulcrater to safe ground: it never sits where the rock is about to vent.',
};
