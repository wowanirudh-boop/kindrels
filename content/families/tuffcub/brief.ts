import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tuffcub'),
  version: 1,
  concept:
    'A quarry badger-bear that digs through soft volcanic tuff; the tuff it packs into its fur sets and grows out of the hide as strata plates along its spine, larger and more numerous each stage.',
  inspiration: [
    'the honey badger and the brown bear: striped face mask, thick digging forepaws, a shoulder hump',
    'quarried tuff blocks and layered strata in a cut stone face',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 3,
    regions: ['terrace', 'iron-capital', 'first-wilds'],
  },
  habitats: ['Iron Capital quarries and cuttings', 'Terrace dry-stone walls', 'First Wilds scree slopes'],
  plan: 'heavy',
  motion: 'breathe idle with a slow shoulder roll; slam attack (it rams with its plated shoulders)',
  typeLogic:
    'Rock: a burrower whose packed stone sets on its back; the angular strata plates in rust and cream tuff carry the Rock cue.',
  palette: { base: '#A3927E', second: '#E9E0CC', accent: '#C26A3A', extra: '#4A4540' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'angular stone plates with strata seams growing out of the fur along the spine, a crag over the hump',
  },
  hook: 'strata plates of cream and rust tuff growing out of the fur along its spine, rooted in fur tufts; three, then five, then a crag of six',
  anchors: [
    'striped face mask: a dark band through the eyes under a cream crown stripe',
    'thick dark forepaws with cream digging claws',
    'grey-tan fur with a cream belly',
  ],
  eyes: 'round and bright on the cub, stern on the later stages; amber-rust irises inside the dark mask band',
  stages: [
    {
      formId: formId('tuffcub'),
      name: 'Tuffcub',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change:
        'base: a round cub with a big masked head, stubby clawed paws and three small plates along the spine',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('tuffdigger'),
      name: 'Tuffdigger',
      stage: 2,
      from: formId('tuffcub'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change:
        'long and low in a digging stance, head down; adds long digging claws thrust forward on one forepaw; five taller plates',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('tuffgrizzle'),
      name: 'Tuffgrizzle',
      stage: 3,
      from: formId('tuffdigger'),
      cls: 'l',
      scale: 1,
      types: ['rock'],
      change:
        'a massive high-shouldered bear; adds a neck ruff; the plates become a crag of six over the hump',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Slateling line (stepped slate ridge on a woolly back); keep these plates as shards growing from the hide along the spine, never a staircase or a stack, and the body furred and masked, not woolly.',
    'Archetypes avoided: a rock-armoured ground beast with a horn; a plain brown bear cub; a mole with drill claws.',
  ],
  nameNotes: 'Tuff (volcanic stone) + cub; dig + -er; grizzle (grizzled fur, grizzly). Shared sound: "Tuff".',
  alternates: ['Tuffbadge', 'Tuffhump'],
  lore: 'Quarry crews leave cut-offs at the pit mouth; a Tuffgrizzle that takes them lets the crew work in peace.',
};
