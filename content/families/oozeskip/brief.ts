import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('oozeskip'),
  version: 2,
  concept:
    'A capybara of the mud wallows with algae-olive fur: a pup that skips through the shallows, an adult that swims half-submerged with only its head held up, and a huge bull that lies in its own mud mound; the sulphur-spring branch squats low and wide under a crust of yellow crystals venting toxic steam.',
  inspiration: [
    'capybaras: blunt boxy muzzle, eyes, ears and nostrils set high on the head, barrel body, webbed feet',
    'capybaras swimming with only the top of the head above water, and bulls with a dark snout scent gland',
    'wallowing beasts that cake themselves in mud; sulphur springs crusted with yellow crystal',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 3, regions: ['canopy', 'sky-shelf', 'first-wilds'] },
  habitats: [
    'mangrove river mouth mud flats',
    'sinkholes and river caves with muddy banks',
    'vine-choked aqueduct puddles in the overgrown ruins',
    'Sky-Shelf cloud-forest seeps and First Wilds marshes',
    'sulphur springs near the caldera (Oozecrust only)',
  ],
  plan: 'quadruped',
  motion:
    'Oozeskip bobs and pounces; Oozewade swims in place and lunges; Oozebarrow and Oozecrust breathe and slam',
  typeLogic:
    'Terra: it lives in and wears the mud (the cream mud belly and, on the final, a mud wallow mound). Water: a semi-aquatic swimmer with webbed feet, shown splashing, swimming in a ripple ring, or with a puddle in its wallow. The branch soaks in sulphur springs until a crust of sulphur crystals grows over its back and vents toxic steam (rock/poison).',
  palette: { base: '#8FA05A', second: '#E6D6A8', accent: '#3B8FE0', extra: '#5E4A34' },
  typeCueSlot: 'second',
  shapeCues: {
    terra: 'cream mud belly; the final lies in a flat-bottomed mud mound',
    water: 'blue splash drops, a ripple ring with wake, a puddle in the wallow',
    rock: 'angular yellow sulphur crystal prisms crusting the back',
    poison: 'violet toxic steam curling up from the crust',
  },
  hook: 'a blunt, boxy, square-ended muzzle with eyes, ears and nostrils all high on one flat top line',
  anchors: [
    'algae-olive coarse fur with hooked hair seams',
    'cream mud belly',
    'long flat-topped head with a dark nose pad high at the front and small round ears',
    'stocky legs with webbed, dark-nailed feet',
  ],
  eyes: 'small round (stern on the finals), two, high on the top line of the head (yellow iris on the branch)',
  stages: [
    {
      formId: formId('oozeskip'),
      name: 'Oozeskip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra', 'water'],
      change:
        'base: a round big-headed pup mid-skip through a splash, nose up, hind feet planted and forefeet tucked',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('oozewade'),
      name: 'Oozewade',
      stage: 2,
      from: formId('oozeskip'),
      cls: 's',
      scale: 1,
      types: ['terra', 'water'],
      change:
        'swims half-submerged: the body drops below a ripple ring, leaving only a low flat back and a raised head on a thick neck; a hind foot kicks up through the surface',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('oozebarrow'),
      name: 'Oozebarrow',
      stage: 3,
      from: formId('oozewade'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'water'],
      change:
        'a huge bull lying flat in its own mud mound, legs folded forward, a towering coarse-haired shoulder hump (where wading birds perch) and a dark scent gland on the snout',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('oozecrust'),
      name: 'Oozecrust',
      stage: 3,
      from: formId('oozewade'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'poison'],
      change:
        'braced low and wide on all four legs, bigger and armoured: the same algae-olive fur under a pale mineral crust, a row of big yellow sulphur crystals along its back venting curls of violet toxic steam',
      anatomy: ['legs', 'jaws'],
      branchNote:
        'Regional branch (catalog slot ca-rb-05): reached only in Canopy Ruins when Oozewade levels up while soaking in the sulphur springs near the caldera.',
    },
  ],
  lookAlikeWatch: [
    'Roster: the mudskipper concept now lives in another family; this line has no sail, no fins and no bulging eye mounds.',
    'Must read as a rodent of the wallows, not a bear or a frog: keep the long flat-topped boxy muzzle, the high small ears and eyes, and no tail.',
    'Archetypes avoided: a sleepy pink pond creature with a shell on its tail; a blue mud-fish with orange cheek gills; a purple sludge blob.',
    'The crust stays mineral crystal grown on fur, never a shell or worn armour.',
  ],
  nameNotes:
    'Ooze (mud) + skip; ooze + wade (renamed from Oozegill in redesign v2, since a mammal has no gills; form id oozegill to oozewade); + barrow (a mound, a wallow); + crust. Catalog slot sh-3-49; form slots sh-3-49-a Oozeskip, sh-3-49-b Oozewade, sh-3-49-c Oozebarrow, ca-rb-05 Oozecrust (regional branch).',
  alternates: ['Mudhop', 'Mirewade'],
  lore: "Wading birds ride an Oozebarrow's hump all through the dry season; the bull never seems to notice them.",
};
