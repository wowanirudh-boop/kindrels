import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('clackpip'),
  version: 1,
  concept:
    'A snapping shrimp of the delta reefs whose one oversized steel claw snaps shut so hard that the bubble it fires bursts into a star-flash.',
  inspiration: [
    'snapping (pistol) shrimp and its cavitation snap that flashes light',
    'bevelled, riveted steel plate and star charts with dot clusters',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 4,
    regions: ['tidewater', 'terrace', 'starwell', 'fjord'],
  },
  habitats: ['oyster reefs under the stilt towns', 'tidal pools of the flats at night', 'coral shelves'],
  plan: 'crustacean',
  motion:
    'breathe idle with antennae sway; strike attack: the great claw snaps open and shut and a star-flash bursts at its tip',
  typeLogic:
    'Metal: the steel-blue armour, ring-banded wrist and bevelled claw plates. Astra: the pale star dots on the carapace and the star-flash its snap makes. Clackfist trades the star for a boxer stance (Fighting) and the swimming fins of a reef shrimp (Water).',
  palette: { base: '#5B7DAA', second: '#E2E9F2', accent: '#FFE69A', extra: '#2F2F72' },
  typeCueSlot: 'base',
  shapeCues: {
    metal: 'straight-edged bevelled claw plates, indigo ring bands at the wrist, rivets',
    astra: 'a dot cluster of pale stars on the carapace and a star burst at the claw tip',
    fighting: 'two equal, blocky club claws raised in a boxer guard; trapezoid knuckle plates',
  },
  hook: 'one oversized steel snapping claw with a star-flash at its tip (two raised fists on Clackfist)',
  anchors: [
    'steel-blue segmented shrimp body ending in a fanned tail',
    'long jointed antennae swept back over the head',
    'pale star dots on the carapace',
  ],
  eyes: 'round, two, set under a small orbital hood at the front of the carapace; indigo irises',
  stages: [
    {
      formId: formId('clackpip'),
      name: 'Clackpip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['metal', 'astra'],
      change: 'base: a round chibi shrimp with a curled tail and a claw as big as its head',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('clackstar'),
      name: 'Clackstar',
      stage: 2,
      from: formId('clackpip'),
      cls: 's',
      scale: 1,
      types: ['metal', 'astra'],
      change: 'a longer, level body; the claw grows indigo ring bands at the wrist',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('clacknova'),
      name: 'Clacknova',
      stage: 3,
      from: formId('clackstar'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'astra'],
      change:
        'rears up on its walking legs; the great claw is held high, riveted along its bevels, and its star-flash becomes an eight-point burst',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('clackfist'),
      name: 'Clackfist',
      stage: 3,
      from: formId('clackstar'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'water'],
      change:
        'the small claw grows to match the great one: two blocky fists raised in a boxer guard; the tail fan and swimmerets widen into rayed fins',
      anatomy: ['claws', 'legs', 'shell', 'tail', 'fins'],
      branchNote:
        'Branch form: a Clackstar that evolves while living on the warm Tidewater reef below the tidal lighthouse, where reef shrimp spar for burrows.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other crustaceans and armoured arthropods; keep the single giant claw with a star tip as the only hook, never two equal claws except on the branch.',
    'Archetypes avoided: a crab with one giant claw held like a cannon; a mantis shrimp boxer in rainbow colours; a lobster with twin pincers.',
    'The claw stays organic: a palm, a movable finger and a fixed finger with a seam, never a barrel or a muzzle.',
  ],
  nameNotes:
    'Clack (the snap) + pip (small); Clackstar adds the star-flash; nova for the burst; fist for the boxer branch.',
  alternates: ['Snapstar', 'Pistrel'],
  lore: 'Fishers in the stilt towns time their nets by the star-flashes that crackle across the reef after dark.',
};
