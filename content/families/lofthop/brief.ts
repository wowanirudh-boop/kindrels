import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lofthop'),
  version: 1,
  concept:
    'A cliff-top jerboa whose enormous ears work as wind sails; grown, it glides between shelves on skin flaps.',
  inspiration: [
    'long-eared jerboa and springhare: upright on long hind feet, tiny hands, long tufted tail',
    'gliding flaps of flying squirrels and the swept sails of a sand yacht',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['windy cliff shelves', 'high grass terraces'],
  plan: 'hopper',
  motion: 'bob idle on its springy feet; pounce (Lofthop) and swoop on spread flaps (Driftloft)',
  typeLogic:
    'Normal: a plain small hopping rodent. Air joins when its ears and new skin flaps can catch the wind; the sky-blue sails carry the Air cue.',
  palette: { base: '#D9C4C9', second: '#6E5A63', accent: '#9FD0EA', extra: '#FFF6F0' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'soft rounded rodent body, plain round head and haunches',
    air: 'ears and gliding flaps swept back as crescents, sky-blue sails',
  },
  hook: 'huge ear sails, taller than the body at stage 1 and swept back like crescents at stage 2',
  anchors: [
    'rose-grey fur with a cream chest and cheek tuft',
    'long hind soles and a big folded haunch',
    'long thin tail ending in a dark band and a cream tuft',
  ],
  eyes: 'large round dark-mauve eyes at stage 1, keen at stage 2',
  stages: [
    {
      formId: formId('lofthop'),
      name: 'Lofthop',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['normal'],
      change: 'base: an upright jerboa on long soles, tiny hands, two upright ear sails and a tufted tail',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('loftbound'),
      name: 'Loftbound',
      stage: 2,
      from: formId('lofthop'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Driftloft',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('driftloft'),
      name: 'Driftloft',
      stage: 3,
      from: formId('loftbound'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'air'],
      change:
        'leans into the wind with arms spread; adds crescent skin flaps from wrist to knee; ears sweep back; tail lifts as a rudder',
      anatomy: ['legs', 'tail', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet also has huge ears; keep Lofthop upright on long soles with a long tufted tail, no bat wings.',
    'Archetypes avoided: a pink rabbit with ear loops; a lop-eared rabbit with fluffy chest; a flying squirrel with a round face patch.',
  ],
  nameNotes: 'Loft + hop; drift + loft. Shared "loft" for lift and height.',
  alternates: ['Sailhop', 'Earsail'],
  lore: 'Shelf herders read the wind by which way the Lofthops turn their ears.',
};
