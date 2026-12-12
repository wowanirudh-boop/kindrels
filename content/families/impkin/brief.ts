import { familyId, formId, type TypeId } from '../../../src/contracts/ids';
import type { FamilyBrief, StageBrief } from '../../art/plans/types';

const branch = (
  id: string,
  name: string,
  types: [TypeId] | [TypeId, TypeId],
  change: string,
  note: string,
): StageBrief => ({
  formId: formId(id),
  name,
  stage: 3,
  from: formId('impward'),
  cls: 'm',
  scale: 1,
  types,
  change,
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  branchNote: note,
});

// Catalog slot sh-m-01 (forms: sh-m-01-a = impkin, sh-m-01-b = impolith, sh-m-01-c = impugil, sh-m-01-d = imprime, sh-m-01-e = impulsite, sh-m-01-f = impshade, sh-m-01-g = impcinder), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('impkin'),
  version: 2,
  concept:
    'A highland snow macaque youngster: hunched, long arms to the ground, short legs, a long curling tufted tail, a bare rose face and thick cream cheek fur. It adapts to wherever it grows up, and each of its six grown forms carries one new feature of that place.',
  inspiration: [
    'snow macaques bathing in hot springs',
    'mountain monasteries, mines, geodes and frost fields of the highlands',
    'boxers and night raiders of folk tales',
  ],
  catalog: { kind: 'shared', home: 'terrace', tier: 3, regions: ['terrace', 'canopy', 'iron-capital'] },
  habitats: ['terrace hot springs', 'Canopy Ruins treetops', 'Iron Capital rooftops and mine tips'],
  plan: 'climber',
  motion: 'sway idle; pounce attack (Impugil strikes, Impolith hovers its gaze with a calm breathe)',
  typeLogic:
    'Normal base: a plain, adaptable monkey. Each branch takes its type from where it grew up: geodes and meditation (psychic/rock), sunrise boxing (fighting/light), frost lichen (poison/ice), magnetite mines (rock/electric), night raids (dark), hot springs (fire).',
  palette: {
    base: '#B9B2AC',
    second: 'branch: #C8625D (rose face; #E58C84 on Impshade so it reads against the sooty fur)',
    accent: 'branch: #F1ECE4 (impkin cheek fur), #8E6BD1, #F2C230, #8A4FB0, #4A4E5A, #3A3550, #FF7A2A',
    extra: 'branch: #6F6660 (impkin), #9A9488, #F1ECE4, #9FE0F0, #FFE14A, #C2367A, #C8402E',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'plain rounded fur masses and a curling tail',
    psychic: 'violet crystal prisms fanning behind it and a brow gem; a calm cross-legged sitting pose',
    fighting: 'an upright boxer guard with wrapped forearms and big fists with gold knuckle pads',
    poison: 'violet quills and lichen dapples on the fur (bulb-like spots)',
    rock: 'an angular faceted magnetite mantle; a geode stone seat with crystal prisms',
    dark: 'hooked crescent claws, a dark mask, a ragged hooded cape and a low slinking crouch',
    fire: 'teardrop ember flame locks streaming back from the crown and shoulders in a leap',
  },
  hook: 'the long curling tail with a cream tuft and the bare rose face; each branch adds one feature of its place',
  anchors: [
    'the same rose face, muzzle and small round ears on every form',
    'the long curling tail',
    'long arms and short legs (each branch holds them in its own posture: seated, upright, hunched, knuckle-walking, slinking, leaping)',
  ],
  eyes: 'round and bright in the rose face (impshade: slit, red-violet; impolith: calm, half-lidded)',
  stages: [
    {
      formId: formId('impkin'),
      name: 'Impkin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal'],
      change: 'base: a hunched young macaque with a curling cream-tufted tail',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('impward'),
      name: 'Impward',
      stage: 2,
      from: formId('impkin'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Impolith',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    branch(
      'impolith',
      'Impolith',
      ['psychic', 'rock'],
      'sits cross-legged and still on a geode stone, hands on its knees, eyes half shut; violet crystal prisms rise behind its shoulders and a gem marks its brow',
      'The open branch: levels up with no extra condition (it meditates among the cave geodes).',
    ),
    branch(
      'impugil',
      'Impugil',
      ['fighting', 'light'],
      'stands upright on two legs in a boxer guard, cloth-wrapped forearms and fists with gold-lit knuckle pads; a full ring of light rays round its head',
      'Levels up on open grassland (plains climate), sparring in the sun.',
    ),
    branch(
      'imprime',
      'Imprime',
      ['poison', 'ice'],
      'hunches low under a fan of violet quills with frosted tips; its long tail lies curled on the ground; lichen patches and frosty cheek fur',
      'Levels up in falling snow (snow weather) on the frozen lichen fields.',
    ),
    branch(
      'impulsite',
      'Impulsite',
      ['rock', 'electric'],
      'walks on all four limbs on thick knuckles under a faceted magnetite mantle; its tail is jagged and sparks crackle off it',
      'Levels up underground, among lodestone seams.',
    ),
    branch(
      'impshade',
      'Impshade',
      ['dark'],
      'slinks low and long under a ragged hooded cape of sooty fur, tail raised in a hook over its back, a dark mask, slit eyes and hooked claws',
      'Levels up in fog, when it can raid unseen.',
    ),
    branch(
      'impcinder',
      'Impcinder',
      ['fire'],
      'leaps up and forward from one foot, arms reaching; an ember flame mane streams back from its crown and shoulders; ember cheek fur',
      'Levels up in a hot place (hot climate), such as the hot springs.',
    ),
  ],
  lookAlikeWatch: [
    'Roster: Curlguard and Platefist (upright plated pangolin brawlers); Impugil keeps fur and a monkey face, with no plates.',
    'Archetypes avoided: a fire monkey with a flaming tail tip; a fist-fighting monkey with a pig nose; a wise sitting monkey with a covered face.',
    'Not a canid or feline in any branch; every branch keeps the rose face, round ears, long arms and curling tail.',
  ],
  nameNotes:
    'Imp (mischief, small) + kin. Branches: imp + lith (stone), pugil (boxer), rime (frost), pulse (electric) + -ite (mineral), shade, pyre.',
  alternates: ['Snowkin', 'Macakin'],
  lore: 'Impkin troops raid terrace orchards; what each youngster grows into tells the farmers where the troop spent the winter.',
};
