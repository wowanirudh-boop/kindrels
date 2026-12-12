// Catalog slot: fw-leg-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('yonderwing'),
  version: 1,
  concept:
    'The elder of wind among the three elders of the First Wilds, the wanderer of the sky: an ancient wind-bird with clawed fingers on its wing bend, long layered tail streamers, a hooked beak and a crest of long swept plumes.',
  inspiration: [
    'the earliest birds (clawed fingers on the wing, a long feathered tail)',
    'long-tailed birds of paradise and tropicbirds (streamer tail feathers)',
    'eagles and condors (hooked beak, broad soaring wings)',
    'wind vanes and kite tails streaming in the wind',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: [
    'the high winds over the First Wilds',
    'the crown of the giant-tree forest',
    'the fossil cliffs',
  ],
  plan: 'avian',
  motion: 'a slow, stately bob with the streamers swaying; it swoops to attack',
  typeLogic:
    'Air: the elder of wind. It has crossed the sky of the First Wilds since before there were paths, and the winds of the continent are said to follow its tail.',
  palette: { base: '#5FA8C8', second: '#EEF6F8', accent: '#E8B04A', extra: '#2B3F66' },
  typeCueSlot: 'base',
  shapeCues: {
    air: 'sky-teal plumage, long streaming tail ribbons and swept-back plumes that read as moving wind',
  },
  hook: 'long layered sky-teal tail streamers banded in storm navy, flowing behind it like wind',
  anchors: [
    'sky-teal plumage with a cloud-white face and breast',
    'horn-gold hooked beak, shanks and wing-bend claws',
    'a swept-back crest of long cloud-white plumes',
    'storm-navy bands on the streamer tips and primaries',
  ],
  eyes: 'stern, lidded eyes with horn-gold irises: old, calm and watchful',
  stages: [
    {
      formId: formId('yondlet'),
      name: 'Yondwisp',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['air'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
    {
      formId: formId('farplume'),
      name: 'Farsail',
      stage: 2,
      from: formId('yondlet'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change: 'A developing crest and the emerging markings of Yonderwing',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
    {
      formId: formId('yonderwing'),
      name: 'Yonderwing',
      stage: 3,
      from: formId('farplume'),
      cls: 'xl',
      scale: 1,
      types: ['air'],
      change:
        'single legendary form: both wings spread wide and high (two clawed fingers at each near wing bend), tail streamers sweeping behind (hook), a swept-back crest of cloud-white plumes, a hooked beak',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Not a fire or ice legendary bird: no flame or crystal plumage, no long plumed head streamer; the streamers are on the tail and the wing has clawed fingers.',
    'Archetypes avoided: a blue ice bird with a long ribbon tail; a rainbow phoenix; a giant eagle with a white head and a storm cloud body; a feathered serpent.',
    'Kept apart from roster avians by the clawed wing bend and the layered, banded tail ribbons.',
  ],
  nameNotes: 'Yonder (far away, the wanderer) + wing. Single legendary form.',
  alternates: ['Farwind', 'Skyvane'],
  lore: 'The elders say the wind is only the wake of Yonderwing, still passing far overhead after a hundred thousand years.',
};
