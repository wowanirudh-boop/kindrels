import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('conduray'),
  version: 4,
  concept:
    'A torpedo ray of the delta shallows: a round golden disc with two kidney-shaped electric organs glowing through it, crackling with sparks.',
  inspiration: [
    'torpedo (electric) rays: a round disc, kidney-shaped electric organs either side of the head, a thick finned tail',
    'the glow of a lantern barge seen through river water at night',
    'copper conduit coils in the old customs house',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 2,
    regions: ['tidewater', 'iron-capital'],
  },
  habitats: ['sandy delta shallows', 'flooded cellars of the iron capital', 'lantern-barge moorings'],
  plan: 'ray',
  motion:
    'swim idle, gliding flat a hand above the floor (drawn from 3/4 above and front-side, the tail trailing back); swoop attack with a discharge',
  typeLogic:
    'Electric: a real electric ray. The two organs glow cyan through the disc with zigzag cells, and sparks jump from them; the hide is electric yellow-gold.',
  palette: {
    base: '#E2B23A',
    second: '#FFF2CF',
    accent: '#3FD3EC',
    extra: '#8A5A1E',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'a row of glowing cyan electric spots along each disc edge and zigzag cells in the organs',
  },
  hook: 'a broad flat golden disc with a row of glowing cyan spots along each edge',
  anchors: [
    'a near-round disc with a pale underside rim',
    'a thick tail with two small dorsal fins and a rounded paddle tail fin',
    'small eyes on top of the disc with spiracle slits behind them',
  ],
  eyes: 'round, two, small, set on raised bumps on top of the disc with spiracle slits behind; cyan iris',
  stages: [
    {
      formId: formId('condlet'),
      name: 'Condlet',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['electric'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'tail', 'floating'],
    },
    {
      formId: formId('thermaray'),
      name: 'Thermaray',
      stage: 2,
      from: formId('condlet'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change: 'A developing crest and the emerging markings of Conduray',
      anatomy: ['fins', 'tail', 'floating'],
    },
    {
      formId: formId('conduray'),
      name: 'Conduray',
      stage: 3,
      from: formId('thermaray'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change: 'single form: a round golden ray with twin glowing organs and a thick finned tail',
      anatomy: ['fins', 'tail', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the pilot kite-ray line (a teal diamond ray with a snout horn and whip tail); this one is round, golden, hornless, and has a thick finned tail.',
    'Archetypes avoided: a manta with a remora riding it; a yellow electric rodent; a flat fish with both eyes on one side.',
    'The organs are anatomy glowing through the skin, not stickers: they are kidney-shaped, paired and placed where a real ray has them.',
  ],
  nameNotes: 'Conduit / conduct + ray. Single form.',
  alternates: ['Voltdisc', 'Torpray'],
  lore: 'Barge folk say a Conduray under the moorings keeps the lanterns lit on nights the oil runs out.',
};
