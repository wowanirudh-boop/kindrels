// Catalog slot: ic-x2-03 (forms ic-x2-03-a, ic-x2-03-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sootflit'),
  version: 1,
  concept:
    'A chimney bat that died in the soot and kept flying: its lower body has burned away into a curl of smoke, and the trailing edges of its wings fray into wisps still lit by embers.',
  inspiration: [
    'chimney-roosting bats and their finger-strutted membrane wings',
    'soot, smoke curling from a chimney pot, and the last embers in a grate',
    'old tales of the spirit that lives in the hearth',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'smokestacks and chimney pots over the capital wards',
    'disused flues in the foundries',
    'the metro’s ventilation shafts',
  ],
  plan: 'chiropter',
  motion: 'hover idle, the smoke tail swaying; swoop attack',
  typeLogic:
    'Ghost: a bat that is no longer quite there, with no feet and a body that tapers into smoke. Fire: the embers of the chimney it haunts still glow in its ears, wing edges and, later, its chest.',
  palette: { base: '#4A4466', second: '#B8B0CC', accent: '#F2733A', extra: '#FFC14D' },
  typeCueSlot: 'second',
  shapeCues: {
    ghost:
      'no feet; the lower body tapers into a lavender smoke tail; the wing edges fray into tapering wisps',
    fire: 'ember-lit wisp tips, ember inner ears, a glowing ember core in the chest (final stage)',
  },
  hook: 'no feet: the body tapers into a curling lavender smoke tail; wings tatter into ember-lit wisps',
  anchors: [
    'soot-indigo fur and membranes with lavender finger bones',
    'tall pointed ears with ember inner ears',
    'the lavender smoke tail',
  ],
  eyes: 'round with ember irises (keen on Sootwraith); no brows; a small pale muzzle',
  stages: [
    {
      formId: formId('sootflit'),
      name: 'Sootflit',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost', 'fire'],
      change: 'base: a big-headed soot bat on spread finger-strutted wings, its body ending in a smoke curl',
      anatomy: ['wings', 'jaws', 'floating', 'tail'],
    },
    {
      formId: formId('sootglide'),
      name: 'Sootglide',
      stage: 2,
      from: formId('sootflit'),
      cls: 'm',
      scale: 1,
      types: ['ghost', 'fire'],
      change: 'A developing crest and the emerging markings of Sootwraith',
      anatomy: ['wings', 'jaws', 'floating', 'tail'],
    },
    {
      formId: formId('sootwraith'),
      name: 'Sootwraith',
      stage: 3,
      from: formId('sootglide'),
      cls: 'm',
      scale: 1,
      types: ['ghost', 'fire'],
      change:
        'larger, with a longer smoke tail and four-fingered tattered wings; an ember core glows in its chest',
      anatomy: ['wings', 'jaws', 'floating', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet/Choirwing (round furry bats with huge rounded ears) and Hushfang. Sootflit has tall pointed ears, no feet, a smoke tail and frayed wings.',
    'Danger list: a blue bat with no eyes and a big mouth; a purple gas ball with a grin. This one has eyes, fur, ears and real wings.',
    'Archetypes avoided: a bedsheet ghost with bat wings; wings drawn as a tent (the fingers and membrane are explicit).',
  ],
  nameNotes: 'Soot + flit (quick darting flight); soot + wraith.',
  alternates: ['Flueflit', 'Embermouse'],
  lore: 'When a chimney goes cold for good, its Sootflit leaves with the last of the smoke.',
};
