// Catalog slot: sh-2-33 (branch fj-rb-04: Lashtide)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lashrill'),
  version: 1,
  concept:
    'A mantis-shrimp boxer of the fjord shallows that keeps its club arms folded in a guard and strikes faster than the eye can follow.',
  inspiration: [
    'smasher mantis shrimps with folded club arms, stalked eyes and a banded tail fan',
    'a boxer in a high guard, and the bare-knuckle bouts of harbour fairs',
  ],
  catalog: {
    kind: 'shared',
    home: 'fjord',
    tier: 4,
    regions: ['fjord', 'canopy', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'rock pools and kelp shallows of the fjord',
    'river stones under the canopy',
    'old harbour piers',
  ],
  plan: 'mantid',
  motion: 'sway idle with the clubs bobbing in a guard; strike attack (Lashbrawl slams; Lashtide lunges)',
  typeLogic:
    'Fighting: the folded arms end in coral club fists, and Lashbrawl stands up into a boxer guard behind a trapezoid shoulder shield. Water (fjord branch): the clubs turn into slim barbed spears, and a fin-rayed fan tail and swimmerets carry it through the water.',
  palette: { base: '#1FA88C', second: '#F2E4BE', accent: '#E8553E', extra: '#F4C443' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting: 'big rounded club fists on folded arms, a trapezoid shoulder shield, an upright guard',
    water: 'a broad fin-rayed fan tail, swimmeret fins and long sweeping curves of the antennae',
  },
  hook: 'folded club arms held up like fists in a guard',
  anchors: [
    'vivid teal segmented body with a cream belly band and segment seams',
    'stalked eyes standing up from the head',
    'a gold tail fan banded with coral',
  ],
  eyes: 'compound eyes on short stalks, two, with a gold iris band; a short serious mouth line',
  stages: [
    {
      formId: formId('lashrill'),
      name: 'Lashrill',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting'],
      change:
        'base: a small mantis shrimp half-raised on its walking legs, the segmented tail curving back to a banded fan, two coral club arms folded under its chin',
      anatomy: ['legs', 'claws', 'tail'],
    },
    {
      formId: formId('lashbrawl'),
      name: 'Lashbrawl',
      stage: 2,
      from: formId('lashrill'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change:
        'stands bolt upright on its tail fan like a boxer, clubs swollen and raised in a high guard; adds a trapezoid shoulder shield',
      anatomy: ['legs', 'claws', 'tail'],
    },
    {
      formId: formId('lashtide'),
      name: 'Lashtide',
      stage: 2,
      from: formId('lashrill'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'stretches out long and low with the tail arched high behind; the clubs become slim blue barbed spears and the fan opens into a broad fin-rayed tail with swimmerets beneath',
      anatomy: ['legs', 'claws', 'tail', 'fins'],
      branchNote:
        'Fjord branch: evolves only while it lives in the fjord kelp shallows (levels up in fjord water at high tide).',
    },
  ],
  lookAlikeWatch: [
    'Roster: the lobster line (Langlet) has pincers and a hard red shell; Lashrill has clubs, stalked eyes and a teal body, never pincers.',
    'Archetypes avoided: a punching kangaroo-like fighter; a fighting crab with one huge claw; a praying mantis with scythe arms.',
    'Lashtide keeps the teal body and stalked eyes so it never reads as a separate prawn species.',
  ],
  nameNotes: 'Lash (a fast strike) + shrill/krill; lash + brawl; lash + tide. Shared sound: "lash".',
  alternates: ['Clubkrill', 'Punchprawn'],
  lore: 'Fishers hear a Lashbrawl before they see it: one crack under the water, then a split shell on the rocks.',
};
