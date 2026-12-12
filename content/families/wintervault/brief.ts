// Catalog slot: fw-leg-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('wintervault'),
  version: 1,
  concept:
    'One of the three elders of the First Wilds, the elder of frost: a giant armoured grazer of the primeval glacier whose high domed shell of hexagonal stone plates has grown glacier-ice spires over the ages. It swings a spiked club tail and keeps the glacier from melting into the grassland.',
  inspiration: [
    'giant armoured fossil mammals with domed shells of fused bone plates and club tails',
    'glaciers and the blue ice spires (seracs) on their crests',
    'vaulted stone domes and basalt columns (hexagonal plates)',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds primeval glacier', 'First Wilds primordial caverns (glacier caves)'],
  plan: 'shelled',
  motion: 'breathes very slowly, like a hill; slams with its whole weight or swings the club tail',
  typeLogic:
    'Ice: the spires on its shell are living glacier ice, and frost spreads where it rests. Rock: its shell is a vault of hexagonal stone plates and its tail club is stone. The colour cue is periwinkle slate stone with glacier-white ice.',
  palette: { base: '#8C9CC8', second: '#E4F2FA', accent: '#5ED0EE', extra: '#4E5A80' },
  typeCueSlot: 'second',
  shapeCues: {
    ice: 'hexagonal facets: six-sided ice spires and hexagonal shell plates',
    rock: 'angular stone plates, a stone tail club and column legs',
  },
  hook: 'a high domed shell of hexagonal stone plates crowned with glacier-ice spires',
  anchors: [
    'periwinkle slate hex plates over a high dome, with a plated rim skirt',
    'four glacier-ice spires, the tallest with a cyan core',
    'a blunt deep-slate head under a plated stone cap',
    'a spiked stone club tail',
    'a fringe of icicles hanging from the shell rim',
    'thick column legs with padded, toed feet',
  ],
  eyes: 'stern, small, ice-cyan irises, under the head cap',
  stages: [
    {
      formId: formId('winterkit'),
      name: 'Winterkit',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['ice', 'rock'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['shell', 'legs', 'tail'],
    },
    {
      formId: formId('vaultfrost'),
      name: 'Shiverpeak',
      stage: 2,
      from: formId('winterkit'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'rock'],
      change: 'A developing crest and the emerging markings of Wintervault',
      anatomy: ['shell', 'legs', 'tail'],
    },
    {
      formId: formId('wintervault'),
      name: 'Wintervault',
      stage: 3,
      from: formId('vaultfrost'),
      cls: 'colossal',
      scale: 1,
      types: ['ice', 'rock'],
      change:
        'legendary final form: domed hex-plated shell with ice spires (hook), plated head cap and spiked club tail (features), plus a fringe of icicles under the shell rim as the legendary extra detail',
      anatomy: ['shell', 'legs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Not a turtle with a tree or a volcano on its back: it is a mammal-like grazer with column legs, a blunt head and a club tail, and the spires are ice crystals, not plants or rock cones.',
    'Not an ice-blue legendary golem made of cube blocks: it has a living animal body, a domed shell and a face.',
    'Archetypes avoided: a giant tortoise island; a crystal hedgehog; an armoured dinosaur with back plates.',
  ],
  nameNotes: 'Winter + vault (the vaulted dome, and a store that keeps the winter).',
  alternates: ['Glaciervault', 'Frostdome'],
  lore: 'The elders say Wintervault lay down on the glacier before the first summer and has not let it melt since; the spires on its back are older than the fossil cliffs.',
};
