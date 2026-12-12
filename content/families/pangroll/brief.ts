import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pangroll'),
  version: 2,
  concept:
    'A plump grouse of the Sky Shelf meadows whose scale-like feathers look like hammered pewter; the chick is a puffed round ball, and the adult male struts upright, inflates two brass throat sacs and fans a spiky steel tail while it drums with its wings.',
  inspiration: [
    'ruffed grouse, which drum on a log by beating their wings, and their round downy young',
    'sage grouse, which strut upright with a spiky fanned tail and two inflated throat sacs in a white ruff',
    'hammered pewter and brass',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['meadow islands under the gondola cables', 'drumming logs at the edge of the shelf woods'],
  plan: 'round',
  motion: 'bob idle; Pangroll pounces, Pangyron slams (a wing-drum shock)',
  typeLogic:
    'Metal: the plumage is hammered pewter in scalloped rows and the drumming rings like struck metal. Brass marks the bare skin: the eye comb and the throat sacs.',
  palette: { base: '#7E8A9A', second: '#DCE1E7', accent: '#D6A43C', extra: '#3B4350' },
  typeCueSlot: 'base',
  shapeCues: {
    metal:
      'scalloped rows of pewter scale-feathers, straight spiky steel tail feathers, brass bevels on the comb and sacs',
  },
  hook: 'hammered pewter scale-feathers and a brass eye comb; at stage 2 a spiky fanned steel tail and two inflated brass throat sacs',
  anchors: [
    'pewter plumage in scalloped scale rows with a pale silver breast',
    'a brass comb arching over each eye',
    'gunmetal tips on the tail and flight feathers and a short hooked gunmetal beak',
    'pale feathered legs',
  ],
  eyes: 'round house eyes with gunmetal irises under the brass comb (keen at stage 2)',
  stages: [
    {
      formId: formId('pangroll'),
      name: 'Pangroll',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal'],
      change:
        'base: a round puffed grouse chick on short feathered legs, wings folded, a stub tail, a gunmetal neck ruff',
      anatomy: ['legs', 'beak', 'wings', 'tail'],
    },
    {
      formId: formId('pangcurl'),
      name: 'Pangplate',
      stage: 2,
      from: formId('pangroll'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change: 'A developing crest and the emerging markings of Pangyron',
      anatomy: ['legs', 'beak', 'wings', 'tail'],
    },
    {
      formId: formId('pangyron'),
      name: 'Pangyron',
      stage: 3,
      from: formId('pangcurl'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change:
        'stands upright on longer legs: a white breast ruff with two inflated brass throat sacs, the tail fanned into a spiky steel half-wheel and the near wing spread low mid-beat',
      anatomy: ['legs', 'beak', 'wings', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a turkey. No bare head, wattle or snood and no rounded tail fan; the tail is spiky pointed steel feathers, the throat shows two round brass sacs in a white ruff, and the head stays feathered with a crest.',
    'Archetypes avoided: a plain round pigeon; a steel bird of prey with blade wings. This one is a ground bird that struts and drums.',
    'Roster: other round chick first stages; keep the scalloped pewter rows and the brass comb so it reads as metal at once.',
  ],
  nameNotes:
    'Pang (a metal clang) + roll (a drum roll); pang + gyron (the wheeling tail). Names kept from version 1; they now point at the drumming.',
  alternates: ['Drumpewt', 'Clangrouse'],
  lore: 'Gondola keepers say a Pangyron drumming on the cable pylons can be heard three islands away, and the cables hum back.',
};
