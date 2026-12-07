// Catalog slot: ic-x2-02 (forms ic-x2-02-a, ic-x2-02-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('shockprawn'),
  version: 1,
  concept:
    "A dock mantis shrimp that rears up on its tail and walking legs and keeps its raptorial clubs folded like a boxer's guard; each strike lands so fast it sparks, and Smashprawn, a heavyweight, can crack a mooring chain.",
  inspiration: [
    'mantis shrimps: stalked eyes, antennal scales, a segmented body, a tail fan and folded raptorial clubs that strike fast enough to make light',
    'boxers holding a guard, and arc sparks off dockside welding',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['harbour dock pilings on the port coast', 'the warm outflow channels below the foundries'],
  plan: 'crustacean',
  motion: 'bouncing breathe idle with the clubs in guard; strike attack (a lightning-fast club punch)',
  typeLogic:
    'Fighting: two big folded fists held in a guard, a reared boxer stance. Electric: yellow zigzag ridges on the clubs and antennal scales, and a spark where each club strikes.',
  palette: { base: '#E07A3A', second: '#2E8C8A', accent: '#FFE14A', extra: '#FBEBD0' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting: 'huge rounded club fists with the dactyl curled round them like fingers, held up in a guard',
    electric:
      'yellow zigzag ridges on the clubs and antennal scales, a four-point spark at the striking face',
  },
  hook: 'folded raptorial club fists with yellow zigzag ridges that spark on impact',
  anchors: [
    'big teal compound eyes on stalks',
    'teal antennal scales with zigzag edges',
    'a segmented orange body ending in a teal tail fan',
  ],
  eyes: 'compound, large, on short stalks above the head, with teal irises; no brows',
  stages: [
    {
      formId: formId('shockprawn'),
      name: 'Shockprawn',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting', 'electric'],
      change: 'base: a reared mantis shrimp with its clubs folded in a guard, one spark at the near club',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('smashprawn'),
      name: 'Smashprawn',
      stage: 2,
      from: formId('shockprawn'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'electric'],
      change:
        'stands near upright as a heavyweight with huge club fists; a row of armour spines with a zigzag yellow stripe runs down its back',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: no other crustacean yet. Avoided a lobster with pincers (no pincers: the clubs are blunt fists) and a crab outline (the body is a long segmented prawn body reared up).',
    "Archetypes avoided: a shrimp wearing boxing gloves (the fists are the animal's own clubs, with the dactyl curled round them); a lightning-bolt sticker (the zigzags are ridges on anatomy).",
  ],
  nameNotes: 'Shock + prawn; smash + prawn. The shared "-prawn" ties the pair.',
  alternates: ['Jabprawn', 'Arcshrimp'],
  lore: 'Dock crews hear a Shockprawn before they see it: a crack like a snapped cable and a flash under the pilings.',
};
