import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('raggard'),
  version: 4,
  concept:
    'The ghost of a little bridge stoat that has merged with the lost pennant it haunts: a face and forepaws in front, weathered cloth behind. It grows into a long marten streaming into a wind banner.',
  inspiration: ['prayer and trail flags left on mountain passes', 'swallow-tailed signal pennants on ships'],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['rope bridges', 'the high pass'],
  plan: 'floater',
  motion: 'hover idle with a cloth ripple; swoop attack, paws first',
  typeLogic:
    'Ghost: an abandoned thing that kept moving with no one holding it. Air: the final rides the mountain wind.',
  palette: { base: '#C7BCEA', second: '#F5F2FF', accent: '#5B5FC7', extra: '#5EB6EC' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost: 'a body that thins into tattered cloth with no hind legs; pale lavender',
    air: 'swept crescent streamers in sky blue',
  },
  hook: 'a ghost stoat whose back half is a tattered pennant with one stripe; it grows a swallow tail',
  anchors: [
    'pale lavender fur that becomes cloth',
    'one indigo stripe and a white hoist edge',
    'white eyes with indigo pupils',
  ],
  eyes: 'wide, white with indigo irises (a little startled); a small mouth line',
  stages: [
    {
      formId: formId('raggard'),
      name: 'Raggard',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a small ghost stoat (head, cheek ruff, ears, two forepaws) whose back half is a tattered striped pennant',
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
      change:
        'stretches into a long ghost marten whose body streams into a swallow-tailed banner; two sky-blue swept streamers',
      anatomy: ['floating', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a sheet ghost with arms; a living kite with a string; a haunted cape; a flag with a face (v3 gives it an animal head and paws).',
  ],
  nameNotes: 'Rag + -gard (weathered guard flag); pennant + phantom. Linked by the "-ant/-ard" cloth sounds.',
  alternates: ['Tatterflag', 'Pennshade'],
  lore: 'Bridge builders tie a new pennant beside an old one, so the Raggard has company.',
};
