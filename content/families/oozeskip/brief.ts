import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('oozeskip'),
  version: 1,
  concept:
    'A mudskipper that props itself up on muscular pectoral fins, with bulging eyes on top of the head and a tall blue-spotted sail fin.',
  inspiration: [
    'mangrove mudskippers that walk on their fins and flare a spotted dorsal sail',
    'wallowing river beasts that cake themselves in mud to keep cool',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 3, regions: ['canopy', 'sky-shelf', 'first-wilds'] },
  habitats: [
    'mangrove river mouth mud flats',
    'sinkholes and river caves with muddy banks',
    'vine-choked aqueduct puddles in the overgrown ruins',
    'Sky-Shelf cloud-forest seeps and First Wilds marshes',
    'sulphur springs near the caldera (Oozecrust only)',
  ],
  plan: 'pinniped',
  motion: 'bob idle (skips in place on its fins); pounce attack (Oozebarrow slams)',
  typeLogic:
    'Terra: it lives in and wears the mud, a flat-bottomed fish propped on the bank (the cream mud belly and, on the final, a mud wallow). Water: a fish with gill frills, rayed fins and blue water spots on the sail. The branch soaks in sulphur springs until a toxic mineral crust grows over it (rock/poison).',
  palette: { base: '#8FA05A', second: '#E6D6A8', accent: '#3B8FE0', extra: '#E86A3C' },
  typeCueSlot: 'second',
  shapeCues: {
    terra: 'flat-bottomed body lying on the mud, mud-caked cream belly and a mud mound',
    rock: 'angular sulphur crystal polygons crusting the sail and back',
  },
  hook: 'the tall spotted sail fin with an orange rim, and the bulging eyes on top of the head',
  anchors: [
    'olive skin with small blue spots',
    'cream mud belly',
    'muscular pectoral fins with rayed fans pressed on the ground',
    'round bulging eyes with a blue iris on top of the head',
  ],
  eyes: 'round, two, set in bulging mounds on top of the head, blue iris (yellow on the branch)',
  stages: [
    {
      formId: formId('oozeskip'),
      name: 'Oozeskip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra', 'water'],
      change: 'base: a chubby big-headed mudskipper with a small spotted sail, propped on two fins',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('oozegill'),
      name: 'Oozegill',
      stage: 2,
      from: formId('oozeskip'),
      cls: 's',
      scale: 1,
      types: ['terra', 'water'],
      change:
        'rears its head up on longer fins; a frilled blue gill fringe opens behind the head; the sail grows tall',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('oozebarrow'),
      name: 'Oozebarrow',
      stage: 3,
      from: formId('oozegill'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'water'],
      change: 'a heavy wide-mouthed fish-beast wallowing in its own mud mound under a huge sail',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('oozecrust'),
      name: 'Oozecrust',
      stage: 3,
      from: formId('oozegill'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'poison'],
      change: 'lichen-grey skin crusted with sulphur crystals along the sail and back; violet poison spots',
      anatomy: ['fins', 'jaws', 'tail'],
      branchNote:
        'Regional branch (catalog slot ca-rb-05): reached only in Canopy Ruins when Oozegill levels up while soaking in the sulphur springs near the caldera.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other pinniped-plan and swimmer forms; the sail fin and top-mounted eyes are the read.',
    'Archetypes avoided: a fish that becomes a sea serpent (the line stays a stout walking fish, never long); a blue mud-fish with orange cheek gills; a purple sludge blob.',
    'The sail stays a rayed fin, never a back-mounted plant or shell.',
  ],
  nameNotes:
    'Ooze (mud) + skip; + gill; + barrow (a mound, a wallow); + crust. Catalog slot sh-3-49; form slots sh-3-49-a Oozeskip, sh-3-49-b Oozegill, sh-3-49-c Oozebarrow, ca-rb-05 Oozecrust (regional branch).',
  alternates: ['Mudhop', 'Mirefin'],
  lore: 'At low tide the river mouth is dotted with Oozeskips flaring their sails to claim a puddle each.',
};
