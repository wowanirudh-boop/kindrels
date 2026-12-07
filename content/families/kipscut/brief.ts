// Catalog slot: fj-x3-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kipscut'),
  version: 2,
  concept:
    'A fjord king crab that wrestles: a spiny juvenile that scuttles low in the kelp grows tall on long kneed legs and finally rears upright to slam rivals with a huge crusher claw.',
  inspiration: [
    'red and blue king crabs of northern fjords: a spiny heart-shaped carapace, three pairs of long walking legs, a larger right crusher claw, eyes on stalks',
    'wrestlers: a low crouch, a grappling guard, then a rearing slam',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['kelp forests', 'sea caves', 'the whale-bone arch'],
  plan: 'crustacean',
  motion: 'bob idle (rocking on its legs like a wrestler); strike attack, a slam at the final stage',
  typeLogic:
    'Water: a sea crab of the cold fjord floor, blue-green with a cream underside. Fighting: a trapezoid spiny shield and two fist-like claws with knuckle spines, held in a guard and raised to slam.',
  palette: { base: '#2E9E8C', second: '#F2D7B0', accent: '#EE5A36', extra: '#2B4A73' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'blue-green crab shell with a cream underside, eyes on stalks',
    fighting: 'a trapezoid spiny shield and heavy fist-like claws with orange knuckle spines',
  },
  hook: 'a spiny king-crab shield bristling with orange spines over long kneed legs',
  anchors: [
    'blue-green spiny shield with a cream underside',
    'three pairs of long kneed walking legs, navy on the far side',
    'a larger near crusher claw with orange finger tips and knuckle spines',
  ],
  eyes: 'bead on Kipscut, keen on Kipgrip and Kipclinch; on short stalks over the front rim',
  stages: [
    {
      formId: formId('kipscut'),
      name: 'Kipscut',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water', 'fighting'],
      change: 'base: a low, wide spiny juvenile crouched on short legs, two small fists up',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('kipgrip'),
      name: 'Kipgrip',
      stage: 2,
      from: formId('kipscut'),
      cls: 'm',
      scale: 1,
      types: ['water', 'fighting'],
      change:
        'rises high on long legs with knees raised above the shield; the crusher claw grows heavy and is thrust forward in a grappler guard',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('kipclinch'),
      name: 'Kipclinch',
      stage: 3,
      from: formId('kipgrip'),
      cls: 'l',
      scale: 1,
      types: ['water', 'fighting'],
      change:
        'rears upright on planted hind legs, the shield tall and tilted with longer spines, both claws raised overhead to slam; the crusher is huge',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: many crustacean-plan crabs (Dockpinch, Glintnip, Pebclaw and others) carry one oversized crusher on a smooth carapace; this one is the spiny king crab on long kneed legs, and its stages change stance (crouch, stilt, rear).',
    'Archetypes avoided: a red river crab with one giant hammer claw (blue-green, small claws early, spines everywhere); a mantis-shrimp boxer; a pistol shrimp.',
  ],
  nameNotes:
    'Kip (a nap of bristles; its spines) + scuttle / grip / clinch (a wrestling hold). Shared root: Kip-. Quil- was dropped: it shares a first syllable with Quillumen in the Fjord.',
  alternates: ['Kiphold', 'Kipgrapple'],
  lore: 'Fjord fishers say two Kipclinches locked claw to claw can wrestle on the sea floor from one tide to the next.',
};
