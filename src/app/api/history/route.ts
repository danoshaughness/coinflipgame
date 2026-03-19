import { prisma } from '@/lib/db';
import { getAuthPlayer } from '@/lib/auth';

export async function GET() {
  const player = await getAuthPlayer();
  if (!player) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const sessions = await prisma.gameSession.findMany({
    where: { playerId: player.id },
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: {
      id: true,
      betAmount: true,
      winAmount: true,
      choice: true,
      result: true,
      createdAt: true,
    },
  });
  return Response.json(sessions);
}
