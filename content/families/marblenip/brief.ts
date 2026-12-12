import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('marblenip'),
  version: 2,
  concept:
    'A high-domed blue land crab of the ruin palms that stands tall on its leg tips, with one oversized crushing claw of cream marbled stone; it grows into a heavier mossy crab whose crusher is carved like a stone block.',
  inspiration: [
    'blue land crabs: a tall, rounded cobalt carapace raised high on long legs, one much larger pale crusher claw',
    'veined blue-grey marble and the cut, carved blocks of the canopy step-pyramids',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['ruin palm groves on the forest floor', 'collapsed pyramid steps'],
  plan: 'crustacean',
  motion: 'breathes low on its legs; strikes with the crusher claw (Marbleclaw slams it down)',
  typeLogic:
    'Rock: its shell and claw are marbled stone plates with angular facets; it cracks palm nuts and ruin stone alike.',
  palette: {
    base: '#3F72B8',
    second: '#E8E0CE',
    accent: '#1F2A4A',
    extra: '#7FA6D8',
  },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'a stone-surfaced dome; a cream marble crusher with veins, cut like a stone block with step seams at stage 2',
  },
  hook: 'one oversize cream crushing claw of marbled stone, held forward from a high cobalt dome on tiptoe legs',
  anchors: [
    'high, rounded cobalt carapace raised on long legs',
    'one huge cream marble crusher claw (near side) and one small claw',
    'eyes on stalks; jointed legs with sharp navy tips',
  ],
  eyes: 'bead eyes on short stalks above the front of the carapace',
  stages: [
    {
      formId: formId('marblenip'),
      name: 'Marblenip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change:
        'base: a small blue land crab with a high domed carapace, standing tall on its leg tips, eye stalks and one oversize cream marbled crusher claw',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('marblejaw'),
      name: 'Marblefang',
      stage: 2,
      from: formId('marblenip'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change: 'A developing crest and the emerging markings of Marbleclaw',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('marbleclaw'),
      name: 'Marbleclaw',
      stage: 3,
      from: formId('marblejaw'),
      cls: 'l',
      scale: 1,
      types: ['rock'],
      change:
        'heavier and set lower; the crusher grows into a carved stone block with step-glyph seams held forward; the dome grows a stepped, mossy stone ridge',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: the other crabs (Pebclaw low and grey, Fossipinch a cream box crab, Nacrab olive, Dockpinch rust); keep this one the only cobalt crab, high-domed and tall on its legs, seen side-on.',
    'Archetypes avoided: a red river crab with two equal pincers; a hermit crab wearing a found shell or rock (no worn shell); a crab whose body is a boulder with a face; a giant one-clawed water crab with a hammer claw (this one is a blue land crab with a high dome on tiptoe legs).',
  ],
  nameNotes: 'Marble + nip (a small pinch); marble + claw. Both keep the marble stone idea.',
  alternates: ['Marblepinch', 'Slabclaw'],
  lore: 'Palm climbers hear a Marblenip before they see it: a crack, and another nut drops open for the ants.',
};
