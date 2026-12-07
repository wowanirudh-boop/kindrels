import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cloakit'),
  version: 1,
  concept:
    'A fog heron of the reed mazes whose legs fade into mist below the knee and whose back plumes grow into a cloak, longer each stage.',
  inspiration: [
    'grey herons and breeding egrets with long lacy back plumes',
    'river fog drifting low through reed beds at dawn',
    'a hooded travelling cloak with a ragged hem',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 3, regions: ['tidewater', 'terrace', 'starwell'] },
  habitats: ['foggy reed mazes', 'flooded paddies at dusk', 'misty pools below the terraces'],
  plan: 'wader',
  motion: 'hover idle (it drifts just above the water, never standing); strike attack with the bill',
  typeLogic:
    'Ghost: a heron that is half fog. It hovers on lavender fog wisps under a hooded plume cloak that frays into wisps at the hem.',
  palette: { base: '#A3AFC6', second: '#EEF0F6', accent: '#9A86CF', extra: '#3F4762' },
  typeCueSlot: 'accent',
  shapeCues: { ghost: 'a hooded plume cloak whose hem tapers into lavender wisps; it hovers, no feet' },
  hook: 'a hooded cloak of plumes from the nape over the back, larger each stage, its hem pointed like frayed fog',
  anchors: [
    'fog blue-grey body with a pale throat',
    'slate dagger bill',
    'feathered thighs whose shins fade into lavender wisps',
  ],
  eyes: 'gentle (soft lower lid), two, lavender iris, set just behind the bill; no brows',
  stages: [
    {
      formId: formId('cloakit'),
      name: 'Cloakit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a round downy chick with a big head, a short bill and a short plume cowl over its head and shoulders',
      anatomy: ['beak', 'wings', 'tail', 'floating'],
    },
    {
      formId: formId('cloakwade'),
      name: 'Cloakwade',
      stage: 2,
      from: formId('cloakit'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'grows a long S-neck that rises out of the hood with a dagger bill angled to strike; one wing half-opens from under the plume cloak',
      anatomy: ['beak', 'wings', 'tail', 'floating'],
    },
    {
      formId: formId('cloakwraith'),
      name: 'Cloakwraith',
      stage: 3,
      from: formId('cloakwade'),
      cls: 'l',
      scale: 1,
      types: ['ghost'],
      change:
        'raises both wings with the plume cloak spanned between them like a cape, a peaked hood and a trailing streamer',
      anatomy: ['beak', 'wings', 'tail', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other wading birds and the pilot ghost line (a flag-like ghost); keep a real heron body, neck and bill so it never reads as cloth with a face.',
    'Archetypes avoided: a white sheet ghost with a grin; a hooded reaper figure; a blue crested sea bird with a long neck.',
    'The cloak is feathers growing from the nape, never a worn garment: it has plume rays and a pointed hem, and no clasp; the hood is plumes too.',
  ],
  nameNotes: 'Cloak + -kit (a young one); cloak + wade; cloak + wraith. Shared sound: "cloak".',
  alternates: ['Mistwade', 'Fogheron'],
  lore: 'Reed cutters say that when the fog lifts all at once, a Cloakwraith has just taken flight.',
};
