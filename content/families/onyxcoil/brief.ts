import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('onyxcoil'),
  version: 1,
  concept:
    'A giant land snail whose shell is banded onyx stone; it grows a spiral spire, and the final carries an overgrown masonry tower on its back.',
  inspiration: [
    'giant tropical land snails with tall, banded spiral shells',
    'banded onyx and agate cut in cross-section',
    'a crumbling spiral stair-tower in a jungle ruin, carried as a shell (smooth whorls, never steps)',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 2, regions: ['canopy', 'first-wilds'] },
  habitats: ['overgrown ruins', 'step-pyramid', 'river caves', 'the first-wilds ferns and boulder fields'],
  plan: 'shelled',
  motion: 'slow breathe with stalks swaying; slam attack (the shell crashes down)',
  typeLogic:
    'Rock: the snail grows its shell from the limestone and onyx it grazes off ruin walls, so the shell is stone in bands; by the final it is indistinguishable from carved masonry.',
  palette: { base: '#8C93A8', second: '#E2CFAE', accent: '#34364A', extra: '#7FA24A' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'a hard, stone-finished shell in dark onyx bands; the final carries cut-block seams on its whorls',
  },
  hook: 'the banded stone spiral shell',
  anchors: [
    'slate-grey stone shell with dark onyx and cream bands',
    'putty-cream snail body on a scalloped onyx skirt (the frilled foot rim)',
    'two eye stalks with round dark-irised eyes',
  ],
  eyes: 'round, two, on the tips of the upper eye stalks; dark onyx irises; a short mouth seam between the lower tentacles',
  stages: [
    {
      formId: formId('onyxcoil'),
      name: 'Onyxcoil',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change: 'base: a round flat-coiled shell of onyx bands on a small snail body with a frilled foot rim',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('onyxwhorl'),
      name: 'Onyxwhorl',
      stage: 2,
      from: formId('onyxcoil'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change: 'a bigger body; adds a raised spire of stacked rounded whorls rising back from the coil',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('onyxspire'),
      name: 'Onyxspire',
      stage: 3,
      from: formId('onyxwhorl'),
      cls: 'l',
      scale: 1,
      types: ['rock'],
      change:
        'the spire rises into a tall spiral tower whose whorls carry cut-block masonry seams; adds moss on the whorls and a vine winding up it',
      anatomy: ['shell', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the stepped-ridge yak family has a staircase back; this shell stays smooth rounded whorls, never flat treads.',
    'Archetypes avoided: a spiral-shelled sea creature with tentacles; a slug that becomes a lava snail; a rock tortoise with a tree on its back.',
    'Keep the body a soft snail (stalks, foot), not legs, so it never reads as a turtle.',
  ],
  nameNotes:
    'Onyx + coil; onyx + whorl; onyx + spire. Shared sound: onyx + a word for a spiral. Catalog slot sh-3-03; form slots sh-3-03-a (Onyxcoil), sh-3-03-b (Onyxwhorl), sh-3-03-c (Onyxspire).',
  alternates: ['Agatoil', 'Agaturret'],
  lore: 'Ruin builders were said to have copied their spiral towers from the shell of an Onyxspire.',
};
