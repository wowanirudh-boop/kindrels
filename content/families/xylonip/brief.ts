import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('xylonip'),
  version: 2,
  concept:
    'A wood-boring stag beetle whose mandibles grow like a deer’s antlers; in the First Wilds some young turn instead into a low, dragon-scaled charger that rams rivals off the oldest logs with one long horn.',
  inspiration: [
    'stag beetles and their larvae boring through fallen trunks',
    'deer antlers growing a tine a year',
    'rhinoceros beetles that shove rivals off a log with one long pronotal horn (branch only)',
    'heraldic dragons with scaled, plated backs and a spiked tail (branch only)',
  ],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 2, regions: ['terrace', 'first-wilds'] },
  habitats: ['First Wilds giant-tree forest deadwood', 'Terrace orchard stumps'],
  plan: 'insect',
  motion:
    'Xylonip bobs and pounces; Xylostag breathes and slams; Xylodrake crouches, braces and lunges horn first',
  typeLogic:
    'Bug: a six-legged chestnut beetle with jointed amber legs and grained wing cases. Regional branch: First Wilds young that fight for the oldest logs drop into a braced, low charging crouch and ram (fighting); their wing cases harden into rows of dragon scales with jade ridge plates and a spiked tail, and a single long dragon horn grows forward from the shield while the antler jaws shrink (dragon).',
  palette: { base: '#8A4E2B', second: '#D9973A', accent: '#F0DDB0', extra: '#4A2A1A' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'paired jointed legs, banded wing cases with a seam, elbowed antennae',
    fighting: 'a low, wide charging crouch on six braced, splayed legs, horn levelled at the foe',
    dragon:
      'wing cases of overlapping dragon scales, jade ridge plates, a spiked tail and one long pale dragon horn',
  },
  hook: 'pale antler-bone weapons: branching antler mandibles that grow each stage, or on Xylodrake one long pale horn',
  anchors: [
    'chestnut glossy wing cases with wood-grain seams and an amber underside',
    'amber jointed legs with tarsal hooks and dark elbowed antennae with fan clubs',
  ],
  eyes: 'bead (dark, glossy), two; Xylodrake uses stern eyes with amber irises, low under its horn',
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
      formId: formId('xylobite'),
      name: 'Xylobite',
      stage: 2,
      from: formId('xylonip'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change: 'A developing crest and the emerging markings of Xylostag',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('xylostag'),
      name: 'Xylostag',
      stage: 3,
      from: formId('xylobite'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change: 'the body lengthens on tall legs and the mandibles branch into full three-tine antlers',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('xylodrake'),
      name: 'Xylodrake',
      stage: 3,
      from: formId('xylobite'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'dragon'],
      change:
        'drops into a low, wide armoured charging crouch; one long pale dragon horn grows forward from the shield, the jaws shrink, the wing cases turn to dragon scales with jade ridge plates and a short tail spike',
      anatomy: ['legs', 'jaws', 'horns'],
      branchNote:
        'Regional branch, First Wilds only: evolves from Xylonip after winning battles on the giant-tree forest floor at level 26 or above.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Grovescarab and Seedroller (insect plan, six jointed legs). Xylonip is chestnut, not green, carries no plant parts, and its read is the antler mandibles.',
    'Archetypes avoided: a brown stag beetle with pincers that crush (keep the mandibles pale and branching like antlers, never a plain pincer pair); a blue rhinoceros beetle with one big horn (Xylodrake stays chestnut and scaled, low and on all six legs); an upright beetle brawler with a big pincer pair on its head (Xylodrake never stands up and has only small jaws); a red mantis with scythe arms.',
    'Gemcinder (insect plan, one horn): its horn rises from the head of a tall iron-plated beetle; Xylodrake is low and scaled, its pale horn springs from the shield and it has a tail spike.',
  ],
  nameNotes:
    'Xylo- (wood) + nip; xylo + stag; xylo + drake. All three share the xylo- root. Dragon-associated endings are kept to the regional branch.',
  alternates: ['Xylantler', 'Xylobore'],
  lore: 'Xylostags shed their antler mandibles every spring; the old ones are hung over forest doorways for luck. In the First Wilds a Xylodrake can shove a fallen giant-tree log a full length with one charge.',
};
