/**
 * The wallet toast (UX-W1, owner-approved): the overworld shows no money counter (as in the
 * MVP); a short toast says how much the wallet changed instead, from the balance itself, so every
 * source (a win, a sale, a purchase, a loss fee) is covered without code at each call site.
 */

/** "+120 marks" or "−40 marks" for a change of balance, or null when it did not change. */
export function walletDeltaText(before: number, after: number): string | null {
  const d = after - before;
  if (d === 0) return null;
  return `${d > 0 ? '+' : '−'}${Math.abs(d)} mark${Math.abs(d) === 1 ? '' : 's'}`;
}

/**
 * Watches a balance: `check` reports a change once, and only while `canShow` holds (not during a
 * battle), so a battle's winnings show when the world is back.
 */
export function walletWatcher(read: () => number, show: (text: string, gain: boolean) => void) {
  let last = read();
  return {
    check(canShow: boolean): void {
      if (!canShow) return;
      const now = read();
      const text = walletDeltaText(last, now);
      if (text) show(text, now > last);
      last = now;
    },
  };
}
