import { prisma } from '@/lib/db';

export async function GET() {
  const player = await prisma.player.findUnique({ where: { id: 1 } });
  if (!player) {
    return Response.json({ error: 'Player not found' }, { status: 404 });
  }
  return Response.json({ cash: player.cash, profit: player.profit });
}
