import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('brookskip'),
  version: 2,
  concept:
    'A raft spider that stands on the still water of the reed channels, feeling for prey through the water film with its long splayed legs; grown, it spreads flat on a ring of ripples and drums the water with its raised forelegs to call fish and fry into reach.',
  inspiration: [
    'raft and fishing spiders: a dark olive-brown velvety body with a bold pale stripe along each side, legs resting flat on the water film',
    'surface tension: small dimples under each foot, and rings spreading from a drumming leg',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['reed maze channels', 'mangrove pools', 'flooded catacomb cisterns'],
  plan: 'arachnid',
  motion: 'breathe idle with a leg tremor on the water film; pounce attack across the water',
  typeLogic:
    'Bug: an eight-legged spider with bent, banded legs, a head-thorax with fangs and an abdomen behind it. Its water life is carried by the cyan dimples and the ripple ring, not by a second type.',
  palette: { base: '#8A9848', second: '#F1E5C4', accent: '#78D0DC', extra: '#3E4722' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'eight bent legs with pale bands, knees above the body; a two-part body (head-thorax and abdomen) with fangs in front',
  },
  hook: 'a big round-headed olive spiderling with a cream stripe down each side, standing high on eight long dark legs over water dimples',
  anchors: [
    'light olive body with a round head and a bold cream stripe along the side of head and abdomen',
    'eight long dark olive legs with cream bands, splayed wide on the water',
    'cyan ripple dimples (stage 1) or a ripple ring (stage 2) under the feet',
  ],
  eyes: 'bead (large, glossy), two, on the front of the head; dark chelicerae with cream fang tips below',
  stages: [
    {
      formId: formId('brookskip'),
      name: 'Brookskip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug'],
      change:
        'base: a big round-headed spiderling standing high on eight long dark legs, knees well above the body, near feet low and far feet high behind it, each near foot in a cyan dimple',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('brookbound'),
      name: 'Brookbound',
      stage: 2,
      from: formId('brookskip'),
      cls: 's',
      scale: 1,
      types: ['bug'],
      change: 'A developing crest and the emerging markings of Brookripple',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('brookripple'),
      name: 'Brookripple',
      stage: 3,
      from: formId('brookbound'),
      cls: 's',
      scale: 1,
      types: ['bug'],
      change:
        'a long low body with a row of cream spots on the abdomen; the six walking legs spread flat on a wide ring of ripples, and the front leg pair is raised and bent forward to drum the water (posture change)',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the other arachnid families; this is the only olive spider with a cream side stripe (olive, to separate it from the brown trapdoor and wolf spiders), and the only one with water ripples under its feet. Kept off navy so it no longer clusters with a navy crab.',
    'Archetypes avoided: a fluffy tarantula with a round face; a web-spinning garden spider on a web (it never spins silk webs, the "ring" is water); a spider with a skull or bright warning pattern on its back.',
  ],
  nameNotes: 'Brook + skip (it skips over the water film); brook + weaver (it weaves rings of ripples).',
  alternates: ['Rillskater', 'Filmstrider'],
  lore: 'Fishers in the stilt towns tap the water with a reed to call a Brookripple, then follow its ripples to the fish.',
};
