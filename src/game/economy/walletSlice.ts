/**
 * The `wallet` save slice (track T28; owner answer M6): the balance in marks and the prize
 * keys already paid. Version 1, no migrations yet. A save written before this slice existed
 * has none and loads with `init()`: the new-game balance and nothing paid.
 */
import type { SaveSlice } from '../../contracts/save';
import { isWalletState, newWallet, type WalletState } from '../../engine/economy/wallet';

export const WALLET_SLICE: SaveSlice<WalletState> = {
  key: 'wallet',
  version: 1,
  init: () => newWallet(),
  migrations: [],
  validate: isWalletState,
};
