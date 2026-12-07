import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('raggard'),
  version: 1,
  concept:
    'A lost, weathered pennant from a rope bridge that drifts as a ghost; it grows into a streaming wind banner.',
  inspiration: ['prayer and trail flags left on mountain passes', 'swallow-tailed signal pennants on ships'],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['rope bridges', 'the high pass'],
  plan: 'floater',
  motion: 'hover idle with a cloth ripple; swoop attack',
  typeLogic:
    'Ghost: an abandoned thing that kept moving with no one holding it. Air: the final rides the mountain wind.',
  palette: { base: '#C7BCEA', second: '#F5F2FF', accent: '#5B5FC7', extra: '#5EB6EC' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost: 'a tapering, tattered lower edge and no feet; pale lavender',
    air: 'swept crescent streamers in sky blue',
  },
  hook: 'a flag body with one stripe, tattered at the hem, that grows a swallow tail',
  anchors: [
    'pale lavender cloth',
    'one indigo stripe and a white hoist edge',
    'white eyes with indigo pupils',
  ],
  eyes: 'oval, white with indigo pupils (wide-eyed, a little startled); a small mouth line',
  stages: [
    {
      formId: formId('raggard'),
      name: 'Raggard',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ghost'],
      change: 'base: a squarish rag with a tattered hem and one streamer',
      anatomy: ['floating', 'noLegs'],
    },
    {
      formId: formId('pennantom'),
      name: 'Pennantom',
      stage: 2,
      from: formId('raggard'),
      cls: 'm',
      scale: 1,
      types: ['ghost', 'air'],
      change: 'grows tall with a rippling top edge and a swallow-tailed back; two sky-blue swept streamers',
      anatomy: ['floating', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a sheet ghost with arms; a living kite with a string; a haunted cape.',
  ],
  nameNotes: 'Rag + -gard (weathered guard flag); pennant + phantom. Linked by the "-ant/-ard" cloth sounds.',
  alternates: ['Tatterflag', 'Pennshade'],
  lore: 'Bridge builders tie a new pennant beside an old one, so the Raggard has company.',
};
