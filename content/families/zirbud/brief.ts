import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zirbud'),
  version: 1,
  concept:
    'A pine sprout with a green cone body and a crown of frost-faceted needle bundles that grows into a walking stone pine whose tiered needle shelves end in ice crystals.',
  inspiration: [
    'stone pine and arolla pine: umbrella crown, young green cones, bundled needles',
    'hoarfrost crystals on conifer needles',
    'walking tree-folk of mountain tales',
  ],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 3, regions: ['starwell', 'fjord', 'first-wilds'] },
  habitats: ['frosted giant-tree forest', 'fjord pine slopes', 'starwell high meadows'],
  plan: 'plant',
  motion: 'sway idle from the roots; strike attack with the needle sprigs (Zircopine stamps)',
  typeLogic:
    'Ice: hoarfrost grows into hexagonal crystals on every needle tip (pale cyan facets). Grass: a living pine with needles, cone scales and roots (green leaf shapes).',
  palette: { base: '#2F6B4F', second: '#8A5A36', accent: '#BFF0F8', extra: '#E8F4F0' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'hexagonal ice crystals on every needle tip, pale cyan',
    grass: 'bundled pine needles, green cone scales and rooted feet',
  },
  hook: 'needle bundles tipped with hexagonal ice crystals (a crown on Zirbud, three tiers on Zircopine)',
  anchors: ['a green pine-cone body of shingled scales', 'bark-brown root legs with rootlet toes'],
  eyes: 'round and curious on Zirbud, stern under the lowest needle tier on Zircopine; two eyes, dark irises',
  stages: [
    {
      formId: formId('zirbud'),
      name: 'Zirbud',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ice', 'grass'],
      change:
        'base: a round bud head with a fan of five frost-tipped needle bundles, a green cone body, needle-sprig arms and two short root legs',
      anatomy: ['roots', 'legs', 'hands'],
    },
    {
      formId: formId('zirbloom'),
      name: 'Zirbloom',
      stage: 2,
      from: formId('zirbud'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'grass'],
      change: 'A developing crest and the emerging markings of Zircopine',
      anatomy: ['roots', 'legs', 'hands'],
    },
    {
      formId: formId('zircopine'),
      name: 'Zircopine',
      stage: 3,
      from: formId('zirbloom'),
      cls: 'l',
      scale: 1,
      types: ['ice', 'grass'],
      change:
        'grows a thick bark trunk under three umbrella tiers of needles, each edge hung with ice crystals; the cone scales stay as its chest; adds branch arms',
      anatomy: ['roots', 'legs', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Dripseed line (mangrove plant); Zirbud has a cone body and needle crown, never leaves or a pod.',
    'Archetypes avoided: a rock creature that mimics a tree; a quadruped with a plant bulb on its back; a grass seedling with a single leaf on its head.',
  ],
  nameNotes: 'Zirbel (stone pine) + bud; Zir + cone + pine. Shared "Zir".',
  alternates: ['Frostcone', 'Pinekin'],
  lore: 'Travellers lost in the frost forest follow the chime of a Zircopine’s crystals back to the path.',
};
