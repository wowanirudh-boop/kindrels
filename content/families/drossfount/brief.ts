import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('drossfount'),
  version: 1,
  concept:
    'A giant mountain salamander clad in verdigris bronze, with a row of sluice-gate plates along its back and a channel of water running between them; it brought water to the terraces.',
  inspiration: [
    'giant mountain salamanders: a flat broad head with tiny eyes, wrinkled skin folds along the flanks, sprawling legs, a paddle tail',
    'bronze sluice gates and stone aqueducts that feed terrace irrigation channels, weathered to verdigris',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the cold spring pools at the head of the terraces', 'the irrigation channels after the rains'],
  plan: 'saurian',
  motion: 'slow breathe idle with water running off the channel; slam attack (a sluice opened)',
  typeLogic:
    'Metal: weathered bronze gate plates grown from its skin, verdigris all over. Water: an amphibian that carries a running channel on its back.',
  palette: { base: '#2F8C8C', second: '#E3D6AE', accent: '#86D8EE', extra: '#B87A3E' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'square-topped gate plates with bronze gate bands and slot seams; bronze patina dapples',
    water: 'a running channel and a falling spout; a paddle tail; a wet, wrinkled amphibian skin',
  },
  hook: 'a row of square sluice-gate plates along its back, with a channel of water running between them and spilling over the tail',
  anchors: [
    'a flat broad head with a long lip line and tiny eyes on top',
    'wrinkled skin folds along the flanks',
    'sprawling four-toed legs and a tall paddle tail',
    'bronze patina dapples on the verdigris skin',
  ],
  eyes: 'bead (tiny, dark, set high on the flat head), two',
  stages: [
    {
      formId: formId('drossfount'),
      name: 'Drossfount',
      stage: 1,
      cls: 'xl',
      scale: 1,
      types: ['metal', 'water'],
      change: 'single form: a giant salamander with sluice-gate plates and a running channel on its back',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other low four-legged forms (Zapsand, saurian lines); keep the flat salamander head and the gate plates.',
    'Archetypes avoided: a smiling blue mudskipper with gill fins; a turtle with water cannons on its shell; a steel-plated giant snake.',
    'The plates are flat sluice gates, never spikes, guns or chimneys: water runs along and falls, it is not sprayed.',
  ],
  nameNotes: 'Dross (smelter slag, the bronze) + fount (a spring). One of the three terrace builders.',
  alternates: ['Sluicemander', 'Verdifount'],
  lore: 'One of the trio of terrace builders: where Dalafleece ploughed and Dolmenhide laid the walls, Drossfount led the water down from the snow, and the first channels still follow its trail.',
};
