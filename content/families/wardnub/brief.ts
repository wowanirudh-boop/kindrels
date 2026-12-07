// Catalog slot: fw-x3-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('wardnub'),
  version: 1,
  concept:
    'An armoured badlands lizard whose scutes are iron ore: a stubby studded hatchling with a knob tail grows into a broad iron-plated tank swinging a spiked mace tail.',
  inspiration: [
    'armoured plant-eating dinosaurs with tail clubs, and living girdled lizards',
    'iron ore nodules and rusted ironstone in volcanic badlands',
    'a medieval flail and mace (the tail only, grown, never held)',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['volcanic badlands', 'ironstone gullies'],
  plan: 'saurian',
  motion: 'breathe idle, low and heavy; slam attack, swinging the tail club',
  typeLogic:
    'Rock: ore scutes, ironstone spikes and a stone club. Metal: the hide is iron-grey and the studs are dark iron; the line is a living ore body.',
  palette: { base: '#6E7C8C', second: '#D9DEE3', accent: '#B65A34', extra: '#353C47' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'rounded rust-ore scutes on the back, conical ironstone side spikes and a stone club tail',
    metal: 'iron-grey hide with dark iron studs at each scute peak and on the club',
  },
  hook: 'a round ore club on the tail that grows into a spiked mace',
  anchors: [
    'slate iron-grey hide with a pale steel belly',
    'rust-ore scutes with dark iron studs along the back',
    'a broad blunt head with a pale beak-like snout',
  ],
  eyes: 'round and bright on the hatchling, stern from stage 2; rust irises',
  stages: [
    {
      formId: formId('wardnub'),
      name: 'Wardnub',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock', 'metal'],
      change: 'base: a stubby sprawling lizard with three studded ore scutes and a round club tail',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('wardplate'),
      name: 'Wardplate',
      stage: 2,
      from: formId('wardnub'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'metal'],
      change: 'the scutes multiply into two rows of ore plates and conical side spikes grow along the flank',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote: 'Suggested condition: level.',
    },
    {
      formId: formId('wardmace'),
      name: 'Wardmace',
      stage: 3,
      from: formId('wardplate'),
      cls: 'l',
      scale: 1,
      types: ['rock', 'metal'],
      change: 'the back broadens into a high plated dome and the club grows ore spikes into a mace',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote: 'Suggested condition: level.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Zapsand (a sandstone lizard): Wardnub is lower and rounder, slate grey, with a club tail and no glass.',
    'Archetypes avoided: a grey rock-shelled turtle quadruped; a steel-plated horned rhino-like dinosaur; a round boulder creature with arms. The line keeps a lizard head, sprawling legs and a tail club.',
  ],
  nameNotes: 'Ward (guard) + nub; ward + plate; ward + mace.',
  alternates: ['Clubnub', 'Orewarden'],
  lore: 'Old badlands paths are lined with dents where a Wardmace tested the rock before letting anyone pass.',
};
