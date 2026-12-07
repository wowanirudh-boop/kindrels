import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mudlid'),
  version: 2,
  concept:
    'A trapdoor spider whose abdomen ends in a hard ridged disc that plugs its burrow; on the ruin terraces the disc is carved like a stone seal. It grows from a level little burrower, to a head-down digger that tips its abdomen up so the seal faces the sky like a lid, to a reared-up guardian with forelegs high and fangs bared.',
  inspiration: [
    'trapdoor spiders: stout furred legs, digging rake spines on the jaws, a silk-hinged soil lid over the burrow',
    'the hourglass trapdoor spider, whose abdomen is cut off in a hard ridged disc that plugs the burrow',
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
    'Terra: a burrower that lives in the soil, wears a soil crust on its back and plugs its hole with an earthen disc. Bug: an eight-legged spider with fangs and a cluster of eyes.',
  palette: { base: '#B07A45', second: '#5C3D26', accent: '#C9BDA4', extra: '#7FA046' },
  typeCueSlot: 'second',
  shapeCues: {
    terra: 'a crust of soil with earth clods on the back and a flat earthen plug disc',
    bug: 'eight stout jointed legs, a cephalothorax with two large and two small eyes, raking chelicerae with dark curved fangs',
  },
  hook: 'the seal-disc abdomen: the furred abdomen narrows into a sandstone plug disc carved with stepped squares, like a burrow lid',
  anchors: [
    'ochre clay body and legs with dark umber soil crust',
    'two bead eyes with two small side eyes on a dark eye mound',
    'raking fangs with spines',
    'the rear sandstone disc with carved stepped squares',
  ],
  eyes: 'two glossy bead eyes at the front of the carapace, with two small dark side eyes beside them',
  stages: [
    {
      formId: formId('mudlid'),
      name: 'Mudlid',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra', 'bug'],
      change:
        'base: a small round burrower standing level on eight legs, its abdomen ending in a little sandstone plug carved with one stepped square',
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
        'head down at the burrow mouth raking with its fangs, legs braced wide, the abdomen tipped up high so the disc (now with a second carved square and glyph notches) faces the sky like a lid',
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
        'rears up in a threat pose: the front body lifted high, the first two pairs of legs raised and spread, big chelicerae with bared fangs; the abdomen drops behind with a huge moss-grown stepped seal as its plug',
      anatomy: ['legs', 'jaws', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: no other arachnid yet; the Nutgrub and Mulchip lines are six-legged insects with plants, this is an eight-legged earth spider with a stone disc.',
    'Archetypes avoided: a spider with a face pattern on its back; a giant hairy tarantula with a mask; a turtle-like shell creature; a round stone with legs (the disc is always the end of a furred abdomen).',
  ],
  nameNotes: 'Mud + lid (the burrow lid); + latch; + vault (a sealed ruin vault).',
  alternates: ['Mudplug', 'Mudseal'],
  lore: 'Some sealed doors in the pyramid are not doors at all, and the old builders knew it.',
};
