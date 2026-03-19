import { getAuthPlayer } from '@/lib/auth';

export async function GET() {
  const player = await getAuthPlayer();
  if (!player) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return Response.json({ cash: player.cash, profit: player.profit });
}
