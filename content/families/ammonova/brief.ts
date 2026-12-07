import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('ammonova'),
  version: 1,
  concept:
    'A living ammonite out of the fossil cliffs: a knob-keeled spiral shell of night indigo dotted with pale stars, and a soft cream-pink body with a hood, big eyes and a fan of tentacles that swims low over the estuary floor.',
  inspiration: [
    'ammonite fossils with ribbed whorls and a knobbed keel',
    'the living nautilus: a hooded head, large eyes and many tentacles',
    'orbit diagrams and star charts: rings circling a centre, dot clusters',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['tidal estuary pools below the fossil cliffs', 'flooded primordial caverns'],
  plan: 'shelled',
  motion: 'swim idle, gliding low with the tentacles trailing; slam attack (it spins its shell into a foe)',
  typeLogic:
    'Astra: a creature older than the continents, said to keep the shape of the heavens in its shell: the whorls circle like orbits around the centre and the shell is dotted with star clusters.',
  palette: { base: '#36317A', second: '#F2C9C2', accent: '#F3E2A0', extra: '#5C7FB8' },
  typeCueSlot: 'accent',
  shapeCues: { astra: 'whorl lines circling a centre like orbits, pale star dot clusters on deep indigo' },
  hook: 'a large spiral shell with a knobbed keel, ribbed whorls and pale star dots, the body peeking from its mouth',
  anchors: [
    'a cream-pink hooded head with very large eyes',
    'a fan of curling cream-pink tentacles',
    'a dusk-blue hood and centre whorl',
  ],
  eyes: 'round, two, very large with dusk-blue irises, set under the hood; a small mouth seam below',
  stages: [
    {
      formId: formId('ammonova'),
      name: 'Ammonova',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change:
        'single form: shell up and behind, the hooded head and tentacles reaching forward, swimming low',
      anatomy: ['shell', 'tentacles', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: no other spiral-shelled form yet; keep the shell clear of snail plans (no foot, it swims).',
    'Archetypes avoided: a blue fossil spiral shell with small tentacles under a face in its opening (here the body is out of the shell: a hooded head with big eyes above a fan of long tentacles, the shell knob-keeled and star-dotted in indigo, never blue-white).',
    'The star dots are a marking on the shell, never a badge.',
  ],
  nameNotes: 'Ammonite + nova (a new star). Single form.',
  alternates: ['Whorlstar', 'Fossilune'],
  lore: 'Ammonova shells wash out of the fossil cliffs after storms, and some of them are still alive.',
};
