// Catalog slot: ic-x2-07 (forms ic-x2-07-a, ic-x2-07-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sumpcrawl'),
  version: 1,
  concept:
    'A sewer centipede in acid green with armoured segments, violet toxic gland bulbs on every other segment and a fringe of jointed legs; it grows into a rearing giant with dripping glands and a wide fanged head.',
  inspiration: [
    'giant centipedes and their venom claws (forcipules) under a raised head',
    'the bulbous glands of toxic millipedes and sea slugs',
    'the sump pits and overflow grates of an industrial sewer',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['sewers under the capital wards', 'canal outfalls', 'flooded metro sumps'],
  plan: 'myriapod',
  motion: 'slither idle rippling the legs; strike attack with the venom claws',
  typeLogic:
    'Poison: an acid-green crawler whose every segment carries swollen toxic glands, and whose forcipules inject what the glands brew.',
  palette: { base: '#B8C83A', second: '#4A3550', accent: '#9A5CC8', extra: '#E9F0A8' },
  typeCueSlot: 'accent',
  shapeCues: { poison: 'round gland bulbs on alternate segments with hanging drips' },
  hook: 'a row of violet gland bulbs standing on alternate armoured segments of the back',
  anchors: [
    'acid yellow-green segments with dark tergite seams over a fringe of jointed legs (far side darker) and trailing tail legs',
    'flat wedge head plate with long segmented antennae',
    'hooked violet venom claws under the head',
  ],
  eyes: 'keen, small with violet irises, set on the wedge head in front of its dark plate',
  stages: [
    {
      formId: formId('sumpcrawl'),
      name: 'Sumpcrawl',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison'],
      change:
        'base: a centipede of six armoured segments on jointed legs, a gland bulb on every other segment, one drip',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('sumpmaw'),
      name: 'Sumpmaw',
      stage: 2,
      from: formId('sumpcrawl'),
      cls: 'l',
      scale: 1,
      types: ['poison'],
      change:
        'a huge centipede rearing its front half; the glands swell and drip; a wide head with long fanged venom claws',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the banded plain serpents; keep many legs, segment seams and gland bulbs so it never reads as a tube.',
    'Archetypes avoided: a purple sludge blob; a round-segmented caterpillar with a smiling face; a wheel-rolling millipede.',
    'The bulbs are glands grown on each segment, not bubbles floating off it.',
  ],
  nameNotes: 'Sump (sewer pit) + crawl; sump + maw. The shared "Sump-" carries the line.',
  alternates: ['Drainpede', 'Glandipede'],
  lore: 'Canal workers learned to listen for the drip that follows a Sumpmaw through the dark.',
};
