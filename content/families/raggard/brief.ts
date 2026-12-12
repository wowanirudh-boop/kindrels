import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('raggard'),
  version: 5,
  concept:
    'The ghost of a little bridge stoat whose tail has become the lost pennant it haunts: a rearing stoat in front, its tail a weathered striped banner waving behind. It grows into a marten whose mane also turns to cloth and whose tail forks into a swallow-tailed signal pennant.',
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
  hook: 'a rearing ghost stoat whose tail is a waving, tattered pennant with one stripe; the final adds a cloth mane and sky-blue streamers',
  anchors: [
    'pale lavender fur that becomes cloth at the hip',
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
        'base: a small rearing ghost stoat (head, cheek ruff, ears, two forepaws, a wisp below the hip) whose tail is a waving, forked, tattered striped pennant',
      anatomy: ['floating', 'noLegs'],
    },
    {
      formId: formId('ragmantle'),
      name: 'Tattersail',
      stage: 2,
      from: formId('raggard'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Pennantom',
      anatomy: ['floating', 'noLegs'],
    },
    {
      formId: formId('pennantom'),
      name: 'Pennantom',
      stage: 3,
      from: formId('ragmantle'),
      cls: 'm',
      scale: 1,
      types: ['ghost', 'air'],
      change:
        'a larger ghost marten: the mane turns to a swept cloth crest with a stripe, and two sky-blue streamers fly from the pennant tail',
      anatomy: ['floating', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a sheet ghost with arms; a living kite with a string; a haunted cape; a flag with a face (pilot B makes the cloth the tail and mane of one animal silhouette, never a rectangle).',
  ],
  nameNotes: 'Rag + -gard (weathered guard flag); pennant + phantom. Linked by the "-ant/-ard" cloth sounds.',
  alternates: ['Tatterflag', 'Pennshade'],
  lore: 'Bridge builders tie a new pennant beside an old one, so the Raggard has company.',
};
