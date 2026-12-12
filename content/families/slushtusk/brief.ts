// Catalog slot: ic-leg-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('slushtusk'),
  version: 2,
  concept:
    "The port's icebreaker: a colossal ice-age beaver with deep steel-teal fur, a crown of frozen spray shards rising from its hunched shoulders, broad chisel incisors of faceted ice and a paddle tail tiled with hexagonal ice scales; when the harbour freezes it gnaws the winter channel open and slaps the pack ice to pieces with its tail.",
  inspiration: [
    'the giant beaver of the ice age: a bear-sized rodent with a hunched back, long chisel incisors and webbed hind feet',
    'the beaver tail slap, a warning that cracks across the water, and the scaly paddle of the tail',
    'harbour icebreakers that keep a winter channel open',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['port coast breakwaters in deep winter', 'the frozen outer harbour'],
  plan: 'quadruped',
  motion: 'slow breathe with the paddle tail raised; slam attack (it brings the paddle tail down on the ice)',
  typeLogic:
    'Ice: its incisors are faceted ice and its paddle tail is tiled with hexagonal ice scales. Water: a swimming rodent of the harbour, with huge webbed hind feet, a navy paddle and muzzle, and the deep navy of the water under the ice on its belly.',
  palette: { base: '#3D6C7E', second: '#1B2E4A', accent: '#F4FCFF', extra: '#A9DCEA' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'hexagonal faceted ice scales tiling the paddle tail, faceted shards of frozen spray on the shoulders and broad faceted ice incisors',
    water: 'a broad paddle tail and big webbed hind feet in deep navy; a navy waterline belly',
  },
  hook: 'a broad navy paddle tail tiled with hexagonal ice scales, raised high behind the rump',
  anchors: [
    'short, broad chisel incisors of faceted white ice set in a dark navy muzzle',
    'a crown of frozen spray shards rising from a hunched steel-teal shoulder',
    'huge webbed navy hind feet',
  ],
  eyes: 'one visible near eye, stern, under a heavy brow ridge of the skull; pale ice iris (the far eye is hidden by the wedge head)',
  stages: [
    {
      formId: formId('slushcalf'),
      name: 'Slushcalf',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['ice', 'water'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'tail', 'claws', 'fins'],
    },
    {
      formId: formId('snowtusk'),
      name: 'Snowtusk',
      stage: 2,
      from: formId('slushcalf'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'water'],
      change: 'A developing crest and the emerging markings of Slushtusk',
      anatomy: ['legs', 'jaws', 'tail', 'claws', 'fins'],
    },
    {
      formId: formId('slushtusk'),
      name: 'Slushtusk',
      stage: 3,
      from: formId('snowtusk'),
      cls: 'xl',
      scale: 1,
      types: ['ice', 'water'],
      change:
        'single legendary form: a colossal giant beaver on all fours, long and low, the shoulder hunched under a crown of frozen spray, a big wedge head carried low and forward with ice incisors bared, and the ice-scaled paddle tail raised to strike',
      anatomy: ['legs', 'jaws', 'tail', 'claws', 'fins'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Kragtitan (the catalog walrus) and Spirewhal (water/ice whale) — Slushtusk is a four-legged rodent with a raised paddle tail and chisel incisors, never tusks or a horn; Muckdrift and Brackhaven (sea cows) have no legs or incisors.',
    'Archetypes avoided: a cute buck-toothed beaver mascot standing upright; a beaver with a log or a dam hat; an iceberg with a face. Slushtusk stays on all fours, heavy and stern, and the ice grows as its own teeth, tail scales and frozen shoulder spray.',
  ],
  nameNotes:
    'Slush + tusk: harbour slush ice and its tusk-long incisors (the ice-age giant beaver had incisors as long as a hand). Kept; alternate Slushgnaw if the integrator wants the beaver read in the name.',
  alternates: ['Slushgnaw', 'Slabgnaw'],
  lore: 'Dockers say the winter channel stays open only while Slushtusk sleeps on the breakwater; the crack of its tail carries across the whole port.',
};
