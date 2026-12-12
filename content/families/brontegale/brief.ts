import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('brontegale'),
  version: 1,
  concept:
    'A legendary storm frigatebird that rides the squall lines over the delta; it inflates its red-gold throat pouch until lightning crackles inside it like a lantern.',
  inspiration: [
    'frigatebird: huge angular crooked wings, deeply forked tail, hooked bill and a red inflatable throat pouch',
    'thunderheads and paper storm lanterns lit from within',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['squall lines over the delta', 'the tidal lighthouse gallery'],
  plan: 'avian',
  motion: 'hovers on the storm wind with slow wingbeats; swoops',
  typeLogic:
    'Electric: lightning gathers in its inflated pouch and crackles from it. Air: it rides storms for days without landing. One of a sky pair with Bolidray, the star-manta.',
  palette: { base: '#34506E', second: '#CBD8E6', accent: '#E9553A', extra: '#FFD84A' },
  typeCueSlot: 'extra',
  shapeCues: {
    electric: 'yellow zigzag sparks crackling across and out of the throat pouch',
    air: 'huge swept, crooked wings and a long forked tail like crescents',
  },
  hook: 'a huge red-gold throat pouch, inflated and crackling with yellow lightning',
  anchors: [
    'slate storm-blue plumage with pale storm-grey underparts and bill',
    'huge angular crooked wings with long layered primaries',
    'deeply forked tail streamers',
  ],
  eyes: 'keen with yellow irises under a heavy brow; a long hooked bill',
  stages: [
    {
      formId: formId('drowspark'),
      name: 'Drowspark',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['electric', 'air'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
    {
      formId: formId('thundraft'),
      name: 'Thundraft',
      stage: 2,
      from: formId('drowspark'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'air'],
      change: 'A developing crest and the emerging markings of Brontegale',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
    {
      formId: formId('brontegale'),
      name: 'Brontegale',
      stage: 3,
      from: formId('thundraft'),
      cls: 'l',
      scale: 1,
      types: ['electric', 'air'],
      change:
        'legendary final form: soaring on crooked wings with a forked tail, the pouch inflated and crackling',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Batch: Bellowmaw is a rosy pelican with a pouch under the bill; Brontegale is a slate frigatebird with a round red balloon on the throat, huge crooked wings and a forked tail.',
    'Archetypes avoided: a yellow thunderbird with spiky zigzag plumage; a three-headed electric bird; a blue bird with a lightning crest.',
    'Sparks stay small and grow from the pouch; the plumage itself is plain storm slate.',
  ],
  nameNotes: 'Bronte (thunder) + gale.',
  alternates: ['Squallpouch', 'Thundrigate'],
  lore: 'When the lantern-light of a Brontegale is seen over the delta, barges tie up and the market closes early.',
};
