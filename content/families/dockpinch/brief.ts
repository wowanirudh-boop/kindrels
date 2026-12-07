import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dockpinch'),
  version: 1,
  concept:
    'A harbour crab of the escarpment sea port with a steel-blue shell joined by riveted copper seams and one oversized crushing claw; it grows into a heavy crab whose carapace is hammered plate like a ship hull.',
  inspiration: [
    'shore and fiddler crabs (one oversized crusher claw, eyes on stalks, swimming paddles on the last legs)',
    'riveted iron ship hulls, copper sheathing and dockside bollards',
    'barnacles crusted on harbour pilings',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the escarpment sea port below the terraces', 'harbour pilings and slipways'],
  plan: 'crustacean',
  motion: 'breathes and strikes with the big claw; Dockrivet slams it down',
  typeLogic:
    'Metal: its shell plates are joined by riveted copper seams, like dock ironwork; on Dockrivet the whole carapace is hammered hull plate with bolt heads. Water: a harbour crab that swims with flattened paddle legs.',
  palette: { base: '#5C8FA8', second: '#2E4A5C', accent: '#C47A44', extra: '#DCE6EA' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'straight bevelled shell edges, copper seam bands, rows of round rivet heads and bolt rings',
    water: 'flattened fin-like swimming paddles on the last legs and a hull-curved shell',
  },
  hook: 'one oversized crushing claw with a copper-banded palm',
  anchors: [
    'steel-blue bevelled carapace with a riveted copper seam',
    'eyes on short stalks above the shell front',
    'dark navy jointed legs with pointed tips, the last pair a flattened swimming paddle',
  ],
  eyes: 'bead, two, on short stalks, dark',
  stages: [
    {
      formId: formId('dockpinch'),
      name: 'Dockpinch',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal', 'water'],
      change: 'base: a small crab with one riveted seam, a little far claw and one big crushing claw raised',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('dockrivet'),
      name: 'Dockrivet',
      stage: 2,
      from: formId('dockpinch'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'water'],
      change:
        'heavy and tall; the carapace becomes hammered hull plate with rows of rivets, and barnacle-like bolt heads stand on its back',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other crustaceans and shelled forms; keep the steel-blue hull plating and copper seams.',
    'Archetypes avoided: a red river crab with one giant claw; a hermit crab in a borrowed shell; a robot crab. It stays a living crab: stalked eyes, jointed legs, mouthparts, no machinery.',
    'The plates and bolts grow from its own shell; nothing is bolted on.',
  ],
  nameNotes: 'Dock (harbour) + pinch; dock + rivet. Shared morpheme: "dock".',
  alternates: ['Quaypincer', 'Rivetclaw'],
  lore: 'Port wrights say a Dockrivet once held a torn hull closed with its claw until the tide went out.',
};
