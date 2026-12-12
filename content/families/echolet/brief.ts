import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('echolet'),
  version: 4,
  concept:
    'A cave-echo puffball with huge listening ears. It hears moods as well as sounds, and grows either into a hovering singer or a silent night stalker.',
  inspiration: ['long-eared bats and desert foxes (ears only)', 'cave echoes and choirs', 'tuning forks'],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 4, regions: ['first-wilds', 'canopy', 'fjord'] },
  habitats: ['First Wilds caverns', 'Canopy Ruins river caves', 'Fjord Isles sea caves'],
  plan: 'chiropter',
  motion: 'Echolet bobs and pounces; Choirwing hovers and swoops; Hushfang breathes low and pounces',
  typeLogic:
    'Normal base: mauve-grey fur and plum wings, no type accent beyond a rosy nose. Psychic branch: violet wing tips and crest; it hovers with its wings spread. Dark branch: the wings fold into a cloak over a low stalking body, with a near-black mask and fangs.',
  palette: {
    base: '#8A7484',
    second: '#F2DCCB',
    extra: '#5A4658',
    accent: 'branch: #E07F6A (base), #B07AD8 (psychic), #2A2233 (dark)',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain round furry ball with stub feet and two small bat wings',
    psychic: 'wide scalloped wings with violet tips, a crest, floating on a wisp',
    dark: 'folded wings it walks on, the membranes laid flat along its back like a dark mantle; ears swept back, a mask band, fangs and a crouch',
  },
  hook: 'huge ears with cream inner ears, kept on every branch',
  anchors: [
    'mauve-grey fur and dusky plum membrane wings',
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
      change:
        'base: a round furry bat-ball that is mostly head, stub feet, two small scalloped wings and two huge upright ears',
      anatomy: ['legs', 'wings'],
    },
    {
      formId: formId('echowing'),
      name: 'Echowing',
      stage: 2,
      from: formId('echolet'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Choirwing',
      anatomy: ['legs', 'wings'],
    },
    {
      formId: formId('choirwing'),
      name: 'Choirwing',
      stage: 3,
      from: formId('echowing'),
      cls: 'm',
      scale: 1,
      types: ['psychic'],
      change:
        'stands up into a pear shape and lifts off on wide scalloped wings with violet tips; the ears stay huge and upright',
      anatomy: ['floating', 'wings'],
      branchNote: 'Suggested condition: grows with high friendship by day.',
    },
    {
      formId: formId('hushfang'),
      name: 'Hushfang',
      stage: 3,
      from: formId('echowing'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change:
        'drops low and stalks on its folded wings, the membranes folded flat along the back; the ears sweep back; a dark mask and fangs appear',
      anatomy: ['legs', 'jaws', 'wings'],
      branchNote: 'Suggested condition: grows at night in a cave.',
    },
  ],
  lookAlikeWatch: [
    'Must not read as a small furry canid or feline with a neck ruff: no ruff, no pointed muzzle on the base, round body kept.',
    'Not purple-blue: the base stays mauve-grey on every branch; violet is only an accent on Choirwing.',
    'Archetypes avoided: an eyeless blue cave bat with a huge mouth; a fox with a branching tree of colour swaps.',
  ],
  nameNotes: 'Echo + -let; choir + wing; hush + fang. Branch names share no prefix with the base.',
  alternates: ['Earlet', 'Hollowhum', 'Nightlisten'],
  lore: 'Lost travellers in the deep caves hum a tune; if an Echolet answers, the way out is close.',
};
