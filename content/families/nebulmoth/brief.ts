import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nebulmoth'),
  version: 1,
  concept:
    'A ghostly moth that only flies on moonless nights; its wings hold a piece of the night sky, stars and a rose nebula, and fray into long trailing wisps.',
  inspiration: [
    'long-tailed moon moths (pale furry body, feathery antennae, long hindwing tails)',
    'deep-sky photographs of star fields and glowing nebulae',
    'will-o’-the-wisp lights over still forest water',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'the rainforest canopy of the Canopy Ruins on moonless nights',
    'the tops of the step-pyramid and the overgrown ruins',
    'sinkhole mouths where mist rises at night',
  ],
  plan: 'moth',
  motion: 'hover idle with a slow wing breathe; swoop attack',
  typeLogic:
    'Astra: night-indigo wings with clusters of gold star dots and a nebula swirl (orbits and dot clusters on indigo). Ghost: a legless floating body that glows pale, glow eyes, and hindwings that taper into long wisps instead of feet.',
  palette: { base: '#5A4FB0', second: '#ECE6FF', accent: '#FFE7A3', extra: '#D27BD6' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra: 'indigo wings scattered with gold star dots, four-point stars and a ringed nebula patch',
    ghost: 'no legs; hindwings tapering into two long trailing wisps; a pale glowing body',
  },
  hook: 'the star-field wings with a rose nebula, ending in long trailing wisp tails',
  anchors: [
    'night-indigo wings with gold star dots',
    'a rose nebula with a pale core on the forewing',
    'a pale lavender-white furry body, collar and feathery antennae',
  ],
  eyes: 'glow, large, with star-gold irises; no brows',
  stages: [
    {
      formId: formId('nebulit'),
      name: 'Nebulit',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['astra', 'ghost'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['wings', 'floating'],
    },
    {
      formId: formId('cloudsilk'),
      name: 'Nebulweave',
      stage: 2,
      from: formId('nebulit'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'ghost'],
      change: 'A developing crest and the emerging markings of Nebulmoth',
      anatomy: ['wings', 'floating'],
    },
    {
      formId: formId('nebulmoth'),
      name: 'Nebulmoth',
      stage: 3,
      from: formId('cloudsilk'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'ghost'],
      change:
        'single (showcase form): a floating moth with raised star-field forewings, a nebula patch, veined wings, two long wisp tails, a furry collar and two comb antennae; no legs',
      anatomy: ['wings', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other moths and the floating ghost Raggard; the wisp tails and the star field set it apart.',
    'Archetypes avoided: a round purple gas ghost with a grin; a butterfly with powder-dust wings; a glowing firefly lantern.',
    'The stars are patterns on the wing, never stickers on the head.',
  ],
  nameNotes: 'Catalog slot ca-x1-04; form slots ca-x1-04 (Nebulmoth, single). Nebula + moth.',
  alternates: ['Nebulwing', 'Nebulwisp'],
  lore: 'Children in the ruins say every Nebulmoth carries the stars that went missing from the sky the night it hatched.',
};
