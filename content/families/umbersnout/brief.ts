// Catalog slot: sk-x2-12 (sk-x2-12-a, sk-x2-12-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('umbersnout'),
  version: 2,
  concept:
    'A spiny anteater (echidna) that probes the loose soil on the undersides of the floating islands with a long tubular beak; it grows into a broad, heavy digger that plunges nose-first into the earth with its long spines flared.',
  inspiration: [
    'short-beaked echidna (tubular beak, cream spines through coarse fur, backward-turned hind claws)',
    'a digging echidna sinking front-first into soil, spines raised',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the root-hung undersides of Sky Shelf islands', 'soft meadow-island soil'],
  plan: 'quadruped',
  motion:
    'Umbersnout breathes low and lunges beak-first; Umberdelve braces its hind claws and slams its front half down into the earth',
  typeLogic:
    'Terra: a digger that lives in the soil under the islands; its low earth-brown body, digging claws and (at stage 2) the soil heap and kicked-back clods carry the Terra cue.',
  palette: { base: '#8A6A4A', second: '#E8D2AE', accent: '#D9B98A', extra: '#4E3A2A' },
  typeCueSlot: 'extra',
  shapeCues: {
    terra:
      'low wide earth-brown body, big digging claws; the grown form digs nose-down into a dark soil heap, spraying clods',
  },
  hook: 'a long tubular leathery beak and pale spines through coarse umber fur, which grows into a nose-down digger with long flared spines',
  anchors: [
    'long dark tubular beak with crease rings',
    'pale tan spines poking through coarse umber fur',
    'cream claws; the hind feet turned backwards',
  ],
  eyes: 'bead (small, dark), two, at the root of the beak',
  stages: [
    {
      formId: formId('umbersnout'),
      name: 'Umbersnout',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra'],
      change:
        'base: a low, rounded spiny digger on short splayed legs, a long tubular beak angled down to the soil',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('umberjaw'),
      name: 'Umbergape',
      stage: 2,
      from: formId('umbersnout'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change: 'A developing crest and the emerging markings of Umberdelve',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('umberdelve'),
      name: 'Umberdelve',
      stage: 3,
      from: formId('umberjaw'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change:
        'braced digging stance: rump raised high on long braced hind legs, front half and beak plunged down into a soil heap, clods spraying back; heavier body and much longer spines flared up in a fan',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other small brown diggers and the star-nosed mole family; no fleshy nose star here, the tubular beak is the read.',
    'Must not read as a hedgehog or porcupine: keep the long tubular beak, sparse pale spines through visible fur, and splayed digging legs.',
    'Archetypes avoided: a mole with a drill nose or steel claws; a sunglasses-wearing mole; a round spiny ball creature.',
    'The claws stay pale, never metal; spines stay pale keratin, never crystal or armour.',
  ],
  nameNotes:
    'Umber (earth pigment) + snout (its tubular beak); umber + delve (to dig). Shared root: "umber".',
  alternates: ['Umberquill', 'Umbertunnel'],
  lore: 'Island farmers leave the undersoil to the Umberdelves: where one has dug in nose-first, the roots below grow back thicker.',
};
