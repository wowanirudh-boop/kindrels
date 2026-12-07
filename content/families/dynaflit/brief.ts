import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dynaflit'),
  version: 1,
  concept:
    'A high-altitude storm moth: a furry body, feathery antennae that work as lightning rods with spark tips, and yellow wings banded with zigzag storm fronts; it grows eyespots, then broad swallow-tailed wings.',
  inspiration: [
    'mountain moths with furry thoraxes and feathery antennae',
    'swallow-tailed mountain butterflies and long-tailed moon moths',
    'lightning rods and the zigzag edge of a storm front on a weather map',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['high pastures before a storm', 'prayer-flag passes'],
  plan: 'moth',
  motion: 'hover idle with a fast wing flutter; swoop attack',
  typeLogic:
    'Bug: a moth with a banded abdomen, six jointed legs and feathery antennae. Electric: its antennae draw sparks from storm clouds and its wing bands are zigzag bolts.',
  palette: { base: '#F2C230', second: '#3E4466', accent: '#7FE7F7', extra: '#F6EFD9' },
  typeCueSlot: 'base',
  shapeCues: {
    bug: 'paired broad wings, a banded abdomen, six jointed legs and feathery antennae',
    electric: 'zigzag slate storm bands on yellow, and cyan spark stars on the antenna tips',
  },
  hook: 'yellow wings crossed by a zigzag slate storm band, with spark-tipped feathery antennae',
  anchors: [
    'yellow wings with a slate zigzag storm band and slate margins',
    'feathery cream antennae ending in cyan sparks',
    'slate furry thorax with a cream collar and a yellow banded abdomen',
  ],
  eyes: 'compound (large, dark, glossy) with a cyan glint; no mouth line',
  stages: [
    {
      formId: formId('dynaflit'),
      name: 'Dynaflit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug', 'electric'],
      change:
        'base: a chubby fuzzy moth hovering with small wings held closed up over its back, one zigzag band and big antennae',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('dynamoth'),
      name: 'Dynamoth',
      stage: 2,
      from: formId('dynaflit'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'electric'],
      change:
        'a sleek hawkmoth that glides with long pointed forewings swept back along its body; adds storm-eye spots on the hindwings',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('dynastorm'),
      name: 'Dynastorm',
      stage: 3,
      from: formId('dynamoth'),
      cls: 'l',
      scale: 1,
      types: ['bug', 'electric'],
      change:
        'rears upright and throws its wings wide open in an X; the hindwings sweep into long swallow tails, crackling with sparks',
      anatomy: ['wings', 'floating', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other winged bugs and fliers; the zigzag band and spark antennae identify this line.',
    'Archetypes avoided: a fluffy white moth with a powder of scales; a butterfly with patterned purple wings; an electric yellow rodent.',
    'The wings stay held up in a V over a visible furry body with legs, never a flat butterfly icon.',
  ],
  nameNotes: 'Dyna (dynamo, power) + flit; dyna + moth; dyna + storm. Shared sound: "dyna".',
  alternates: ['Voltwing', 'Stormmoth'],
  lore: 'Herders on the high pass watch the Dynastorms: when they all fly uphill, lightning follows within the hour.',
};
