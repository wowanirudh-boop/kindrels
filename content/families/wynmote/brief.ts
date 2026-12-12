// Catalog slot: fw-x2-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('wynmote'),
  version: 2,
  concept:
    'An eclipse moth of the primeval glacier nights: a furry moon-white moth whose wings are half day and half night, a pale forewing with a gold sun spot over a dark hindwing with a pale crescent moon; grown, night spreads over its wings, leaving only a pale band of day along their leading edge, and the sun spot becomes an eclipse ringed by a gold corona.',
  inspiration: [
    'large silk moths with eye-spots and feathery antennae',
    'solar eclipses and the corona seen around the dark moon',
    'day-and-night sun and moon motifs in old almanacs',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds primeval glacier, on clear nights', 'ice caves at the glacier edge'],
  plan: 'moth',
  motion: 'hover idle with slow wing beats; swoops; Wynclipse beats slower and heavier',
  typeLogic:
    'Light: the pale day half of its wings and the gold sun that shines on them. Dark: the night half, deep blue-black with a crescent moon, and the eclipse that darkens the sun when it grows.',
  palette: { base: '#F0E6C8', second: '#262C4A', accent: '#E0B040', extra: '#B8C0E4' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'a gold sun disc on a pale, warm moon-white forewing; gold feathery antennae',
    dark: 'a near-black blue hindwing carrying a pale crescent moon; the dark eclipse disc inside the corona',
  },
  hook: 'wings split day and night: a pale forewing with a gold sun spot over a dark hindwing with a pale crescent moon',
  anchors: [
    'plump, furry moon-white body and fluffy head with segment seams on the abdomen',
    'gold feathery antennae',
    'large dark compound eyes',
  ],
  eyes: 'large dark compound eyes with a soft highlight',
  stages: [
    {
      formId: formId('wynmote'),
      name: 'Wynmote',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['light', 'dark'],
      change:
        'base: a small, fluffy young moth with a plump furry body and a big fluffy head, gold feathery antennae, a gold fur ruff behind the head, short rounded wings folded back over the body like a tent (a pale forewing with a rayed gold sun spot and a dark tip where night creeps in, over a dark moon-spotted hindwing), thin dark legs tucked under',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('wynspark'),
      name: 'Wynspark',
      stage: 2,
      from: formId('wynmote'),
      cls: 'm',
      scale: 1,
      types: ['light', 'dark'],
      change: 'A developing crest and the emerging markings of Wynclipse',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('wynclipse'),
      name: 'Wynclipse',
      stage: 3,
      from: formId('wynspark'),
      cls: 'l',
      scale: 1,
      types: ['light', 'dark'],
      change:
        'faces forward with its wings spread flat and wide on both sides, the hindwings drawn out into long tails trailing low; night has spread over the forewings, leaving a pale band of day along their leading edge, and the gold sun spot is covered by a dark disc, leaving a ring of gold corona (an eclipse)',
      anatomy: ['wings', 'floating', 'legs'],
      branchNote: 'Suggested condition: level up during a full moon night on the glacier.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: other moths (two pairs of broad wings over a furry body); the day/night split and sun/moon spots are the read.',
    'Archetypes avoided: a purple poison moth with big compound eyes and fuzzy body scales; a fluffy white ice moth with frosted wings; a vivid patterned butterfly with regional wing patterns.',
    'The sun and moon are wing eye-spots, never stickers or a face on the wings.',
  ],
  nameNotes:
    'Wyn (an old letter-name, a soft night sound) + mote; wyn + eclipse. Both share the Wyn- prefix.',
  alternates: ['Duskmoth', 'Halfmoon', 'Eclipsette'],
  lore: 'On the glacier they say a Wynclipse folding its wings is what makes the short night fall.',
};
