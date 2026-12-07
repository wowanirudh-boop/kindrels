/**
 * Capture orbs (design document §22 v0.40; REVIEW.md P1, P4). Each orb carries its quality
 * (`captureQuality`, the odds' `orbQuality`) and, for a specialty orb, the encounters it suits
 * (`captureSpecialty`, the odds' `orbSpecialtyFits`, ×1.5 when it fits). Specialty orbs have
 * the basic quality, so they only beat a better orb where they fit.
 */
import { defineContent } from '../_lib';
import { ITEM_PROVENANCE, item } from './_item';

const quality = (q: number) => ({ kind: 'captureQuality', quality: q });
const spec = (o: Record<string, unknown>) => ({ kind: 'captureSpecialty', ...o });

const specialty = (id: string, name: string, where: string, fits: Record<string, unknown>) =>
  item('orb', id, name, `A capture orb tuned for ${where}.`, [quality(1), spec(fits)]);

export const ORBS = defineContent('item', ITEM_PROVENANCE, [
  item('orb', 'field-orb', 'Field Orb', 'A plain capture orb that holds a weakened creature in its beam.', [
    quality(1),
  ]),
  item('orb', 'keen-orb', 'Keen Orb', 'A finer orb with a steadier beam.', [quality(1.5)]),
  item('orb', 'summit-orb', 'Summit Orb', 'The strongest standard orb, ground from rare minerals.', [
    quality(2),
  ]),
  specialty('ember-orb', 'Ember Orb', 'hot lands', { climates: ['hot'] }),
  specialty('frost-orb', 'Frost Orb', 'cold lands', { climates: ['cold'] }),
  specialty('meadow-orb', 'Meadow Orb', 'open plains', { climates: ['plains'] }),
  specialty('dune-orb', 'Dune Orb', 'dry country', { climates: ['arid'] }),
  specialty('shore-orb', 'Shore Orb', 'coasts and shallows', { climates: ['coast'] }),
  specialty('canopy-orb', 'Canopy Orb', 'forests', { climates: ['forest'] }),
  specialty('dusk-orb', 'Gloaming Orb', 'evening and night', { periods: ['evening', 'night'] }),
  specialty('squall-orb', 'Squall Orb', 'rough weather', {
    weathers: ['rain', 'storm', 'snow', 'sandstorm', 'wind'],
  }),
  specialty('lull-orb', 'Lull Orb', 'creatures already slowed by a status', { statused: true }),
  specialty('star-orb', 'Star Orb', 'astra and light creatures', { types: ['astra', 'light'] }),
]);
