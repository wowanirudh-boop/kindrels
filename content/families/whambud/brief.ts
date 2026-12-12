// Catalog slot: fw-x2-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('whambud'),
  version: 2,
  concept:
    'A helmeted hornbill of the ancient grassland that settles every argument by ramming: males charge each other in mid-air and crash their solid ivory casques together. A dark chick with a stubby casque nub grows into a great hornbill that dives head-down behind a solid block casque.',
  inspiration: [
    'helmeted hornbills, whose casque is solid ivory-like keratin and whose males ram each other in flight',
    'rutting rams and musk oxen crashing heads',
    'a battering ram and a boxer leading with the head',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds ancient grassland', 'First Wilds fossil cliffs (foot of the cliffs)'],
  plan: 'avian',
  motion:
    'Whambud bobs on short legs and lunges bill first; Whamdome hovers on raised wings and slams down in a head-first ramming dive',
  typeLogic:
    'Fighting: it fights with its whole body behind one blow of its casque. The shape cue is the heavy block casque on the bill, aimed like a ram; the colour cue is the bare red throat and the red crown of the casque.',
  palette: { base: '#3B2F2B', second: '#F2EDE2', accent: '#C9412F', extra: '#E6C48A' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting:
      'a solid squared block casque on a heavy bill, the head driven forward and down in a charge, wings raised for the dive',
  },
  hook: 'a solid block casque of polished ivory with a red crown, set on a heavy bill and used as a battering ram',
  anchors: [
    'dark brown-black plumage with a white belly and white wing edges',
    'a heavy down-curved ivory bill with a casque on top: a stubby nub on the chick, a solid squared block with a red crown on the adult',
    'a bare, wrinkled red throat',
    'a white tail with black bands; the adult has two very long central tail feathers',
  ],
  eyes: 'round and large on the chick, stern on the adult; set just behind the casque',
  stages: [
    {
      formId: formId('whambud'),
      name: 'Whambud',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting'],
      change:
        'base: a plump dark chick standing on short legs, wings folded, with a heavy ivory bill, a bare stubby casque nub and a bare wrinkled red throat',
      anatomy: ['beak', 'wings', 'legs', 'tail', 'claws'],
    },
    {
      formId: formId('whamstem'),
      name: 'Whamstem',
      stage: 2,
      from: formId('whambud'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change: 'A developing crest and the emerging markings of Whamdome',
      anatomy: ['beak', 'wings', 'legs', 'tail', 'claws'],
    },
    {
      formId: formId('whamdome'),
      name: 'Whamdome',
      stage: 3,
      from: formId('whamstem'),
      cls: 'l',
      scale: 1,
      types: ['fighting'],
      change:
        'takes wing as a great hornbill in a head-down ramming charge, wings raised high, two very long banded tail feathers streaming behind; the casque grows into a solid block with a red crown (the one new feature)',
      anatomy: ['beak', 'wings', 'legs', 'tail', 'claws'],
      branchNote: 'Suggested condition: level up after winning battles with physical moves.',
    },
  ],
  lookAlikeWatch: [
    'Must not read as a head-butting dome-skulled dinosaur: it is a bird with feathers, wings and a bill; the casque is a squared block on the bill, never a rounded skull cap.',
    'Roster: the other big-billed birds (the pelican line, the lighthouse-beaked puffin line) have pouches or striped beaks; Whamdome is dark with a solid ivory block casque and a long banded tail.',
    'Archetypes avoided: a round pink head-banger with a helmet; a toucan with a rainbow bill; a woodpecker drilling with its beak.',
  ],
  nameNotes: 'Wham + bud (a young one); wham + dome (the solid casque). Shared "Wham" prefix.',
  alternates: ['Thudlet', 'Cascrash'],
  lore: 'Whamdomes ram each other above the grassland at dawn; the crack carries to the fossil cliffs, where shed casques lie among the old bones.',
};
