/**
 * The rivals in First Wilds. An advanced region opens no rival slots (the story lint allows
 * slots only in standard regions); instead all five rivals are present in person, each in the
 * part the bible gives them (§5.1, "advanced regions"; cast `advanced['first-wilds']`). By the
 * time First Wilds opens, every rival's three beats have played (beat 3 plays by index 5), so
 * the finale may rely on all of them. Region flavour lines for the standard regions are the
 * rival track's (S7); none is needed here.
 */
import { FIRST_WILDS_DOUBLES } from './spine';

/** Each rival's part in First Wilds, and the scene where it plays. */
export const FIRST_WILDS_RIVAL_PARTS: Readonly<Record<string, { scene: string; part: string }>> = {
  cassia: {
    scene: 'first-wilds-rootstock',
    part: 'Holds the line beside the player at the origin tree (doubles).',
  },
  theo: {
    scene: 'first-wilds-rootstock',
    part: 'Reads the ring’s inscription and works out what Rootstock is for.',
  },
  nadia: {
    scene: 'first-wilds-camp',
    part: 'Speaks for the Front’s people in the alliance; fights beside the player at the cliffs.',
  },
  kasimir: {
    scene: 'first-wilds-arrival',
    part: 'Guides the alliance by the fleet’s charts; fights beside the player at the nest.',
  },
  rafe: { scene: 'first-wilds-camp', part: 'Holds the camp together: soup, jokes and the night watch.' },
};

/** The rivals who fight beside the player, by trainer id. */
export const FIRST_WILDS_ALLIES = FIRST_WILDS_DOUBLES;
