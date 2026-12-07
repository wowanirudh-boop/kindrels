// Catalog slot: ic-leg-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('squallow'),
  version: 2,
  concept:
    'A colossal storm-petrel that walks on the sea in a gale: it hangs into the wind with its long wings raised in a V and patters its webbed feet across the wave tops, and rain clouds trail from its wing tips over the port.',
  inspiration: [
    'storm petrels, which hover low over the waves with wings raised and feet pattering on the water, and carry a tube nose on the bill',
    'a squall line seen from the harbour: grey rain curtains hanging below low clouds',
    "sailors' tales of a bird that walks on the sea before a storm",
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['the port coast and harbour cranes in a storm', 'smokestack tops above the capital wards'],
  plan: 'avian',
  motion: 'hovers with wings raised and feet pattering on the spray; a low swooping skim attack',
  typeLogic:
    'Air: it hangs in the gale on long pointed wings held high in a V, and rain clouds ride its wing tips. Water: it walks on the wave tops, its webbed feet raising sea-cyan splashes.',
  palette: { base: '#454B57', second: '#F2F2EE', accent: '#6FB8D8', extra: '#AEB6C0' },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'two long pointed wings raised high in a V over the back, a rain-cloud wisp at each wing tip',
    water: 'dangling legs with webbed feet pattering on sea-cyan splash crowns at the wave tops',
  },
  hook: 'a sooty storm-petrel pattering on the waves: wings raised in a V, a white rump band, webbed feet in the spray',
  anchors: [
    'sooty slate-grey plumage all over',
    'a pale grey bar across each upper wing',
    'a bright white band across the rump above a short square tail',
    'a hooked dark bill with a tube nostril on top',
  ],
  eyes: 'keen, sea-cyan irises; a calm, far-seeing gaze',
  stages: [
    {
      formId: formId('squallow'),
      name: 'Squallow',
      stage: 1,
      cls: 'l',
      scale: 1,
      types: ['air', 'water'],
      change:
        'single legendary form: a giant storm-petrel hanging over the waves, long wings raised high in a V, legs dangling and webbed feet pattering on the spray',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Not a swallow or swift: no forked tail streamers, no red face or throat, no blue back with a white front; it is sooty grey all over with a white rump band and a short square tail, shown hovering with its feet on the water.',
    'Roster: the slate-and-white puffin line (Puffwick, Beaconbill) and the gull line share sea-bird colours; Squallow is the only one held up on raised wings with its feet pattering on the spray, and its bill is slim and tube-nosed, never banded.',
    'Archetypes avoided: a giant blue storm bird with lightning-yellow wing bars; a crested sea-bird legend with a long tail plume; a bird made of clouds (its clouds stay small wisps at the wing tips).',
  ],
  nameNotes:
    'Squall (a sudden storm front) + swallow (it seems to swallow the squall, and sailors once took petrels for sea swallows). Pronounced SKWOL-oh.',
  alternates: ['Galewalker', 'Spraypatter'],
  lore: 'Dockhands tie down the cranes when a Squallow is seen walking on the swell beyond the breakwater; the rain arrives a minute after its footfalls.',
};
