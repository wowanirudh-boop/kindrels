// Catalog slot: sh-3-32
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lampip'),
  version: 1,
  concept:
    'A firefly of the long fjord dusk: a plated glow-worm larva grows into a winged firefly, then a crowned one whose shield flares into star points.',
  inspiration: [
    'firefly larvae (glow-worms) with flat overlapping back plates and a glowing tail',
    'adult fireflies: a rose-and-gold shield over the head, dark wing cases, a pale lantern abdomen',
    'star-shaped lantern panes in old harbour lamps (shape only)',
  ],
  catalog: {
    kind: 'shared',
    home: 'fjord',
    tier: 8,
    regions: [
      'tidewater',
      'terrace',
      'starwell',
      'fjord',
      'canopy',
      'sky-shelf',
      'iron-capital',
      'first-wilds',
    ],
  },
  habitats: ['meadow edges above the fjord', 'birch woods at dusk', 'harbour lanes at night'],
  plan: 'insect',
  motion: 'Lampip bobs and creeps; Lampbeam and Lampcrown hover and swoop, the lantern pulsing',
  typeLogic:
    'Light: the lantern abdomen glows pale lemon and ends in radial star points; the light cue grows from a tail lamp to a star-pointed crown of light on the shield.',
  palette: { base: '#F2BE3C', second: '#3A2E3E', accent: '#FFF3A8', extra: '#D8604C' },
  typeCueSlot: 'accent',
  shapeCues: { light: 'a star-pointed glowing lantern, radial points on the shield crown' },
  hook: 'a pale star-tipped lantern at the tail end, bigger and brighter each stage',
  anchors: [
    'warm-yellow body with overlapping back plates',
    'a rose shield (pronotum) over a small dark head',
    'dark plum legs, antennae and wing cases',
  ],
  eyes: 'bead eyes, dark and glossy; Lampcrown has keen eyes under its crown',
  stages: [
    {
      formId: formId('lampip'),
      name: 'Lampip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['light'],
      change:
        'base: a flat plated glow-worm larva on six short legs, a hooded dark head and a star-tipped lantern tail held up',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('lampbeam'),
      name: 'Lampbeam',
      stage: 2,
      from: formId('lampip'),
      cls: 's',
      scale: 1,
      types: ['light'],
      change:
        'stands tall as a winged firefly: dark gold-rimmed wing cases lift over a long lantern abdomen; long antennae',
      anatomy: ['legs', 'jaws', 'wings'],
    },
    {
      formId: formId('lampcrown'),
      name: 'Lampcrown',
      stage: 3,
      from: formId('lampbeam'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change:
        'takes to the air: legs tucked, wing cases raised and a second pair of veined hindwings spread wide; the great lantern hangs low in a sunburst of light and the rose shield flares into a crown of glowing star points',
      anatomy: ['legs', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Nutgrub is a round banded grub; Lampip is flat, plated and long, with a lantern tail and no seed.',
    'Roster: Lingdrone is a furry bee; Lampbeam has smooth wing cases and no fur or stripes.',
    'Archetypes avoided: a ladybird with spots; a lightning bug with a bulb for a bottom; a beetle wearing a crown.',
    'The crown is the shield itself flaring into points, never a worn object.',
  ],
  nameNotes: 'Lamp + pip; + beam; + crown.',
  alternates: ['Glimmite', 'Duskwick'],
  lore: 'On the longest dusk of summer, fjord children count Lampcrowns over the water to guess the herring run.',
};
