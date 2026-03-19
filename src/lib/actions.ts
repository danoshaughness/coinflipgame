"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "./db";
import { STARTING_CASH, STARTING_PROFIT } from "./constants";

export async function getOrCreatePlayer() {
  return prisma.player.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, cash: STARTING_CASH, profit: STARTING_PROFIT },
  });
}

export async function resetProgress() {
  await prisma.player.upsert({
    where: { id: 1 },
    update: { cash: STARTING_CASH, profit: STARTING_PROFIT },
    create: { id: 1, cash: STARTING_CASH, profit: STARTING_PROFIT },
  });
  revalidatePath("/");
}
