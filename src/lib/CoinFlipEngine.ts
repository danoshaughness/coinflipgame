export type CoinSide = 'heads' | 'tails';

export interface FlipInput {
  randomValue: number; // must be in [0, 1)
  choice: CoinSide;
  betAmount: number;
}

export interface FlipResult {
  outcome: CoinSide;
  won: boolean;
  payout: number;   // amount returned to player (0 if lost)
  multiplier: number; // 1.96 or 0
}

export const WIN_MULTIPLIER = 1.96;
export const MIN_BET = 0.1;
export const MAX_BET = 1000;

/** Pure, deterministic coin flip. No I/O — same input always produces same output. */
export function flip({ randomValue, choice, betAmount }: FlipInput): FlipResult {
  const outcome: CoinSide = randomValue < 0.5 ? 'heads' : 'tails';
  const won = outcome === choice;
  const multiplier = won ? WIN_MULTIPLIER : 0;
  const payout = won ? round2(betAmount * WIN_MULTIPLIER) : 0;
  return { outcome, won, payout, multiplier };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
