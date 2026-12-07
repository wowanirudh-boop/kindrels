import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('exojab'),
  version: 1,
  concept:
    'A boxing mantis: its raptorial forelegs end in heavy padded clubs that it throws like punches; the line grows from a curled-tail nymph into an upright, heavy-shouldered fighter.',
  inspiration: [
    'praying mantis nymphs and adults (triangular head, raptorial forelegs, curled nymph abdomen)',
    'the mantis shrimp’s club-shaped striking limb',
    'a boxer’s high guard and footwork',
  ],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 2, regions: ['canopy', 'first-wilds'] },
  habitats: ['First Wilds giant-tree forest', 'First Wilds ancient grassland', 'Canopy Ruins vine walls'],
  plan: 'mantid',
  motion: 'bobs on its toes like a boxer and strikes with the clubs; Exogale sways and hovers on its wings',
  typeLogic:
    'Bug: a segmented insect on paired jointed legs. Fighting: it boxes, with big cream club fists and, at the final, trapezoid shoulder plates. The air branch spreads long kite wings in the gale-swept First Wilds grassland.',
  palette: { base: '#C8502E', second: '#F0DCB8', accent: '#4A2A22', extra: '#9BC94A' },
  typeCueSlot: 'base',
  shapeCues: {
    bug: 'segmented banded abdomen, paired jointed legs, compound eyes and antennae',
    fighting: 'big padded club fists in a raised guard; trapezoid shoulder plates on the final',
    air: 'long swept kite wings spread above the body (Exogale)',
  },
  hook: 'raptorial forelegs that end in big cream padded clubs, held up in a boxer’s guard (every stage)',
  anchors: [
    'triangular head with large lime compound eyes and two long antennae',
    'red-orange segmented abdomen with a cream underside and umber spines on the forelegs',
  ],
  eyes: 'compound, two, lime, at the top corners of the triangular head; no mouth line (cream mouthparts)',
  stages: [
    {
      formId: formId('exojab'),
      name: 'Exojab',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug', 'fighting'],
      change: 'base: a nymph with a big head, its abdomen curled up over its back, small clubs raised',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('exohook'),
      name: 'Exohook',
      stage: 2,
      from: formId('exojab'),
      cls: 's',
      scale: 1,
      types: ['bug', 'fighting'],
      change:
        'the abdomen straightens behind it; adds folded tawny veined wings; bigger clubs in a hooking guard',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('exopummel'),
      name: 'Exopummel',
      stage: 3,
      from: formId('exohook'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'fighting'],
      change: 'stands upright; adds broad trapezoid shoulder plates; huge clubs',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('exogale'),
      name: 'Exogale',
      stage: 3,
      from: formId('exohook'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change: 'the folded wings open into long pale kite wings; the body grows slim and light, clubs smaller',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
      branchNote:
        'Regional branch, First Wilds only: Exohook levels up in the windy ancient grassland of First Wilds.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Curlguard/Platefist also box with big forearms; Exojab stays an insect (six legs, compound eyes, abdomen), never a furred or scaled biped.',
    'Archetypes avoided: a green mantis with scythe blades for arms; a red armoured insect with pincer claws; a boxing kangaroo. The clubs are rounded pads, never blades or pincers, and the body is red-orange.',
    'No worn items: the clubs are part of the leg (seams, spur), not gloves.',
  ],
  nameNotes:
    'Exo (exoskeleton) + jab; Exohook, Exopummel and Exogale keep the exo- root with a punch or wind word.',
  alternates: ['Mantijab', 'Clubmantis'],
  lore: 'In the First Wilds grass, two Exopummel will box at dawn until one of them bows its antennae.',
};
