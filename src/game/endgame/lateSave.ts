/**
 * A generated late save for the endgame (track I7): every region complete (in `REGION_IDS`
 * order, k = 0..7), a full party (`PARTY_MAX`, eight) of strong Kindrels of distinct families, orbs and healing items
 * in the bag. For sim tests and the `&endgame=1` test hook; it is not a real playthrough (no
 * story, no championships played: the global championship fills those from placeholders).
 */
import { bandFor } from '../../contracts/bands';
import type { FormDef } from '../../contracts/form';
import { type ItemId, REGION_IDS, type RegionId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { RegionState, WorldState } from '../../contracts/world';
import { addItem } from '../../engine/progression/items/inventory';
import { createKindrel } from '../../engine/progression/kindrel';
import type { SaveSystem } from '../../engine/save';
import { CLASS_OFFER_LATER_FLAG } from '../slice/classOffer';
import { PLAYER_ID, SliceGame, type SliceGameOptions } from '../slice/game';
import { PARTY_MAX } from '../slice/slices';
import { STARTER_FLAG } from '../slice/world';
import { mintEndgameUid, setFlagInPlace } from './battles';

/** The level of the late save's party (the top of the global band). */
export const LATE_SAVE_LEVEL = 460;
/** Bag counts the late save adds. */
export const LATE_SAVE_ITEMS: Readonly<Record<string, number>> = {
  'field-orb': 30,
  'mending-salve': 10,
  'rekindle-spark': 5,
};

/** Marks every region complete, k by `REGION_IDS` order. */
export function completeAllRegions(g: SliceGame): void {
  const regions: Partial<Record<RegionId, RegionState>> = {};
  REGION_IDS.forEach((r, k) => {
    regions[r] = { status: 'complete', completedAtEntry: k, band: bandFor(k), visitedAreas: [] };
  });
  const w: WorldState = { ...g.world.get(), regions, activeRegion: null };
  g.world.set(w);
}

/** Final, non-legendary forms with a learnset, one per family, in catalog order. */
export function lateSaveForms(g: SliceGame, n = PARTY_MAX): FormDef[] {
  const seen = new Set<string>();
  const out: FormDef[] = [];
  const forms = [...g.db.forms.values()]
    .filter((f) => f.final && f.legendary !== true && f.learnset.length > 0)
    .sort((a, b) => a.index - b.index || (a.id < b.id ? -1 : 1));
  for (const f of forms) {
    if (out.length >= n) break;
    if (seen.has(f.familyId)) continue;
    seen.add(f.familyId);
    out.push(f);
  }
  return out;
}

/** A new game turned into a late save (in memory; nothing is written to storage). */
export function createLateSave(system: SaveSystem, seed: number, o: SliceGameOptions = {}): SliceGame {
  const g = SliceGame.create(system, seed, o);
  completeAllRegions(g);
  const party: Kindrel[] = [];
  for (const f of lateSaveForms(g)) {
    const k = createKindrel(
      {
        uid: mintEndgameUid(g, `late-save:${f.id}`),
        formId: f.id,
        level: LATE_SAVE_LEVEL,
        capture: {
          method: 'starter',
          regionId: 'tidewater',
          gameDay: 0,
          realTime: 0,
          level: LATE_SAVE_LEVEL,
          formId: f.id,
          originalTrainer: PLAYER_ID,
        },
      },
      g.db,
    );
    party.push(k);
    g.setParty(party);
  }
  let items = g.items();
  for (const [id, n] of Object.entries(LATE_SAVE_ITEMS)) items = addItem(items, id as ItemId, n);
  g.setItems(items);
  setFlagInPlace(g, STARTER_FLAG, true);
  // Track CLASS: a generated save is not interrupted by the first-class offer (Menu → Trainer).
  setFlagInPlace(g, CLASS_OFFER_LATER_FLAG, true);
  return g;
}
