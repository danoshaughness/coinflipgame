'use client';

import { useState } from 'react';
import Image from 'next/image';
import { resetProgress } from '@/lib/actions';

interface Props {
  cash: number;
  profit: number;
}

export default function GameClient({ cash, profit }: Props) {
  const [menuHidden, setMenuHidden] = useState(false);
  const [gameShown, setGameShown] = useState(false);

  const startGame = () => {
    setMenuHidden(true);
    setTimeout(() => setGameShown(true), 420);
  };

  const exitGame = () => {
    setGameShown(false);
    setTimeout(() => setMenuHidden(false), 420);
  };

  return (
    <div className="relative flex flex-1 min-h-screen items-center justify-center overflow-hidden">
      <Image src="/res/bg.png" alt="" fill className="object-cover" priority />
      <div className="absolute inset-0 bg-black/40 z-0" />

      {/* Menu Modal */}
      <main
        className={`relative z-10 gold-grad-border-wrapper rounded-lg transition-all duration-500 ease-in-out ${
          menuHidden
            ? '-translate-x-[150%] opacity-0 pointer-events-none'
            : 'translate-x-0 opacity-100'
        }`}
      >
        <div className="menu-container">
          <div className="flex flex-col items-center gap-3">
            <h1 className="text-5xl font-bold text-white tracking-tight drop-shadow-lg">
              Coin Flip
            </h1>
          </div>

          <div className="flex flex-col items-center gap-3 w-full">
            <div className="flex flex-row justify-between items-center gap-8 w-full">
              <p className="text-zinc-300 text-lg">Cash</p>
              <p className="text-zinc-300 text-lg">${cash}</p>
            </div>
            <div className="flex flex-row justify-between items-center gap-8 w-full">
              <p className="text-zinc-300 text-lg">Profit</p>
              <p className="text-zinc-300 text-lg">${profit}</p>
            </div>
          </div>

          <div className="flex flex-row justify-between items-center gap-8">
            <div className="silver-grad-border-wrapper rounded-md">
              <form action={resetProgress}>
                <button type="submit" className="menu-button-secondary w-full text-base">
                  Reset Progress
                </button>
              </form>
            </div>
            <div className="gold-grad-border-wrapper rounded-md">
              <button onClick={startGame} className="menu-button-cta w-full text-base">
                Start Game
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Exit Game Button — top left */}
      <div
        className={`absolute top-5 left-5 z-30 transition-all duration-500 ease-in-out ${
          gameShown
            ? 'opacity-100 translate-x-0'
            : 'opacity-0 -translate-x-6 pointer-events-none'
        }`}
      >
        <div className="silver-grad-border-wrapper rounded-md">
          <button onClick={exitGame} className="menu-button-secondary text-sm px-4 py-2">
            ←  Exit Game
          </button>
        </div>
      </div>

      {/* Bottom Game Bar */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-20 flex justify-center transition-all duration-500 ease-out ${
          gameShown ? 'translate-y-0' : 'translate-y-full pointer-events-none'
        }`}
      >
        <div className="bg-gradient-to-r from-yellow-600 via-white to-yellow-600 pt-[2px] rounded-t-lg">
        <div className="bg-slate-950/95 rounded-t-lg px-8 py-2 flex items-center gap-6">
          {/* Cash */}
          <div className="flex flex-col items-center min-w-[80px]">
            <p className="text-zinc-400 text-xs tracking-widest uppercase">Cash</p>
            <p className="text-white font-bold text-xl">${cash}</p>
          </div>

          {/* Heads / Tails */}
          <div className="flex flex-row gap-6 flex-1 justify-center">
            <div className="gold-grad-border-wrapper rounded-md">
              <button className="menu-button-cta !bg-red-700 px-10 py-2 text-lg font-bold tracking-wide w-2xs">
                Heads
              </button>
            </div>

            {/* Stake Input */}
            <div className="flex flex-row items-center gap-2">
              <label className="text-zinc-400 text-md font-bold tracking-widest uppercase">Stake</label>
              <div className="bg-slate-900 rounded-md flex items-center px-3 py-2 gap-1">
                <span className="text-zinc-400 text-lg font-bold">$</span>
                <input
                  type="number"
                  min={0}
                  placeholder="0"
                  className="bg-transparent text-white font-bold text-lg w-16 text-center outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </div>

            <div className="gold-grad-border-wrapper rounded-md">
              <button className="menu-button-cta !bg-blue-700 px-10 py-2 text-lg font-bold tracking-wide w-2xs">
                Tails
              </button>
            </div>
          </div>

          {/* Profit */}
          <div className="flex flex-col items-center min-w-[80px]">
            <p className="text-zinc-400 text-xs tracking-widest uppercase">Profit</p>
            <p
              className={`font-bold text-xl ${
                profit >= 0 ? 'text-green-400' : 'text-red-400'
              }`}
            >
              ${profit}
            </p>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
