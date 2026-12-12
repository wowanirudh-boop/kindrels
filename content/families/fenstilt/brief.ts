import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-15 (forms: sh-2-15-a = fenstilt, sh-2-15-b = fenstrider, te-rb-02 = fengale), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fenstilt'),
  version: 1,
  concept:
    'A rice-paddy crane-heron that stalks the flooded terraces on stilt legs, with a bare red crown and a plume of nape feathers; it grows tall with a fan of back plumes, or, in the mountain wind, into a sky-blue streamer-plumed glider.',
  inspiration: [
    'sarus crane: tall grey crane with a bare red head',
    'paddy egrets and their breeding plumes',
    'mountain wind streaming prayer flags over the high pass (the branch)',
  ],
  catalog: {
    kind: 'shared',
    home: 'terrace',
    tier: 4,
    regions: ['terrace', 'fjord', 'iron-capital', 'first-wilds'],
  },
  habitats: ['flooded rice terraces', 'marsh edges', 'canal banks'],
  plan: 'wader',
  motion: 'bob idle (a slow stalking step); strike attack with the bill',
  typeLogic:
    'Normal: a plain, familiar paddy bird in soft buff. Air (Terrace branch): the mountain wind lifts its wings and streams its plumes into long sky-blue ribbons of feather.',
  palette: { base: '#E8C9B5', second: '#3D3A44', accent: '#9CC45A', extra: '#D94A3A' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain soft oval body in warm buff, rounded wing coverts',
    air: 'raised swept wings and long sky-blue streamer plumes flowing back like crescents',
  },
  hook: 'the nape plume and bare red crown (stage 1); the back plume fan (stage 2); sky streamers (branch)',
  anchors: [
    'peach-buff body with layered wing coverts edged in paddy green',
    'a bare red crown patch',
    'charcoal stilt legs with knee joints and long toes, a long charcoal bill',
  ],
  eyes: 'keen with a green iris (a patient hunter); set behind the bill base, under the red crown',
  stages: [
    {
      formId: formId('fenstilt'),
      name: 'Fenstilt',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal'],
      change: 'base: a downy young crane-heron on stilt legs, a short S neck, a red crown and a nape plume',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('fenstride'),
      name: 'Fenwander',
      stage: 2,
      from: formId('fenstilt'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Fenstrider',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('fenstrider'),
      name: 'Fenstrider',
      stage: 3,
      from: formId('fenstride'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'stands tall with a long S neck; a fan of back plumes rises over dark wing tips',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('fengale'),
      name: 'Fengale',
      stage: 3,
      from: formId('fenstride'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change:
        'long wings raised mid-stride; long sky-blue streamer plumes flow back in the wind and the crest is blown back',
      anatomy: ['beak', 'wings', 'legs'],
      branchNote:
        'Terrace Highlands only: Fenstilt levels up in the snow of the windy high pass (climate cold; the icefall-snow habitat once Terrace habitats are registered).',
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill (seabird with a banded beak); this line is a tall wader with a plain long bill and a red crown.',
    'Archetypes avoided: a pink flamingo standing on one leg; a stork carrying a bundle; a long-legged bird with a sword bill.',
    'The streamers are feathers growing from the nape and tail, never ribbons or flags tied on.',
  ],
  nameNotes: 'Fen (marsh) + stilt; fen + strider; fen + gale (the branch). Shared root: fen-.',
  alternates: ['Paddystilt', 'Marshcrane'],
  lore: 'Farmers plant the first rice where a Fenstrider stands at dawn; where a Fengale flies, a storm comes over the pass.',
};
