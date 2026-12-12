import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('oldbrowse'),
  version: 1,
  concept:
    'A small, very old sauropod that browses the top leaves of the rainforest canopy; its slow lineage keeps a dragon’s frilled, horned head on a long patient neck.',
  inspiration: [
    'long-necked sauropod dinosaurs (pillar legs, long neck and tail, small head)',
    'frilled and horned lizards of dry forests',
    'old temple guardian statues worn smooth by rain',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 3, regions: ['terrace', 'canopy', 'first-wilds'] },
  habitats: [
    'the edge of the rainforest canopy and the step-pyramid terraces of the Canopy Ruins',
    'overgrown ruins where it reaches for the vines on high walls',
    'Terrace Highlands cloud forest',
    'First Wilds primordial forests',
  ],
  plan: 'longneck',
  motion: 'sway idle with a slow neck swing; strike attack (a fast head jab, then a tail sweep)',
  typeLogic:
    'Normal: a calm, plain grazing beast in warm mustard gold. Dragon: an ancient lineage shown by the horned, frilled head and a row of triangular-to-rounded teal dorsal plates (the dragon cue: horns and plates in a deep saturated colour).',
  palette: { base: '#D8C24A', second: '#5E4A2E', accent: '#2F7F86', extra: '#F2E6C2' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain rounded body on pillar legs with soft wedges of tail and neck',
    dragon: 'a fan frill with ribs and a back-swept horn on the head; a row of rounded plates along the back',
  },
  hook: 'the long banded neck lifting a small horned head with a ribbed teal frill',
  anchors: [
    'mustard-gold hide with dark umber bands on neck, back and tail',
    'deep teal dorsal plates and frill',
    'cream belly, nails, cheek and horn',
  ],
  eyes: 'gentle, with teal irises; set high on the small head, under the frill',
  stages: [
    {
      formId: formId('twigcalf'),
      name: 'Branchcalf',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['normal', 'dragon'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('elderbranch'),
      name: 'Barkelder',
      stage: 2,
      from: formId('twigcalf'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'dragon'],
      change: 'A developing crest and the emerging markings of Oldbrowse',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('oldbrowse'),
      name: 'Oldbrowse',
      stage: 3,
      from: formId('elderbranch'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'dragon'],
      change:
        'single (showcase form): a small sauropod with four pillar legs and cream nails, a banded body and tail, rounded dorsal plates running from the back up the neck base, a long S-curved neck growing from the shoulders and a horned, frilled head',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Tierback and other heavy quadrupeds; the long upright neck and the frill keep it apart.',
    'Archetypes avoided: a long-necked plesiosaur in water; a quadruped with a plant on its back; a giraffe with spots.',
    'The plates are rounded and teal, never stepped like a ledge, and the frill is small so the neck stays the main read.',
  ],
  nameNotes:
    'Catalog slot sh-1-18; form slots sh-1-18 (Oldbrowse, single). Old (ancient) + browse (eats canopy leaves).',
  alternates: ['Oldreach', 'Oldcrown'],
  lore: 'Rangers date the ruins by the height of the leaves Oldbrowse leaves uneaten.',
};
