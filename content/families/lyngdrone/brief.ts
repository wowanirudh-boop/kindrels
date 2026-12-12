// Catalog slot: sh-1-13
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lyngdrone'),
  version: 1,
  concept:
    'A round, furry moorland bumblebee that hovers over the heather (ling) with its hind legs loaded with heather-pink pollen baskets.',
  inspiration: [
    'moorland bumblebees: dense banded fur, short glassy wings, pollen baskets on the hind legs',
    'heather moor in bloom (ling heather) and its low humming in late summer',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 2, regions: ['fjord', 'canopy'] },
  habitats: ['Fjord Isles heather moors', 'Canopy Ruins flower glades'],
  plan: 'floater',
  motion: 'hovers with a fast wing blur and bobbing body; swoops to strike with its stinger',
  typeLogic:
    'Bug: a segmented banded abdomen, jointed dangling legs, elbowed antennae and veined wings; the dark bands carry the Bug cue.',
  palette: { base: '#E8932C', second: '#F8F7F0', accent: '#3A2A24', extra: '#CF6AA8' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'a banded segmented abdomen with a stinger, jointed legs, elbowed antennae and veined wings',
  },
  hook: 'two big heather-pink pollen baskets packed on the dangling hind legs',
  anchors: ['amber fur with dark bands', 'pale veined glassy wings', 'a cream face with elbowed antennae'],
  eyes: 'large, round and glossy, set in a cream face',
  stages: [
    {
      formId: formId('lynglet'),
      name: 'Lyngwhir',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['bug'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['floating', 'wings', 'legs', 'stinger'],
    },
    {
      formId: formId('humdrift'),
      name: 'Dronewhirl',
      stage: 2,
      from: formId('lynglet'),
      cls: 's',
      scale: 1,
      types: ['bug'],
      change: 'A developing crest and the emerging markings of Lyngdrone',
      anatomy: ['floating', 'wings', 'legs', 'stinger'],
    },
    {
      formId: formId('lyngdrone'),
      name: 'Lyngdrone',
      stage: 3,
      from: formId('humdrift'),
      cls: 's',
      scale: 1,
      types: ['bug'],
      change:
        'single form: a hovering round bee with a fluffy thorax, a banded abdomen and loaded pollen baskets',
      anatomy: ['floating', 'wings', 'legs', 'stinger'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Lampbeam (winged firefly) and Grovescarab (walking beetle); Lyngdrone hovers, is round and furry, and has no glowing parts.',
    'Archetypes avoided: a bee with drill arms and a huge stinger; a hive-shaped queen with a honeycomb skirt; a tiny fluffy pollen bee with a yellow ruff.',
    'The baskets are pink pollen lumps on the legs, never carried pots.',
  ],
  nameNotes: 'Lyng (old spelling of ling, heather) + drone (a male bee, and the humming sound).',
  alternates: ['Heatherhum', 'Lingbuzz'],
  lore: 'Moor folk read the weather by Lyngdrones: if they fly low with full baskets, rain comes by evening.',
};
