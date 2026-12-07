import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('brookskip'),
  version: 1,
  concept:
    'A raft spider that skates on the still channels of the reed mazes, feeling for prey through the water film with its long fringed legs; grown, it drums a ring of ripples around itself to call fish and fry into reach.',
  inspiration: [
    'raft and fishing spiders: dark velvety body, a white stripe along each side, legs that rest on the water film',
    'surface tension: dimples under each foot and rings spreading from a drumming leg',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['reed maze channels', 'mangrove pools', 'flooded catacomb cisterns'],
  plan: 'arachnid',
  motion: 'breathe idle with a leg tremor; pounce attack across the water',
  typeLogic:
    'Bug: an eight-legged spider with jointed, hair-fringed legs, chelicerae and a cluster of eyes. Its water life is carried by the aqua dimples and the ripple ring, not by a second type.',
  palette: { base: '#3E5E7A', second: '#EEF1E6', accent: '#7FD0DD', extra: '#1E2B39' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'paired jointed legs arching above the body, a banded two-part body (head and abdomen), a cluster of small eyes',
  },
  hook: 'long hair-fringed legs standing on the water film, with a white stripe along each side',
  anchors: [
    'slate-blue body with a white side stripe on head and abdomen',
    'eight long jointed legs with hair fringes',
    'two big glossy eyes under a row of small dark eyelets',
  ],
  eyes: 'bead (large, glossy), two, with three small dark eyelets above them for the rest of the eight; dark chelicerae with fangs below',
  stages: [
    {
      formId: formId('brookskip'),
      name: 'Brookskip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug'],
      change: 'base: a big-headed spiderling on eight fringed legs, each foot dimpling the water',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('brookweaver'),
      name: 'Brookweaver',
      stage: 2,
      from: formId('brookskip'),
      cls: 's',
      scale: 1,
      types: ['bug'],
      change:
        'a longer abdomen, smaller head and higher-arched legs; the foot dimples widen into a ring of ripples it drums around itself',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Bowreed (mantis, reed green) and Brawlkin (shrimp) are the other many-legged forms in the batch; this is the only eight-legged one and the only slate-blue one.',
    'Archetypes avoided: a fluffy tarantula with a round face; a web-spinning garden spider on a web (it never spins silk webs, the "ring" is water); a spider with a skull or bright warning pattern on its back.',
  ],
  nameNotes: 'Brook + skip (it skips over the water film); brook + weaver (it weaves rings of ripples).',
  alternates: ['Rillskater', 'Filmstrider'],
  lore: 'Fishers in the stilt towns tap the water with a reed to call a Brookweaver, then follow its ripples to the fish.',
};
