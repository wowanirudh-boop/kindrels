// Catalog slot: ic-x2-06 (forms ic-x2-06-a, ic-x2-06-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sablepinch'),
  version: 2,
  concept:
    'A bunker pseudoscorpion: a flat gunmetal teardrop body with no tail, eight short legs and two very long pincer arms held out in front; grown, it plates its rim with riveted shell and raises both pincers wide in a guard.',
  inspiration: [
    'pseudoscorpions: tiny tailless arachnids with a flat oval body and long pedipalps ending in swollen pincers',
    'riveted bunker plate, blast doors and the steel grabs of salvage cranes',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['the old bunkers', 'metro service tunnels'],
  plan: 'arachnid',
  motion: 'tense breathe idle with the pincers twitching; pounce attack (Sabletrap slams both pincers down)',
  typeLogic:
    'Metal for its gunmetal shell, steel fingers and riveted rim plates; Dark for a hunter of unlit bunkers that waits with its pincers open in the dark.',
  palette: { base: '#5B6A7C', second: '#C8D1DC', accent: '#B8283E', extra: '#343D4A' },
  typeCueSlot: 'base',
  shapeCues: {
    metal: 'gunmetal plated shell, pale steel pincer fingers, riveted rim plates at stage 2',
    dark: 'crimson-tipped pincers held open in a guard, dark plate seams',
  },
  hook: 'two very long pincer arms held forward, swollen hands with pale steel fingers tipped crimson',
  anchors: [
    'a flat teardrop gunmetal body with plate seams and no tail',
    'two very long pincer arms with swollen hands and pale steel fingers',
    'crimson finger tips',
    'eight short legs with steel bands',
  ],
  eyes: 'bead, two on the front of the small carapace, just behind the pincer shoulders',
  stages: [
    {
      formId: formId('sablepinch'),
      name: 'Sablepinch',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal', 'dark'],
      change: 'base: small and low, walking on eight short legs with both long pincers held forward and up',
      anatomy: ['legs', 'claws'],
    },
    {
      formId: formId('sabletrap'),
      name: 'Sabletrap',
      stage: 2,
      from: formId('sablepinch'),
      cls: 'l',
      scale: 1,
      types: ['metal', 'dark'],
      change:
        'big and plated: riveted rim plates scallop the body edge, and both pincers are raised high and opened wide in a guard (posture change)',
      anatomy: ['legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the scorpion line has a tail with a sting; this one has no tail at all, a flat teardrop body and much longer, thinner pincer arms.',
    'Archetypes avoided: a red crab with big claws; a beetle with mandibles. Keep the arms long and thin with swollen hands.',
    'The rim plates are grown shell, never armour or a carried shield.',
  ],
  nameNotes:
    'Sable (dark) + spin; sable + trap (the open pincer guard is the trap). "-spin" fits a pseudoscorpion only loosely (it spins silk only for its moulting nest); kept per the no-rename rule.',
  alternates: ['Rebarachne', 'Crescentrap'],
  lore: 'Bunker guards learned that two crimson points in the dark mean a Sabletrap with its pincers open; they walk the long way round.',
};
