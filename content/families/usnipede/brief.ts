// Catalog slot: sh-2-56 (sh-2-56-a, sh-2-56-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('usnipede'),
  version: 1,
  concept:
    'A sage-green millipede of damp island undersides whose back plates grow leaf-edged keels and trail beards of hanging lichen; grown, small flowering shrubs root on its plates.',
  inspiration: [
    'flat-backed millipedes with keeled tergites, many paired legs and elbowed antennae',
    'old-man\'s-beard lichen hanging from branches, and moss gardens on stones',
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
    'Bug: a segmented millipede with plates, many jointed legs, antennae and mandibles. Grass: lichen beards hang from its keels, the keels are leaf-shaped, and the grown form carries shrubs rooted on its back.',
  palette: { base: '#9DB58A', second: '#4D5D43', accent: '#E4ECD0', extra: '#A8643F' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'pale lichen beards hanging from leaf-edged keels; flowering shrubs rooted on the plates (final)',
    bug: 'overlapping domed segment plates, many paired jointed legs, elbowed antennae and small mandibles',
  },
  hook: 'pale beards of hanging lichen draped from its segment plates',
  anchors: ['sage-green domed plates with dark olive seams', 'dark olive legs and underside', 'elbowed antennae'],
  eyes: 'bead eyes, big and glossy, at the front of a rounded head',
  stages: [
    {
      formId: formId('usnipede'),
      name: 'Usnipede',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'bug'],
      change: 'base: a low millipede crawling flat, the head lifted, lichen beards hanging from its keels',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('usnigrove'),
      name: 'Usnigrove',
      stage: 2,
      from: formId('usnipede'),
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
  nameNotes: 'Usnea (beard lichen) + -pede; usni- + grove (it carries a small grove). Shared morpheme "usni".',
  alternates: ['Usnicrawl', 'Usnibloom'],
  lore: 'Gardeners on the islands welcome Usnigroves: wherever one sleeps for a season, a hedge grows.',
};
