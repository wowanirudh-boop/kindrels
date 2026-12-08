/**
 * The regional welcome (owner direction v0.63: "a starter in every region"; track STARTERS-CORE).
 *
 * The campus gives no Kindrel. The first time the player arrives in a region, in its friendly
 * first town (`RegionDef.hubArea`) and after the region's own intro, the local guide:
 *
 * 1. offers the region's three first partners (`content/regions/<r>/starters.ts`, read through
 *    the region packs), shown as cards with a confirm step (./starterPicker);
 * 2. runs a practice catch on a local wild Kindrel, with the guide's own orbs, refilled and the
 *    partner rested on every retry, so it can never dead-end;
 * 3. gives five Field Orbs and names the blue-roofed store;
 * 4. points to the red-roofed mending house;
 * 5. gives the first goal: the region's first hall.
 *
 * Each step sets its own flag, so a game closed part way resumes at the next step the next
 * time the player stands in the town; `welcomeDoneFlag` ends it for good, so later visits skip
 * it. The words are content (content/story/welcome.ts).
 */
import { REGION_GUIDES, WELCOME, WELCOME_ORBS } from '../../../content/story/welcome';
import type { AreaId, FormId, HabitatId, ItemId, RegionId, TypeId } from '../../contracts/ids';
import type { Climate, WildEncounter } from '../../contracts/world';
import { effectiveness } from '../../engine/battle/types';
import { learnsetUpTo } from '../../engine/progression/kindrel/create';
import { hallDef } from '../campaign/halls';
import { regionPack, regionStarters } from '../campaign/regions';
import type { WorldUi } from '../world/systems/ui';
import type { WorldSystems } from '../world/systems/WorldSystems';
import { formName } from './catalog';
import type { SliceGame } from './game';
import { starterLabel } from './story';

/** The script command that plays the welcome (`data.region` names the region). */
export const WELCOME_COMMAND = 'slice.regionWelcome';
/** The orb the practice and the gift use. */
export const WELCOME_ORB = 'field-orb' as ItemId;
/** The guide's orbs for each practice try (never the player's own). */
export const PRACTICE_ORBS = 5;
/** The practice Kindrel's level. */
export const PRACTICE_LEVEL = 2;
/** Wild Kindrels used for the practice when the region's habitats offer none. */
export const PRACTICE_FALLBACK_FORMS: readonly FormId[] = ['nutgrub', 'gourdsprout', 'kizzgrub'] as FormId[];
/** The tip over the practice battle (UI text, so it may name controls). */
export const PRACTICE_TIP =
  'Practice: choose Fight and a move to weaken it. When its HP bar is low, choose Capture, then an orb.';

/** Set when the region's welcome is over; later visits skip it. */
export const welcomeDoneFlag = (r: RegionId | string) => `${r}-welcome-done`;
/** Set when the region's practice catch is over (caught, stopped or skipped). */
export const practiceDoneFlag = (r: RegionId | string) => `${r}-welcome-practice-done`;
/** Set when the region's orb gift has been given. */
export const giftDoneFlag = (r: RegionId | string) => `${r}-welcome-gift-done`;

/** The guide's name in a region. */
export function regionGuide(r: RegionId | string): string {
  return REGION_GUIDES[r as RegionId] ?? 'Guide';
}

/** True when the welcome should play on entering `areaId` of region `r`. */
export function welcomePending(g: SliceGame, r: RegionId | string | undefined, areaId: string): boolean {
  if (!r || r === 'hub') return false;
  if (g.flags.get()[welcomeDoneFlag(r) as never] === true) return false;
  // A completed region is a revisit; an old save whose campus partner counts as caught here
  // (before v0.63, `settleFirstRegion`) had its welcome already.
  if (g.world.get().regions[r as RegionId]?.status === 'complete') return false;
  const legacy = [...g.party(), ...g.stored()].some(
    (k) => k.capture.method === 'starter' && k.capture.regionId === r,
  );
  if (legacy && !g.hasRegionStarter(r)) return false;
  // In the region's first town; anywhere in the region while the party is empty (an old save,
  // or a test start), so nobody walks the region without a partner.
  return regionPack(r)?.def.hubArea === areaId || g.party().length === 0;
}

/** The best multiplier of `attacker`'s damaging moves (learned by `level`) against `types`. */
function bestHit(db: SliceGame['db'], attacker: FormId, level: number, types: readonly TypeId[]): number {
  const form = db.forms.get(attacker);
  if (!form) return 0;
  let best = 0;
  for (const id of learnsetUpTo(form, level)) {
    const m = db.moves.get(id);
    if (m && m.category !== 'status' && m.power > 0)
      best = Math.max(best, effectiveness(db.typeChart, m.type, types));
  }
  return best;
}

/**
 * True when every starter on offer can hurt `formId` at 1× or better, and `formId` hits none of
 * them at 2× or more: a practice any pick can win (a Grass starter met a Grass practice Kindrel
 * it could barely scratch, and lost).
 */
export function fairPractice(
  g: Pick<SliceGame, 'db'>,
  formId: FormId,
  starters: readonly FormId[],
  level: number,
): boolean {
  const f = g.db.forms.get(formId);
  if (!f) return false;
  return starters.every((s) => {
    const sf = g.db.forms.get(s);
    if (!sf) return false;
    return bestHit(g.db, s, level, f.types) >= 1 && bestHit(g.db, formId, PRACTICE_LEVEL, sf.types) < 2;
  });
}

/**
 * The practice encounter: a local wild Kindrel (the most common stage-1 slot of the region's
 * habitats, in order, that needs no special time or weather and that every starter on offer can
 * beat: `fairPractice`), else a fair fallback, else the first local candidate.
 */
export function practiceEncounter(
  g: Pick<SliceGame, 'db'>,
  r: RegionId,
  areaId: string,
): WildEncounter | null {
  const offer = regionStarters(r);
  const fair = (id: FormId) => fairPractice(g, id, offer.choices, offer.level);
  const candidates: { formId: FormId; habitatId: HabitatId; climate: Climate }[] = [];
  for (const h of regionPack(r)?.habitats ?? []) {
    const slots = h.slots
      .filter((s) => !s.periods?.length && !s.weather?.length && s.rarity === 'common')
      .filter((s) => {
        const f = g.db.forms.get(s.formId);
        return f && !f.legendary && f.stage === 1;
      })
      .sort((a, b) => b.weight - a.weight);
    for (const s of slots) candidates.push({ formId: s.formId, habitatId: h.id, climate: h.climate });
  }
  const fallback = PRACTICE_FALLBACK_FORMS.filter((f) => g.db.forms.has(f)).map((formId) => ({
    formId,
    habitatId: `${r}-practice` as HabitatId,
    climate: 'plains' as Climate,
  }));
  const pick =
    candidates.find((c) => fair(c.formId)) ??
    fallback.find((c) => fair(c.formId)) ??
    candidates[0] ??
    fallback[0];
  if (!pick) return null;
  return {
    formId: pick.formId,
    level: PRACTICE_LEVEL,
    regionId: r,
    areaId: areaId as AreaId,
    habitatId: pick.habitatId,
    climate: pick.climate,
    weather: 'clear',
    period: 'day',
  };
}

/** The first hall's place name and its type, for the goal box. */
function firstHall(
  r: RegionId,
  areaName: (id: string) => string | undefined,
): { at: string; type?: string } | null {
  const id = regionPack(r)?.def.hallIds?.[0];
  const hall = id ? hallDef(id) : undefined;
  if (!hall) return null;
  const at = areaName(String(hall.areaId)) ?? String(hall.areaId);
  const type = hall.identity ? hall.identity[0]?.toUpperCase() + hall.identity.slice(1) : undefined;
  return type ? { at, type } : { at };
}

/** What the welcome needs from the world: its scripts, a wild battle and a save request. */
export type WelcomeWorld = Pick<WorldSystems, 'scripts' | 'wildBattle' | 'requestSave'>;

export interface WelcomeDeps {
  systems: WelcomeWorld;
  game: SliceGame;
  ui: Pick<WorldUi, 'say' | 'choose'>;
  /** Shows or hides the tip over the practice battle. */
  tip(text: string | null): void;
  /** Sets the trio the starter cards decorate (./starterPicker). */
  offer(forms: readonly FormId[] | null): void;
  /** An area's display name. */
  areaName(id: string): string | undefined;
  /** The area the player stands in. */
  here(): string;
  /**
   * Writes the save now (the integrator's UX check: a reload right after the pick lost it). Runs
   * after the pick, after the practice and at the end; defaults to the world's save request.
   */
  save?(): Promise<void>;
}

/** Registers the welcome command. */
export function registerWelcome(d: WelcomeDeps): void {
  const { systems: s, game: g, ui } = d;
  const flag = (id: string) => s.scripts.setFlag(id as never, true);
  const has = (id: string) => g.flags.get()[id as never] === true;
  const save = async () => {
    if (d.save) await d.save();
    else s.requestSave();
  };

  s.scripts.registerCommand(WELCOME_COMMAND, async (c) => {
    const r = (typeof c.region === 'string' ? c.region : undefined) as RegionId | undefined;
    if (!r || r === ('hub' as RegionId) || has(welcomeDoneFlag(r))) return;
    const guide = regionGuide(r);
    const region = regionPack(r)?.def.name ?? r;

    // 1. The region's three first partners.
    if (!g.hasRegionStarter(r)) {
      const offer = regionStarters(r);
      const first = g.party().length === 0 && g.stored().length === 0;
      await ui.say(guide, first ? WELCOME.offerFirst : WELCOME.offerAgain(region));
      const labels = offer.choices.map((id) => starterLabel(g, id));
      d.offer(offer.choices);
      let i: number;
      try {
        i = await ui.choose(guide, [WELCOME.prompt], labels);
      } finally {
        d.offer(null);
      }
      const formId = offer.choices[i] ?? offer.choices[0];
      const k = g.chooseStarter(formId, r);
      await save();
      const name = formName(g.db, k.formId);
      await ui.say(guide, WELCOME.joined(name, region));
      if (k.to === 'storage') await ui.say(guide, WELCOME.stored(name));
    }

    // 2. The practice catch.
    if (!has(practiceDoneFlag(r))) {
      try {
        await practice(r, guide);
      } finally {
        flag(practiceDoneFlag(r));
      }
      await save();
    }

    // 3. The orbs, and the store.
    if (!has(giftDoneFlag(r))) {
      g.setItems({ ...g.items(), [WELCOME_ORB]: (g.items()[WELCOME_ORB] ?? 0) + WELCOME_ORBS });
      flag(giftDoneFlag(r));
      await save();
      await ui.say(guide, WELCOME.gift(WELCOME_ORBS));
    }

    // 4. The mending house, 5. the first goal.
    await ui.say(guide, WELCOME.mending);
    const hall = firstHall(r, d.areaName);
    await ui.say(guide, hall ? WELCOME.goal(hall.at, hall.type) : WELCOME.goalNoHall);
    flag(welcomeDoneFlag(r));
    await save();
  });

  /** One easy local battle to catch; the guide's orbs, refilled every try. */
  const practice = async (r: RegionId, guide: string): Promise<void> => {
    const enc = practiceEncounter(g, r, d.here());
    if (!enc) {
      await ui.say(guide, WELCOME.practiceGone);
      return;
    }
    const go = await ui.choose(guide, [WELCOME.practiceAsk], [...WELCOME.practiceOptions]);
    if (go !== 0) {
      await ui.say(guide, WELCOME.practiceSkip);
      return;
    }
    await ui.say(guide, WELCOME.practiceHow);
    // The player's own orbs are set aside; the practice uses the guide's.
    const own = g.items()[WELCOME_ORB] ?? 0;
    const setOrbs = (n: number) => g.setItems({ ...g.items(), [WELCOME_ORB]: n });
    try {
      for (;;) {
        setOrbs(PRACTICE_ORBS);
        g.healAll();
        d.tip(PRACTICE_TIP);
        let out: Awaited<ReturnType<WelcomeWorld['wildBattle']>>;
        try {
          out = await s.wildBattle(enc);
        } finally {
          d.tip(null);
        }
        if (out === 'caught') {
          await ui.say(guide, WELCOME.practiceCaught);
          return;
        }
        if (out === 'lost') {
          g.healAll();
          await ui.say(guide, WELCOME.practiceLost);
        }
        const again = await ui.choose(guide, [WELCOME.practiceRetry], [...WELCOME.practiceRetryOptions]);
        if (again !== 0) {
          await ui.say(guide, WELCOME.practiceSkip);
          return;
        }
      }
    } finally {
      setOrbs(own);
    }
  };
}
