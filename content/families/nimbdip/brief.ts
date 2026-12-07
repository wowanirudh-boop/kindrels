import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nimbdip'),
  version: 2,
  concept:
    'A turquoise kingfisher whose stages are its hunting postures: a perched chick, a bill-first plunge, a hovering storm-crested adult with racket streamers, and a crouched bank-digger.',
  inspiration: [
    'river kingfishers: dagger bill, shaggy crest, spotted wing coverts, rufous belly, perch-hunting, plunge-diving and hovering over water',
    'paradise kingfishers: long racket-tipped central tail streamers',
    'bank-nesting kingfishers: short strong feet used to dig nest tunnels in river banks',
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
  motion:
    'quick bob on the perch (Nimbdip); hover in place (Nimbplunge, Nimbstorm); swoop attack (Nimbburrow breathes and slams its bill down)',
  typeLogic:
    'Air/water: a bird that plunges from the air into rivers. The final crest turns storm grey with cloud-white tips. The burrow branch digs its nest into a river bank, so its plumage takes on earth and it becomes Air/Terra.',
  palette: { base: '#1FA3B8', second: '#EE9A5C', accent: '#EAF0F2', extra: '#26303C' },
  typeCueSlot: 'base',
  shapeCues: {
    air: 'a dagger bill; wings swept back in the dive and raised high in the hover; racket streamer tail; a swept-back storm-grey crest with cloud-white tips',
    terra:
      'a low flat-bottomed crouch on huge digging feet, clay bands and a clay-caked crest, a short heavy wedge bill',
  },
  hook: 'the charcoal dagger bill, carried in a different hunting posture at every stage',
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
      change:
        'base: a small perched chick leaning forward to watch the water, big round head, the dagger bill held level, a small crest tuft, the short tail cocked up behind',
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
      change:
        'leaves the perch: a bill-first plunge, the body tipped almost vertical, the long bill pointing straight down, both wings folded back past the tail like a dart, the crest flattened back, feet tucked',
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
        'a large bird hovering over the water: body tilted forward, head looking down the bill, both wings raised high over the back; the crest sweeps back in storm-slate feathers with cloud-white tips (the bill darkens to the same slate); a broad tail fan with two long racket-tipped streamers trailing behind; feet tucked',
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
        'grounded and crouched low at a burrow mouth: a long stocky body close to the ground, huge heavy feet with long splayed toes and blunt claws, a clay-caked spiky crest, a short thick wedge bill angled down, earthen bands across the back, a short stubby tail',
      anatomy: ['beak', 'wings', 'legs'],
      branchNote:
        'Regional branch (catalog slot ca-rb-03): reached only in Canopy Ruins when Nimbplunge levels up after digging a nest burrow in a river-bank sinkhole.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other birds (Puffwick line uses a banded bill; the Orbwade ibis uses a curved gold bill); Nimbdip keeps a straight charcoal dagger bill and turquoise back.',
    'Archetypes avoided: a pelican-billed water bird; a fluffy cloud-winged songbird; a bird with an electric crest; a long-tailed bird of paradise (Nimbstorm keeps only two thin racket streamers).',
    'The storm crest is anatomy (long swept-back crest feathers), never a floating cloud, wig or hat.',
  ],
  nameNotes:
    'Catalog slot sh-3-28; form slots sh-3-28-a (Nimbdip), sh-3-28-b (Nimbplunge), sh-3-28-c (Nimbstorm), branch ca-rb-03 (Nimbburrow). Nimb (nimbus cloud) + dip; plunge; storm; burrow.',
  alternates: ['Nimbkit', 'Nimbdart'],
  lore: 'When a Nimbstorm hunts the river, fishers pull their boats in: rain follows its crest.',
};
