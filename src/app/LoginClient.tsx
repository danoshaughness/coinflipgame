'use client';

import { useActionState, useState } from 'react';
import Image from 'next/image';
import { login, signup, type AuthState } from '@/lib/actions';

export default function LoginClient() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  const [loginState, loginAction, loginPending] = useActionState<AuthState, FormData>(login, null);
  const [signupState, signupAction, signupPending] = useActionState<AuthState, FormData>(signup, null);

  const isLogin = mode === 'login';
  const error = isLogin ? loginState?.error : signupState?.error;
  const pending = isLogin ? loginPending : signupPending;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <Image src="/res/bg.png" alt="" fill className="object-cover opacity-60" priority />

      <div className="absolute inset-0 bg-black/50" />

      <main className="relative z-10 gold-grad-border-wrapper rounded-lg">
        <div className="menu-container w-80">
          <h1 className="text-4xl font-bold text-white tracking-tight drop-shadow-lg">
            Coin Flip
          </h1>

          {/* Mode toggle */}
          <div className="silver-grad-border-wrapper rounded-md w-full">
            <div className="bg-slate-950 rounded-md flex w-full">
              <button
                onClick={() => setMode('login')}
                className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors ${
                  isLogin ? 'bg-slate-700 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Log In
              </button>
              <button
                onClick={() => setMode('signup')}
                className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors ${
                  !isLogin ? 'bg-slate-700 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          <form action={isLogin ? loginAction : signupAction} className="flex flex-col gap-4 w-full">
            {/* Username */}
            <div className="flex flex-col gap-1">
              <label className="text-zinc-400 text-xs tracking-widest uppercase">Username</label>
              <div className="silver-grad-border-wrapper rounded-md">
                <input
                  name="username"
                  type="text"
                  autoComplete={isLogin ? 'username' : 'new-username'}
                  required
                  disabled={pending}
                  className="bg-slate-950 w-full px-3 py-2 rounded-md text-white text-sm outline-none placeholder:text-zinc-600 disabled:opacity-50"
                  placeholder={isLogin ? 'Your username' : 'New username'}
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1">
              <label className="text-zinc-400 text-xs tracking-widest uppercase">Password</label>
              <div className="silver-grad-border-wrapper rounded-md">
                <input
                  name="password"
                  type="password"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  required
                  disabled={pending}
                  className="bg-slate-950 w-full px-3 py-2 rounded-md text-white text-sm outline-none placeholder:text-zinc-600 disabled:opacity-50"
                  placeholder={isLogin ? 'Your password' : 'New password'}
                />
              </div>
            </div>

            {/* Error */}
            <p
              className={`text-red-400 text-xs text-center min-h-[1rem] transition-opacity duration-200 ${
                error ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {error ?? ' '}
            </p>

            {/* Submit */}
            <div className="gold-grad-border-wrapper rounded-md">
              <button
                type="submit"
                disabled={pending}
                className="menu-button-cta w-full font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {pending ? '...' : isLogin ? 'Log In' : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
