import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cindrime'),
  version: 1,
  concept:
    'A newt of the headwater hot springs, frosted on the back and hot in the belly, wearing a crest of ice plates that glow orange where they root.',
  inspiration: [
    'crested newts and their breeding-season dorsal crest',
    'hot springs steaming through snow, ice crystals forming on warm rock',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['snowy headwater springs', 'mud-volcano vents'],
  plan: 'saurian',
  motion: 'slow breathing with the belly glowing; lunges low',
  typeLogic:
    'Ice: the frosted pale-cyan back and the hexagonal ice plates of the crest. Fire: the ember-orange belly, teardrop ember spots on the flanks and the glowing roots of the plates.',
  palette: { base: '#A6D8E6', second: '#F08A36', accent: '#EEFBFF', extra: '#C2402E' },
  typeCueSlot: 'base',
  shapeCues: {
    ice: 'hexagonal ice plates along the spine, frosted pale-cyan back',
    fire: 'teardrop ember spots on the flanks and a glowing orange belly',
  },
  hook: 'a crest of hexagonal ice plates down the spine, each glowing orange at its root',
  anchors: [
    'ember-orange belly and throat',
    'splayed four-toed newt feet',
    'flat newt head with a wide smile line',
  ],
  eyes: 'round, two, set high on the flat head; ember irises',
  stages: [
    {
      formId: formId('frostcoal'),
      name: 'Rimecoal',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['ice', 'fire'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('rimeflare'),
      name: 'Rimeflare',
      stage: 2,
      from: formId('frostcoal'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'fire'],
      change: 'A developing crest and the emerging markings of Cindrime',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('cindrime'),
      name: 'Cindrime',
      stage: 3,
      from: formId('rimeflare'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'fire'],
      change: 'single form: low frosted newt with the ice-plate crest and an ember belly',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other saurians; the crest is hexagonal ice plates, never flames or triangular dragon plates.',
    'Archetypes avoided: an orange upright fire lizard with a burning tail tip; a blue ice dragon.',
    'The tail is a flat newt tail with a fin edge and no flame at the tip.',
  ],
  nameNotes: 'Cinder + rime (frost). Both halves of the type pair in the name.',
  alternates: ['Frostember', 'Rimenewt'],
  lore: 'Where a Cindrime sleeps, the spring stays warm under the ice all winter.',
};
