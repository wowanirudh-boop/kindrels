// Catalog slot: fj-x3-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kelpup'),
  version: 1,
  concept:
    'A kelp-forest sea otter whose fur grows living kelp: a sprig on the pup, a cascading mane on the guardian of the forest.',
  inspiration: [
    'sea otters: dense fur, pale faces, webbed hind feet, floating on their backs with a stone on the chest',
    'giant kelp: long blades with round gas bladders, swaying as a canopy',
    'river otters standing upright on their hind legs to look around',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['kelp forests', 'fjords', 'Harrowhaven harbour'],
  plan: 'biped',
  motion: 'bob idle as the pup floats; sway when standing; lunge attack (Kelpwarden slams)',
  typeLogic:
    'Water: a marine otter that lives and hunts in the kelp forest; webbed feet, a rudder tail and sea-blue fur.',
  palette: { base: '#5C7891', second: '#EFE3C8', accent: '#9A8C2C', extra: '#535A68' },
  typeCueSlot: 'base',
  shapeCues: {
    water: 'long wavy kelp blades, webbed flat hind feet and a flat rudder tail in sea-blue fur',
  },
  hook: 'living kelp fronds with float bladders growing from the crown of its fur',
  anchors: [
    'slate sea-blue fur with a cream face mask and chest',
    'olive kelp fronds with round float bladders',
    'round otter head with a dark nose',
  ],
  eyes: 'gentle on the young stages, stern on Kelpwarden; two, dark',
  stages: [
    {
      formId: formId('kelpup'),
      name: 'Kelpup',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water'],
      change:
        'base: a round pup leaning back as if afloat, two kelp sprigs on its crown, a pebble held to its chest',
      anatomy: ['legs', 'hands', 'tail', 'jaws'],
    },
    {
      formId: formId('kelpaddle'),
      name: 'Kelpaddle',
      stage: 2,
      from: formId('kelpup'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change: 'stands on its webbed hind feet; the tail grows into a long flat rudder',
      anatomy: ['legs', 'hands', 'tail', 'jaws'],
    },
    {
      formId: formId('kelpwarden'),
      name: 'Kelpwarden',
      stage: 3,
      from: formId('kelpaddle'),
      cls: 'l',
      scale: 1,
      types: ['water'],
      change:
        'a tall guardian with heavy clawed forearms; the kelp grows into a mane cascading down its back',
      anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a blue turtle with back cannons (no shell, no cannons) and a small brown fox with a cream ruff (blue-grey fur, otter head, no ruff, no fox ears).',
    'Archetype avoided: a sea-otter starter with a shell blade on its belly; this line has no shell and no weapon, only a pebble on the pup.',
  ],
  nameNotes: 'Kelp + pup / paddle / warden.',
  alternates: ['Kelpkit', 'Fronder'],
  lore: 'Fishers say a kelp forest with a Kelpwarden never breaks loose in a storm: it ties the fronds down itself.',
};
