// Catalog slot: ic-x3-06 (forms ic-x3-06-a, ic-x3-06-b, ic-x3-06-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sheenink'),
  version: 2,
  concept:
    "A harbour cuttlefish that hovers under the capital's piers and pulses rings of colour across its mantle until whatever watches it forgets to move; it grows from a tiny ringed hatchling into Sigilink, a hunter whose rings form a three-eyed sigil and whose clubbed tentacles strike from among its short arms.",
  inspiration: [
    'cuttlefish: hovering on an undulating fin skirt, short arms, two clubbed hunting tentacles, and colour waves pulsed through their skin in bands',
    'eyespots and hypnotic concentric rings',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['under the piers of the port coast', 'the flooded lower canal locks'],
  plan: 'tentacled',
  motion: 'sway idle while hovering on its fin skirt; strike attack with the arms (Sigilink: the tentacles)',
  typeLogic:
    'Psychic: hypnotic chromatophore bands following the mantle around a violet ring with a gold core, passing as dark zebra bands at the middle stage and set into a symmetrical sigil at the last stage. Water: a deep harbour-teal cephalopod with a rippling pale aqua fin skirt and soft arms.',
  palette: { base: '#23727E', second: '#D6F0EA', accent: '#5B2D91', extra: '#FFD25C' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic:
      'an oval violet band following the mantle around a focal ring with a gold core; dark zebra bands at the middle stage; three rings in a symmetrical sigil at the last stage',
    water: 'an oval mantle hovering on a wavy fin skirt, a fan of short soft arms and long curved tentacles',
  },
  hook: 'hypnotic chromatophore bands pulsing round the mantle about one focal eye-ring',
  anchors: [
    'deep harbour-teal skin (never pink)',
    'the pale aqua wavy fin skirt, wider at every stage',
    'a fan of short arms with pale sucker undersides',
    'wide eyes with violet irises',
  ],
  eyes: 'slit, with violet irises (the house eye has no W-shaped pupil; slit is the nearest), on a round head above the arms; no brows',
  stages: [
    {
      formId: formId('sheenink'),
      name: 'Sheenink',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['psychic', 'water'],
      change:
        'base: a little round cuttlefish hovering low with its short arms hanging, a narrow fin skirt, an oval band round its mantle and one small focal ring',
      anatomy: ['tentacles', 'noLegs', 'fins'],
    },
    {
      formId: formId('swashink'),
      name: 'Swashink',
      stage: 2,
      from: formId('sheenink'),
      cls: 's',
      scale: 1,
      types: ['psychic', 'water'],
      change:
        'a longer mantle tipped steeply up as it rises on a wider fin skirt; the oval band breaks into three dark zebra bands (a passing-cloud display) and a second small ring pulses near its tail',
      anatomy: ['tentacles', 'noLegs', 'fins'],
    },
    {
      formId: formId('sigilink'),
      name: 'Sigilink',
      stage: 3,
      from: formId('swashink'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'water'],
      change:
        'the long mantle held high and level on a broad, deeply waved fin skirt, the head lowered to hunt with two horn-like skin papillae raised over the eyes; two long clubbed hunting tentacles, one raised and one reaching; the focal ring and two small rings settle into a symmetrical sigil of three',
      anatomy: ['tentacles', 'noLegs', 'fins'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Sepiro, a pale pink psychic cuttlefish, is the nearest: this line is deep teal with a pale aqua skirt and dark zebra bands, never pink. Avoided an upright squid with a pointed mantle and a pair of long arms framing a face; this is a level, hovering cuttlefish with a fin skirt and a fan of short arms.',
    'Archetypes avoided: a jellyfish (it has a mantle, fin skirt and short arms, not a bell and trailing threads); a spiral-pattern sticker (the bands and rings are skin pattern on the mantle, never a single forehead mark).',
  ],
  nameNotes: 'Sheen + ink; swirl + ink; sigil + ink. The "-ink" names the cephalopod and ties the line.',
  alternates: ['Ringlet', 'Hypnink'],
  lore: 'Dock workers who stare too long at a Sigilink under the pier lose a whole tide and never remember it.',
};
