// Catalog slot: sw-x1-02; forms: hearthorn=sw-x1-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hearthorn'),
  version: 1,
  concept:
    'A lava-field oryx whose long, straight, ringed horns stay ember-hot at the tips; it crosses the cooling flows with its head held low and its horns laid back along its spine.',
  inspiration: [
    'desert oryx and gemsbok: straight ringed horns, a dark face mask and flank band',
    'cooling lava fields: glowing cracks and drifting embers over black crust',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the lava fields', 'ash flats at the edge of the dunes'],
  plan: 'ungulate',
  motion: 'breathe idle with a slow tail flick; lunge attack (horns lowered)',
  typeLogic:
    'Fire: it grazes on the warm lava crust and stores the heat in its horns, whose tips glow like coals; embers settle as speckles in its coat.',
  palette: { base: '#D2502E', second: '#3B2A2C', accent: '#FFC23D', extra: '#F1D9BF' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'teardrop ember tips on the horns and a flame-tip tail tuft, ember speckles on the red-orange flanks',
  },
  hook: 'two long, straight, ringed horns laid back over the spine, their tips glowing ember gold',
  anchors: [
    'ash-dark face mask through the eyes with a pale muzzle',
    'ash-dark gemsbok flank stripe above a pale ash belly',
    'slender legs on ash-dark cloven hooves and a flame-tipped tail tuft',
  ],
  eyes: 'keen, two, set in the dark eye band with gold irises; mouth a short line',
  stages: [
    {
      formId: formId('heartsprig'),
      name: 'Heartfrond',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['fire'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('pulsebriar'),
      name: 'Pulsebriar',
      stage: 2,
      from: formId('heartsprig'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change: 'A developing crest and the emerging markings of Hearthorn',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('hearthorn'),
      name: 'Hearthorn',
      stage: 3,
      from: formId('pulsebriar'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change: 'single form: a sleek oryx in a striding stance, horns laid back, ember speckles',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Ledgehorn (ungulate) rears with curled back-swept horns over a woolly body; Hearthorn stands four-square on slim legs, smooth coat, and its horns are long, straight and laid back in line with the face.',
    'Archetypes avoided: a fire horse or pony with a flaming mane and burning hooves (no mane, no fire on the feet); a bull with a flaming coat.',
    'The horns run back along the spine, never forward like a lance; no back flat enough to read as a seat.',
  ],
  nameNotes: 'Hearth (fireplace) + horn: horns that hold a hearth glow.',
  alternates: ['Embryx', 'Coalhorn'],
  lore: 'Lava-field herders read the evening heat by how brightly the Hearthorn horn tips glow.',
};
