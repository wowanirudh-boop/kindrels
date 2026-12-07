import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-36 (forms: sh-2-36-a = fossipinch, sh-2-36-b = fossiclast), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fossipinch'),
  version: 2,
  concept:
    'A mountain-stream rock crab whose carapace is a slab of fossil-bearing limestone, with an ammonite spiral set in its back, stone-knuckled claws and stalked eyes.',
  inspiration: [
    'freshwater crabs of mountain streams',
    'ammonite fossils in split limestone',
    'scree slopes and lichen-flecked boulders',
  ],
  catalog: { kind: 'shared', home: 'terrace', tier: 3, regions: ['terrace', 'starwell', 'fjord'] },
  habitats: ['terrace stream beds', 'scree under the quarries', 'fjord shingle'],
  plan: 'crustacean',
  motion: 'breathe idle; strike attack with a claw (Fossiclast slams with the crushing claw)',
  typeLogic:
    'Rock: its shell is limestone with fossils in it, angular and flat-topped, and it hides in scree.',
  palette: { base: '#8A8F7A', second: '#D9D3C0', accent: '#C9A24A', extra: '#4A4E44' },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'an angular slab carapace with strata seams and broken facets, a spiral ammonite fossil',
  },
  hook: 'the ammonite spiral set in the carapace',
  anchors: [
    'grey-green granite carapace with pale limestone strata',
    'stone-knuckled claws with dark tips',
    'stalked bead eyes',
  ],
  eyes: 'bead, two, on short stalks above the front of the carapace',
  stages: [
    {
      formId: formId('fossipinch'),
      name: 'Fossipinch',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change:
        'base: a low slab crab on legs splayed wide and down, one ammonite outcrop on its back, claws held forward',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('fossiclast'),
      name: 'Fossiclast',
      stage: 2,
      from: formId('fossipinch'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change:
        'stands taller on wider-splayed legs; the carapace becomes a broken boulder with stone spires and three fossil spirals; one claw grows into a huge crushing claw raised high',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: no other crab; keep the fossil as a spiral shell set in stone, never a snail riding on top.',
    'Archetypes avoided: a hermit crab in a borrowed shell; a fossil skeleton creature; a living boulder with arms.',
  ],
  nameNotes: 'Fossil + pinch; fossil + -clast (a broken rock fragment). Shared "fossi" root.',
  alternates: ['Ammocrab', 'Stratapinch'],
  lore: 'Quarry workers split stones on the terrace and sometimes find a Fossipinch still asleep inside.',
};
