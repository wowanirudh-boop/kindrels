// Catalog slot: sh-3-47 (sh-3-47-a, sh-3-47-b, sh-3-47-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('riftspin'),
  version: 1,
  concept:
    'A quartz spider that spins conductive silk across the rifts between floating islands; quartz grows on its abdomen as a crystal cluster, and the largest weaves whole panels of glowing silk between its raised legs.',
  inspiration: [
    'orb-weaver and jumping spiders: a small front body, a large raised abdomen, banded jointed legs',
    'quartz geodes and crystal clusters',
    'a hand loom and its warp threads',
  ],
  catalog: { kind: 'shared', home: 'sky-shelf', tier: 3, regions: ['fjord', 'canopy', 'sky-shelf'] },
  habitats: ['rifts between floating islands', 'fjord cliff cracks', 'ruined towers in the canopy'],
  plan: 'arachnid',
  motion: 'breathe idle; pounce attack',
  typeLogic:
    'Rock: quartz crystals grow from a faceted stone abdomen, and the leg joints are banded with pale quartz. Electric: the quartz is piezoelectric, its cores glow cyan and the silk it spins carries current.',
  palette: { base: '#3E5560', second: '#D2E8EA', accent: '#3FE0F0' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'cyan glowing crystal cores and cyan conductive silk strung between the legs',
    rock: 'a faceted stone abdomen crowned with pale hexagonal quartz crystals; quartz-banded leg joints',
  },
  hook: 'a cluster of pale quartz crystals growing from the abdomen',
  anchors: [
    'charcoal-teal body with quartz-banded leg joints',
    'pale quartz crystals with cyan cores on the abdomen',
    'round cyan eyes and two small fangs',
  ],
  eyes: 'two round eyes with cyan irises at the front of the head, plus two small ocelli above them',
  stages: [
    {
      formId: formId('riftspin'),
      name: 'Riftspin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'rock'],
      change: 'base: a small crouched spider with a round abdomen crowned by three quartz points',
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
        'stands tall on high-arched legs and raises its front pair with a zigzag strand of cyan silk between them; the cluster grows to five crystals',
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
        'a broad loom spider: two raised leg pairs hold a fan of cyan silk like warp threads on a loom, and the abdomen becomes a geode with large crystals',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a yellow fuzzy spider and a spider with a face pattern on its back. Riftspin is smooth charcoal teal, the abdomen carries crystals, not a face.',
    'No stinger or tail: it is a spider, not a scorpion.',
    'Archetypes avoided: a crystal golem; an electric tick; a web-slinging bug with a striped abdomen.',
  ],
  nameNotes: 'Rift + spin; rift + weave; rift + loom. Shared "rift" root, a spinning-to-weaving progression.',
  alternates: ['Riftsilk', 'Riftquartz'],
  lore: 'Gondola engineers once followed Riftloom silk to find where to string the first cables across the rifts.',
};
