// Catalog slot: ic-x3-05 (forms ic-x3-05-a, ic-x3-05-b, ic-x3-05-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('shoalgill'),
  version: 2,
  concept:
    "A canal sturgeon that noses through the silt under the capital's lock gates; the bony scutes along its back and flanks stand in rows like the rivets of the canal walls, and each stage grows longer and more armoured until Sterngill, a giant armoured with rows of broad bony plates like a barge hull.",
  inspiration: [
    'sturgeons: rows of bony scutes, a shovel snout with barbels and a shark-like upper tail lobe',
    'riveted iron canal walls, lock gates and barge hulls',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['the capital canals and lock basins', 'silty river mouths on the port coast'],
  plan: 'swimmer',
  motion: 'slow swim in place with the long tail lobe sweeping; lunge attack',
  typeLogic:
    'Water: a bottom-feeding canal fish, all fins and long curves, in canal teal with a cream belly. The bronze scutes are its natural armour, not metal.',
  palette: { base: '#2F7F8A', second: '#F0E4C4', accent: '#C2843A' },
  typeCueSlot: 'base',
  shapeCues: {
    water:
      'a long curved body with a sweeping upper tail lobe, rayed pectoral, dorsal and anal fins, in teal',
  },
  hook: 'rows of bronze bony scutes along the back (and, later, the flanks), like rivet rows',
  anchors: [
    'a long pointed shovel snout with fine barbels hanging beneath',
    'the up-swept upper tail lobe',
    'keen eyes with bronze irises',
  ],
  eyes: 'keen, one small eye on the side of the head behind the snout (side view), with a bronze iris; no brows',
  stages: [
    {
      formId: formId('shoalgill'),
      name: 'Shoalgill',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water'],
      change:
        'base: a stubby, round-bellied fry level in the water, with a short up-tipped snout, paddle-like pectoral fins held out, fine barbels and one row of keeled scutes along the back',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
    {
      formId: formId('sluicegill'),
      name: 'Sluicegill',
      stage: 2,
      from: formId('shoalgill'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'grows long and lean and dives nose-down to the silt: a long shovel snout trailing long barbels, the tail lobe high behind, the pectoral fins swept back like glider wings, and a second row of rivet scutes along the flank',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
    {
      formId: formId('sterngill'),
      name: 'Sterngill',
      stage: 3,
      from: formId('sluicegill'),
      cls: 'xl',
      scale: 1,
      types: ['water'],
      change:
        'a hump-backed giant rising nose-up like a barge bow: the flank row broadens into bony plates, a belly row appears, the back scutes grow tall, broad keel-like pectoral fins spread down and the tube mouth hangs pushed out to feed',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Narwee/Spirewhal (round whales, no scutes); the plain serpents (Sandsift) — Shoalgill is a finned fish with a shovel snout, barbels and scute rows, never a plain tube.',
    'Archetypes avoided: a shark (no tall triangular dorsal; the dorsal sits far back and the snout is a flat shovel); a mechanical fish with rivets (the scutes are bony, bronze-coloured anatomy).',
  ],
  nameNotes:
    'Shoal (shallow water, and a school of fish) + gill; sluice + gill; stern (a ship\'s stern, and stern armour) + gill. The shared "-gill" ties the line.',
  alternates: ['Scutegill', 'Lockfin'],
  lore: 'Lock keepers count the scutes of the Shoalgill they pass; a Sterngill with a full row is older than the canal.',
};
