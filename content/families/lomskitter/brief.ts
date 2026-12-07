// Catalog slot: sh-3-27 (branch fj-rb-03: Lomhollow)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lomskitter'),
  version: 1,
  concept:
    'A cliff gull of the sea stacks: a downy chick that skips along the ledges grows into a gale-riding gull, or, where the puffin turf is deep, into a burrow seer.',
  inspiration: [
    'kittiwakes and other small cliff gulls on fjord sea stacks (ink-dipped wingtips, black legs)',
    'burrow-nesting seabirds on turf-topped islands',
    'the layered strata of weathered sea stacks',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 3, regions: ['tidewater', 'starwell', 'fjord'] },
  habitats: ['sea-stack ledges', 'skerry colonies', 'turf-topped islands (Lomhollow)'],
  plan: 'avian',
  motion:
    'Lomskitter bobs and skips; Lomgale and Lomstack sway on the wind and swoop; Lomhollow breathes low and lunges',
  typeLogic:
    'Air/Normal: a plain white gull whose air cue is in the swept crescent wings. The fjord branch trades the wind for the turf: a squat, flat-bottomed ground gull (terra) with circled seer eyes (psychic).',
  palette: {
    base: '#F2F5F8',
    second: '#4F5E70',
    accent: '#F2C230',
    extra: 'branch: #2A3242 (line), #5A3F8E (Lomhollow)',
  },
  typeCueSlot: 'second',
  shapeCues: {
    air: 'long swept crescent wings with fanned ink-tipped primaries',
    normal: 'a plain round white gull body, soft wedges of tail',
    terra:
      'a squat flat-bottomed mound of a body on short digging claws, soil caked up the belly and a turf-dulled slate back',
    psychic: 'concentric circle eye-rings and a round forehead mark, a still, symmetric stare',
  },
  hook: 'ink-dipped crescent wingtips that cross past the tail, longer and more swept each stage',
  anchors: [
    'snow-white head and belly under a dark slate back and wings',
    'a slim lemon-yellow bill',
    'short legs on webbed feet (ink on the wind line)',
  ],
  eyes: 'dark round eyes, gentle on the chick and keen on the adults; Lomhollow has violet seer eyes',
  stages: [
    {
      formId: formId('lomskitter'),
      name: 'Lomskitter',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['air', 'normal'],
      change:
        'base: a downy round chick hunkered low on two black feet, head drawn into its shoulders, a crown tuft, an ink ear spot, a dark slate back and stubby ink-tipped wings',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('lomgale'),
      name: 'Lomgale',
      stage: 2,
      from: formId('lomskitter'),
      cls: 'm',
      scale: 1,
      types: ['air', 'normal'],
      change: 'a sleek adult gull; it raises one long crescent wing into the gale, ink primaries fanned',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('lomstack'),
      name: 'Lomstack',
      stage: 3,
      from: formId('lomgale'),
      cls: 'l',
      scale: 1,
      types: ['air', 'normal'],
      change:
        'a great gull banking with both wings spread wide; adds a tiered neck ruff stacked like sea-stack strata',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('lomhollow'),
      name: 'Lomhollow',
      stage: 3,
      from: formId('lomgale'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'psychic'],
      change:
        'settles low into a flat-bottomed ground gull, still white with a turf-dulled slate back, soil caked up its belly and digging claws; its wingtips and a swept-back crest darken to violet ink and violet circles ring its seer eyes',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
      branchNote:
        'Fjord only: a Lomgale that rests in a turf burrow on the puffin isles at night grows into Lomhollow.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Puffwick and Beaconbill are round seabirds with a huge banded bill; Lomskitter keeps a slim plain bill and the long ink wingtips as its hook.',
    'Archetypes avoided: a white seagull with a blue mailbag; a pelican; a tropical seabird with a huge throat pouch.',
    'Lomhollow must not read as an owl: it keeps a gull bill, a flat head and webbed feet with claws.',
  ],
  nameNotes:
    'Lom (Scandinavian name for the loon, a sea bird) + skip; + gale; + stack (sea stack); + burrow.',
  alternates: ['Stackwing', 'Kittiskip'],
  lore: 'Fishers read the weather from the stacks: when the Lomstacks bank low, a storm is a day out.',
};
