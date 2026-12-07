import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nimbdip'),
  version: 1,
  concept:
    'A turquoise kingfisher with a dagger bill and a shaggy crest that grows into long swept-back storm-grey feathers.',
  inspiration: [
    'river kingfishers: dagger bill, shaggy crest, spotted wing coverts, rufous belly, plunge-diving',
    'cumulonimbus storm clouds building over a river gorge',
  ],
  catalog: {
    kind: 'shared',
    home: 'canopy',
    tier: 4,
    regions: ['tidewater', 'canopy', 'sky-shelf', 'iron-capital'],
  },
  habitats: [
    'river caves and sinkholes under the canopy',
    'mangrove river mouth',
    'vine-choked aqueduct',
    'tidal creeks (tidewater)',
    'cloud-gorge cliffs (sky-shelf)',
    'canal locks and mill races (iron-capital)',
  ],
  plan: 'avian',
  motion: 'quick bob; swoop attack (Nimbburrow slams its bill down)',
  typeLogic:
    'Air/water: a bird that plunges from the air into rivers. The final crest turns storm grey with cloud-white tips. The burrow branch digs its nest into a river bank, so its plumage takes on earth and it becomes Air/Terra.',
  palette: { base: '#1FA3B8', second: '#EE9A5C', accent: '#EAF0F2', extra: '#26303C' },
  typeCueSlot: 'base',
  shapeCues: {
    air: 'a swept dagger bill and raked crest; swept crescent wing and streamer tail; a long swept-back storm-grey crest with cloud-white tips',
    terra: 'a flat-bottomed heavy body with clay bands, a heavy wedge bill',
  },
  hook: 'the long charcoal dagger bill with the shaggy crest behind it',
  anchors: [
    'turquoise back with white-spotted wing coverts',
    'rufous-cream belly and a rufous ear stripe from the bill base under the eye to the nape',
    'white throat under the bill',
  ],
  eyes: 'round (stage 1), keen later, stern on the burrow branch; dark irises; a gape seam along the bill',
  stages: [
    {
      formId: formId('nimbdip'),
      name: 'Nimbdip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['air', 'water'],
      change: 'base: a round big-headed chick with a short dagger bill and a small shaggy crest',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('nimbplunge'),
      name: 'Nimbplunge',
      stage: 2,
      from: formId('nimbdip'),
      cls: 's',
      scale: 1,
      types: ['air', 'water'],
      change: 'sleeker, leaning forward to dive; a longer bill and crest; adds a half-raised wing',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('nimbstorm'),
      name: 'Nimbstorm',
      stage: 3,
      from: formId('nimbplunge'),
      cls: 'm',
      scale: 1,
      types: ['air', 'water'],
      change:
        'stands tall; the crest sweeps back in long storm-slate feathers with cloud-white tips and a darker underside (the bill darkens to the same slate); adds two long streamer tail feathers with pale racket tips',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('nimbburrow'),
      name: 'Nimbburrow',
      stage: 3,
      from: formId('nimbplunge'),
      cls: 'm',
      scale: 1,
      types: ['air', 'terra'],
      change:
        'a stocky bank-digger: a heavy deep wedge bill angled down, clay-coloured crest and earthen bands across the back',
      anatomy: ['beak', 'wings', 'legs'],
      branchNote:
        'Regional branch (catalog slot ca-rb-03): reached only in Canopy Ruins when Nimbplunge levels up after digging a nest burrow in a river-bank sinkhole.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other birds (Puffwick line uses a banded bill; the Orbwade ibis uses a curved gold bill); Nimbdip keeps a straight charcoal dagger bill and turquoise back.',
    'Archetypes avoided: a pelican-billed water bird; a fluffy cloud-winged songbird; a bird with an electric crest.',
    'The storm crest is anatomy (long swept-back crest feathers), never a floating cloud, wig or hat.',
  ],
  nameNotes:
    'Catalog slot sh-3-28; form slots sh-3-28-a (Nimbdip), sh-3-28-b (Nimbplunge), sh-3-28-c (Nimbstorm), branch ca-rb-03 (Nimbburrow). Nimb (nimbus cloud) + dip; plunge; storm; burrow.',
  alternates: ['Nimbkit', 'Nimbdart'],
  lore: 'When a Nimbstorm hunts the river, fishers pull their boats in: rain follows its crest.',
};
