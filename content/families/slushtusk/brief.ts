// Catalog slot: ic-leg-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('slushtusk'),
  version: 2,
  concept:
    "The port's icebreaker: a colossal ice-age beaver with frost-pale fur, chisel incisors of faceted ice and a broad paddle tail tiled with hexagonal ice scales; when the harbour freezes it gnaws the winter channel open and slaps the pack ice to pieces with its tail.",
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
    'Ice: its incisors are faceted ice and its paddle tail is tiled with hexagonal ice scales. Water: a swimming rodent of the harbour, with huge webbed hind feet, a navy paddle and the deep navy of the water under the ice on its belly.',
  palette: { base: '#BFE3EE', second: '#213A5C', accent: '#F4FCFF' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'hexagonal faceted ice scales tiling the paddle tail and two faceted white ice incisors',
    water: 'a broad paddle tail and big webbed hind feet in deep navy; a navy waterline belly',
  },
  hook: 'a broad navy paddle tail tiled with hexagonal ice scales, raised high behind the rump',
  anchors: [
    'two long chisel incisors of faceted white ice',
    'a colossal hunched back of frost-pale fur',
    'huge webbed navy hind feet',
  ],
  eyes: 'stern, small and high on the head, with navy irises; no brows',
  stages: [
    {
      formId: formId('slushtusk'),
      name: 'Slushtusk',
      stage: 1,
      cls: 'xl',
      scale: 1,
      types: ['ice', 'water'],
      change:
        'single legendary form: a colossal giant beaver on all fours, back hunched, head low with ice incisors bared and the ice-scaled paddle tail raised to strike',
      anatomy: ['legs', 'jaws', 'tail', 'claws', 'fins'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Kragtusk (the catalog walrus) and Spirewhal (water/ice whale) — Slushtusk is a four-legged rodent with a raised paddle tail and chisel incisors, never tusks or a horn; Muckpad and Brackhaven (sea cows) have no legs or incisors.',
    'Archetypes avoided: a cute buck-toothed beaver mascot standing upright; a beaver with a log or a dam hat; an iceberg with a face. Slushtusk stays on all fours, heavy and stern, and the ice grows as its own teeth and tail scales.',
  ],
  nameNotes:
    'Slush + tusk: harbour slush ice and its tusk-long incisors (the ice-age giant beaver had incisors as long as a hand). Kept; alternate Slushgnaw if the integrator wants the beaver read in the name.',
  alternates: ['Slushgnaw', 'Slabgnaw'],
  lore: 'Dockers say the winter channel stays open only while Slushtusk sleeps on the breakwater; the crack of its tail carries across the whole port.',
};
