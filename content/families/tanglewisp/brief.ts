import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tanglewisp'),
  version: 1,
  concept:
    'A haunted jellyfish that drifts through the flooded metro tunnels, its trailing arms crackling with stray charge from the old rails.',
  inspiration: [
    'moon jellyfish and sea nettles: a bell with radial canals, a frilled margin, ruffled oral arms and long trailing tentacles',
    'siphonophores and their strings of stinging cells',
    'sparks arcing from a flooded third rail',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 3,
    regions: ['tidewater', 'canopy', 'iron-capital'],
  },
  habitats: ['flooded metro tunnels', 'tidal sea caves', 'still canopy pools after storms'],
  plan: 'tentacled',
  motion: 'all hover with a slow pulse of the bell; strike attack (a lash of the trailing tentacles)',
  typeLogic:
    'Electric: the tentacles carry zigzag sparks of yellow charge. Ghost: a pale see-through drifter whose tentacles taper into wisps, with no feet; it haunts the dark tunnels. Tanglemurk loses the light of the tunnels and turns Dark: a deep bell, hooked arms and a lure.',
  palette: {
    base: '#97DCCF (Tanglemurk #1E3E44)',
    second: '#F2FFF9 (Tanglemurk #9EE2D6)',
    accent: '#F5E04A',
    extra: '#4B5D8A',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'zigzag spark bolts crackling along the trailing tentacles',
    ghost: 'tentacles tapering into wisps; it floats with no feet',
    dark: 'hooked crescent arm tips and a hooked lure stalk',
  },
  hook: 'long trailing tentacles crackling with zigzag yellow sparks',
  anchors: [
    'a frilled bell with radial canals and a pale horseshoe pattern',
    'ruffled oral arms hanging from the middle',
    'two calm eyes on the lower front of the bell',
  ],
  eyes: 'oval, two, low on the front of the bell; Tanglemurk has slit eyes; no mouth shown (the oral arms are the mouth)',
  stages: [
    {
      formId: formId('tanglewisp'),
      name: 'Tanglewisp',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'ghost'],
      change: 'base: a small tall bell over two oral arms and four trailing tentacles, two of them sparking',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('tangleflare'),
      name: 'Tangleflare',
      stage: 2,
      from: formId('tanglewisp'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'ghost'],
      change: 'A developing crest and the emerging markings of Tanglevolt',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('tanglevolt'),
      name: 'Tanglevolt',
      stage: 3,
      from: formId('tangleflare'),
      cls: 'l',
      scale: 1,
      types: ['electric', 'ghost'],
      change:
        'a wide flat bell over a frilled skirt; long arms streaming sideways in a current; adds arcs of spark current linking arm to arm',
      anatomy: ['tentacles', 'noLegs', 'floating'],
      branchNote: 'Suggested condition: levels up anywhere outside the Iron Capital deep bunkers.',
    },
    {
      formId: formId('tanglemurk'),
      name: 'Tanglemurk',
      stage: 3,
      from: formId('tangleflare'),
      cls: 'l',
      scale: 1,
      types: ['dark'],
      change:
        'Iron Capital regional branch: a deep teal-black hooded bell, arms ending in hooks that curl forward; adds a glowing lure on a stalk',
      anatomy: ['tentacles', 'noLegs', 'floating', 'claws'],
      branchNote:
        'Regional branch (slot ic-rb-05): levels up in the Iron Capital deep bunkers, away from light.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other floaters and tentacled forms; the sparking tentacles and the frilled bell with eyes are its read.',
    'Archetypes avoided: a blue jellyfish with red gems on its head; a ghostly white jellyfish with a crown; a floating balloon ghost with string arms.',
    'No gems, orbs or crown on the bell; the sparks live on the arms.',
  ],
  nameNotes:
    'Tangle (tentacles) + wisp (a ghost light); tangle + volt; tangle + murk. Shared "Tangle-" root.',
  alternates: ['Tanglewick', 'Tanglegloom'],
  lore: 'Night crews in the flooded lines say a tunnel lights itself when a Tanglewisp drifts through.',
};
