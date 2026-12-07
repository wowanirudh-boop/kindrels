import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mudlid'),
  version: 2,
  concept:
    'A trapdoor spider of the ruin terraces that closes its burrow with a round, carved sandstone lid hinged on silk. It grows from a little burrower standing on its own closed lid, to a digger head-down at the burrow mouth holding the lid open over its back, to a guardian reared up in a threat pose with the lid standing open behind it.',
  inspiration: [
    'trapdoor spiders: stout glossy ochre bodies, a high head with big chelicerae, a silk-hinged soil lid over the burrow',
    'the threat pose of burrowing spiders: front body lifted, front legs raised and spread, fangs bared',
    'carved round seal stones with stepped-square glyphs on overgrown step-pyramids',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'earth banks of the great sinkhole',
    'cracks between ruin terrace stones',
    'forest floor burrows',
  ],
  plan: 'arachnid',
  motion:
    'still, breathing idle; pounce attack out of the burrow (Mudvault strikes down from its rearing pose)',
  typeLogic:
    'Terra: a burrower that lives in the soil and closes its hole with a stone lid carved like a ruin seal. Bug: an eight-legged spider with a clear head-thorax and abdomen, banded bent legs and fangs.',
  palette: { base: '#B07A45', second: '#D2C4A6', accent: '#5C3D26', extra: '#7FA046' },
  typeCueSlot: 'second',
  shapeCues: {
    terra:
      'a thick round sandstone lid carved with a ring and a stepped glyph, moss on its rim, a dark burrow mouth',
    bug: 'eight bent, splayed legs with pale bands, a head-thorax with two eyes and dark fangs, a round furred abdomen behind a waist',
  },
  hook: 'the round carved sandstone burrow lid: closed under it, held open over its back, standing open behind it',
  anchors: [
    'warm ochre body and legs with pale sandstone bands below the knee',
    'two dark bead eyes on a high head, dark umber fangs',
    'the thick round sandstone lid with a carved ring and stepped glyph',
  ],
  eyes: 'two dark bead eyes on the front of the high head',
  stages: [
    {
      formId: formId('mudlid'),
      name: 'Mudlid',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra', 'bug'],
      change:
        'base: a squat little trapdoor spider crouched on short thick legs on top of its own closed burrow lid, a raised round sandstone drum with a lip, a carved ring and a stepped glyph, set in a dark soil ring',
      anatomy: ['legs', 'jaws', 'shell'],
    },
    {
      formId: formId('mudlatch'),
      name: 'Mudlatch',
      stage: 2,
      from: formId('mudlid'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'bug'],
      change:
        'head down at the dark burrow mouth, fangs raking, legs braced wide; the hinged lid, now bigger and mossy, is swung open and held up over its back',
      anatomy: ['legs', 'jaws', 'shell'],
    },
    {
      formId: formId('mudvault'),
      name: 'Mudvault',
      stage: 3,
      from: formId('mudlatch'),
      cls: 'l',
      scale: 1,
      types: ['terra', 'bug'],
      change:
        'rears up in a threat pose over the burrow: the front body lifted high, thick hairy front legs reaching up and forward, big fangs bared; the huge mossy lid stands open behind it',
      anatomy: ['legs', 'jaws', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Voidhatch is the darker rust-umber wolf spider with an egg sac; this line is lighter warm ochre and always has its stone lid as a separate hinged slab, never part of the body (so it cannot read as a shell or shield).',
    'Archetypes avoided: a spider with a face pattern on its back; a giant hairy tarantula with a mask; a turtle-like shell creature; a crab (the head-thorax and abdomen stay split by a waist and the forelegs end in feet, not pincers).',
  ],
  nameNotes: 'Mud + lid (the burrow lid); + latch; + vault (a sealed ruin vault).',
  alternates: ['Mudplug', 'Mudseal'],
  lore: 'Some sealed doors in the pyramid are not doors at all, and the old builders knew it.',
};
