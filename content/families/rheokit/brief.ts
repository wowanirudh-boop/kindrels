// Catalog slot: sh-3-43 (sh-3-43-a, sh-3-43-b, sh-3-43-c, sk-rb-03)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rheokit'),
  version: 2,
  concept:
    'A gliding dragon lizard of the gondola masts: no shoulder wings, but copper rib-fans (skin membranes held out on its own long ribs) that fold flat along its flanks and open to glide from mast to mast. A copper rod spike on the snout calls lightning down, and a throat dewlap flag flicks out and sparks. A forge-hearted branch crouches by the foundry furnaces, its rib-fans glowing like hot grilles.',
  inspiration: [
    'flying dragon lizards that glide on rib-supported skin flaps and signal with a throat flag',
    'lightning rods and copper earthing wire on masts, and cyan-white electric arcs',
    'a blacksmith forge grille glowing between its iron bars (branch)',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 6,
    regions: ['tidewater', 'starwell', 'fjord', 'canopy', 'sky-shelf', 'first-wilds'],
  },
  habitats: ['storm ledges above the gondola masts', 'thundercloud islands', 'sea cliffs in storm season'],
  plan: 'drake',
  motion: 'breathe idle (the glider hovers); swoop attack (Rheoblaze lunges)',
  typeLogic:
    'Dragon: a long-bodied lizard drake with a pointed wedge head, whip tail and rib-fans in place of wings. Electric: a copper rod spike on the snout, copper rib-fans and dewlap carrying cyan-white charge veins, sparks at the dewlap tip and fan edges. The fire branch turns the hide to soot and the fans into glowing forge grilles: ember membrane between thick dark rib bars.',
  palette: { base: '#3D7A72', second: '#C7773F', accent: '#C9F7FF', extra: '#D4D6CD' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric:
      'a copper rod spike on the snout, cyan-white charge veins along the fan edges, sparks at the dewlap tip',
    dragon:
      'a long lizard body with a pointed wedge head, a long whip tail and rib-supported flank fans instead of wings',
    fire: 'soot-black hide, rib-fans that glow ember orange between thick dark rib bars like a forge grille (branch)',
  },
  hook: 'copper rib-fans that fold along the flanks and open to glide, with a sparking throat dewlap flag',
  anchors: [
    'verdigris-teal hide with a pale stone-grey belly',
    'copper rib-fans on the flanks, veined with cyan-white charge',
    'one short copper rod spike on the snout and a copper dewlap flag under the jaw',
  ],
  eyes: 'round with cyan-white irises on the hatchling, slit on the glider, keen on Rheostorm; Rheoblaze has stern hot-yellow eyes',
  stages: [
    {
      formId: formId('rheokit'),
      name: 'Rheokit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'dragon'],
      change:
        'base: a hatchling clinging head-up to a copper-clad mast stub with long-toed climbing feet, its rib-fans folded along its flanks, a small dewlap flag sparking under its chin and its whip tail curled at the foot of the mast',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('rheowyrm'),
      name: 'Rheowyrm',
      stage: 2,
      from: formId('rheokit'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'dragon'],
      change:
        'glides level in mid-air with both rib-fans spread wide, legs splayed and the whip tail curled up behind; cyan-white charge veins run along the fan edges and the dewlap flag trails a spark',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('rheostorm'),
      name: 'Rheostorm',
      stage: 3,
      from: formId('rheowyrm'),
      cls: 'l',
      scale: 1,
      types: ['electric', 'dragon'],
      change:
        'rears up on its hind legs and tail with both rib-fans raised behind it, crackling with sparks; the dewlap flag flares long down its chest and the copper snout spike calls lightning',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('rheoblaze'),
      name: 'Rheoblaze',
      stage: 3,
      from: formId('rheowyrm'),
      cls: 'l',
      scale: 1,
      types: ['fire'],
      change:
        'branch: crouches low and wide by the furnace, heavy and soot-black; one rib-fan arches over its back and the other hangs along its flank, both glowing ember orange between thick dark rib bars like a forge grille',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
      branchNote:
        'Suggested condition: evolves after a battle won beside the gondola foundry furnaces on Sky Shelf.',
    },
  ],
  lookAlikeWatch: [
    'Danger list: a small purple winged quadruped dragon hero with a gold belly and swept-back horns. None of that here: no shoulder wings, no horn pair, no purple or gold; a verdigris-teal lizard glider with copper rib-fans on its flanks, a single snout spike and a throat flag.',
    'Danger list: an orange dragon with a flame on its tail, and a blue electric dragon with a mane. No tail flame, no mane; the fire branch glows in its rib grilles only.',
    'In-catalog watch: another family is a sage-green rib-winged lizard with a big round yellow dewlap and upright sails. Keep this line apart: copper and verdigris colours, a narrow pennant dewlap (never a round fan), fans spread sideways in a glide or raised behind, a mast-clinging hatchling and a snout spike.',
    'Archetypes avoided: a bat-winged dragon; a lightning wolf; a dragon carrying a battery; a sail-backed reptile (the branch fan arches as a grille hood, not a fixed sail).',
  ],
  nameNotes:
    'Rheo (flow, as in rheostat) + kit; rheo + wyrm; rheo + storm; rheo + blaze. Shared "rheo" root; still fits an electric current glider.',
  alternates: ['Rheoling', 'Rheoglide'],
  lore: 'Gondola masts on the stormy side of Sky Shelf carry copper rods so that Rheowyrms glide from mast to mast during storms; crews say a mast with a hatchling clinging to it will not be struck twice.',
};
