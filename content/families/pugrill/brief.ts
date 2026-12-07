import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pugrill'),
  version: 1,
  concept:
    'A mantis shrimp of the shore beneath the Sky Shelf that boxes with two club fists folded under its head; it grows into a heavy armoured brawler.',
  inspiration: [
    'peacock mantis shrimp: smashing clubs folded under the head, stalked eyes, a segmented abdomen and a tail fan',
    'a boxer in a crouched guard, fists up and shoulders armoured',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: [
    'tide pools on the shore beneath the shelf',
    'rubble reefs where fallen Astra stone meets the sea',
  ],
  plan: 'crustacean',
  motion: 'bob idle with the clubs twitching; strike attack (a club punch); Pugmauler slams',
  typeLogic:
    'Fighting: the mantis shrimp punches with the fastest strike in the sea. The clubs are its fists, and the carapace grows trapezoid armour plates like a brawler’s guard.',
  palette: { base: '#C8453A', second: '#F2D0A4', accent: '#2FA39B', extra: '#6E2236' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting:
      'big fists: two club fists held forward under the head; trapezoid armour plates on the back; brick red with tan',
  },
  hook: 'two teal club fists folded under a head with stalked eyes; the clubs grow each stage',
  anchors: [
    'brick-red banded carapace with a tan belly',
    'teal club heels and teal eye bulbs on stalks',
    'segmented abdomen ending in a fanned tail',
  ],
  eyes: 'round house eyes set in teal bulbs on two short stalks above the head; maroon iris',
  stages: [
    {
      formId: formId('pugrill'),
      name: 'Pugrill',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting'],
      change: 'base: a small round mantis shrimp crouched low, two small club fists folded under its head',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('pugstrike'),
      name: 'Pugstrike',
      stage: 2,
      from: formId('pugrill'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change:
        'rears its front up into a boxing guard with bigger clubs raised; trapezoid armour plates appear along the back',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('pugmauler'),
      name: 'Pugmauler',
      stage: 3,
      from: formId('pugstrike'),
      cls: 'l',
      scale: 1,
      types: ['fighting'],
      change:
        'a heavy armoured brawler: huge clubs with a spiked heel guard held high, the back plates thickened into a shoulder ridge',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a crab. No wide flat carapace on splayed legs and no pincers: the body is long, the abdomen is segmented and ends in a tail fan, and the fists are clubs with no opening finger.',
    'Archetypes avoided: a lobster with one giant pincer that fires water; a boxing kangaroo; a crab with a shell on its back. The fists are part of the body, never gloves.',
    'Roster: other red fighting forms with big fists stand upright on two legs; this one stays low on walking legs with its tail on the ground.',
  ],
  nameNotes: 'Pug (pugilist, a boxer) + grill (krill, a shrimp); pug + strike; pug + mauler.',
  alternates: ['Pummelprawn', 'Pugsquill'],
  lore: 'Gondola riders hear the shore beneath the Sky Shelf crack like a rifle at low tide: a Pugmauler opening shellfish on the fallen stone.',
};
