/**
 * Factions and where they act (content/story/bible.md §3; owner answer M3 d). Each standard
 * region has one or two local factions, and one of the two global factions (the Ascendancy
 * or the Dominion) is active there too, visible but only in part; its full reveal is in the
 * advanced regions. Local factions need not be villains.
 */
import { type FactionId, factionId, speakerId } from '../../src/contracts/ids';
import type { FactionDef, RegionFactions } from './types';

const f = factionId;
const s = speakerId;

export const ASCENDANCY = f('ascendancy');
export const DOMINION = f('dominion');
/** The two global factions; every standard region has exactly one of them. */
export const GLOBAL_FACTIONS: readonly FactionId[] = [ASCENDANCY, DOMINION];

export const FACTIONS: readonly FactionDef[] = [
  {
    id: ASCENDANCY,
    name: 'the Ascendancy',
    scope: 'global',
    leader: s('strand'),
    antagonist: true,
    concern: 'Civilisation stalls; stronger Kindrels could lift people out of hardship.',
    method: 'Forced evolution with Astra stone, taught at Halo Spire; mining the floating islands’ cores.',
  },
  {
    id: DOMINION,
    name: 'the Dominion',
    scope: 'global',
    leader: s('kael'),
    antagonist: true,
    concern: 'Eight regions need one order and one defence.',
    method:
      'Conscripting household Kindrels by lottery; buying forced-evolved stock; reading public championship records to choose whom to draft; Project Rootstock.',
  },
  {
    id: f('liberation-front'),
    name: 'the Liberation Front',
    scope: 'regional',
    home: 'fjord',
    leader: s('hale'),
    antagonist: true,
    concern: 'Kindrels that learn and choose are persons; owning them and making them compete is wrong.',
    method: 'Releases and sabotage.',
  },
  {
    id: f('continuum'),
    name: 'the Continuum',
    scope: 'regional',
    home: 'terrace',
    leader: s('ness'),
    antagonist: true,
    concern: 'Bodies fail; ageing and illness should be overcome.',
    method: 'Drawing the spark from long-lived Kindrels in the hope of giving it to people.',
  },
  {
    id: f('preservation-order'),
    name: 'the Preservation Order',
    scope: 'regional',
    home: 'tidewater',
    leader: s('brae'),
    antagonist: true,
    concern: 'Building destroys the places Kindrels need to live.',
    method: 'Sabotage, and sealing places off. In secret, the Order has guarded First Wilds for generations.',
  },
  {
    id: f('lantern-guild'),
    name: 'the Lantern Market guild',
    scope: 'local',
    home: 'tidewater',
    leader: s('marsh'),
    antagonist: false,
    concern: 'The floods wreck the stilt towns every spring tide.',
    method: 'Tidal sluice gates across the delta mouth.',
  },
  {
    id: f('mistcloister-keepers'),
    name: 'the keepers of Mistcloister',
    scope: 'local',
    home: 'terrace',
    leader: s('varrow'),
    antagonist: false,
    concern: 'The Elder has never been asked to change, and never should be.',
    method: 'Tradition, hospitality and a closed door when needed.',
  },
  {
    id: f('observatory'),
    name: 'the Starwell Observatory',
    scope: 'local',
    home: 'starwell',
    leader: s('quell'),
    antagonist: false,
    concern: 'The crater, the tombs and the wells are a record that cannot be dug twice.',
    method: 'Survey, petition, and stubbornness.',
  },
  {
    id: f('claim-company'),
    name: 'the Crater Claim Company',
    scope: 'local',
    home: 'starwell',
    leader: s('moreno'),
    antagonist: false,
    concern: 'The desert towns are poor and the stone is worth a fortune.',
    method: 'Fast digging, and selling to whoever pays.',
  },
  {
    id: f('copperhold'),
    name: 'Copperhold',
    scope: 'local',
    home: 'fjord',
    leader: s('tallow'),
    antagonist: true,
    concern: 'Fish prices fell and the company must survive.',
    method: 'Working Kindrels to exhaustion in the old copper mine, out of sight.',
  },
  {
    id: f('canopy-council'),
    name: 'the Canopy Council',
    scope: 'local',
    home: 'canopy',
    leader: s('amaro'),
    antagonist: false,
    concern: 'The great migration feeds every canopy town; if it stalls, so do they.',
    method: 'Consensus, slowly, on the walkways of Highbough.',
  },
  {
    id: f('lift-wardens'),
    name: 'the Lift Wardens',
    scope: 'local',
    home: 'sky-shelf',
    leader: s('corrigan'),
    antagonist: false,
    concern: 'The islands are sinking and the lifts are their only way down.',
    method: 'Keeping the wind lifts running, whoever holds the engines.',
  },
  {
    id: f('assembly'),
    name: 'the Assembly',
    scope: 'local',
    home: 'iron-capital',
    leader: s('fisk'),
    antagonist: false,
    concern: 'The capital’s people elected it; the Marshal answers to it, on paper.',
    method: 'Debate, censure and, once, a broadcast.',
  },
];

export const REGION_FACTIONS: readonly RegionFactions[] = [
  {
    regionId: 'tidewater',
    local: [f('preservation-order'), f('lantern-guild')],
    global: DOMINION,
    reveal: 'partial',
    presence:
      'A polite Ministry of Works offers to pay for the sluices, if Delta Crown gets a deep-water berth. The berth plan is sized for warships; no one says so.',
  },
  {
    regionId: 'terrace',
    local: [f('continuum'), f('mistcloister-keepers')],
    global: ASCENDANCY,
    reveal: 'partial',
    presence:
      'Halo Spire “visiting scholars” supplied the Continuum’s Astra lenses, and they take careful notes on the Elder. They leave before the player can ask why.',
  },
  {
    regionId: 'starwell',
    local: [f('observatory'), f('claim-company')],
    global: ASCENDANCY,
    reveal: 'partial',
    presence:
      'Every crate of Astra stone ships to a buyer who signs only “S.”, by air, to nowhere on the map.',
  },
  {
    regionId: 'fjord',
    local: [f('liberation-front'), f('copperhold')],
    global: DOMINION,
    reveal: 'partial',
    presence:
      'A Ministry of Supply clerk buys Copperhold’s copper, and copies the Northsound championship records by hand: names, teams, results.',
  },
  {
    regionId: 'canopy',
    local: [f('canopy-council')],
    global: DOMINION,
    reveal: 'partial',
    presence:
      'A courteous Ministry of Works survey crew maps the Loom, and copies the inscription that names First Wilds.',
  },
  {
    regionId: 'sky-shelf',
    local: [f('lift-wardens')],
    global: ASCENDANCY,
    reveal: 'full',
    presence: 'Halo Spire’s labs, Strand himself, and forced evolution sold as progress.',
    alsoPresent: [DOMINION],
  },
  {
    regionId: 'iron-capital',
    local: [f('assembly')],
    global: DOMINION,
    reveal: 'full',
    presence: 'The lottery, the depots, the records, the Citadel, and Marshal Kael.',
    alsoPresent: [f('liberation-front'), ASCENDANCY],
  },
  {
    regionId: 'first-wilds',
    local: [f('preservation-order')],
    global: DOMINION,
    reveal: 'full',
    presence: 'The Iron Fleet at the origin tree: Project Rootstock.',
    alsoPresent: [ASCENDANCY, f('continuum'), f('liberation-front')],
  },
];
