// Catalog slot: sh-3-47 (sh-3-47-a, sh-3-47-b, sh-3-47-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('riftspin'),
  version: 2,
  concept:
    'A hunched, knobby quartz spider of the floating islands that hunts without a web: it swings a single silk line tipped with a glowing sticky ball, a bolas. Grown, it hangs under a silk bridge strung between two crystal anchors, swinging two bolas, its abdomen split open like a geode.',
  inspiration: [
    'bolas spiders: a squat, warty abdomen larger than the front body; they hang from a short trapeze line and swing a single thread with a sticky ball at passing moths',
    'quartz geodes and crystal points',
    'the hunting bolas: weights on a cord swung and thrown',
  ],
  catalog: { kind: 'shared', home: 'sky-shelf', tier: 3, regions: ['fjord', 'canopy', 'sky-shelf'] },
  habitats: ['rifts between floating islands', 'fjord cliff cracks', 'ruined towers in the canopy'],
  plan: 'arachnid',
  motion: 'breathe idle crouched (Riftloom sways under its bridge); pounce attack, slam for Riftloom',
  typeLogic:
    'Rock: a knobby stone abdomen crowned by pale hexagonal quartz points that grow into a split geode. Electric: the quartz is piezoelectric; the eyes and the bolas ball glow cyan, and the swung silk line carries the charge.',
  palette: { base: '#66788F', second: '#E4EDF7', accent: '#3FE6F2' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'a glowing cyan bolas ball on a pale silk line, cyan eyes and fang tips',
    rock: 'a knobby slate abdomen crowned by pale hexagonal quartz points; a split geode on Riftloom',
  },
  hook: 'a hunched knobby abdomen crowned by pale quartz points (a split crystal geode on Riftloom)',
  anchors: [
    'slate blue-grey body and bent legs with white-blue bands below the knees',
    'pale quartz points on a knobby abdomen',
    'a glowing cyan bolas ball on a white-blue silk line (stages 2 and 3)',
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
        'base: a small hunched spider crouched low on bent banded legs, a knobby abdomen crowned by three quartz points',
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
        'rears up on its back legs, abdomen tilted high with four quartz points, and raises one front leg to swing a white-blue silk line ending in a glowing cyan bolas',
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
        'hangs under a horizontal silk bridge strung between two quartz anchors, gripping it with its back legs and swinging two bolas; the abdomen splits open into a geode bristling with large crystals',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster arachnids: Spindot (spiny star plate, head-down in a round orb web) and Jawdash (scorpion). Riftspin has no orb web: one straight bridge line and dangling bolas balls, and crystal points instead of spines.',
    'Archetypes avoided: a yellow fuzzy spider; a spider with a face pattern on its back; a crystal golem; an electric tick. The abdomen carries quartz, never a face.',
    'The bolas balls must read as held on lines, not as wheels or feet: keep the pale line visible from leg tip to ball.',
  ],
  nameNotes:
    'Rift + spin; rift + weave; rift + loom. Shared "rift" root. The bolas reading fits "spin" (swinging) well; "weave" and "loom" fit less now that it hunts without a web, but the bridge line keeps a thread of it.',
  alternates: ['Riftsilk', 'Riftquartz'],
  lore: 'Gondola engineers once followed Riftloom bridge lines to find where to string the first cables across the rifts; the glowing bolas below them were the first signal lamps.',
};
