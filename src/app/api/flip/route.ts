import { prisma } from '@/lib/db';
import { flip, MIN_BET, MAX_BET } from '@/lib/CoinFlipEngine';
import type { CoinSide } from '@/lib/CoinFlipEngine';

export async function POST(req: Request) {
  let choice: CoinSide;
  let betAmount: number;

  try {
    const body = await req.json();
    choice = body.choice;
    betAmount = body.betAmount;
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 });
  }

  if (choice !== 'heads' && choice !== 'tails') {
    return Response.json({ error: 'Choice must be "heads" or "tails"' }, { status: 400 });
  }
  if (typeof betAmount !== 'number' || !Number.isFinite(betAmount)) {
    return Response.json({ error: 'Invalid bet amount' }, { status: 400 });
  }
  // Normalize to 2 decimal places before range check to prevent sub-cent manipulation
  betAmount = round2(betAmount);
  if (betAmount < MIN_BET || betAmount > MAX_BET) {
    return Response.json(
      { error: `Bet must be between $${MIN_BET.toFixed(2)} and $${MAX_BET.toFixed(2)}` },
      { status: 400 },
    );
  }

  try {
    const { flipResult, updatedPlayer } = await prisma.$transaction(async (tx) => {
      const player = await tx.player.findUniqueOrThrow({ where: { id: 1 } });

      if (player.cash < betAmount) {
        throw Object.assign(new Error('Insufficient funds'), { code: 'INSUFFICIENT_FUNDS' });
      }

      const flipResult = flip({ randomValue: Math.random(), choice, betAmount });
      const netChange = flipResult.payout - betAmount;

      const updatedPlayer = await tx.player.update({
        where: { id: 1 },
        data: {
          cash: round2(player.cash + netChange),
          profit: round2(player.profit + netChange),
        },
      });

      await tx.gameSession.create({
        data: { betAmount, winAmount: flipResult.payout, choice, result: flipResult.outcome, playerId: 1 },
      });

      return { flipResult, updatedPlayer };
    });

    return Response.json({
      outcome: flipResult.outcome,
      choice,
      won: flipResult.won,
      payout: flipResult.payout,
      betAmount,
      newBalance: updatedPlayer.cash,
      newProfit: updatedPlayer.profit,
    });
  } catch (err) {
    if (err instanceof Error && (err as NodeJS.ErrnoException & { code?: string }).code === 'INSUFFICIENT_FUNDS') {
      return Response.json({ error: 'Insufficient funds' }, { status: 400 });
    }
    console.error('[/api/flip]', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
