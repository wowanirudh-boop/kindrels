import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lumoris'),
  version: 1,
  concept:
    'A first-wilds slow loris whose face fur grows in star points that glow at dusk; grown, it becomes a long-tailed langur with a sunburst ruff.',
  inspiration: [
    'slow loris and tarsier: huge round eyes in dark eye rings, grasping hands, slow clinging pose',
    'langur monkeys with a pale face ruff and a long tail; a sunburst',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['old-growth branches', 'glow-moss hollows'],
  plan: 'climber',
  motion: 'slow sway idle; pounce from a cling (Lumoris) or from all fours (Solmoris)',
  typeLogic:
    'Light: a radial star-point ruff that glows around the face. Psychic joins at the final stage: an inner orchid ring of shorter rays sits inside the sunburst and the eyes glow.',
  palette: { base: '#F4C84A', second: '#5A3A28', accent: '#FFF3CF', extra: '#C46FD0' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'a radial ruff of soft cream fur locks around the face with a few long star-point rays',
    psychic: 'a radially symmetric two-layer ruff with orchid inner locks, glowing eyes',
  },
  hook: 'a radial star-point fur ruff around the face: one ring at stage 1, a two-layer sunburst at stage 2',
  anchors: [
    'gold fur with a cream belly',
    'umber teardrop eye rings',
    'umber grasping hands and feet with finger seams',
  ],
  eyes: 'huge round eyes with umber irises at stage 1; glowing orchid eyes at stage 2',
  stages: [
    {
      formId: formId('lumoris'),
      name: 'Lumoris',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['light'],
      change:
        'base: a round loris sitting up, hands raised to grip, a cream star-point ruff and huge ringed eyes; no tail',
      anatomy: ['legs', 'hands', 'jaws'],
    },
    {
      formId: formId('lumiglow'),
      name: 'Lumiglow',
      stage: 2,
      from: formId('lumoris'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change: 'A developing crest and the emerging markings of Solmoris',
      anatomy: ['legs', 'hands', 'jaws'],
    },
    {
      formId: formId('solmoris'),
      name: 'Solmoris',
      stage: 3,
      from: formId('lumiglow'),
      cls: 'm',
      scale: 1,
      types: ['light', 'psychic'],
      change:
        'a long-limbed langur on all fours with a long curling tail; a two-layer sunburst ruff, cream locks and star rays outside, orchid locks inside',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet (round furry body, huge eyes); keep the star ruff, the eye rings and grasping hands.',
    'Archetypes avoided: a yellow mouse with red cheeks; a sun-faced lion cub with a flame mane; a monkey with a jewel on its forehead.',
  ],
  nameNotes: 'Lumen + loris; sol + loris. Shared "-moris" / "-oris".',
  alternates: ['Glowris', 'Starloris'],
  lore: 'Foragers in the first wilds follow a Lumoris at dusk; its ruff lights the safe branches.',
};
