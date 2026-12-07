import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('xylonip'),
  version: 1,
  concept:
    'A wood-boring stag beetle whose mandibles grow like a deer’s antlers; in the First Wilds some young turn into an upright, dragon-plated brawler.',
  inspiration: [
    'stag beetles and their larvae boring through fallen trunks',
    'deer antlers growing a tine a year',
    'heraldic dragons with plated backs (branch only)',
  ],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 2, regions: ['terrace', 'first-wilds'] },
  habitats: ['First Wilds giant-tree forest deadwood', 'Terrace orchard stumps'],
  plan: 'insect',
  motion: 'Xylonip bobs and pounces; Xylostag breathes and slams; Xylodrake stands and strikes',
  typeLogic:
    'Bug: a six-legged chestnut beetle with jointed amber legs and grained wing cases. Regional branch: First Wilds young that fight for the oldest logs stand upright to box with their front legs (fighting), and grow jade triangular plates and swept horns while their antler jaws close like a dragon’s (dragon).',
  palette: { base: '#8A4E2B', second: '#D9973A', accent: '#F0DDB0', extra: '#4A2A1A' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'paired jointed legs, banded wing cases with a seam, elbowed antennae',
    fighting: 'an upright boxing stance with two clubbed front-leg fists',
    dragon: 'swept horns and triangular jade plates down the back, fanged antler jaws',
  },
  hook: 'pale antler-like mandibles, kept and grown at every stage',
  anchors: [
    'chestnut glossy wing cases with wood-grain seams and an amber underside',
    'amber jointed legs with tarsal hooks and dark elbowed antennae with fan clubs',
  ],
  eyes: 'bead (dark, glossy), two; Xylodrake uses stern eyes with amber irises',
  stages: [
    {
      formId: formId('xylonip'),
      name: 'Xylonip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug'],
      change: 'base: a big-headed young stag beetle with short forked antler mandibles',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('xylostag'),
      name: 'Xylostag',
      stage: 2,
      from: formId('xylonip'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change: 'the body lengthens on tall legs and the mandibles branch into full three-tine antlers',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('xylodrake'),
      name: 'Xylodrake',
      stage: 2,
      from: formId('xylonip'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'dragon'],
      change:
        'stands upright on four legs and boxes with clubbed front legs; adds swept jade horns, with jade plates down its back',
      anatomy: ['legs', 'jaws', 'horns', 'hands'],
      branchNote:
        'Regional branch, First Wilds only: evolves from Xylonip after winning battles on the giant-tree forest floor at level 26 or above.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Grovescarab and Seedroller (insect plan, six jointed legs). Xylonip is chestnut, not green, carries no plant parts, and its read is the antler mandibles.',
    'Archetypes avoided: a brown stag beetle with pincers that crush (keep the mandibles pale and branching like antlers, never a plain pincer pair); a blue rhinoceros beetle with one big horn; a red mantis with scythe arms.',
  ],
  nameNotes:
    'Xylo- (wood) + nip; xylo + stag; xylo + drake. All three share the xylo- root. Dragon-associated endings are kept to the regional branch.',
  alternates: ['Xylantler', 'Xylobore'],
  lore: 'Xylostags shed their antler mandibles every spring; the old ones are hung over forest doorways for luck.',
};
