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
    'pointed snout with small cephalic fins curling below it, a raised body ridge, pelvic lobes at the tail root',
    'a row of slate thorns along the back and the long whip tail, which ends in a forked wisp',
    'lilac-grey disc with a moon-pale underside',
  ],
  eyes: 'round with slate irises at stage 1, oval at stage 2, set high on the disc like a skate; on Kirkhaunt they sit where a skate\'s nostrils mark its pale underside',
  stages: [
    {
      formId: formId('kirkskate'),
      name: 'Kirkskate',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a small hatchling skate with big eyes, short fraying wings and two curling egg-case tendrils still trailing behind it',
      anatomy: ['fins', 'tail', 'floating'],
    },
    {
      formId: formId('kirkhaunt'),
      name: 'Kirkhaunt',
      stage: 2,
      from: formId('kirkskate'),
      cls: 'l',
      scale: 1,
      types: ['ghost'],
      change:
        'the tendrils are shed and it rears upright like a spire: snout up, wing tips raised high, tattered wisps hanging like a shroud; it turns its pale underside (nostril eyes, mouth, gill slits) to the viewer, with pointed-arch patches of window light standing on the wings; its eyes glow church-candle gold',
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
