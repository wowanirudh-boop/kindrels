// Catalog slot: sh-3-17; forms: hazepod=sh-3-17-a, hazereach=sh-3-17-b, hazemantle=sh-3-17-c
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hazepod'),
  version: 2,
  concept:
    'A fog-coast ghost octopus that drifts inland on the sea mist and haunts the desert tombs; its arm tips thin out into curls of fog.',
  inspiration: [
    'deep-sea dumbo and blanket octopuses (a trailing web cape between the arms)',
    'sea fog rolling inland over a desert coast at night',
    'burial shrouds in old cliff tombs',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 2, regions: ['starwell', 'tidewater'] },
  habitats: ['fog coast', 'cliff tombs', 'tide caves'],
  plan: 'tentacled',
  motion: 'hover idle (drifts on the fog, arms trailing); strike with the arms',
  typeLogic:
    'Ghost: it is fog more than flesh by night; its arm tips fray into tapering wisps and it never touches the ground.',
  palette: { base: '#A99CC8', second: '#ECE7F8', accent: '#54468F', extra: '#C7EEE8' },
  typeCueSlot: 'second',
  shapeCues: {
    ghost:
      'arm tips taper into pale curling wisps; it floats with no feet; a frayed shroud-like web on the final',
  },
  hook: 'a lavender octopus whose arm tips fray into pale curling fog wisps',
  anchors: [
    'lavender mantle with a row of three big violet spots',
    'pale undersides with sucker seams on the near arms',
    'bar-pupil octopus eyes on raised eye bulges',
  ],
  eyes: 'bar (octopus) pupils in violet, two, on raised eye bulges; no mouth line (the beak is hidden under the arms)',
  stages: [
    {
      formId: formId('hazepod'),
      name: 'Hazepod',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a big-eyed little octopus hovering upright, its egg-shaped mantle tipped back with a row of three violet spots and its four short wisp-tipped arms fanned wide apart',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('hazereach'),
      name: 'Hazereach',
      stage: 2,
      from: formId('hazepod'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'posture changes to a jet pose: the long spotted mantle sweeps up and back on a diagonal, the arms stream apart below it, and one long near arm reaches ahead and up, curling into a fog-wisp hand',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('hazemantle'),
      name: 'Hazemantle',
      stage: 3,
      from: formId('hazereach'),
      cls: 'l',
      scale: 1,
      types: ['ghost'],
      change:
        'it settles into a hooded drift, the mantle swept forward over the eyes; the web between the back arms grows into a long frayed cape trailing behind like a draped shroud, and a hood-like mantle brow shades the eyes; long trailing arms',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a round purple gas ghost with a grin. Hazepod has no grin and no gas-ball body: it is an octopus with a mantle, eye bulges, a siphon and sucker-lined arms.',
    'Archetypes avoided: a sheet ghost (the cape is the octopus web, attached between the arms, with arms visible beneath it).',
    'Nearest roster forms: Raggard/Pennantom (pale floating ghosts) differ by plan, colour and the arm mass.',
  ],
  nameNotes:
    'Haze + pod (a small rounded body); haze + reach (the long reaching arm); haze + mantle (octopus mantle and shroud).',
  alternates: ['Mistpus', 'Fogarm'],
  lore: 'Tomb keepers leave lamps lit on foggy nights so a Hazemantle drifting in from the coast can find its way back out.',
};
