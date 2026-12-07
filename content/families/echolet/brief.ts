import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('echolet'),
  version: 1,
  concept:
    'A cave-echo puffball with huge listening ears. It hears moods as well as sounds, and grows either into a hovering singer or a silent night stalker.',
  inspiration: ['long-eared bats and desert foxes (ears only)', 'cave echoes and choirs', 'tuning forks'],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 4, regions: ['first-wilds', 'canopy', 'fjord'] },
  habitats: ['First Wilds caverns', 'Canopy Ruins river caves', 'Fjord Isles sea caves'],
  plan: 'round',
  motion: 'Echolet bobs and pounces; Choirwing hovers and swoops; Hushfang breathes low and pounces',
  typeLogic:
    'Normal base: warm grey-brown, no type accent beyond a rosy nose. Psychic branch: violet ear tips, crest and a diamond chest mark; it floats. Dark branch: near-black saddle and mask, fangs and a low stalking pose.',
  palette: {
    base: '#8C7A6A',
    second: '#F0D9C0',
    accent: 'branch: #E07F6A (base), #B07AD8 (psychic), #2A2233 (dark)',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain round body with stub feet',
    psychic: 'ears spread like wings, a crest, floating on a wisp',
    dark: 'ears laid flat, a mask band, fangs and a crouch',
  },
  hook: 'huge ears with cream inner ears, kept on every branch',
  anchors: [
    'warm grey-brown fur',
    'cream inner ears and belly',
    'large round eyes (every branch keeps its eyes)',
  ],
  eyes: 'round, large and glossy (night sight); Hushfang uses oval eyes with cream irises so they stay readable on the dark mask',
  stages: [
    {
      formId: formId('echolet'),
      name: 'Echolet',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['normal'],
      change: 'base: a round body that is mostly head, stub feet, two huge upright ears',
      anatomy: ['legs'],
    },
    {
      formId: formId('choirwing'),
      name: 'Choirwing',
      stage: 2,
      from: formId('echolet'),
      cls: 'm',
      scale: 1,
      types: ['psychic'],
      change:
        'stands up into a pear shape and lifts off; the ears spread sideways like wings with violet tips',
      anatomy: ['floating'],
      branchNote: 'Suggested condition: grows with high friendship by day.',
    },
    {
      formId: formId('hushfang'),
      name: 'Hushfang',
      stage: 2,
      from: formId('echolet'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change: 'drops onto four legs; the ears sweep back flat; a dark saddle, mask and fangs appear',
      anatomy: ['legs', 'jaws', 'tail'],
      branchNote: 'Suggested condition: grows at night in a cave.',
    },
  ],
  lookAlikeWatch: [
    'Must not read as a small furry canid or feline with a neck ruff: no ruff, no pointed muzzle on the base, round body kept.',
    'Not purple-blue: the base stays warm grey-brown on every branch; violet is only an accent on Choirwing.',
    'Archetypes avoided: an eyeless cave bat; a fox with a branching tree of colour swaps.',
  ],
  nameNotes: 'Echo + -let; choir + wing; hush + fang. Branch names share no prefix with the base.',
  alternates: ['Earlet', 'Hollowhum', 'Nightlisten'],
  lore: 'Lost travellers in the deep caves hum a tune; if an Echolet answers, the way out is close.',
};
