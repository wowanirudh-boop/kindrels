// Catalog slot: fj-x2-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kizzgrub'),
  version: 1,
  concept:
    'A walking heath-moor morel that builds static in its gills; grown tall, its pitted cap cracks with lightning and crowns itself in sparks.',
  inspiration: [
    'morel mushrooms: honeycomb-pitted conical caps on pale stems',
    'static crackle and heath-moor thunderstorms; mycelium threads (hyphae)',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['heath and moor', 'pine islands'],
  plan: 'fungus',
  motion: 'swaying idle on root feet; slam attack',
  typeLogic:
    'Grass: a living fungus that roots into the moor. Electric: its gills store static that jumps across the cap as sparks; the cyan zigzags and spark stars carry the Electric cue.',
  palette: { base: '#C9D23A', second: '#56606E', accent: '#7FE6F4', extra: '#7F8A26' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'a chartreuse organic cap with honeycomb ridges, root feet and hypha arms',
    electric: 'cyan zigzag sparks jumping from the gills and spark stars over the cap',
  },
  hook: 'a chartreuse honeycomb-pitted morel cap over sparking gills',
  anchors: [
    'slate stem with the face under the cap',
    'forked slate hypha arms',
    'stubby root feet with root toes',
  ],
  eyes: 'round on Kizzcap, keen on Kizzmorel; cyan iris; on the stem just under the gills',
  stages: [
    {
      formId: formId('kizzcap'),
      name: 'Kizzcap',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass', 'electric'],
      change:
        'base: a broad honeycomb cap over sparking gills, a short slate stem, hypha arms and root feet; a few spore puffs',
      anatomy: ['legs', 'hands', 'roots'],
    },
    {
      formId: formId('kizzmorel'),
      name: 'Kizzmorel',
      stage: 2,
      from: formId('kizzcap'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'electric'],
      change:
        'the cap grows tall and conical like a true morel; adds lightning-crack seams and spark spore crests',
      anatomy: ['legs', 'hands', 'roots'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the fungus yardstick only; no pilot fungus. Keep the pits (not spots) so it never reads as a red spotted toadstool.',
    'Archetypes avoided: a red-capped toadstool with white spots; a mushroom-backed crab or bug; a spore-ball with a face. The face is on a stem with arms and root feet.',
  ],
  nameNotes: 'Kizz (the fizz of static) + cap, morel. Shared root: Kizz-.',
  alternates: ['Staticap', 'Zapmorel'],
  lore: 'On the moor before a storm, Kizzmorels stand up out of the heather and hum.',
};
