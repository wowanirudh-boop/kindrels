// Catalog slot: sh-3-47 (sh-3-47-a, sh-3-47-b, sh-3-47-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('riftspin'),
  version: 3,
  concept:
    'A slate stone spider of the floating islands whose abdomen grows pale quartz points charged with cyan current. The spiderling crouches with a big head and three small points; it stalks on long arched legs with its abdomen tipped up under a bigger crown, and grown it rears on its back legs, front legs raised, its abdomen cracked open like a geode round a glowing cyan core.',
  inspiration: [
    'heavy-bodied ground spiders: a stout head-thorax, jointed banded legs and a threat pose that rears up on the back legs with the front legs raised',
    'quartz geodes and crystal points',
    'piezoelectric quartz: crystal that gives off a spark when struck',
  ],
  catalog: { kind: 'shared', home: 'sky-shelf', tier: 3, regions: ['fjord', 'canopy', 'sky-shelf'] },
  habitats: ['rifts between floating islands', 'fjord cliff cracks', 'ruined towers in the canopy'],
  plan: 'arachnid',
  motion: 'breathe idle crouched; pounce attack, slam for Riftloom (it rears and drops its front legs)',
  typeLogic:
    'Rock: a slate stone abdomen crowned by pale hexagonal quartz points that grow into a split geode. Electric: the quartz is piezoelectric; a cyan crackle seam runs across the abdomen, the eyes and fang tips glow cyan, and on Riftloom the geode core itself glows.',
  palette: { base: '#66788F', second: '#E4EDF7', accent: '#3FE6F2', extra: '#3A4558' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric:
      'a cyan crackle seam across the abdomen, cyan eyes and fang tips; a glowing cyan geode core on Riftloom',
    rock: 'a slate abdomen crowned by pale hexagonal quartz points; a split geode on Riftloom',
  },
  hook: 'a slate abdomen crowned by pale quartz points (a split geode with a glowing cyan core on Riftloom)',
  anchors: [
    'slate blue-grey body and jointed legs with knee caps and pale quartz bands below the knees; dark slate far legs',
    'pale quartz points on the abdomen, three, then four, then a crown bursting from a split geode',
    'a cyan crackle seam on the abdomen (a glowing geode core on Riftloom)',
  ],
  eyes: 'two round eyes with cyan irises at the front of the small head-thorax',
  stages: [
    {
      formId: formId('riftspin'),
      name: 'Riftspin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'rock'],
      change:
        'base: a spiderling hunched low on short bent banded legs, its head-thorax big for its body, three small quartz points on a round abdomen',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('riftweave'),
      name: 'Riftweave',
      stage: 2,
      from: formId('riftspin'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'rock'],
      change:
        'stalks on long arched legs, one front leg reaching out ahead, its abdomen tipped up under a bigger crown of four large quartz points with a cyan crackle seam across it',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('riftloom'),
      name: 'Riftloom',
      stage: 3,
      from: formId('riftweave'),
      cls: 'l',
      scale: 1,
      types: ['electric', 'rock'],
      change:
        'rears on its back legs with its front legs raised high; the big abdomen has split open along the top into a geode, a glowing cyan core with large quartz points bursting from it and crackle seams down its sides',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster arachnids: Spindot (spiny star plate, round orb web), Sablepinch (pseudoscorpion) and Jawdash (scorpion). Riftspin has no web: a slate spider with crystal points instead of spines.',
    'Archetypes avoided: a yellow fuzzy spider; a spider with a face pattern on its back; a crystal golem; an electric tick. The abdomen carries quartz, never a face.',
    'No balls, rings, wheels or frames on any form: every stage is a spider, an animal.',
  ],
  nameNotes:
    'Rift + spin; rift + weave; rift + loom. Shared "rift" root: the geode splits open like a rift. "Spin", "weave" and "loom" keep the spider reading.',
  alternates: ['Riftsilk', 'Riftquartz'],
  lore: 'Gondola engineers once followed the cyan glow of Riftloom geodes along the rifts at night to find where the rock was sound enough to anchor the first cables.',
};
