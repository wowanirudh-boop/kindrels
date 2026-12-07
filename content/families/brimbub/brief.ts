import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('brimbub'),
  version: 2,
  concept:
    'A living bubble of hot sulphur spring water: three bubbles at first, a boiling body crowned with fire when grown.',
  inspiration: ['bubbling sulphur hot springs with yellow crusts', 'a pot boiling over on a stove'],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['crater pools', 'underground springs (if the underground layer is approved)'],
  plan: 'blob',
  motion: 'pulse idle (bubbles swell in turn); slam attack',
  typeLogic:
    'Fire: it is hot enough to burn and carries a flame. Poison: the sulphur fumes, shown as violet bubbles.',
  palette: { base: '#EDB82E', second: '#FFF6D6', accent: '#E2552B', extra: '#8E4FB0' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'teardrop flame tips on the crown',
    poison: 'round bubbles, violet fume bubbles and violet irises',
  },
  hook: 'a cluster of three bubbles that becomes a boiling body with a crown of fire',
  anchors: [
    'sulphur-yellow body with a pale belly',
    'orange-red flame tips',
    'violet fume bubbles',
    'violet irises',
  ],
  eyes: 'oval with white sclera and violet irises (cheeky); a small smile',
  stages: [
    {
      formId: formId('brimbub'),
      name: 'Brimbub',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['fire', 'poison'],
      change: 'base: one big face bubble with two small bubbles, one flame curl, three fume bubbles',
      anatomy: ['noLegs'],
    },
    {
      formId: formId('brimboil'),
      name: 'Brimboil',
      stage: 2,
      from: formId('brimbub'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'poison'],
      change:
        'grows into a tall egg-shaped body with the face high up, stubby arms and an open violet mouth; one three-tongued flame crowns the head',
      anatomy: ['noLegs', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a purple sludge blob. Violet is kept to small fume bubbles and irises; the body is sulphur yellow and clean-edged, never dripping.',
    'Danger list: a round purple gas ghost with a grin. No grin, no fangs, no purple body.',
    'Archetypes avoided: a living lava ball; a candle creature with a wick.',
  ],
  nameNotes: 'Brimstone + bub (bubble); brim + boil. Shared morpheme "brim".',
  alternates: ['Sulphub', 'Brimbubble'],
  lore: 'Travellers boil eggs in the crater pools; a Brimboil decides whose eggs are done.',
};
