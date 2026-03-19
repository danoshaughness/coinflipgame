'use server';

import { redirect } from 'next/navigation';
import { prisma } from './db';
import { STARTING_CASH, STARTING_PROFIT } from './constants';
import { hashPassword, verifyPassword, createSession, deleteSession, getSession } from './auth';

export type AuthState = { error: string } | null;

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const username = String(formData.get('username') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || !verifyPassword(password, user.password)) {
    return { error: 'Invalid username or password' };
  }

  await createSession(user.id);
  redirect('/');
}

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const username = String(formData.get('username') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (username.length < 3 || username.length > 20) {
    return { error: 'Username must be 3–20 characters' };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { error: 'Username may only contain letters, numbers and underscores' };
  }
  if (password.length < 4) {
    return { error: 'Password must be at least 4 characters' };
  }

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) return { error: 'Username already taken' };

  const user = await prisma.user.create({
    data: {
      username,
      password: hashPassword(password),
      player: { create: { cash: STARTING_CASH, profit: STARTING_PROFIT } },
    },
  });

  await createSession(user.id);
  redirect('/');
}

export async function logout() {
  await deleteSession();
  redirect('/');
}

export async function resetProgress() {
  const session = await getSession();
  if (!session?.user?.player) redirect('/');

  await prisma.player.update({
    where: { id: session.user.player.id },
    data: { cash: STARTING_CASH, profit: STARTING_PROFIT, sessions: { deleteMany: {} } },
  });
  redirect('/');
}
