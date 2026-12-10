/**
 * The economy's English strings. The currency's name is a placeholder ("marks") behind
 * `economy.currency`, so the owner can rename it here alone. To be merged into the main
 * table (src/game/ui/strings/en.ts) when the wallet and shop screens are built.
 */
import type { StringTable } from '../ui/strings';

export const ECONOMY_STRINGS = {
  'economy.currency': { one: 'coin', other: 'coins' },
  'economy.amount': { one: '{count} coin', other: '{count} coins' },
  'economy.prize': 'You won {amount}.',
  'economy.penalty': 'You paid {amount} for the loss.',
  'economy.penaltyNothing': 'You had nothing left to pay.',
  'economy.cannotAfford': 'You cannot afford that.',
  'economy.notSellable': 'That cannot be sold.',
} as const satisfies StringTable;
