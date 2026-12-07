import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('poxpuff'),
  version: 1,
  concept:
    'A walking puffball of the rain-shadow islands that bursts violet spore clouds onto the wind; it bloats into a bellows and finally splits its skin into an earthstar spire.',
  inspiration: [
    'puffball fungi that puff spores from a pore when raindrops strike them',
    'earthstar fungi whose outer skin splits into star rays that lift the spore sac',
    'a blacksmith’s bellows, pumped by hand',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['dry grass of the rain-shadow islands', 'damp hollows under fallen Astra stone'],
  plan: 'fungus',
  motion: 'sway idle, the cap swelling and puffing; slam attack that bursts a spore cloud',
  typeLogic:
    'Poison: its spores sting and choke. The cue is in bulbs, warts and spore bubbles, acid chartreuse skin with violet spores.',
  palette: { base: '#A9C23F', second: '#F0E6C4', accent: '#8E4FBF', extra: '#5C6A1C' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison:
      'bulbs, drips, bubbles: a bulbous warty cap and a cloud of violet spore bubbles; acid green with violet',
  },
  hook: 'a warty chartreuse cap with a pore on top puffing violet spore bubbles',
  anchors: [
    'acid chartreuse cap with pale warts and a dark olive rim',
    'cream body with the face under the cap, stubby feet and nub arms',
    'a dark pore on top breathing out violet spore bubbles',
  ],
  eyes: 'round house eyes with violet irises, on the cream body just under the cap rim; a small smile',
  stages: [
    {
      formId: formId('poxpuff'),
      name: 'Poxpuff',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison'],
      change: 'base: a round warty puffball cap over a short cream body with stubby feet and nub arms',
      anatomy: ['legs', 'hands'],
    },
    {
      formId: formId('poxbellow'),
      name: 'Poxbellow',
      stage: 2,
      from: formId('poxpuff'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change:
        'the cap bloats into a wide bellows with pleated folds; it squeezes the folds with its arms to blast spores',
      anatomy: ['legs', 'hands'],
    },
    {
      formId: formId('poxspire'),
      name: 'Poxspire',
      stage: 3,
      from: formId('poxbellow'),
      cls: 'l',
      scale: 1,
      types: ['poison'],
      change:
        'the outer skin splits into star rays that curl down around a tall spire-shaped spore sac; it stands taller on thick legs',
      anatomy: ['legs', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a mushroom with a face pasted on. The face sits on a body with feet and arms under the cap, the cap is a puffball (round, warty, with a pore), never a red cap with white spots.',
    'Archetypes avoided: a mushroom-capped toad; a parasol mushroom with a face; a toadstool cap worn as a hat on a small person.',
    'Roster: round poison blobs and bubble creatures; keep the cap, the pore and the spore cloud.',
  ],
  nameNotes: 'Pox (spots, sickness) + cap; pox + bellow(s); pox + spire.',
  alternates: ['Puffpox', 'Poxpuff'],
  lore: 'On the rain-shadow islands the first raindrop of the year sets every Poxpuff puffing, and the violet haze drifts out over the shelf for days.',
};
