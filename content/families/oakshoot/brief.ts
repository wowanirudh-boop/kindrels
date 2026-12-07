import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('oakshoot'),
  version: 1,
  concept:
    'A forest tapir whose back grows palm fronds edged with steel, like saw-grass or machete leaves: one sprig on the striped calf, a fan on the youngster, a great blade crest on the heavy final.',
  inspiration: [
    'the lowland tapir, its striped-and-spotted calf and its short prehensile proboscis',
    'saw-grass and palm fronds with cutting edges, and the machete used to clear them',
  ],
  catalog: {
    kind: 'shared',
    home: 'canopy',
    tier: 4,
    regions: ['terrace', 'canopy', 'sky-shelf', 'first-wilds'],
  },
  habitats: [
    'rainforest canopy floor',
    'mangrove river mouth',
    'overgrown ruins',
    'terraced valley thickets',
    'sky-shelf palm groves',
    'first-wilds fern plains',
  ],
  plan: 'quadruped',
  motion: 'slow breathe with the fronds rustling; lunge attack (the final slams its crest)',
  typeLogic:
    'Grass: a browsing forest tapir whose back sprouts living fronds. Metal: the frond edges harden with silica and iron from ruin soils into steel cutting edges.',
  palette: { base: '#62A944', second: '#2E4636', accent: '#CFD8E0', extra: '#EDE3B4' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'leaf-shaped fronds sprouting from the back in a fan; a leaf-green hide',
    metal: 'a straight bright steel bevel along each frond edge, with a metal finish',
  },
  hook: 'the steel-edged frond crest on the back',
  anchors: [
    'leaf-green hide with a dark pine dorsal saddle and dark pine shins',
    'a short, drooping tapir proboscis with a dark nose pad, and small cream-rimmed round ears',
    'dark pine frond blades with bright steel edges',
  ],
  eyes: 'gentle, two, small with dark pine irises and a soft lower lid; set above the base of the snout',
  stages: [
    {
      formId: formId('oakshoot'),
      name: 'Oakshoot',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'metal'],
      change:
        'base: a round calf sitting back on its haunches, head up, with a cream-striped juvenile coat and one steel-edged leaf sprig',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('oakshear'),
      name: 'Oakshear',
      stage: 2,
      from: formId('oakshoot'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'metal'],
      change:
        'head lowered in a long walking stride; the calf stripes fade to faint remnants and leaf-vein seams show on the flank; the sprig becomes a fan of steel-edged fronds along the spine',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('oakglaive'),
      name: 'Oakglaive',
      stage: 3,
      from: formId('oakshear'),
      cls: 'l',
      scale: 1,
      types: ['grass', 'metal'],
      change:
        'a heavy tapir that rears on its hind legs to slam down, under a great crest of blade fronds; its legs are furrowed like bark and a longer prehensile proboscis curls up at the tip (still about head length)',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the fiddlehead mouse-deer and the frond-backed families of the canopy; this one keeps dark steel-edged blades, never soft leaves or flowers.',
    'Archetypes avoided: a quadruped with a plant bulb on its back; a dream-eating tapir; a steel-plated rhino.',
    'The fronds grow from the spine as a fan of separate blades, never one bulb or one tree.',
  ],
  nameNotes:
    'Oak + sprig; oak + shear; oak + glaive. Shared sound: oak + a cutting word. Catalog slot sh-3-15; form slots sh-3-15-a (Oakshoot), sh-3-15-b (Oakshear), sh-3-15-c (Oakglaive).',
  alternates: ['Machetapir', 'Mowtapir'],
  lore: 'Trailcutters follow an Oakglaive through the thicket; the path behind it is already cleared.',
};
