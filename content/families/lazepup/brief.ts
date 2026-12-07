// Catalog slot: sh-3-20
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lazepup'),
  version: 1,
  concept:
    'A harbour seal that spends low tide basking on the skerries in a curved "banana" pose, head and hind flippers raised; it grows into a vast bull with blubber-folded neck and tusk-like canines.',
  inspiration: [
    'harbour seals hauled out on tidal rocks, holding head and tail flippers up off the cold stone',
    'the folded necks and long canines of big bull seals',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 2, regions: ['fjord', 'sky-shelf'] },
  habitats: ['skerries and tidal rocks', 'harbour slipways'],
  plan: 'pinniped',
  motion: 'breathe idle with a slow rocking of the raised flippers; slam attack (a belly flop)',
  typeLogic:
    'Normal: an everyday harbour animal with no element; plain, soft, rounded masses and a calm, sleepy face carry the cue.',
  palette: { base: '#8E9DB0', second: '#E4E8EE', accent: '#4C5A6E', extra: '#EADFC4' },
  typeCueSlot: 'base',
  shapeCues: { normal: 'plain rounded masses, soft wedge flippers and a smooth dappled coat' },
  hook: 'the basking curve: head up and dark hind flippers fanned high off the rock, higher every stage',
  anchors: [
    'silver blue-grey coat with dark slate dapples and a pale belly',
    'pale whisker-pad muzzle with a dark nose',
    'large round dark eyes',
  ],
  eyes: 'wide (large, round, dark and glossy), two, set high on the head; a small smile seam on the muzzle',
  stages: [
    {
      formId: formId('lazepup'),
      name: 'Lazepup',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal'],
      change:
        'base: a plump pup with a big round head, lying in a gentle curve with its hind flippers tipped up',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
    {
      formId: formId('lazehaul'),
      name: 'Lazehaul',
      stage: 2,
      from: formId('lazepup'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change:
        'a longer body propped tall on one fore flipper, head lifted high, flippers raised into a deep curve; adds a first blubber fold at the neck',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
    {
      formId: formId('lazeberg'),
      name: 'Lazeberg',
      stage: 3,
      from: formId('lazehaul'),
      cls: 'xl',
      scale: 1,
      types: ['normal'],
      change:
        'a vast bull with a massive chest and a neck stacked in blubber folds, head thrust forward; adds two long cream canine tusks',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Narwee and Spirewhal (round sea creatures in blue); keep the seal on its belly with flippers and dapples, never a tusk on the snout or a tail fluke.',
    'Archetypes avoided: a white seal with a horn; a walrus with a big moustache; a seal balancing a ball.',
    'The canines point down from the upper lip and stay short of the chest, so the bull never reads as a walrus.',
  ],
  nameNotes:
    'Laze (basking) + pup; laze + haul (hauled out); laze + berg (a mountain of a seal). Shared sound: "laze".',
  alternates: ['Skerrypup', 'Baskling'],
  lore: 'Fishers count the skerries by the Lazepups on them; a bare skerry means a storm is coming.',
};
