// Catalog slot: sh-2-56 (sh-2-56-a, sh-2-56-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('usnipede'),
  version: 1,
  concept:
    'A sage-green millipede of damp island undersides whose plates grow leaf-edged keels and bushy tufts of beard lichen, with a long lichen beard under its jaws; grown, small flowering shrubs root on its plates.',
  inspiration: [
    'flat-backed millipedes with keeled tergites, many paired legs and elbowed antennae',
    "old-man's-beard lichen hanging from branches, and moss gardens on stones",
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 3,
    regions: ['tidewater', 'starwell', 'sky-shelf'],
  },
  habitats: ['the damp mossy undersides of floating islands', 'old orchards', 'cliff-side ferns'],
  plan: 'myriapod',
  motion: 'a rippling slither; strikes by rearing and dropping its front segments',
  typeLogic:
    'Bug: a segmented millipede with plates, many jointed legs, antennae and mandibles. Grass: beard lichen grows in tufts on its plates and hangs as a beard under its jaws, the keels are leaf-shaped, and the grown form carries shrubs rooted on its back.',
  palette: { base: '#9DB58A', second: '#6E8060', accent: '#DCE6C4', extra: '#A8643F' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass:
      'pale bushy lichen tufts on the plates, a hanging lichen beard, leaf-edged keels; flowering shrubs rooted on the plates (final)',
    bug: 'overlapping domed segment plates, many paired jointed legs, elbowed antennae and small mandibles',
  },
  hook: 'pale beard lichen: bushy tufts on its plates and a long beard hanging under its jaws',
  anchors: [
    'sage-green domed plates with mid-olive seams',
    'mid-olive legs and underside',
    'elbowed antennae',
  ],
  eyes: 'bead eyes, big and glossy, at the front of a rounded head',
  stages: [
    {
      formId: formId('usnipede'),
      name: 'Usnipede',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'bug'],
      change:
        'base: a low millipede crawling on a comb of legs, the head lifted, lichen tufts on its back and a lichen beard',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('usnicoil'),
      name: 'Usnicoil',
      stage: 2,
      from: formId('usnipede'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'bug'],
      change: 'A developing crest and the emerging markings of Usnigrove',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('usnigrove'),
      name: 'Usnigrove',
      stage: 3,
      from: formId('usnicoil'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'bug'],
      change: 'rears its front third up in a curve; small shrubs with pink flowers root on its back plates',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Nutgrub (segmented grub) is glossy green with a nut; Usnipede is long, flat-plated and many-legged.',
    'Archetypes avoided: a purple centipede with venom claws; a wheel-rolling armoured bug; a caterpillar with a leaf hat.',
    'Never a plain tube: every stage shows separate plates, keels and paired legs.',
  ],
  nameNotes:
    'Usnea (beard lichen) + -pede; usni- + grove (it carries a small grove). Shared morpheme "usni".',
  alternates: ['Usnicrawl', 'Usnibloom'],
  lore: 'Gardeners on the islands welcome Usnigroves: wherever one sleeps for a season, a hedge grows.',
};
