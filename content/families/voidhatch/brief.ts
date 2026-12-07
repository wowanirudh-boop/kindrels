// Catalog slot: fw-x2-06
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('voidhatch'),
  version: 2,
  concept:
    'A wolf spider mother of the red-rock desert burrows: a stout, hairy, rust-umber hunter with two big forward eyes that drags a round pale egg sac behind it from its spinnerets. Grown, it rears at the rim of its burrow with its front legs raised, its back heaped with riding spiderlings.',
  inspiration: [
    'wolf spiders: stout hairy hunters with a large forward pair of eyes, a pale stripe down the carapace and burrows in open ground',
    'female wolf spiders, which drag their round egg sac from the spinnerets and later carry the hatched spiderlings on their back',
    'red-rock desert sand and rust-stained stone',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds red-rock desert burrows', 'primordial caverns (shallow upper tunnels)'],
  plan: 'arachnid',
  motion:
    'breathe idle; Voidhatch pounces from a low crouch, Voidcradle lunges down from its rearing pose at the burrow rim',
  typeLogic:
    'Terra: a ground hunter that digs a burrow in the red-rock sand, coloured like rust-stained stone with a sand stripe. Dark: a night hunter that waits in the dark of its burrow, with big dark eyes and amber fangs.',
  palette: { base: '#7E4A30', second: '#DCC08F', accent: '#F0A830', extra: '#2E1E16' },
  typeCueSlot: 'second',
  shapeCues: {
    terra: 'sand stripe and sand chevrons on rust-umber, a dark burrow mouth under Voidcradle',
    dark: 'two big dark forward eyes, a burrow-dark hole, amber fangs glinting',
  },
  hook: 'a stout rust-umber wolf spider dragging a round pale egg sac at its spinnerets',
  anchors: [
    'stout rust-umber body with a sand stripe down the carapace and sand chevrons on the abdomen',
    'bent, splayed legs with sand bands below the knee',
    'two big dark eyes facing forward, amber fangs',
  ],
  eyes: 'two big dark bead eyes on the front of the head, facing forward',
  stages: [
    {
      formId: formId('voidhatch'),
      name: 'Voidhatch',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra', 'dark'],
      change:
        'base: a stout wolf spider crouched low, eight bent legs spread wide on the ground (near feet low, far feet behind), a round pale egg sac held up at its spinnerets behind the raised abdomen',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('voidcradle'),
      name: 'Voidcradle',
      stage: 2,
      from: formId('voidhatch'),
      cls: 'l',
      scale: 1,
      types: ['terra', 'dark'],
      change:
        'grows big and rears at the rim of its burrow, front legs raised and fangs bared; the egg sac has hatched and ten pale spiderlings ride heaped on its abdomen',
      anatomy: ['legs', 'jaws'],
      branchNote:
        'Suggested condition: level up while dug in (holding a burrow move) in the red-rock desert.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Mudlid is the trapdoor spider with a stone lid (lighter ochre); Tenebrit is the plum harvestman. This line is darker rust-umber, never plum, and carries an egg sac, then spiderlings.',
    'Archetypes avoided: a green and yellow striped spider with a horn and a face pattern on its back; a red and purple long-legged spider with a horn; a water spider with a bubble on its head. No raised tail: it must never read as a scorpion.',
  ],
  nameNotes:
    'Void (the dark hole of the burrow) + hatch (the egg sac hatching); void + lidder. "Lidder" was chosen for the earlier trapdoor concept and fits a wolf spider less well.',
  alternates: ['Broodhollow', 'Sacprowl'],
  lore: 'Desert herders step around a pale ball rolling over the red sand at dusk: a Voidhatch is never far behind its egg sac.',
};
