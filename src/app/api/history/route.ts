import { prisma } from '@/lib/db';

export async function GET() {
  const sessions = await prisma.gameSession.findMany({
    where: { playerId: 1 },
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
