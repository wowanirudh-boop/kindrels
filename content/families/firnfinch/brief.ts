import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-3-26 (forms: sh-3-26-a = firnfinch, sh-3-26-b = firnhawk, sh-3-26-c = firnlammer, te-rb-06 = firnseer), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('firnfinch'),
  version: 1,
  concept:
    'A high-pass snow bird whose wing and tail feathers end in icicle tips; it grows from a fluffy finch into a hawk and then a huge bearded vulture.',
  inspiration: [
    'snow finch of high mountain passes',
    'lammergeier (bearded vulture) with its feather beard and ruff',
    'firn (old granular snow) and hoarfrost needles',
  ],
  catalog: {
    kind: 'shared',
    home: 'terrace',
    tier: 4,
    regions: ['tidewater', 'terrace', 'fjord', 'first-wilds'],
  },
  habitats: [
    'Terrace Highlands high pass and firn fields',
    'Fjord Isles sea cliffs',
    'Tidewater winter dunes',
    'First Wilds peaks',
  ],
  plan: 'avian',
  motion: 'Firnfinch bobs; Firnhawk and Firnlammer breathe with wings half spread and swoop to attack',
  typeLogic:
    'Ice: frost grows on its feathers into icicle tips. Air: a high soaring bird of mountain winds. The Terrace branch meditates with the pass monks and trades its frost for a calm violet facial disc (Psychic).',
  palette: { base: '#DDEBF5', second: '#5B8FC9', accent: '#7FE0F0', extra: '#4A5A6E' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'faceted icicle tips hanging from the wing and tail feathers, in glacial cyan',
    air: 'swept, layered crescent wings',
    psychic: 'a round violet facial disc with spiral eye-rings and a circular halo ruff',
  },
  hook: 'the icicle-tipped wing fringe',
  anchors: ['ice-white body and head', 'deep ice-blue back and wings', 'slate beak and talons'],
  eyes: 'round and bright on the finch; keen with a lid on the hawk and vulture; the seer has calm sleepy eyes inside spiral rings',
  stages: [
    {
      formId: formId('firnfinch'),
      name: 'Firnfinch',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ice', 'air'],
      change: 'base: a round fluffy finch with a frost crest, stubby icicle wing tips and little feet',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('firnhawk'),
      name: 'Firnhawk',
      stage: 2,
      from: formId('firnfinch'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'air'],
      change:
        'a sleek hawk with long layered wings raised, icicle-fringed primaries, a hooked beak and talons',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('firnlammer'),
      name: 'Firnlammer',
      stage: 3,
      from: formId('firnhawk'),
      cls: 'l',
      scale: 1,
      types: ['ice', 'air'],
      change:
        'a huge bearded vulture: a feather beard and ruff, both wings spread with long icicle primaries',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('firnseer'),
      name: 'Firnseer',
      stage: 3,
      from: formId('firnhawk'),
      cls: 'l',
      scale: 1,
      types: ['psychic'],
      change:
        'the monastery seer: the same bearded vulture with a violet facial disc, spiral eye-rings and a round halo ruff; no icicles, soft lilac wings folded',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
      branchNote:
        'Terrace Highlands only: Firnhawk levels up on the prayer-flag ridge (climate plains; the ridge-flags habitat once Terrace habitats are registered).',
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill and Puffwick (a round navy seabird); Firnfinch is white and ice-blue with a frost crest and no banded beak.',
    'Archetypes avoided: a legendary ice bird with long tail streamers; a small brown city bird; an owl with a psychic face.',
    'The icicles hang from the feather tips only; the body stays a plain feathered bird.',
  ],
  nameNotes: 'Firn (old snow) + finch; firn + hawk; firn + lammergeier; firn + seer.',
  alternates: ['Rimefinch', 'Frostlammer'],
  lore: 'Pass guides say the icicles on a Firnlammer ring like bells when it lands.',
};
