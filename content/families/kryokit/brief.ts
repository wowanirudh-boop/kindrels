// Catalog slot: fj-x3-07
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kryokit'),
  version: 1,
  concept:
    'A stocky glacier wolverine that digs through blue ice with long ice claws; the old ones grow a ridge of ice shards.',
  inspiration: [
    'wolverine: low arched back, broad plantigrade paws, pale side band, bushy tail',
    'glacier ice: crevasse blue, frost crust and hexagonal crystal facets',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['glacier ice field', 'pine islands in winter'],
  plan: 'quadruped',
  motion:
    'breathing idle (sitting, stalking, rearing by stage); pounce attack (Kryofang slams down from its rear)',
  typeLogic:
    'Ice: it lives on the glacier, its fur is crevasse-blue and its claws are ice; the ice-white claws, band and shard ridge carry the cue.',
  palette: { base: '#A9CFE0', second: '#4E687E', accent: '#EAF7FC', extra: '#26303F' },
  typeCueSlot: 'accent',
  shapeCues: { ice: 'hexagonal faceted ice shards and long ice-white claws on icy pale-blue fur' },
  hook: 'broad slate paws with long ice-white claws',
  anchors: [
    'broad flat dark slate face and short muzzle under a pale forehead band',
    'small rounded ears',
    'bushy slate tail',
  ],
  eyes: 'round on the cub, keen then stern; slate iris and lids; set inside the dark mask',
  stages: [
    {
      formId: formId('kryokit'),
      name: 'Kryokit',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ice'],
      change:
        'base: a round masked cub sitting up on its haunches, oversized clawed paws planted in front, bushy tail on the ground',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('kryoprowl'),
      name: 'Kryoprowl',
      stage: 2,
      from: formId('kryokit'),
      cls: 'm',
      scale: 1,
      types: ['ice'],
      change:
        'a pale ice stripe runs along its flank under a slate saddle, and frost crusts its guard hairs as it stalks the glacier on all fours, long, low and arched with the head carried below the back; its claws lengthen',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('kryofang'),
      name: 'Kryofang',
      stage: 3,
      from: formId('kryoprowl'),
      cls: 'l',
      scale: 1,
      types: ['ice'],
      change:
        'rears up on its hind legs to tower over a rival, tail braced on the ground, huge forepaws raised with ice claws splayed; adds a ridge of faceted ice shards down the arched back',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Hushfang (masked low stalker on wings); Kryokit walks on broad clawed paws and has no wings.',
    'Archetypes avoided: an ice fox with a curled tail; a wolf with an ice mane; a snow leopard or lynx with a neck ruff. Short muzzle, small round ears, no ruff.',
  ],
  nameNotes: 'Kryo (frost) + kit, prowl, fang. Shared root: Kryo-.',
  alternates: ['Glacivore', 'Rimeclaw'],
  lore: 'Ice-field guides follow Kryofang trails: where it digs, the crevasse beneath is sound.',
};
