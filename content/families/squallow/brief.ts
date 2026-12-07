// Catalog slot: ic-leg-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('squallow'),
  version: 1,
  concept:
    'A colossal storm swallow that rides the squall line in over the port; its forked tail streamers trail behind it like sheets of rain, and a storm cloud billows round its neck.',
  inspiration: [
    'barn swallow: forked tail streamers, rust throat and forehead, cream breast, glossy blue back',
    'a squall line seen from the harbour: grey rain curtains hanging below a dark cloud shelf',
    'storm petrels and swifts riding gale fronts on swept, sickle wings',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['the port coast and harbour cranes in a storm', 'smokestack tops above the capital wards'],
  plan: 'avian',
  motion: 'a banking glide with the streamers trailing; a diving swoop attack',
  typeLogic:
    'Air: a swallow is the purest flier, drawn with swept crescent wings. Water: it brings the rain; its tail streamers fall as rain sheets that end in drops.',
  palette: { base: '#3E5C8A', second: '#F4F1EA', accent: '#86D4F2', extra: '#C2552E' },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'two huge swept scimitar wings in a banking glide, with layered primaries',
    water:
      'long forked tail streamers trailing behind, ending in sky-cyan rain drops; rain streaks along the wing edges',
  },
  hook: 'a deeply forked tail of two long streamers trailing behind, ending in rain drops',
  anchors: [
    'slate-blue back and wings',
    'cloud-white breast and a billowing storm-cloud ruff at the neck',
    'rust-red throat and forehead',
    'short wide gaping swallow beak',
  ],
  eyes: 'keen, sky-cyan irises; a calm, far-seeing gaze',
  stages: [
    {
      formId: formId('squallow'),
      name: 'Squallow',
      stage: 1,
      cls: 'l',
      scale: 1,
      types: ['air', 'water'],
      change: 'single legendary form: a banking glide on huge scimitar wings, the fork streaming behind',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the slate-and-white puffin line (Puffwick, Beaconbill) shares a palette family; Squallow has a tiny beak, a slim streamlined body, huge scimitar wings in flight and a trailing forked tail, never a big round body or banded beak.',
    'Archetypes avoided: a giant blue storm bird with lightning-yellow wing bars; a crested sea-bird legend with a long tail plume; a bird made of clouds.',
    'The forked streamers stay feather-like (no crystal, no flame) and end in drops, not stars.',
  ],
  nameNotes: 'Squall (a sudden storm front) + swallow. Pronounced SKWOL-oh.',
  alternates: ['Galeswift', 'Rainswallow'],
  lore: 'Dockhands tie down the cranes when a Squallow crosses the breakwater; the rain arrives a minute behind its tail.',
};
