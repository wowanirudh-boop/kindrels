import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mesmit'),
  version: 2,
  concept:
    'A hovering hummingbird whose throat gorget crackles with static, carved on the ruins as the messenger that carries word to the dead.',
  inspiration: [
    'hummingbirds: needle bill, hovering wing blur, an iridescent throat gorget that flashes in display',
    'the courtship shuttle and dive display: the male levels out, flares the gorget past the cheeks and spreads the tail fan',
    'racket-tailed hummingbirds with two long bare tail shafts ending in round vanes',
    'ruin carvings of hummingbirds as messengers between the living and the dead',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['flowering canopy walkways', 'orchid terraces on the step-pyramid ruins'],
  plan: 'avian',
  motion: 'Mesmit bobs on its perch; the adults hover fast; swoop attack (a darting needle strike)',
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
    'a different flight posture at each stage: perched, level display dive, upright hover',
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
      change:
        'base: a plump upright fledgling perched on its feet, wings folded at the sides, a stub tail, a short needle bill, a small gorget and a stub crest',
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
      change:
        'takes to the air in a level display dive: the body stretches out horizontally, both wings sweep back over the body, the gorget flares wide past the cheeks, the tail opens into a broad five-feather fan, the bill lengthens and tilts up, feet tucked',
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
      change:
        'large and upright in a hovering display: the body hangs vertical, both wings are raised high in a V over the back, the crest opens into a halo-like fan with a spark eye-mark, and two long racket streamers trail back from a short tail',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Nimbdip is a kingfisher with a dagger bill and spotted wings (its final also hovers with wings raised, but is a thick-bodied kingfisher with a slate crest and no gorget); Puffwick and Beaconbill are round upright seabirds with huge striped beaks; this line is slim, hovers and has a needle bill.',
    'Archetypes avoided: a yellow electric rodent; a round electric bird with spiky crown feathers; a psychic bird with a totem face; a fairy hummingbird with flower petals.',
    'The sparks stay on the gorget only (no lightning-bolt tail or crest), so it reads as a real hummingbird display.',
  ],
  nameNotes:
    'Mesmer (mesmerise, the psychic stare) + -it (small); + hum (the wing hum); + ray (the halo rays).',
  alternates: ['Mesmerling', 'Mesmerlight'],
  lore: 'Walkway towns leave a flower on the grave steps; if a Mesmeray drinks from it, word has been carried.',
};
