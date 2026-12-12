// Catalog slot: fj-x2-09
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kirkskate'),
  version: 1,
  concept:
    'The ghost of a skate that haunts the drowned church: a pale translucent disc with a pointed snout, a thorny whip tail and wing edges that fray into wisps.',
  inspiration: [
    'thornback and common skates, with their pointed snouts, thorn rows and egg cases (mermaid purses)',
    'light through the pointed lancet windows of an old stone church',
    'drifting veils of a ghost under water',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['the drowned church', 'fjords', 'sea caves'],
  plan: 'ray',
  motion: 'both hover and drift; both swoop to attack',
  typeLogic:
    'Ghost: a pale, translucent lilac-grey drowned animal whose wing edges fray into tapering wisps and that drifts off the ground; Kirkhaunt carries the light of the drowned church windows on its wings.',
  palette: { base: '#B9B2D0', second: '#ECE8F4', accent: '#F0C46A', extra: '#5E5682' },
  typeCueSlot: 'base',
  shapeCues: { ghost: 'wing edges fraying into tapering wisps, no feet, pale lilac-grey' },
  hook: 'a pale skate disc with a pointed snout whose wing edges fray into wisps, and a thorny whip tail',
  anchors: [
    'a broad rounded disc with a pointed snout, a raised pale body ridge down the back, pelvic lobes at the tail root',
    'a row of slate thorns down the ridge and a thick thorny tail with small dorsal fins, which ends in a forked wisp',
    'lilac-grey disc whose trailing edges fade to a moon-pale tattered hem',
  ],
  eyes: 'round, hollow and glowing church-candle gold, set high on the disc behind the snout like a skate',
  stages: [
    {
      formId: formId('kirkskate'),
      name: 'Kirkskate',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a small hatchling skate seen from above in three-quarter view, gliding flat with the snout leading up and to the right, big gold eyes, the thorn ridge down its back and short fraying wings',
      anatomy: ['fins', 'tail', 'floating'],
    },
    {
      formId: formId('kirkglide'),
      name: 'Kirkglide',
      stage: 2,
      from: formId('kirkskate'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Kirkhaunt',
      anatomy: ['fins', 'tail', 'floating'],
    },
    {
      formId: formId('kirkhaunt'),
      name: 'Kirkhaunt',
      stage: 3,
      from: formId('kirkglide'),
      cls: 'l',
      scale: 1,
      types: ['ghost'],
      change:
        'it rears upright like a spire, its back to the viewer: snout up, broad rounded wing tips lifted, tattered wisps hanging like a shroud; pointed-arch patches of window light stand on the wings, and the tail grows a second dorsal fin',
      anatomy: ['fins', 'tail', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Kiteray/Vaultmanta (ray plan, teal); kept apart by the pointed snout with no separate head or horn, the frayed wisp edges, thorn rows and the pale lilac palette.',
    'Archetypes avoided: a manta with a remora (no rider fish, no wide manta mouth); a sheet ghost (the skate anatomy stays readable).',
  ],
  nameNotes: 'Kirk (church, Nordic) + skate; Kirk + wraith. Shared root "Kirk".',
  alternates: ['Naveskate', 'Pewray'],
  lore: 'When the tide is low the drowned church fills with light, and something pale glides between the pews.',
};
