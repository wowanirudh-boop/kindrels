import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tuffcub'),
  version: 1,
  concept:
    'A quarry badger-bear that digs through soft volcanic tuff; the stone it packs onto its back sets into stacked slabs with strata seams, one more slab each stage.',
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
  motion: 'breathe idle with a slow shoulder roll; slam attack (it drops its slab stack onto the foe)',
  typeLogic:
    'Rock: a burrower whose packed stone sets on its back; the angular slabs in rust and cream tuff carry the Rock cue.',
  palette: { base: '#A3927E', second: '#E9E0CC', accent: '#C26A3A', extra: '#4A4540' },
  typeCueSlot: 'accent',
  shapeCues: { rock: 'stacked angular stone slabs with strata seams, blunt trapezoid body' },
  hook: 'a stack of tuff slabs with strata seams on its back, one more slab each stage',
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
      change: 'base: a round cub with a big masked head, stubby clawed paws and two slabs',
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
      change: 'a longer digging body, head low; adds long raised digging claws on one forepaw; three slabs',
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
      change: 'a massive shoulder hump with a grizzled cream-tipped ruff; four slabs stand as a cairn',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Shagling line (stepped slate ridge on a woolly back); keep these slabs loose and stacked like a cairn, not a staircase, and the body furred and masked, not woolly.',
    'Archetypes avoided: a rock-armoured ground beast with a horn; a plain brown bear cub; a mole with drill claws.',
  ],
  nameNotes: 'Tuff (volcanic stone) + cub; dig + -er; grizzle (grizzled fur, grizzly). Shared sound: "Tuff".',
  alternates: ['Tuffbadge', 'Tuffhump'],
  lore: 'Quarry crews leave cut-offs at the pit mouth; a Tuffgrizzle that takes them lets the crew work in peace.',
};
