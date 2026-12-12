// Catalog slot: sh-2-50 (branch fj-rb-06: Lithmurk)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lithgaze'),
  version: 1,
  concept:
    'A sea-cliff lizard whose back scutes look like carved runestones; it holds a stare that seems to read the walker. In the fjord sea caves a venom-dark branch grows instead.',
  inspiration: [
    'wall lizards and spiny-backed agamas basking on sea cliffs',
    'carved runestones and standing stones on northern headlands',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 3, regions: ['tidewater', 'fjord', 'iron-capital'] },
  habitats: [
    'sunny sea cliffs of the fjord',
    'harbour walls of Tidewater',
    'old monument stones in the city',
  ],
  plan: 'saurian',
  motion: 'breathe idle with a slow head tilt; lunge attack (Lithmurk strikes low)',
  typeLogic:
    'Rock: the back scutes are angular stone slabs, standing stones on Lithglyph. Psychic: each stone carries a round violet glyph and the eyes hold a fixed violet stare; Lithglyph adds a third-eye brow stone. Dark/poison branch: the runestones darken and their tips hook back into crescent spines, the glyphs turn acid green, and venom drips from its fangs.',
  palette: { base: '#9E7B82', second: '#EED9D4', accent: '#B463D6', extra: '#C9BDB7' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'angular stone slabs with flat faces and carved staves along the back',
    psychic: 'round violet glyph rings on the stones, a symmetrical fixed stare, a third-eye stone',
    dark: 'hooked crescent spines along the back, a low stalking crouch with raised elbows',
    poison: 'dripping fangs and acid-green glints on the spines',
  },
  hook: 'a row of carved runestone scutes along the back, each with a round violet glyph',
  anchors: [
    'rose-grey scaly lizard body with a pale belly',
    'stone scutes along the spine',
    'large keen eyes that hold a stare',
  ],
  eyes: 'keen (narrowed, focused), two, violet iris; Lithmurk keeps the keen eyes with an acid-green iris',
  stages: [
    {
      formId: formId('lithgaze'),
      name: 'Lithgaze',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock', 'psychic'],
      change:
        'base: a small sprawling cliff lizard with three carved runestone scutes, head raised in a steady stare and a curled tail',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('lithwatch'),
      name: 'Lithwatch',
      stage: 2,
      from: formId('lithgaze'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'psychic'],
      change: 'A developing crest and the emerging markings of Lithglyph',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('lithglyph'),
      name: 'Lithglyph',
      stage: 3,
      from: formId('lithwatch'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'psychic'],
      change:
        'rises high on straight forelegs, the scutes grow into four tall standing stones; adds a third-eye brow stone',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('lithmurk'),
      name: 'Lithmurk',
      stage: 3,
      from: formId('lithwatch'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'poison'],
      change:
        'drops into a low stalking crouch with elbows raised; its mauve scales and runestones darken, each stone tip hooks back into a crescent spine, the glyphs turn acid green and venom drips from new fangs',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Fjord branch: evolves only when it levels up inside a fjord sea cave (dark, salt-wet stone).',
    },
  ],
  lookAlikeWatch: [
    'Roster: Zapsand (rose sandstone lizard with a glass tube) shares a warm stone colour; Lithgaze stays rose-grey, scaly and slim, with separate slabs and violet glyphs, never a glass crest.',
    'Archetypes avoided: a fire lizard with a flame tail; a green leaf-tailed gecko; a rock-armoured horned dinosaur.',
    'The glyphs are simple rings and staves, never letters of a real script.',
  ],
  nameNotes: 'Lith (stone) + gaze; lith + rune; lith + murk. Shared sound: "lith".',
  alternates: ['Runeskink', 'Starestone'],
  lore: 'Cliff walkers leave a pebble on a Lithglyph’s stones; it remembers every face that does.',
};
