// Catalog slot: fw-x3-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('voltmite'),
  version: 1,
  concept:
    'A giant primordial swamp millipede: a flat, many-legged body of overlapping plates whose side lobes are edged in acid yellow; its antennae crackle with static, and it grows into a swamp giant with spark spines down its back.',
  inspiration: [
    'the giant ancient swamp millipede of the coal forests (flat, wide plates with side lobes)',
    'living millipedes and centipedes (beaded antennae, venom claws)',
    'static discharge crackling over wet swamp gas',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds tidal estuary swamps', 'the giant-tree forest floor'],
  plan: 'myriapod',
  motion:
    'all stages slither on rippling legs and strike; Voltcrawl and Voltmorass rear their front before the strike',
  typeLogic:
    'Electric: static builds as it drags its plates through swamp litter and crackles from the antennae (and later the spark spines). Poison: swamp millipedes ooze toxins; its venom claws and purple pores carry it.',
  palette: { base: '#9CC23C', second: '#33402A', accent: '#FFE23A', extra: '#8E3FA8' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric:
      'electric-yellow plate edges and forked yellow sparks at the antenna tips (later yellow spark spines)',
    poison: 'toxic purple pores along the plates and purple venom claws',
  },
  hook: 'crackling beaded antennae tipped with forked sparks, over a flat body of plates edged in acid yellow',
  anchors: [
    'acid-green flat-topped plates with sharp yellow-edged side spines and dark seams between them',
    'dark olive jointed legs, many pairs',
    'purple pores along the flank',
    'beaded antennae with forked yellow spark tips',
  ],
  eyes: 'small dark bead eyes on the side of a rounded head plate',
  stages: [
    {
      formId: formId('voltmite'),
      name: 'Voltmite',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'poison'],
      change:
        'base: a short, low millipede of five flat-topped plates with sharp side spines, thin legs paired under each plate, a hard dark head with forward mandibles and crackling antennae',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('voltcrawl'),
      name: 'Voltcrawl',
      stage: 2,
      from: formId('voltmite'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'poison'],
      change:
        'its jaws sprout purple venom claws, and it grows to seven plates and raises its front on grasping legs',
      anatomy: ['legs', 'jaws'],
      branchNote: 'Suggested condition: level 18.',
    },
    {
      formId: formId('voltmorass'),
      name: 'Voltmorass',
      stage: 3,
      from: formId('voltcrawl'),
      cls: 'l',
      scale: 1,
      types: ['electric', 'poison'],
      change:
        'yellow spark spines rise from every other plate and the front rears up to strike; long and deep-plated, the front reared upright in an S with the head bent forward and big forked antennae',
      anatomy: ['legs', 'jaws'],
      branchNote: 'Suggested condition: level 38.',
    },
  ],
  lookAlikeWatch: [
    'Not a plain tube serpent with legs: the body is built from separate overlapping plates with side lobes.',
    'Archetypes avoided: a round-segmented purple centipede with horns and a wheel-like rolling form; a magenta centipede with a yellow ring pattern; a caterpillar with eye spots.',
  ],
  nameNotes: 'Volt + mite; + crawl; + morass (swamp). All share the Volt- prefix.',
  alternates: ['Sparkpede', 'Bogvolt'],
  lore: 'Swamp walkers say the marsh lights are only Voltmites flicking their antennae; nobody has ever proved them wrong.',
};
