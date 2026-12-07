import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mudlid'),
  version: 1,
  concept:
    'A trapdoor spider whose abdomen ends in a hard ridged disc that plugs its burrow; on the ruin terraces the disc is carved like a stone seal.',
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
  motion: 'still, breathing idle; pounce attack out of the burrow',
  typeLogic:
    'Terra: a burrower that lives in the soil, wears a soil crust on its back and plugs its hole with an earthen disc. Bug: an eight-legged spider with fangs and a cluster of eyes.',
  palette: { base: '#B07A45', second: '#5C3D26', accent: '#C9BDA4', extra: '#7FA046' },
  typeCueSlot: 'second',
  shapeCues: {
    terra: 'a crust of soil with earth clods on the back and a flat earthen plug disc',
    bug: 'eight stout jointed legs, a cephalothorax with a cluster of eyes, raking fangs',
  },
  hook: 'the seal-disc abdomen: the furred abdomen narrows into a sandstone plug disc carved with stepped squares, like a burrow lid',
  anchors: [
    'ochre clay body and legs with dark umber soil crust',
    'a cluster of four bead eyes',
    'raking fangs with spines',
    'the rear sandstone disc with carved stepped squares',
  ],
  eyes: 'four glossy bead eyes in a tight cluster on the front of the cephalothorax',
  stages: [
    {
      formId: formId('mudlid'),
      name: 'Mudlid',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra', 'bug'],
      change:
        'base: a small round burrower whose abdomen ends in a little sandstone plug carved with one stepped square',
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
      change: 'the disc grows and gets a second carved stepped square with glyph notches',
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
      change: 'the disc becomes a huge stepped seal grown over with moss',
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
