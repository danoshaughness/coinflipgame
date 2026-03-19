import { getSession } from '@/lib/auth';
import GameClient from './GameClient';
import LoginClient from './LoginClient';

export default async function Home() {
  const session = await getSession();
  const player = session?.user?.player;

  if (!session || !player) {
    return <LoginClient />;
  }

  return (
    <GameClient
      cash={player.cash}
      profit={player.profit}
      username={session.user.username}
    />
  );
}
