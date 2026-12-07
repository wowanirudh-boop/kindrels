import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mesmit'),
  version: 1,
  concept:
    'A hovering hummingbird whose throat gorget crackles with static, carved on the ruins as the messenger that carries word to the dead.',
  inspiration: [
    'hummingbirds: needle bill, hovering wing blur, an iridescent throat gorget that flashes in display',
    'racket-tailed hummingbirds with two long bare tail shafts ending in round vanes',
    'ruin carvings of hummingbirds as messengers between the living and the dead',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['flowering canopy walkways', 'orchid terraces on the step-pyramid ruins'],
  plan: 'avian',
  motion: 'fast hover idle; swoop attack (a darting needle strike)',
  typeLogic:
    'Electric: the gorget builds static as the wings beat and discharges in zig-zag sparks. Psychic: the bird the ruin-builders carved as a messenger of the dead; its crest grows into a halo fan with a spark eye-mark that reads minds.',
  palette: { base: '#1C9C84', second: '#F7DD6E', accent: '#D2387F', extra: '#2E2B3F' },
  typeCueSlot: 'second',
  shapeCues: {
    electric: 'a jagged lightning-edged gorget with yellow zig-zag sparks across it',
    psychic: 'a magenta crest that opens into a radiating halo fan with a spark eye-mark',
  },
  hook: 'the lightning gorget: a magenta throat bib with a jagged zig-zag edge and yellow sparks',
  anchors: [
    'emerald teal body with a pale gold breast',
    'a long dark needle bill',
    'magenta gorget and crest',
    'raised feathered wings in a hover',
  ],
  eyes: 'round and bright at stage 1, keen with a dark iris later; a small gold spot behind the eye',
  stages: [
    {
      formId: formId('mesmit'),
      name: 'Mesmit',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['electric', 'psychic'],
      change: 'base: a plump hovering chick with a short needle bill, a small gorget and a stub crest',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('mesmerhum'),
      name: 'Mesmerhum',
      stage: 2,
      from: formId('mesmit'),
      cls: 's',
      scale: 1,
      types: ['electric', 'psychic'],
      change: 'slims down and grows two long racket tail streamers',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
    {
      formId: formId('mesmeray'),
      name: 'Mesmeray',
      stage: 3,
      from: formId('mesmerhum'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'psychic'],
      change: 'the crest opens into a halo-like fan with a spark eye-mark',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Puffwick and Beaconbill are round upright seabirds with huge striped beaks; this line is slim, hovers and has a needle bill.',
    'Archetypes avoided: a yellow electric rodent; a round electric bird with spiky crown feathers; a psychic bird with a totem face; a fairy hummingbird with flower petals.',
    'The sparks stay on the gorget only (no lightning-bolt tail or crest), so it reads as a real hummingbird display.',
  ],
  nameNotes:
    'Mesmer (mesmerise, the psychic stare) + -it (small); + hum (the wing hum); + ray (the halo rays).',
  alternates: ['Mesmerling', 'Mesmerlight'],
  lore: 'Walkway towns leave a flower on the grave steps; if a Mesmeray drinks from it, word has been carried.',
};
