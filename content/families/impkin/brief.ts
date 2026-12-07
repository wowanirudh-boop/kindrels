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
  stage: 2,
  from: formId('impkin'),
  cls: 'm',
  scale: 1,
  types,
  change,
  anatomy: ['legs', 'tail', 'hands', 'jaws'],
  branchNote: note,
});

// Catalog slot sh-m-01 (forms: sh-m-01-a = impkin, sh-m-01-b = impolith, sh-m-01-c = impugil, sh-m-01-d = imprime, sh-m-01-e = impulsite, sh-m-01-f = impshade, sh-m-01-g = impyre), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('impkin'),
  version: 1,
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
    psychic: 'round violet geode crystals in a symmetric cluster; a calm upright sitting pose',
    fighting: 'huge trapezoid forearms and big fists with gold knuckle pads',
    poison: 'violet lichen dapples on the fur (bulb-like spots)',
    rock: 'angular magnetite shoulder plates with bevelled facets',
    dark: 'hooked crescent claws, a dark mask and a lean crouch',
    fire: 'teardrop ember flame locks on the crown and shoulders',
  },
  hook: 'the long curling tail with a cream tuft and the bare rose face; each branch adds one feature of its place',
  anchors: [
    'the same rose face, muzzle and small round ears on every form',
    'the long curling tail',
    'long arms reaching the ground, short legs',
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
    branch(
      'impolith',
      'Impolith',
      ['psychic', 'rock'],
      'sits upright and calm; geode crystals grow from the tail tip, with a small second cluster on one shoulder',
      'The open branch: levels up with no extra condition (it meditates among the cave geodes).',
    ),
    branch(
      'impugil',
      'Impugil',
      ['fighting', 'light'],
      'huge forearms with gold-lit knuckle pads; a radiant fur crest like sun rays',
      'Levels up on open grassland (plains climate), sparring in the sun.',
    ),
    branch(
      'imprime',
      'Imprime',
      ['poison', 'ice'],
      'frost-lichen fur in violet patches; icicle spikes along the tail; frosty cheek fur',
      'Levels up in falling snow (snow weather) on the frozen lichen fields.',
    ),
    branch(
      'impulsite',
      'Impulsite',
      ['rock', 'electric'],
      'magnetite plates over the shoulders with yellow spark arcs between two shoulder spikes',
      'Levels up underground, among lodestone seams.',
    ),
    branch(
      'impshade',
      'Impshade',
      ['dark'],
      'sooty fur, a dark mask, long hooked claws, a lean crouch and slit eyes',
      'Levels up in fog, when it can raid unseen.',
    ),
    branch(
      'impyre',
      'Impyre',
      ['fire'],
      'steaming fur; an ember-glowing crest and mane on the head and shoulders; ember cheek fur',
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
