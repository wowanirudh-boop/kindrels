// Catalog slot: ic-leg-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('squallow'),
  version: 2,
  concept:
    'A colossal storm-petrel that walks on the sea in a gale: it hangs into the wind with its long wings raised in a V and patters its webbed feet across the wave tops, bringing the squall in over the port behind it.',
  inspiration: [
    'storm petrels, which hover low over the waves with wings raised and feet pattering on the water, and carry a tube nose on the bill',
    'a squall line seen from the harbour: grey rain curtains hanging below low clouds',
    "sailors' tales of a bird that walks on the sea before a storm",
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['the port coast and harbour cranes in a storm', 'smokestack tops above the capital wards'],
  plan: 'avian',
  motion: 'hovers low with wings raised and feet touching the water; a low swooping skim attack',
  typeLogic:
    'Air: it hangs in the gale on long narrow pointed wings held in a shallow V over its back. Water: it walks on the wave tops, its dangling webbed feet just touching the sea-cyan water.',
  palette: { base: '#454B57', second: '#F2F2EE', accent: '#6FB8D8', extra: '#AEB6C0' },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'two long narrow pointed wings spread in a shallow V over the back, the far one partly behind',
    water: 'dangling legs with webbed feet touching a small sea-cyan ripple on the water',
  },
  hook: 'a sooty storm-petrel gliding low over the water: wings in a shallow V, a white rump band, webbed feet touching the sea',
  anchors: [
    'sooty slate-grey plumage all over',
    'a pale grey bar across each upper wing',
    'a bright white band across the rump above a short square tail',
    'a hooked dark bill with a tube nostril on top',
  ],
  eyes: 'keen, sea-cyan irises; a calm, far-seeing gaze',
  stages: [
    {
      formId: formId('squabbit'),
      name: 'Squabbit',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['air', 'water'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('squallfin'),
      name: 'Squallfin',
      stage: 2,
      from: formId('squabbit'),
      cls: 'm',
      scale: 1,
      types: ['air', 'water'],
      change: 'A developing crest and the emerging markings of Squallow',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('squallow'),
      name: 'Squallow',
      stage: 3,
      from: formId('squallfin'),
      cls: 'l',
      scale: 1,
      types: ['air', 'water'],
      change:
        'single legendary form: a giant storm-petrel gliding level just above the waves, long narrow wings raised in a shallow V, legs dangling so the webbed feet touch the water',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Not a swallow or swift: no forked tail streamers, no red face or throat, no blue back with a white front; it is sooty grey all over with a white rump band and a short square tail, shown hovering with its feet on the water.',
    'Roster: the slate-and-white puffin line (Puffwick, Beaconbill) and the gull line share sea-bird colours; Squallow is the only one held up on raised wings with its feet touching the water, and its bill is slim and tube-nosed, never banded.',
    'Archetypes avoided: a giant blue storm bird with lightning-yellow wing bars; a crested sea-bird legend with a long tail plume; a bird made of clouds.',
  ],
  nameNotes:
    'Squall (a sudden storm front) + swallow (it seems to swallow the squall, and sailors once took petrels for sea swallows). Pronounced SKWOL-oh.',
  alternates: ['Galewalker', 'Spraypatter'],
  lore: 'Dockhands tie down the cranes when a Squallow is seen walking on the swell beyond the breakwater; the rain arrives a minute after its footfalls.',
};
