import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tektibun'),
  version: 1,
  concept:
    'A small fallen-meteorite creature: a round pitted body under crust plates, glowing molten seams and a comet-tail flame. In the Iron Capital foundries it can cool into hammered meteoric iron.',
  inspiration: [
    'fallen meteorites: fusion crust, regmaglypt pits and molten seams',
    'comets and their streaming tails',
    'cut meteoric iron with its crosshatched etch pattern',
    'pangolin and armadillo hide plates (as crust)',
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
  motion: 'bobs with a flickering tail and pounces; Tektiforge bobs heavily and slams',
  typeLogic:
    'Astra: a piece of the night sky that fell, deep indigo crust with pits. Fire: the molten seams and the comet tail. The Iron Capital branch cools into Metal: the flame goes out, the crust is hammered smooth into steel-grey meteoric iron (base shifts to #6E7480) and only a faint ember stays in the eyes.',
  palette: { base: '#2F3A66', second: '#F2E6D8', accent: '#FF8A3A', extra: '#1E2240' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra: 'a round pitted night-blue body with crater pits and a streaming comet tail',
    fire: 'orange molten seams between the crust plates and a flickering three-tongued tail flame',
    metal:
      'smooth steel-grey hide with a crosshatched etch, a heavy brow plate and low forged back fins and an iron tail stub',
  },
  hook: 'the comet tail streaming back and up from the round body (flame, then a long mane, or cooled into forged back fins)',
  anchors: [
    'round body under shingled crust plates with crater pits',
    'cream face and belly with a wide mouth',
    'stubby clawed feet and little clawed forepaws',
  ],
  eyes: 'large round eyes on the front of the ball; Tektiforge has stern eyes under its brow plate with an ember iris',
  stages: [
    {
      formId: formId('tektibun'),
      name: 'Tektibun',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['astra', 'fire'],
      change: 'base: a round pitted crust ball with glowing seams, stubby clawed feet and a comet-tail flame',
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
        'stands upright on strong hind legs; the crust plates lift apart over molten seams and the flame streams into a long comet mane',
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
        'Iron Capital regional branch: cools into hammered meteoric iron with a crosshatched etch and a heavy brow plate; the tail flame sets into low forged back fins and an iron tail stub',
      anatomy: ['legs', 'claws', 'tail'],
      branchNote: 'Iron Capital regional branch: level up in the Iron Capital (foundry quench).',
    },
  ],
  lookAlikeWatch: [
    'Must not read as a rock with a face: limbs, clawed forepaws, a mouth and plates as hide at every stage.',
    'Nearest roster forms: Brimbub (round flame blob) - Tektibun is dark indigo crust with plates, not a yellow flame body.',
    'Archetypes avoided: a floating boulder with arms; a round fire hedgehog with a flaming back.',
  ],
  nameNotes: 'Tektite + bun (small round); tekti- + flare; tekti- + forge (the Iron Capital foundry branch).',
  alternates: ['Tektipip', 'Tektimane', 'Tektisteel'],
  lore: 'Foundry workers say a Tektibun that rolls into the quench trough comes out as iron and never burns again.',
};
