// Catalog slot: sh-2-31 (sh-2-31-a, sh-2-31-b, sk-rb-01)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('ruckspur'),
  version: 1,
  concept:
    'A small scaled dinosaur that fights with its feet: kiln-hot spurs on its shins and a fast, high kick. One line hardens its shins into ember plates; the other grows a sunflower frill and turns to the sun.',
  inspiration: [
    'small running dinosaurs and their sickle-clawed feet',
    'kickboxers and their high roundhouse kick',
    'kiln-fired clay glowing at the joints',
    'frilled lizards (Ruckpetal) and sunflowers',
  ],
  catalog: { kind: 'shared', home: 'sky-shelf', tier: 2, regions: ['tidewater', 'sky-shelf'] },
  habitats: ['sun-baked island tops', 'warm rock shelves by the hot springs'],
  plan: 'theropod',
  motion: 'breathe idle with a bouncing guard; lunge attack (a kick)',
  typeLogic:
    'Fire: kiln-glowing shin spurs, and on Ruckblaze ember plates on the shins and flame-tip scales on the tail. Fighting: big clawed kicking feet and a fighter’s guard. Light/grass branch: a sunflower frill of radiating petals around the neck and leaf blades in place of the spurs.',
  palette: { base: '#E07A2E', second: '#F6DDB0', accent: '#FFD23C', extra: '#5A2E22' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'teardrop spurs glowing at the shin, flame-tip scales at the tail end',
    fighting: 'big three-toed kicking feet, trapezoid haunches, a raised-knee kick',
    light: 'a ring of radiating petals around the neck (radial star points)',
    grass: 'leaf blades on the shins and tail tip, a green flower disk',
  },
  hook: 'glowing spurs on the shins of a small kicking dinosaur',
  anchors: [
    'orange scaled body with a cream belly and snout',
    'dark brown back scutes and claws',
    'big three-toed feet and keen eyes',
  ],
  eyes: 'keen (a lid line; alert and focused), two, set forward on the head',
  stages: [
    {
      formId: formId('ruckspur'),
      name: 'Ruckspur',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire', 'fighting'],
      change:
        'base: a big-headed little dinosaur standing alert on big feet, with a glowing spur on each shin',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('rucktalon'),
      name: 'Rucktalon',
      stage: 2,
      from: formId('ruckspur'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'fighting'],
      change: 'A developing crest and the emerging markings of Ruckblaze',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('ruckblaze'),
      name: 'Ruckblaze',
      stage: 3,
      from: formId('rucktalon'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'fighting'],
      change:
        'grows lean and long-tailed; ember plates cover its shins and the tail ends in flame-tip scales; drawn mid-kick with the near knee high',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('ruckpetal'),
      name: 'Ruckpetal',
      stage: 3,
      from: formId('rucktalon'),
      cls: 'm',
      scale: 1,
      types: ['light', 'grass'],
      change:
        'stands tall and calm; a sunflower frill of petals opens around its neck, and the spurs become leaf blades',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Suggested condition: evolves when levelled up in sunshine in the island meadows on Sky Shelf.',
    },
  ],
  lookAlikeWatch: [
    'Not a bird: no feathers, beak, comb or wattle anywhere; a scaled snout with teeth and back scutes instead.',
    'Not a primate: a long counterweight tail, a level body and small arms; it never stands like a person.',
    'Archetypes avoided: a fire chick that becomes a kicking bird fighter; a flame-tailed fire monkey; an orange lizard with a flame on its tail tip (Ruckblaze’s tail carries scale plates that glow, not a flame).',
  ],
  nameNotes: 'Ruckus + spur; ruck + blaze; ruck + bloom. The shared "ruck" is the scrum of a fight.',
  alternates: ['Spurkin', 'Kilnkick'],
  lore: 'A Ruckspur scratches a ring in the sun-baked earth before every fight, and never kicks outside it.',
};
