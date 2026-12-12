import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('drossfount'),
  version: 1,
  concept:
    'A giant mountain salamander clad in verdigris bronze, reared up on its forelegs under a flared dorsal crest of overlapping gate-plates, water spilling in streams from the channels between them; it brought water to the terraces.',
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
    metal: 'a flared crest of overlapping gate-plates with bronze rims and rivets; bronze patina dapples',
    water:
      'curved streams of water spilling from the crest channels; a finned paddle tail; a wet, wrinkled amphibian skin',
  },
  hook: 'a flared dorsal crest of overlapping bronze gate-plates, water spilling in streams from the channels between them',
  anchors: [
    'a flat broad head with a long lip line and tiny eyes on top',
    'wrinkled skin folds along the flanks',
    'sprawling four-toed legs with pale pads and a finned paddle tail curling up behind',
    'bronze patina dapples on the verdigris skin',
  ],
  eyes: 'bead (tiny, dark, set high on the flat head), two',
  stages: [
    {
      formId: formId('drossdrop'),
      name: 'Drossdrop',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['metal', 'water'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('slagwell'),
      name: 'Slagpool',
      stage: 2,
      from: formId('drossdrop'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'water'],
      change: 'A developing crest and the emerging markings of Drossfount',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('drossfount'),
      name: 'Drossfount',
      stage: 3,
      from: formId('slagwell'),
      cls: 'xl',
      scale: 1,
      types: ['metal', 'water'],
      change:
        'single form: a giant salamander reared on its forelegs with a gate-plate crest and spilling water',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other low four-legged forms (Zapsand, saurian lines); keep the flat salamander head and the gate-plate crest.',
    'Archetypes avoided: a smiling blue mudskipper with gill fins; a turtle with water cannons on its shell; a steel-plated giant snake.',
    'The plates are gate-plates with rims and rivets, never spikes, guns or chimneys: water runs along and falls, it is not sprayed.',
  ],
  nameNotes: 'Dross (smelter slag, the bronze) + fount (a spring). One of the three terrace builders.',
  alternates: ['Sluicemander', 'Verdifount'],
  lore: 'One of the trio of terrace builders: where Dalafleece ploughed and Dolmenhide laid the walls, Drossfount led the water down from the snow, and the first channels still follow its trail.',
};
