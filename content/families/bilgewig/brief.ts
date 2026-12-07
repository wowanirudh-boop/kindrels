import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bilgewig'),
  version: 2,
  concept:
    'A shore earwig of the delta strand that hides under driftwood and wrack by day; the young grow curved forceps, and the adult unfurls a pleated fan of hind wing and raises its forceps over its back to warn off gulls. Mothers guard their eggs under the wrack.',
  inspiration: [
    'maritime earwigs living under driftwood and stranded seaweed on the high-tide line',
    'earwig mothers that guard and clean their egg clutch',
    'the folded fan of an earwig hind wing, packed under tiny wing covers',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['driftwood and wrack on the delta strand', 'damp timber under the stilt towns'],
  plan: 'insect',
  motion: 'bob idle (antennae and forceps twitch); pounce attack (Bannerwig rears and strikes)',
  typeLogic:
    'Normal: a plain shore crawler every beachcomber has met, in a plain mahogany and sand coat. Bug: a segmented abdomen, beaded antennae, six jointed legs and a pair of forceps.',
  palette: { base: '#8A3E36', second: '#E6D5B8', accent: '#D58A44', extra: '#3B2824' },
  typeCueSlot: 'second',
  shapeCues: {
    normal: 'a plain earthy coat with no markings, sand legs and a calm face',
    bug: 'a banded segmented abdomen, six jointed legs, long beaded antennae, forceps at the abdomen tip',
  },
  hook: 'a pair of amber forceps at the abdomen tip that grow from small straight prongs to huge curved pincers raised over the back',
  anchors: [
    'mahogany banded abdomen and head',
    'sand-coloured legs and underside',
    'amber forceps; on the final, a cream pleated fan wing',
  ],
  eyes: 'bead, small and dark, set on the side of the head behind the antennae',
  stages: [
    {
      formId: formId('bilgewig'),
      name: 'Bilgewig',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['normal', 'bug'],
      change:
        'base: a wingless nymph, big head and short banded abdomen held low, two small straight forceps pointing back',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('barbwig'),
      name: 'Barbwig',
      stage: 2,
      from: formId('bilgewig'),
      cls: 's',
      scale: 1,
      types: ['normal', 'bug'],
      change:
        'an adult raised high on its legs with short leathery wing covers; the abdomen lifts and its forceps grow long and bowed like calipers',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('bannerwig'),
      name: 'Bannerwig',
      stage: 3,
      from: formId('barbwig'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'bug'],
      change:
        'a threat display: the pleated hind wing unfurls into a half-round fan and the abdomen curls up so the huge forceps open above the back',
      anatomy: ['legs', 'jaws', 'tail', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Not a scorpion: no stinger, no claws on the front legs; the abdomen ends in a pair of curved pincer forceps and the abdomen is broad and banded, not a thin jointed tail.',
    'Not a stag beetle: the pincers are at the tail end, the jaws stay small.',
    'Roster watch: Ferrumble (rolling armour, tan) and the crab families with pincer claws; keep the forceps at the tail, the mahogany-and-sand palette and the fan wing.',
  ],
  nameNotes:
    'Bilge (the damp low hold of a hull) + earwig; barb + earwig; banner (the unfurled fan) + earwig.',
  alternates: ['Wrackwig', 'Fanwig'],
  lore: 'Beachcombers lift driftwood gently: a Bilgewig mother under it will not leave her eggs, and a Bannerwig nearby will raise its fan.',
};
