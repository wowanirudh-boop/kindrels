// Catalog slot: fj-x3-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kelpcalf'),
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
  motion: 'bob idle; sway when standing (Kelpwarden); lunge attack (Kelpwarden slams)',
  typeLogic:
    'Water: a marine otter that lives and hunts in the kelp forest; webbed feet, a rudder tail and sea-blue fur.',
  palette: { base: '#5C7891', second: '#EFE3C8', accent: '#9A8C2C', extra: '#535A68' },
  typeCueSlot: 'base',
  shapeCues: {
    water: 'long wavy kelp blades, webbed flat hind feet and a flat rudder tail in sea-blue fur',
  },
  hook: 'a ruff of living kelp blades with float bladders growing from the nape of its fur',
  anchors: [
    'slate sea-blue fur with a cream face mask and chest',
    'olive kelp fronds with round float bladders',
    'flat broad otter head with tiny low ears, whisker pads and a slate nose',
    'long sinuous body and a thick tapering rudder tail',
  ],
  eyes: 'gentle on the young stages, stern on Kelpwarden; two, dark',
  stages: [
    {
      formId: formId('kelpcalf'),
      name: 'Kelpcalf',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water'],
      change:
        'base: a long-bodied pup leaning back as if afloat, a short ruff of kelp blades from the nape over the shoulders, a pebble held to its chest',
      anatomy: ['legs', 'hands', 'tail', 'jaws'],
    },
    {
      formId: formId('kelpaddle'),
      name: 'Kelpaddle',
      stage: 2,
      from: formId('kelpcalf'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'its tail grows into a long, thick rudder and it rises into a semi-upright crouch, ready to dive; the kelp ruff lengthens along its neck',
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
        'stands tall and upright with a broad chest and clawed forearms; the kelp grows into a mane cascading down its back to the ground',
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
