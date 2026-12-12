import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dockpinch'),
  version: 3,
  concept:
    'A rust-red fiddler crab of the escarpment sea port: a rounded crab carapace with a riveted copper skirt, long eye stalks, one small claw and one big pale rust-orange claw with a long flattened palm and long slim fingers; it grows into a heavy crab whose carapace is hammered hull plate and whose great claw becomes giant, held high and waved.',
  inspiration: [
    'fiddler crabs (a square carapace, long eye stalks, one small claw and one huge claw with a long, laterally flattened palm and long slim fingers, waved overhead)',
    'rusted riveted iron ship hulls, copper sheathing and dockside bollards',
    'barnacles crusted on harbour pilings',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the escarpment sea port below the terraces', 'harbour pilings and slipways'],
  plan: 'crustacean',
  motion: 'breathes and strikes with the big claw; Dockrivet waves it high and slams it down',
  typeLogic:
    'Metal: its rust-red shell plates are joined by riveted copper seams, like dock ironwork, and its big claw carries a riveted copper band; on Dockrivet the whole carapace is hammered hull plate with bolt heads. Water: a harbour crab that paddles with a flattened last leg.',
  palette: { base: '#A84A34', second: '#E39468', accent: '#D8963C', extra: '#4A2220' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'a rounded dome shell with a copper skirt, rows of round rivet heads and bolt heads',
    water: 'a flattened fin-like swimming paddle on the last leg',
  },
  hook: 'one big pale rust-orange fiddler claw, a flat slab palm with a riveted copper band and long slim fingers (giant and held high on Dockrivet)',
  anchors: [
    'rounded rust-red carapace with a riveted copper skirt',
    'long eye stalks above the shell front',
    'rust-red jointed legs with dark pointed tips, the last one a flattened swimming paddle; one small far claw',
  ],
  eyes: 'bead, two, on long stalks, dark',
  stages: [
    {
      formId: formId('dockpinch'),
      name: 'Dockpinch',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal', 'water'],
      change:
        'base: a small round-shelled fiddler crab with a riveted copper skirt, a little far claw and one big pale rust-orange claw held forward',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('dockclamp'),
      name: 'Dockclamp',
      stage: 2,
      from: formId('dockpinch'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'water'],
      change: 'A developing crest and the emerging markings of Dockrivet',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('dockrivet'),
      name: 'Dockrivet',
      stage: 3,
      from: formId('dockclamp'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'water'],
      change:
        'broader and heavier; the carapace becomes hammered hull plate with rows of rivets and bolt heads, and the big claw grows giant and is held straight up, waving',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the other crabs (Pebclaw low and grey, Fossipinch an ochre box crab, Marblenip a blue domed land crab, Nacrab an olive river-stone crab); Dockpinch is the only rust-red, long-stalked fiddler with one big flat-palmed claw.',
    'Archetypes avoided: a bright red crab with a white underside, a spiky crown and one huge red hammer claw (Dockpinch is a rust-brown fiddler, no spikes, and its giant claw is a pale rust-orange, laterally flattened fiddler claw with long slim fingers and an open gape, held upright, never a round hammer or club; no red-and-white scheme); a hermit crab in a borrowed shell; a robot crab. It stays a living crab: stalked eyes, jointed legs, no machinery.',
    'The plates and bolts grow from its own shell; nothing is bolted on.',
  ],
  nameNotes: 'Dock (harbour) + pinch; dock + rivet. Shared morpheme: "dock".',
  alternates: ['Quaypincer', 'Rivetclaw'],
  lore: 'Port wrights say a Dockrivet once held a torn hull closed with its claw until the tide went out.',
};
