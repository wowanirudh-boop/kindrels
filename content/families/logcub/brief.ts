// Catalog slot: sh-3-22
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('logcub'),
  version: 2,
  concept:
    'A hearth bear of the fjord pine woods: its shoulder fur glows like banked embers, its pelt grows in ridges like bark, and its paws leave warm prints in the snow.',
  inspiration: [
    'brown bears with their heavy shoulder hump',
    'banked embers in a hearth and the furrowed bark of old pines',
  ],
  catalog: {
    kind: 'shared',
    home: 'fjord',
    tier: 4,
    regions: ['fjord', 'canopy', 'iron-capital', 'first-wilds'],
  },
  habitats: ['pine woods above the fjord', 'abandoned hearths and charcoal kilns'],
  plan: 'heavy',
  motion: 'breathe idle with the ember mane flickering; slam attack (Logblaze lunges from its hind legs)',
  typeLogic:
    'Normal: a plain, sturdy bear of the woods with round masses. Fire: the heat of a banked hearth lives in its shoulder fur, so the ember mane and glowing paw pads carry the cue.',
  palette: { base: '#9A3A2C', second: '#3B2626', accent: '#FFA23A', extra: '#EED3A6' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'teardrop flame-tipped locks in the shoulder mane and glowing ember pads',
    normal: 'a round, soft bear body with round ears and a plain muzzle',
  },
  hook: 'the ember mane: flame-tipped glowing shoulder fur, larger every stage',
  anchors: [
    'deep ember-red fur with dark bark-like furrows',
    'cream muzzle with a dark nose',
    'round ears and heavy paws with cream claws',
  ],
  eyes: 'gentle on the cub, stern later; two, with glowing amber irises',
  stages: [
    {
      formId: formId('logcub'),
      name: 'Logcub',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire', 'normal'],
      change:
        'base: a round cub sitting back on its rump, hind feet forward, with a big head and a small tuft of ember fur on the shoulders',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('logsmolder'),
      name: 'Logsmolder',
      stage: 2,
      from: formId('logcub'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'normal'],
      change:
        'a long, low bear in mid-stride with its head carried low, a high shoulder hump and a smouldering mane; adds a row of dark bark ridges along the spine',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('logblaze'),
      name: 'Logblaze',
      stage: 3,
      from: formId('logsmolder'),
      cls: 'l',
      scale: 1,
      types: ['fire', 'normal'],
      change:
        'rears into a forward lunge on one hind leg, the other striding back, clawed forepaws reaching; the mane blazes over both shoulders and the bark ridges run down the back',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Curlguard and Platefist (red, upright, clawed); keep the bear round-eared and furred, with no plates or fists.',
    'Archetypes avoided: a bull with a flaming mane; a fire lizard with a flame tail; a bear with a log for a body or a teddy-bear toy.',
    'The bark look is only fur furrows and ridges; it is a living bear, never a log with a face.',
  ],
  nameNotes: 'Log (the hearth log) + cub; log + smoulder; log + blaze. Shared sound: "log".',
  alternates: ['Hearthcub', 'Emberursa'],
  lore: 'Woodcutters leave a Logcub the first log of winter; in return their hearths never go out.',
};
