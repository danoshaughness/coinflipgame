import { getOrCreatePlayer } from "@/lib/actions";
import GameClient from "./GameClient";

export default async function Home() {
  const player = await getOrCreatePlayer();
  return <GameClient cash={player.cash} profit={player.profit} />;
}
