import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot te-x2-12 (forms: te-x2-12-a = fodderpip, te-x2-12-b = fodderbuck), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fodderpip'),
  version: 1,
  concept:
    'A terrace-field pika that stuffs its cheeks with clover and hay until stalks poke out; it grows into a big upright marmot-hare with a shaggy hay-gold mane that drums alarms with its long hind feet.',
  inspiration: [
    'pikas and the hay piles they cure under boulders for winter',
    'alpine marmots sitting up to whistle',
    'mountain hares and their long, drumming hind feet',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['terraced hay fields', 'boulder walls between the terraces'],
  plan: 'hopper',
  motion: 'Fodderpip breathes with puffed cheeks and pounces; Fodderbuck sits up, sways and lunges',
  typeLogic:
    'Normal: a plain, busy field animal. Nothing elemental; its whole character is the hay it hoards and wears.',
  palette: { base: '#A9A3C2', second: '#F1E6D0', accent: '#D9B44A', extra: '#D98A9A' },
  typeCueSlot: 'base',
  shapeCues: { normal: 'plain rounded masses: a round body, round ears, round cheeks; soft wedge feet' },
  hook: 'bulging hay-stuffed cheek pouches with stalks poking out, becoming a hay-gold mane ruff',
  anchors: [
    'dove-lilac grey fur with a cream belly and muzzle',
    'big round ears with pink inner ears',
    'long hind feet with cream soles',
  ],
  eyes: 'round, dark and bright (alert prey animal); a pink nose and a short mouth line',
  stages: [
    {
      formId: formId('fodderpip'),
      name: 'Fodderpip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal'],
      change:
        'base: a round crouching pika with round ears, long hind feet and cheeks bulging with hay stalks',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('foddersprout'),
      name: 'Fodderbloom',
      stage: 2,
      from: formId('fodderpip'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Fodderbuck',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('fodderbuck'),
      name: 'Fodderbuck',
      stage: 3,
      from: formId('foddersprout'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change:
        'sits up tall like a marmot on long drumming hind feet; the hay has grown into a shaggy gold mane ruff over the shoulders; the ears grow long',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet (round ears on a ball); Fodderpip is a crouching rodent with long feet and hay, not a winged ball.',
    'Archetypes avoided: a yellow electric cheek-pouch mouse; a long-eared rabbit with fluffy wrist cuffs; a big-tailed squirrel.',
    'The cheeks are fur pouches with loose stalks, never a carried basket or object.',
  ],
  nameNotes: 'Fodder (hay) + pip (small); fodder + buck (a male hare). Shared morpheme "fodder".',
  alternates: ['Haypip', 'Strawmot'],
  lore: 'Farmers leave the last terrace unmown; by spring the Fodderpips have cured it into hay under the wall.',
};
