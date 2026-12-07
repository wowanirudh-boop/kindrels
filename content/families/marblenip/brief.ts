import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('marblenip'),
  version: 1,
  concept:
    'A blue land crab of the ruin palms with one oversized crushing claw of marbled stone; it grows into a mossy crab whose crusher is a carved stone block.',
  inspiration: [
    'coconut crab: a giant land hermit crab with a tucked abdomen, long antennae, one heavy crusher claw and a blue morph',
    'veined blue-grey marble and the cut, carved blocks of the canopy step-pyramids',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['ruin palm groves on the forest floor', 'collapsed pyramid steps'],
  plan: 'crustacean',
  motion: 'breathes low on its legs; strikes with the crusher claw (Marbleclaw slams it down)',
  typeLogic:
    'Rock: its shell and claw are marbled stone plates with angular facets; it cracks palm nuts and ruin stone alike.',
  palette: { base: '#4F7FB8', second: '#E4DCCB', accent: '#2B3550', extra: '#E3874A' },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'faceted stone carapace plates with marble veins; a crusher claw cut like a stone block with seams',
  },
  hook: 'one oversize crushing claw of marbled stone, held up in front of the body',
  anchors: [
    'blue faceted carapace with cream marble veins',
    'one huge crusher claw (near side) and one small claw',
    'eyes on stalks and long antennae; jointed legs with dark tips',
  ],
  eyes: 'bead eyes on short stalks above the front of the carapace',
  stages: [
    {
      formId: formId('marblenip'),
      name: 'Marblenip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change:
        'base: a small blue land crab with a faceted marbled carapace, a tucked abdomen, eye stalks, long antennae and one oversize marbled crusher claw',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('marbleclaw'),
      name: 'Marbleclaw',
      stage: 2,
      from: formId('marblenip'),
      cls: 'l',
      scale: 1,
      types: ['rock'],
      change:
        'the crusher claw becomes a carved, stone-plated block with step-glyph seams; the carapace grows a stepped, mossy stone ridge',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: none on the crustacean plan yet; Platefist (big raised fists) only in the idea of one oversize limb.',
    'Archetypes avoided: a red river crab with two equal pincers; a hermit crab wearing a found shell or rock (no worn shell); a crab whose body is a boulder with a face; a giant one-clawed water crab with a hammer claw (this one is a blue land crab with stone plates, long antennae and high-arched legs).',
  ],
  nameNotes: 'Marble + nip (a small pinch); marble + claw. Both keep the marble stone idea.',
  alternates: ['Marblepinch', 'Slabclaw'],
  lore: 'Palm climbers hear a Marblenip before they see it: a crack, and another nut drops open.',
};
