// Catalog slot: ic-x3-06 (forms ic-x3-06-a, ic-x3-06-b, ic-x3-06-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sheenink'),
  version: 1,
  concept:
    "A harbour cuttlefish that hovers under the capital's piers and pulses rings of colour across its mantle until whatever watches it forgets to move; it grows from a tiny ringed hatchling into Sigilink, a hunter whose rings form a three-eyed sigil and whose clubbed tentacles strike from behind its arm cone.",
  inspiration: [
    'cuttlefish: hovering on an undulating fin skirt, arms held in a cone, two clubbed hunting tentacles, and colour waves pulsed through their skin',
    'eyespots and hypnotic concentric rings',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['under the piers of the port coast', 'the flooded lower canal locks'],
  plan: 'tentacled',
  motion: 'sway idle while hovering on its fin skirt; strike attack with the arms (Sigilink: the tentacles)',
  typeLogic:
    'Psychic: hypnotic concentric chromatophore rings in violet and cyan, symmetrical eye-ring sigils. Water: a harbour cephalopod with a rippling fin skirt and arms.',
  palette: { base: '#D46A9A', second: '#F6DCE8', accent: '#5E2E8C', extra: '#7FE3E6' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic:
      'concentric violet rings around cyan cores on the mantle, set symmetrically into a sigil at the last stage',
    water: 'a rounded mantle hovering on a wavy fin skirt, a cone of soft arms and long curved tentacles',
  },
  hook: 'hypnotic concentric chromatophore rings pulsing on the mantle',
  anchors: ['the pale wavy fin skirt', 'the arm cone with pale sucker sides', 'wide eyes with violet irises'],
  eyes: 'wide, with violet irises, on a round head behind the arm cone; no brows',
  stages: [
    {
      formId: formId('sheenink'),
      name: 'Sheenink',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['psychic', 'water'],
      change: 'base: a round little cuttlefish with one three-band ring on its mantle',
      anatomy: ['tentacles', 'noLegs', 'fins'],
    },
    {
      formId: formId('swirlink'),
      name: 'Swirlink',
      stage: 2,
      from: formId('sheenink'),
      cls: 's',
      scale: 1,
      types: ['psychic', 'water'],
      change: 'a longer mantle tilted up as it rises; a second ring set pulses behind the first',
      anatomy: ['tentacles', 'noLegs', 'fins'],
    },
    {
      formId: formId('sigilink'),
      name: 'Sigilink',
      stage: 3,
      from: formId('swirlink'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'water'],
      change:
        'two long clubbed hunting tentacles, one raised and one reaching; the rings settle into a symmetrical sigil of three',
      anatomy: ['tentacles', 'noLegs', 'fins'],
    },
  ],
  lookAlikeWatch: [
    'Roster: none close (no other cephalopod yet). Avoided an upright squid with a pointed mantle and a pair of long arms framing a face; this is a level, hovering cuttlefish with a fin skirt and an arm cone.',
    'Archetypes avoided: a jellyfish (it has a mantle, fin skirt and arm cone, not a bell and trailing threads); a spiral-pattern sticker (the rings are skin pattern, many and concentric, never a single forehead mark).',
  ],
  nameNotes: 'Sheen + ink; swirl + ink; sigil + ink. The "-ink" names the cephalopod and ties the line.',
  alternates: ['Ringlet', 'Hypnink'],
  lore: 'Dock workers who stare too long at a Sigilink under the pier lose a whole tide and never remember it.',
};
