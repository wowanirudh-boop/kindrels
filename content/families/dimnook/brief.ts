import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dimnook'),
  version: 2,
  concept:
    'A shaggy cellar ape of the monastery vaults: small, sly and pale-faced, it grows into a hulking hunched night guardian cloaked in its own long fur.',
  inspiration: [
    'mountain snow-ape folklore and real great apes: long arms, knuckle-walking, big flat feet',
    'monastery cellars and storerooms, lamp-lit night watches and long wool cloaks',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['monastery cellars and vaults', 'grain stores and caves under the terraces'],
  plan: 'biped',
  motion: 'sway idle (Dimnook shifts from foot to foot); strike attack (Dimvault hammers with its fists)',
  typeLogic:
    'Dark: a creature of cellars and night, indigo-shadowed and sly, lamp-gold eyes under a shaggy brow. Normal: underneath it is a plain, shaggy ape.',
  palette: { base: '#3E3A66', second: '#DAD5E6', accent: '#F2B84B', extra: '#25223F' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'indigo-black shaggy masses, a hooded brow shading the eyes, a cloak-like mantle and a crouch',
    normal: 'a plain ape body: long arms, rounded head, big flat feet',
  },
  hook: 'a shaggy hood of fur swept back from the brow over the shoulders, growing into a long mantle',
  anchors: [
    'pale lavender face mask framed by indigo shag',
    'long arms with pale palms and big pale flat feet',
    'lamp-gold eyes under a heavy shaggy brow',
  ],
  eyes: 'keen (narrow, sly) with lamp-gold irises, two, set in the pale mask under the brow fringe',
  stages: [
    {
      formId: formId('dimnook'),
      name: 'Dimnook',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark', 'normal'],
      change:
        'base: a small shaggy ape standing upright on its big flat feet, long arms hanging to its knees, a swept-back shaggy hood',
      anatomy: ['legs', 'hands', 'jaws'],
    },
    {
      formId: formId('dimhollow'),
      name: 'Shadenook',
      stage: 2,
      from: formId('dimnook'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'normal'],
      change: 'A developing crest and the emerging markings of Dimvault',
      anatomy: ['legs', 'hands', 'jaws'],
    },
    {
      formId: formId('dimvault'),
      name: 'Dimvault',
      stage: 3,
      from: formId('dimhollow'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'normal'],
      change:
        'hulking and horizontal, knuckle-walking on huge fists with its shoulders high and its head low between them; the shaggy hood grows into a long mantle of locks that sweeps back over the shoulders',
      anatomy: ['legs', 'hands', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Platefist and Dewmantle (other long-armed apes): Dimnook is indigo and shaggy with a pale mask, no plates, no moss.',
    'Archetypes avoided: a white snow yeti with blue horns; a pig-nosed fighting monkey; a hooded thief with a worn mask or a sack.',
    'The mask is its own pale face fur and the mantle its own coat: nothing worn, no lantern carried.',
  ],
  nameNotes: 'Dim (shadow, cellar dark) + nook; dim + vault. Shared sound: "Dim-".',
  alternates: ['Cellarape', 'Murkshag'],
  lore: 'Monastery cooks say a Dimnook in the cellar means the stores will last the winter; a Dimvault at the door means no thief will reach them.',
};
