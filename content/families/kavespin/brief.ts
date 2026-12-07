// Catalog slot: fj-x2-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kavespin'),
  version: 1,
  concept:
    'A sea-cave orb weaver whose glossy abdomen carries pale tide lines; grown old, it hoods its head and hangs on dripping silk.',
  inspiration: [
    'cave orb-weaver spiders and their long banded legs',
    'tide marks on sea-cave walls and the drip of a cave at low water',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['sea caves', 'the drowned church'],
  plan: 'arachnid',
  motion: 'slow breathe on high-arched legs; pounce attack',
  typeLogic:
    'Dark: a night hunter of lightless caves, plum-black with fangs; the hood (a hooked crescent over the eyes) carries the shape cue.',
  palette: { base: '#3A2A44', second: '#D6E2DA', accent: '#9C64B4', extra: '#EFE3C8' },
  typeCueSlot: 'base',
  shapeCues: { dark: 'near-black plum chitin, hooked fangs and a crescent hood curling over the eyes' },
  hook: 'a glossy plum-black abdomen crossed by pale wavy tide lines',
  anchors: [
    'eight high-arched legs with pale joint bands',
    'chelicerae with cream fangs',
    'violet simple eyes above the main pair',
  ],
  eyes: 'round house eyes for the main pair (stern on Kavelurk), violet iris; small violet simple eyes above them',
  stages: [
    {
      formId: formId('kavespin'),
      name: 'Kavespin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change: 'base: a small orb weaver on eight banded legs with a tide-lined abdomen',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('kavelurk'),
      name: 'Kavelurk',
      stage: 2,
      from: formId('kavespin'),
      cls: 'l',
      scale: 1,
      types: ['dark'],
      change: 'larger and higher-legged; adds a hooded crest over the head, anchored by dripping silk lines',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab and Seedroller (six-legged beetles); Kavespin has eight legs arching above a raised abdomen.',
    'Archetypes avoided: a green spider with a face pattern on its back; a red-and-yellow striped long-legged spider. No face pattern, no stripes: wavy tide lines only.',
  ],
  nameNotes: 'Kave (cave) + spin, lurk. Shared root: Kave-.',
  alternates: ['Tidespinner', 'Grottoweb'],
  lore: 'Fishers rowing into sea caves look for its pale tide lines first; where a Kavelurk hangs, the tide never reaches.',
};
