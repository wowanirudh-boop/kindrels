/**
 * Iron Capital's minor speakers: people who are not major characters (bible §10: they need no
 * cast file, only a voice note in the scene track's folder). Major characters (Kael, Fisk, Hale,
 * Kasimir, Nadia) come from content/story/cast. Ids carry no region prefix but avoid every other
 * region's speaker ids, so one speaker table can hold all regions.
 */
import { speakerId } from '../../../../src/contracts/ids';
import type { SpeakerDef } from '../../../../src/contracts/story';

export const IRON_CAPITAL_SPEAKERS: readonly SpeakerDef[] = [
  {
    id: speakerId('mira-stoll'),
    name: 'Adjutant Mira Stoll',
    portrait: 'portrait/mira-stoll',
    voiceNote:
      'Marshal Kael’s adjutant. Crisp, exact and loyal; quotes regulations by number. Believes the lottery is fair because she wrote its procedures. Never cruel; tired of being the one who says no.',
  },
  {
    id: speakerId('officer-volk'),
    name: 'Depot Officer Volk',
    portrait: 'portrait/officer-volk',
    voiceNote:
      'Kasimir’s father, the officer of the Depot Row depot. Gentle, proud of his son, proud of the trains. Follows the list the Ministry sends and has never asked how it is made, until now.',
  },
  {
    id: speakerId('depot-sergeant'),
    name: 'Depot sergeant',
    portrait: 'portrait/depot-sergeant',
    voiceNote: 'Runs the draw-night line at the depots. Polite by regulation, short on sleep, not unkind.',
  },
  {
    id: speakerId('records-clerk'),
    name: 'Records clerk',
    portrait: 'portrait/records-clerk',
    voiceNote:
      'A Ministry of Supply clerk on night shift in the bunker vault. Nervous, honest, explains the filing system to anyone who stands still.',
  },
  {
    id: speakerId('front-runner'),
    name: 'Front runner',
    portrait: 'portrait/front-runner',
    voiceNote:
      'A young Liberation Front member who carries messages through the metro. Quick, wary, fond of Nadia. Never sneers at trainers.',
  },
  {
    id: speakerId('citadel-herald'),
    name: 'Citadel herald',
    portrait: 'portrait/citadel-herald',
    voiceNote:
      'The Citadel arena’s championship herald: a parade-ground voice learning to sound festive. Loves the crowd more each round.',
  },
  {
    id: speakerId('canal-lockkeeper'),
    name: 'Canal lockkeeper',
    portrait: 'portrait/canal-lockkeeper',
    voiceNote: 'Keeps the Canal Ward locks. Measures the city in water levels and gossip, both rising.',
  },
  {
    id: speakerId('grainhold-farmer'),
    name: 'Grainhold farmer',
    portrait: 'portrait/grainhold-farmer',
    voiceNote: 'A co-op farmer whose plough Kindrel was drafted last spring. Plain, steady, still ploughing.',
  },
  {
    id: speakerId('quarry-foreman'),
    name: 'Quarry foreman',
    portrait: 'portrait/quarry-foreman',
    voiceNote:
      'Runs the Quarrytown cut. Counts in tonnes and shifts. Dry about the Ministry, fair to his crew.',
  },
  {
    id: speakerId('harbour-pilot'),
    name: 'Harbour pilot',
    portrait: 'portrait/harbour-pilot',
    voiceNote: 'Guides ships in and out of Portwatch. Notices every hull and says what she sees, no more.',
  },
  {
    id: speakerId('sawyer'),
    name: 'Timberfall sawyer',
    portrait: 'portrait/sawyer',
    voiceNote:
      'A sawmill hand in Timberfall. Cheerful, loud over the saws, worried about his partner Kindrel.',
  },
  {
    id: speakerId('clock-keeper'),
    name: 'Clock keeper',
    portrait: 'portrait/clock-keeper',
    voiceNote:
      'Winds the Old Quarter clock tower and keeps its old broadcast horn oiled. Elderly, precise, delighted to be useful.',
  },
  // Track TOWNLIFE-iron-capital: people met on the roads.
  {
    id: speakerId('draw-crier'),
    name: 'Ministry crier',
    portrait: 'portrait/draw-crier',
    voiceNote:
      'Reads the draw notices aloud at road posts in draw week. A trained voice, word-perfect, who never looks up from the paper.',
  },
  {
    id: speakerId('vent-tender'),
    name: 'Vent tender Matyas',
    portrait: 'portrait/vent-tender',
    voiceNote:
      'A young lift-village lad who keeps Smelter Road’s steam vents clear. Quick, proud of knowing every vent by its sound.',
  },
  {
    id: speakerId('draw-courier'),
    name: 'Draw courier',
    portrait: 'portrait/draw-courier',
    voiceNote: 'Drives a Ministry cart of draw lists out to the farm towns. Always late, always shouting.',
  },
  {
    id: speakerId('fleet-bosun'),
    name: 'Fleet bosun',
    portrait: 'portrait/fleet-bosun',
    voiceNote:
      'Shouts from the bow of an Iron Fleet tender. Gruff, hurried, under orders not to say what is in the hold.',
  },
  {
    id: speakerId('convoy-carter'),
    name: 'Carter Bohus',
    portrait: 'portrait/convoy-carter',
    voiceNote:
      'Drives Citadel stone from Quarrytown. Patient with oxen, impatient with the Ministry’s paperwork.',
  },
  {
    id: speakerId('requisition-officer'),
    name: 'Officer Pech',
    portrait: 'portrait/requisition-officer',
    voiceNote:
      'Leads a Ministry requisition crew. Reads quotas off a clipboard and avoids looking at the nets.',
  },
];
