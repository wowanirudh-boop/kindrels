// Catalog slot: sh-3-18; forms: hauntmite=sh-3-18-a, hauntlamp=sh-3-18-b, hauntcandle=sh-3-18-c, hauntumbra=sw-rb-05
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hauntmite'),
  version: 2,
  concept:
    'A pale ghost moth drawn to the observatory lamps: its wings carry big glowing eyespots and their trailing edges fray into wisps of night air.',
  inspiration: [
    'ghost moths and swift moths that dance pale at dusk',
    'eyespot moths (emperor and owl moths) and long-tailed moon moths',
    'observatory lamps and candle smoke',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 3, regions: ['starwell', 'tidewater', 'terrace'] },
  habitats: ['observatory grounds', 'lamp-lit ruins', 'night dunes'],
  plan: 'moth',
  motion: 'hover idle; swoop attack',
  typeLogic:
    'Ghost: a moth that is half night air; its hindwings tatter into tapering wisps and it never lands. Light: the eyespots glow like the lamps it circles. The Starwell branch Hauntumbra hides from the lamps in eclipse shadow: psychic (the ring) and dark (the crescent).',
  palette: { base: '#F1E4B0', second: '#9A8EB6', accent: '#F0A62E', extra: '#4B3B6B' },
  typeCueSlot: 'second',
  shapeCues: {
    ghost: 'hindwing trailing edges fray into tapering lavender wisps; it hovers with legs tucked',
    light: 'gold eyespots ringed with radial star points like lamps',
    psychic: 'a perfect violet ring around the eclipse eyespot; symmetric wing pattern',
    dark: 'a dark crescent eclipsing the eyespot; hooked crescent wing tips',
  },
  hook: 'a pale furred moth with a big glowing gold eyespot on each forewing and wisp-frayed hindwings',
  anchors: [
    'pale cream fur and wings',
    'gold eyespot with a plum pupil on the forewing',
    'lavender feathered antennae and wisp-frayed hindwing edges',
  ],
  eyes: 'compound, two, dark plum, large on a furred head; no mouth line (a coiled proboscis instead)',
  stages: [
    {
      formId: formId('hauntmite'),
      name: 'Hauntmite',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ghost', 'light'],
      change:
        'base: a round furred moth resting in the air with its wings folded back over its body like a low roof, one gold eyespot each and short wisp tails',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('hauntlamp'),
      name: 'Hauntlamp',
      stage: 2,
      from: formId('hauntmite'),
      cls: 'm',
      scale: 1,
      types: ['ghost', 'light'],
      change:
        'it rears upright and raises both forewings in a tall V; the eyespots grow a ring of radial star points and glow like lamps',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('hauntcandle'),
      name: 'Hauntcandle',
      stage: 3,
      from: formId('hauntlamp'),
      cls: 'l',
      scale: 1,
      types: ['ghost', 'light'],
      change:
        'a long-winged glider: the forewings sweep straight back and the hindwings stretch into two long twisting tails trailing like candle smoke',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('hauntumbra'),
      name: 'Hauntumbra',
      stage: 3,
      from: formId('hauntlamp'),
      cls: 'l',
      scale: 1,
      types: ['psychic', 'dark'],
      change:
        'regional branch: the same pale furred moth recoloured for an eclipse: its forewings turn near-black and spread wide in a symmetric crescent with hooked crescent tips and violet hems, over lavender wisp hindwings; the lamp eyespot becomes an eclipse (a violet ring and a dark crescent over a gold disc)',
      anatomy: ['wings', 'floating', 'legs'],
      branchNote:
        'Regional branch (Starwell only, slot sw-rb-05): Hauntlamp levels up in Starwell during an eclipse or new-moon night instead of near a lamp.',
    },
  ],
  lookAlikeWatch: [
    'No franchise moth or butterfly archetypes: no powder-blue round bug with big red eyes, no sun-coloured fire moth. Hauntmite is pale cream with lavender wisps and a single gold eyespot per wing.',
    'Archetypes avoided: a sheet ghost or floating cloth (it is a furred moth with a head, legs, antennae and a proboscis).',
    'Nearest roster forms: Echolet and Choirwing (small winged chiropters) differ by plan, membranes and colour.',
  ],
  nameNotes:
    'Haunt + mite (small); haunt + lamp; haunt + candle (smoke tails); haunt + umbra (the full shadow of an eclipse).',
  alternates: ['Wraithmoth', 'Lampwisp'],
  lore: 'Astronomers on the Starwell range cover their lamps on eclipse nights; it is the only night the Hauntumbra come.',
};
