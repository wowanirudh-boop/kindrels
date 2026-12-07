import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('poxpuff'),
  version: 2,
  concept:
    'A spotted skunk of the rain-shadow islands: a black coat broken into cream stripes and spots and a plume tail tipped violet with musk. It warns before it sprays: tail up as a kit, a stamping fanned display, and finally the famous handstand with the plume arched overhead in a musk cloud.',
  inspiration: [
    'spotted skunks, small black skunks with broken white stripes and spots that stamp their forefeet and do a handstand on their forepaws before spraying',
    'the graded warning of a skunk: tail raised, feet stamped, then the spray',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['dry grass of the rain-shadow islands', 'burrows under fallen Astra stone'],
  plan: 'quadruped',
  motion:
    'breathe idle with the plume swaying; Poxpuff pounces, Poxbellow and Poxspire slam (a stamp, then a musk burst)',
  typeLogic:
    'Poison: it sprays a choking musk. The cue is the violet musk on the plume tips and the musk cloud, black and cream warning colours and acid-green eyes.',
  palette: { base: '#352F40', second: '#F1ECE2', accent: '#9A55D6', extra: '#B7D234' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison:
      'bulbs and bubbles: violet musk tips on the plume and, at the last stage, a scalloped violet musk cloud; acid-green eyes',
  },
  hook: 'a black plume tail with a cream end tipped violet with musk: held up, then fanned over the back, then arched overhead in a handstand',
  anchors: [
    'ink-black coat broken into cream dashes (broken stripes and spots)',
    'a cream brow spot and cheek patch on a small pointed head with rounded ears',
    'a black plume tail with a cream end and violet musk tips',
    'acid-green eyes',
  ],
  eyes: 'round house eyes with acid-green irises (keen at stage 2, stern at stage 3)',
  stages: [
    {
      formId: formId('poxpuff'),
      name: 'Poxpuff',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison'],
      change: 'base: a small spotted skunk kit on four legs, its slim plume held straight up',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('poxbellow'),
      name: 'Poxbellow',
      stage: 2,
      from: formId('poxpuff'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change:
        'a longer, lower body with the head dropped and one forepaw raised to stamp; the plume swells into a bushy warning fan thrown forward over the back',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('poxspire'),
      name: 'Poxspire',
      stage: 3,
      from: formId('poxbellow'),
      cls: 'l',
      scale: 1,
      types: ['poison'],
      change:
        'the handstand: up on its forepaws with the body vertical, hind legs splayed in the air and the huge plume arched overhead towards the foe, breathing out a violet musk cloud',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a cartoon skunk with a single white back stripe and a pink nose. This one is a spotted skunk: broken cream dashes, a cream brow spot, a violet-tipped plume, no stripe down the back.',
    'Archetypes avoided: a purple stink-cat with a tail curled over its head; a skunk with a gas-cloud body. The musk is a cloud beside it, never part of the body.',
    'Roster: the night-canopy genet (plum coat, gold crescents, ringed tail) is the other dark long-tailed quadruped; this one is black and cream with a bushy, unringed plume.',
  ],
  nameNotes:
    'Pox (poison) + puff (a musk puff); pox + bellow (the stamping warning); pox + spire (the handstand, plume raised like a spire). Names kept from version 1.',
  alternates: ['Puffpox', 'Poxpuff'],
  lore: 'On the rain-shadow islands a Poxspire standing on its hands is the last warning anyone gets; shepherds teach their dogs to turn at the stamp.',
};
