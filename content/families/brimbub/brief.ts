import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('brimbub'),
  version: 4,
  concept:
    'A sulphur-gold newt of the crater hot springs: warty glossy skin, a flame-red breeding crest along its back and violet sulphur bubbles boiling off it. Grown, it rears up on its forelegs with the crest blazing.',
  inspiration: [
    'crested newts in breeding dress: a tall wavy skin crest along the back and tail, warty skin with toxic glands',
    'bubbling sulphur hot springs with yellow crusts, and a pot boiling over',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['crater pools', 'underground springs (if the underground layer is approved)'],
  plan: 'saurian',
  motion: 'breathe idle with the bubbles swelling; lunge attack',
  typeLogic:
    'Fire: it basks in boiling springs and its breeding crest burns flame-red with teardrop tips. Poison: toxic glands in its warty skin and violet sulphur-fume bubbles.',
  palette: {
    base: '#EDB82E',
    second: '#FFF6D6',
    accent: '#E2552B',
    extra: '#8E4FB0',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'teardrop flame tips along the crest',
    poison: 'round bubbles and gland bulbs: violet fume bubbles, cream gland warts and violet irises',
  },
  hook: 'a flame-edged crest along the back of a sulphur-gold newt, with violet bubbles rising off it',
  anchors: [
    'sulphur-gold glossy skin with a pale belly and cream gland warts',
    'flame-red breeding crest with teardrop tips',
    'violet fume bubbles',
    'violet irises',
  ],
  eyes: 'round on top of the head with violet irises; keen when grown',
  stages: [
    {
      formId: formId('brimbub'),
      name: 'Brimbub',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['fire', 'poison'],
      change: 'base: a small sprawling newt with a low flame crest and three fume bubbles',
      anatomy: ['legs', 'tail'],
    },
    {
      formId: formId('brimfoam'),
      name: 'Brimfoam',
      stage: 2,
      from: formId('brimbub'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'poison'],
      change: 'A developing crest and the emerging markings of Brimboil',
      anatomy: ['legs', 'tail'],
    },
    {
      formId: formId('brimboil'),
      name: 'Brimboil',
      stage: 3,
      from: formId('brimfoam'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'poison'],
      change:
        'grows into a big newt reared up on straight forelegs, the crest blazing tall along the whole back and more bubbles boiling off it',
      anatomy: ['legs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: an orange bipedal fire lizard with a flame-tipped tail. This is a sprawling gold newt on four legs, the tail has no flame and the fire is a skin crest on the back.',
    'Danger list: a purple sludge blob. Violet is kept to small bubbles and irises; the body is a clean gold newt.',
    'Roster: Phosella (wine-red fire salamander with flame lobes on the nape, always flat). Brimbub is sulphur gold with a continuous crest from nape to tail and violet bubbles, and Brimboil rears up.',
    'Roster: Ignitad and Cindrime (hot-spring newts with gill frills or ice plates on the head); Brimbub has no gill frills and its cue is the back crest.',
  ],
  nameNotes: 'Brimstone + bub (bubble); brim + boil. Shared morpheme "brim".',
  alternates: ['Sulphub', 'Brimbubble'],
  lore: 'Travellers boil eggs in the crater pools; a Brimboil decides whose eggs are done.',
};
