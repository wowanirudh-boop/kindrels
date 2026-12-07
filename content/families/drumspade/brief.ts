import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('drumspade'),
  version: 2,
  concept:
    'A mole cricket of the terrace paddies: a soil-brown velvet digger with huge spade-shaped forelegs that tunnels through paddy banks and sings from its burrow; the adult carries a living turf of rice shoots on its domed shield.',
  inspiration: [
    'mole crickets, with their velvet bodies, toothed spade forelegs and burrow songs on warm paddy nights',
    'rice seedlings and the turf that grows on the earthen banks between terrace paddies',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['earthen banks between flooded terrace paddies', 'soft turf at the foot of terrace walls'],
  plan: 'insect',
  motion: 'low bob idle, the spades flexing; pounce attack (Drumsward lunges and rakes with both spades)',
  typeLogic:
    'Terra: it lives in tunnels, digs with toothed spade forelegs, and wears the soil-brown velvet of the paddy banks. Grass: rice seedlings snag on the nymph as it digs, and the adult shield carries a living turf of rice shoots.',
  palette: { base: '#9B6A44', second: '#E9D3A6', accent: '#4E3222', extra: '#7DBA48' },
  typeCueSlot: 'accent',
  shapeCues: {
    terra: 'huge toothed spade forelegs, soil-brown velvet, a digging stance',
    grass: 'rice seedlings on the nymph; a turf of rice shoots on the adult shield',
  },
  hook: 'huge dark spade forelegs with four blunt digging teeth each, held out in front of a velvet body',
  anchors: [
    'soil-brown velvet body with a domed pronotum shield over the thorax',
    'oversized dark spade forelegs with blunt teeth on the leading edge',
    'small round head with short antennae tucked under the shield',
    'green rice shoots: a seedling tuft on the nymph, a turf on the adult shield',
  ],
  eyes: 'small round dark eyes, two, on the front of the head; Drumsward has stern eyes under the shield rim',
  stages: [
    {
      formId: formId('drumspade'),
      name: 'Drumspade',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra', 'grass'],
      change:
        'base: a squat wingless nymph, short round body, both oversized spades planted in front, a tuft of rice seedlings caught on its back',
      anatomy: ['legs', 'claws'],
    },
    {
      formId: formId('drumsward'),
      name: 'Drumsward',
      stage: 2,
      from: formId('drumspade'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'grass'],
      change:
        'long adult: the front rears up with both spades raised in a digging stance, a domed shield grows a turf of rice shoots, folded wings trail behind like a tail between two long cerci',
      anatomy: ['legs', 'claws', 'wings', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Fifecada (a teal singing cicada) and Clodskip; keep the brown velvet, the spades and the low digging posture as the read, never wide glassy wings.',
    'Archetypes avoided: a dung beetle rolling a mud ball; a mole with big paws; a beetle with a garden on its back.',
    'Six jointed legs, antennae, cerci and a segmented abdomen keep it an insect; the shoots grow from soil on its back, never from its face.',
  ],
  nameNotes:
    'Drum (it sings from its burrow, which works like a drum) + spade (its forelegs); drum + sward (the turf on its shield). Shared morpheme: "drum".',
  alternates: ['Drumdelve', 'Spadechirr'],
  lore: 'On warm paddy nights a Drumsward sings from the bank, and the whole terrace hums with it.',
};
