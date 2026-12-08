import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cogwhorl'),
  version: 3,
  concept:
    'A clockwork land snail of the delta mouth: a soft, glassy pale-teal snail with a real creeping foot and two pairs of tentacles (long eye-stalks with the eyes at their tips, short feelers below), carrying a coiled brass shell whose outer whorl rim is toothed like a gear and whose coil is capped by a bronze cog boss with a violet glow; it creeps the flooded catacombs and reads the tides.',
  inspiration: [
    'land snails: a coiled shell carried on the back, a long muscular foot, upper eye-stalk tentacles with the eyes at the tips and short lower feelers',
    'brass gear trains and orrery wheels (only as the shell rim and the cog boss at the coil centre)',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 3, regions: ['tidewater', 'starwell', 'fjord'] },
  habitats: [
    'flooded catacombs',
    'deep channels at the delta mouth',
    'the dune belt (in dried-out pools, dormant)',
  ],
  plan: 'plant',
  motion:
    'sway idle: the eye-stalks bob while the foot ripples; strike attack: it lunges forward out of the shell and butts the foe with the gear-toothed rim',
  typeLogic:
    'Metal: the brass shell, its straight-edged gear teeth along the whorl rim and the bronze cog boss. Psychic: the violet glow at the heart of the coil, violet irises on the eye-stalks and violet spots along the foot, as if the shell were a calm thinking engine.',
  palette: { base: '#C9A04C', second: '#BFE4DC', accent: '#9A5FD8', extra: '#6B4A2C' },
  typeCueSlot: 'base',
  shapeCues: {
    metal:
      'straight-edged brass gear teeth along the outer whorl rim of the shell and an eight-toothed bronze cog boss',
    psychic:
      'a glowing violet core in the cog boss at the coil centre, violet irises and violet spots on the foot',
  },
  hook: 'a coiled brass snail shell whose outer whorl rim is toothed like a gear, capped by a glowing cog boss',
  anchors: [
    'a round coiled brass shell: nested whorls, a gear-toothed rim over the back and top, a smooth aperture side',
    'a long glassy pale-teal snail foot with a tapering tail and violet spots',
    'two long eye-stalk tentacles with big round eyes at the tips, and two short feelers below',
  ],
  eyes: 'gentle, two, at the tips of the upper eye-stalk tentacles (round knobs), violet irises; calm and attentive',
  stages: [
    {
      formId: formId('cogwhorl'),
      name: 'Cogwhorl',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['metal', 'psychic'],
      change:
        'base: a small snail creeping low, a big round two-whorl shell upright on its back, short eye-stalks angled forward',
      anatomy: ['jaws', 'shell', 'noLegs', 'tentacles'],
    },
    {
      formId: formId('cogchamber'),
      name: 'Cogchamber',
      stage: 2,
      from: formId('cogwhorl'),
      cls: 's',
      scale: 1,
      types: ['metal', 'psychic'],
      change:
        'stretched far out of the shell: a long foot, the neck rising high, eye-stalks raised straight up, and the shell tipped back over the tail',
      anatomy: ['jaws', 'shell', 'noLegs', 'tentacles'],
    },
    {
      formId: formId('cogsage'),
      name: 'Cogsage',
      stage: 3,
      from: formId('cogchamber'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'psychic'],
      change:
        'a big snail reared up, the front of the foot lifted off the ground and the eye-stalks spread in a V, under a large three-whorl gear-rimmed shell',
      anatomy: ['jaws', 'shell', 'noLegs', 'tentacles'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other snail and shelled forms (peat, whelk and coil families); the brass gear-toothed rim, cog boss and glassy teal foot are the read here.',
    'Archetypes avoided: a slow pink-shelled water snail; a lava or molten-rock snail; a helmeted shell-armour beetle-snail pairing; a clockwork robot or gear golem (here a soft living snail; gears appear only as shell detail).',
    'The shell is never a full gear wheel: the aperture side stays smooth and the nested whorls stay visible.',
  ],
  nameNotes:
    'Cog + whorl (a whorl is one turn of a snail shell, and also a turning wheel); chamber for the shell chambers; sage for the calm psychic final.',
  alternates: ['Gearwhelk', 'Spiralcog'],
  lore: 'Catacomb keepers say a Cogsage rears up and turns its shell a little before every flood tide, and they set their bells by it.',
};
