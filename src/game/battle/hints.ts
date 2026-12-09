/**
 * Effectiveness tags on move cards when more than one foe stands (track PERFBAL, speedrun-g:
 * in doubles the cards lost their Strong / Weak tags, so every move cost a trip to the target
 * screen to read them). One verdict per live foe is folded into one tag for the card.
 */
export type HintKind = 'strong' | 'weak' | 'none' | 'even';

/** What a card shows for a move against every live foe. */
export interface CombinedHint {
  kind: HintKind;
  /** True when the foes disagree: the tag holds for one of them, not all. */
  mixed: boolean;
}

const RANK: Record<HintKind, number> = { strong: 3, even: 2, weak: 1, none: 0 };

/**
 * Folds the verdicts against each live foe. All alike: that verdict. Otherwise the best one,
 * marked mixed (a card reads "▲ Strong vs one"), so the player sees there is a good target and
 * picks it on the target screen. Null with no verdicts (no live foe, or one not yet learned).
 */
export function combineHints(kinds: readonly (HintKind | null)[]): CombinedHint | null {
  if (kinds.length === 0 || kinds.some((k) => k === null)) return null;
  const known = kinds as readonly HintKind[];
  const first = known[0] as HintKind;
  if (known.every((k) => k === first)) return { kind: first, mixed: false };
  const best = known.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), first);
  return { kind: best, mixed: true };
}

/** A usable option of the Fight list, as `defaultMoveId` weighs it. */
export interface MoveCandidate {
  id: string;
  /** 0 for a status Move, a Call or an item. */
  power: number;
  /** The card's tag against the foes on the field; absent when none shows. */
  kind?: HintKind;
  /** Rest (restores stamina): the default when no damaging Move is affordable. */
  rest?: boolean;
}

const FACTOR: Record<HintKind, number> = { strong: 2, even: 1, weak: 0.5, none: 0 };

/**
 * The option the Fight list focuses first (FIX2, PERFBAL): the last chosen Move while it is still
 * usable and its tag is not Weak or No effect (speedrun-g: holding Enter repeated a Weak move into
 * a new foe; a status Move is never repeated), else the strongest damaging Move weighed by its tag,
 * else Rest, else the last Move still usable.
 * Undefined: the list's first option.
 */
export function defaultMoveId(options: readonly MoveCandidate[], last?: string): string | undefined {
  const lastOpt = last === undefined ? undefined : options.find((o) => o.id === last);
  // Only a damaging last Move is repeated (FIX-MENUS; speedrun-iron-capital: at 0 stamina the
  // default became a status Move, and holding Enter stalled the fight).
  if (lastOpt && lastOpt.power > 0 && lastOpt.kind !== 'weak' && lastOpt.kind !== 'none') return lastOpt.id;
  let best: { id: string; score: number } | undefined;
  for (const o of options) {
    if (o.power <= 0) continue;
    const score = o.power * (o.kind ? FACTOR[o.kind] : 1);
    if (!best || score > best.score) best = { id: o.id, score };
  }
  // Nothing damaging is affordable: Rest, which restores stamina, then the last Move still usable.
  return best?.id ?? options.find((o) => o.rest)?.id ?? lastOpt?.id;
}
