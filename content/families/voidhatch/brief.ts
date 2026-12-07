// Catalog slot: fw-x2-06
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('voidhatch'),
  version: 1,
  concept:
    'An ancient trapdoor spider of the red-rock desert burrows: a stout plum spider with a digging rake on its jaws whose abdomen ends in a hard, ribbed lid of packed soil and stone that plugs its burrow; grown, its whole abdomen is plated in stone.',
  inspiration: [
    'trapdoor spiders whose blunt, disc-ended abdomen plugs the burrow (a living-fossil spider lineage)',
    'mud-brick and stone well lids of desert settlements',
    'red-rock desert pebble pavements',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds red-rock desert burrows', 'primordial caverns (shallow upper tunnels)'],
  plan: 'arachnid',
  motion:
    'breathe idle, crouched over its burrow; Voidhatch pounces out of the hole, Voidlidder slams down with its forelegs',
  typeLogic:
    'Terra: a burrower that digs with the rake on its jaws and carries a lid of soil and stone as part of its body. Dark: an ambush hunter that waits unseen in the dark of its hole, plum-black with amber night eyes.',
  palette: { base: '#6A3848', second: '#C8A27A', accent: '#F0A830', extra: '#2E1A22' },
  typeCueSlot: 'second',
  shapeCues: {
    terra:
      'a round sand-clay lid of soil and stone, pebble dapples, stone plates, a digging rake of spines on the jaws',
    dark: 'oxblood plum chitin, near-black fangs and belly, amber eyes glinting from shadow',
  },
  hook: 'the abdomen ends in a round, ribbed sand-clay lid dappled with pebbles, the plug of its burrow',
  anchors: [
    'stout oxblood plum body on eight tapering, jointed legs with bristle tufts with dark tarsal hooks',
    'bulbous jaws with a black fang and pale rake spines',
    'amber eyes on a raised eye mound',
  ],
  eyes: 'two amber bead eyes on a raised mound; Voidlidder narrows them under a heavy brow',
  stages: [
    {
      formId: formId('voidhatch'),
      name: 'Voidhatch',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra', 'dark'],
      change:
        'base: a stout spider, plump ribbed abdomen ending in a round flat sand-clay lid, bulbous jaws with a fang and rake spines, eight thick jointed legs',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('voidlidder'),
      name: 'Voidlidder',
      stage: 2,
      from: formId('voidhatch'),
      cls: 'l',
      scale: 1,
      types: ['terra', 'dark'],
      change:
        'grows big and heavy and rears its front up, front legs raised and larger fangs bared; the abdomen is now armoured in overlapping sand-clay stone plates that lead back to a broader lid',
      anatomy: ['legs', 'jaws', 'shell'],
      branchNote:
        'Suggested condition: level up while dug in (holding a burrow move) in the red-rock desert.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: other arachnids (legs arching over a raised abdomen); the blunt disc-ended abdomen and stout legs set this one apart.',
    'Archetypes avoided: a green and yellow striped spider with a horn and a face pattern on its back; a red and purple long-legged spider with a horn; a water spider with a bubble on its head.',
    'The lid is part of the abdomen (ribbed chitin and packed soil), never a separate object, and it has no face.',
  ],
  nameNotes: 'Void (the dark hole of the burrow) + hatch (a trapdoor); void + warden (it guards the hole).',
  alternates: ['Plughollow', 'Lidlurk', 'Burrowlid'],
  lore: 'Desert children tell a lucky stone from a Voidhatch by tapping it: the stone stays still, the Voidhatch backs down into the dark.',
};
