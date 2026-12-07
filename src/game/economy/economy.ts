/**
 * The economy service: wires `onBattleSettled` (T19's hook, and the world's trainer battles)
 * to the wallet slice. A win credits the prize; a loss debits the penalty, which equals the
 * prize; the balance stops at 0. The caller supplies k (and difficulty) for the battle.
 */
import type { SliceHandle } from '../../contracts/save';
import type { PrizeCtx } from '../../engine/economy/prizes';
import { type BattleSettledOutcome, type Settlement, settleBattle } from '../../engine/economy/settle';
import type { WalletState } from '../../engine/economy/wallet';

export interface EconomyService {
  /** Settles one trainer battle and stores the wallet; returns what happened for the message. */
  onBattleSettled(outcome: BattleSettledOutcome): Settlement;
  /** Subscribes to settlements (for a toast or the Bag's balance); returns an unsubscribe. */
  onSettlement(cb: (s: Settlement, o: BattleSettledOutcome) => void): () => void;
}

export function createEconomyService(
  wallet: SliceHandle<WalletState>,
  ctxFor: (o: BattleSettledOutcome) => PrizeCtx,
): EconomyService {
  const listeners = new Set<(s: Settlement, o: BattleSettledOutcome) => void>();
  return {
    onBattleSettled(o) {
      const s = settleBattle(wallet.get(), o, ctxFor(o));
      if (s.wallet !== wallet.get()) wallet.set(s.wallet);
      for (const cb of listeners) cb(s, o);
      return s;
    },
    onSettlement(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
}
