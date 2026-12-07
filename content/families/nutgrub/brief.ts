import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nutgrub'),
  version: 1,
  concept:
    'A beetle line that carries one seed through its life; the seed sprouts on its back and becomes a sapling.',
  inspiration: [
    'scarab beetles and their domed wing cases',
    'seed-dispersing animals and nurse logs that grow saplings',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['sinkholes', 'forest floor under the ruins'],
  plan: 'insect',
  motion: 'bob idle; pounce attack (Grovescarab slams)',
  typeLogic: 'Bug: a grub and then a beetle. Grass: the seed it carries sprouts and roots into its shell.',
  palette: { base: '#3F9A5C', second: '#F3DDA8', accent: '#B4E04E', extra: '#A86A3A' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'banded segments, a domed shell, six thin jointed legs',
    grass: 'leaf ovals and a sprouting sapling',
  },
  hook: 'one seed, hugged, then carried on the back, then grown into a sapling',
  anchors: ['green shell or segments with cream bands', 'brown seed with a lime sprout', 'glossy bead eyes'],
  eyes: 'bead (large, glossy, dark), two; a small smile line on the grub',
  stages: [
    {
      formId: formId('nutgrub'),
      name: 'Nutgrub',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug'],
      change: 'base: a big-headed banded grub hugging a seed with one sprout',
      anatomy: ['legs', 'jaws', 'hands'],
    },
    {
      formId: formId('seedroller'),
      name: 'Seedroller',
      stage: 2,
      from: formId('nutgrub'),
      cls: 's',
      scale: 1,
      types: ['bug', 'grass'],
      change: 'becomes a six-legged beetle; the seed rides on its shell and has two leaves',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('grovescarab'),
      name: 'Grovescarab',
      stage: 3,
      from: formId('seedroller'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'grass'],
      change: 'the seed splits and a sapling with a round leafy crown grows from it; a short front horn',
      anatomy: ['legs', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a dung beetle rolling a mud ball. The seed is never rolled on the ground; it is hugged, then carried on top, and it is plainly a seed with leaves.',
    'No psychic cues (no sun disc, no glowing orb); the shell is green, not gold.',
    'Archetypes avoided: a mushroom-backed crab; a turtle with a tree on its shell (no shell plates, six legs, beetle head).',
  ],
  nameNotes: 'Nut + grub; seed + roller (it rolls the seed between its legs when it sits); grove + scarab.',
  alternates: ['Seedgrub', 'Saplingbeetle'],
  lore: 'Where a Grovescarab finally settles to sleep, a grove grows.',
};
