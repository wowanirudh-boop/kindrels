import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dawnsprig'),
  version: 1,
  concept:
    'A paddy crane of the flooded terraces whose crest and tail plumes are living rice seedlings; it grows into a tall dancer with sweeping rice-ear plumes and green layered wing panels.',
  inspiration: [
    'crowned cranes and paddy egrets (white body, red crown, long dark legs, the courtship dance)',
    'young rice seedlings planted out in flooded terrace paddies at dawn',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['flooded rice terraces', 'the reed margins of terrace reservoirs'],
  plan: 'wader',
  motion: 'bobs on its stilt legs and strikes with its bill; Dawnstilt sways slowly',
  typeLogic:
    'Grass: rice seedlings sprout from its crown and tail and ripen into rice ears as it grows. Water: it lives knee-deep in the flooded paddies; its long legs and bill are wet slate-teal to the waterline.',
  palette: { base: '#EAF2DF', second: '#2F5560', accent: '#6DBA4A', extra: '#D8413A' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'rice-seedling leaf blades as a crest and drooping tail plumes, ripening into rice ears',
    water: 'a long S-curved neck and long wet slate-teal legs and bill, all long curves',
  },
  hook: 'a crest of green rice-seedling blades sprouting from behind the red crown',
  anchors: [
    'white body with a red crown patch',
    'long slate-teal legs and bill, wet to the waterline',
    'drooping green seedling tail plumes',
  ],
  eyes: 'oval (Dawnsprig) then keen (Dawnstilt), two, dark irises close behind the bill base',
  stages: [
    {
      formId: formId('dawnsprig'),
      name: 'Dawnsprig',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'water'],
      change:
        'base: a downy crane chick crouched on short legs with its neck tucked, a two-leaf seedling crest and seedling tail plumes',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('dawnstem'),
      name: 'Dawnstem',
      stage: 2,
      from: formId('dawnsprig'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'water'],
      change: 'A developing crest and the emerging markings of Dawnstilt',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('dawnstilt'),
      name: 'Dawnstilt',
      stage: 3,
      from: formId('dawnstem'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'water'],
      change:
        'tall on long legs with an S-curved neck, dancing on one leg with its wings thrown open and raised; the crest becomes sweeping rice-ear plumes and the primaries become layered green leaf feathers',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Stiltsprout (a sprout on stilt roots, wet to the waterline). Keep this a real bird: feathered body, beak, toes; slate-teal legs, not roots.',
    'Archetypes avoided: a flamingo-pink one-legged wader; a dancing crane in martial poses; a bird with a flower on its head. The plants are rice blades and ears only.',
  ],
  nameNotes: 'Dawn (paddy work starts at dawn) + sprig; dawn + stilt. Shared morpheme: "dawn".',
  alternates: ['Paddysprig', 'Riceheron'],
  lore: 'Planters wait for the first Dawnsprig to step into a paddy before they plant it.',
};
