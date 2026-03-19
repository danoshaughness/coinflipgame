'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { resetProgress, logout } from '@/lib/actions';
import { MIN_BET, MAX_BET } from '@/lib/CoinFlipEngine';

interface Props {
  cash: number;
  profit: number;
  username: string;
}

interface FlipResult {
  outcome: 'heads' | 'tails';
  choice: 'heads' | 'tails';
  won: boolean;
  payout: number;
  betAmount: number;
  newBalance: number;
  newProfit: number;
}

interface HistoryEntry {
  id: number;
  betAmount: number;
  winAmount: number;
  choice: string;
  result: string;
  createdAt: string;
}

function fmt(n: number): string {
  return n % 1 === 0 ? n.toLocaleString() : n.toFixed(2);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export default function GameClient({ cash, profit, username }: Props) {
  const [currentCash, setCurrentCash] = useState(cash);
  const [currentProfit, setCurrentProfit] = useState(profit);

  const [menuHidden, setMenuHidden] = useState(false);
  const [gameShown, setGameShown] = useState(false);

  const [stake, setStake] = useState<string>('');
  const [stakeError, setStakeError] = useState<string | null>(null);

  const [flipping, setFlipping] = useState(false);
  const [flipVideo, setFlipVideo] = useState<'heads' | 'tails' | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [flipResult, setFlipResult] = useState<FlipResult | null>(null);
  const [showResult, setShowResult] = useState(false);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const pendingHistoryRef = useRef<HistoryEntry | null>(null);

  // Fetch history when the game view opens
  useEffect(() => {
    if (!gameShown) return;
    fetch('/api/history')
      .then((r) => r.json())
      .then(setHistory)
      .catch(console.error);
  }, [gameShown]);

  // Imperatively load + play the video when flipVideo is set
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (flipVideo) {
      video.src = `/res/${flipVideo}.mp4`;
      video.load();
      video.play().catch(console.error);
    } else {
      video.pause();
      video.removeAttribute('src');
      video.load();
      setVideoReady(false);
    }
  }, [flipVideo]);

  const stakeNum = stake === '' ? 0 : parseFloat(stake) || 0;

  const setQuickStake = (action: 'min' | 'half' | 'double' | 'max') => {
    let next: number;
    switch (action) {
      case 'min':    next = MIN_BET; break;
      case 'half':   next = Math.max(MIN_BET, round2(stakeNum / 2)); break;
      case 'double': next = Math.min(MAX_BET, currentCash, round2(stakeNum * 2 || MIN_BET * 2)); break;
      case 'max':    next = Math.min(MAX_BET, currentCash); break;
    }
    setStake(String(next));
    setStakeError(null);
  };

  const handleFlip = async (side: 'heads' | 'tails') => {
    if (flipping) return;

    if (stakeNum < MIN_BET) {
      setStakeError(`Minimum stake is $${MIN_BET.toFixed(2)}`);
      return;
    }
    if (stakeNum > MAX_BET) {
      setStakeError(`Maximum stake is $${fmt(MAX_BET)}`);
      return;
    }
    if (stakeNum > currentCash) {
      setStakeError('Stake exceeds your cash');
      return;
    }

    setStakeError(null);
    setFlipping(true);

    try {
      const res = await fetch('/api/flip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ choice: side, betAmount: stakeNum }),
      });

      const data: FlipResult = await res.json();

      if (!res.ok) {
        setStakeError((data as unknown as { error: string }).error ?? 'Something went wrong');
        setFlipping(false);
        return;
      }

      // Store the history entry to be added after the animation finishes
      pendingHistoryRef.current = {
        id: Date.now(),
        betAmount: data.betAmount,
        winAmount: data.payout,
        choice: data.choice,
        result: data.outcome,
        createdAt: new Date().toISOString(),
      };

      // Store result — don't reveal yet. Swap bg to video (triggers useEffect → play).
      setFlipResult(data);
      setFlipVideo(data.outcome);
    } catch {
      setStakeError('Network error, please try again');
      setFlipping(false);
    }
  };

  const handleVideoEnded = () => {
    if (flipResult) {
      setCurrentCash(flipResult.newBalance);
      setCurrentProfit(flipResult.newProfit);
    }
    if (pendingHistoryRef.current) {
      const entry = pendingHistoryRef.current;
      pendingHistoryRef.current = null;
      setHistory((prev) => [entry, ...prev].slice(0, 10));
    }
    setShowResult(true);
    setFlipping(false);
  };

  const handleDismissResult = () => {
    setShowResult(false);
    setFlipVideo(null);
    setFlipResult(null);
  };

  const startGame = () => {
    setMenuHidden(true);
    setTimeout(() => setGameShown(true), 420);
  };

  const exitGame = () => {
    setGameShown(false);
    setFlipping(false);
    setFlipVideo(null);
    setFlipResult(null);
    setShowResult(false);
    setTimeout(() => setMenuHidden(false), 420);
  };

  return (
    <div className="relative flex flex-1 min-h-screen items-center justify-center overflow-hidden">
      {/* Background image — fades out while video plays */}
      <Image
        src="/res/bg.png"
        alt=""
        fill
        className={`object-cover transition-opacity duration-700 ${videoReady ? 'opacity-0' : 'opacity-100'}`}
        priority
      />

      {/* Coin flip video — always in DOM, shown when flipping */}
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
          videoReady ? 'opacity-100' : 'opacity-0'
        }`}
        muted
        playsInline
        onCanPlay={() => setVideoReady(true)}
        onEnded={handleVideoEnded}
      />

      {/* Menu dark overlay */}
      <div
        className={`absolute inset-0 z-0 bg-black/40 transition-opacity duration-500 ${
          menuHidden ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Result modal backdrop */}
      <div
        className={`absolute inset-0 z-40 bg-black/60 transition-opacity duration-500 ${
          showResult ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Menu Modal */}
      <main
        className={`relative z-10 gold-grad-border-wrapper rounded-lg transition-all duration-500 ease-in-out ${
          menuHidden
            ? '-translate-x-[150%] opacity-0 pointer-events-none'
            : 'translate-x-0 opacity-100'
        }`}
      >
        <div className="menu-container">
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-5xl font-bold text-white tracking-tight drop-shadow-lg">
              Coin Flip
            </h1>
            <p className="text-zinc-500 text-sm tracking-widest uppercase">{username}</p>
          </div>

          <div className="flex flex-col items-center gap-3 w-full">
            <div className="flex flex-row justify-between items-center gap-8 w-full">
              <p className="text-zinc-300 text-lg">Cash</p>
              <p className="text-zinc-300 text-lg">${fmt(currentCash)}</p>
            </div>
            <div className="flex flex-row justify-between items-center gap-8 w-full">
              <p className="text-zinc-300 text-lg">Profit</p>
              <p className={`text-lg ${currentProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {currentProfit >= 0 ? '+' : ''}${fmt(currentProfit)}
              </p>
            </div>
          </div>

          <div className="flex flex-row justify-between items-center gap-4">
            <div className="silver-grad-border-wrapper rounded-md">
              <form action={logout}>
                <button type="submit" className="menu-button-secondary w-full text-sm px-3">
                  Log Out
                </button>
              </form>
            </div>
            <div className="silver-grad-border-wrapper rounded-md">
              <form action={resetProgress}>
                <button type="submit" className="menu-button-secondary w-full text-sm px-3">
                  Reset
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
            ← Exit Game
          </button>
        </div>
      </div>

      {/* History Panel — top right */}
      <div
        className={`absolute top-5 right-5 z-30 flex flex-col items-end gap-1 transition-all duration-500 ease-in-out ${
          gameShown ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-6 pointer-events-none'
        }`}
      >
        {/* Toggle button — always visible in game */}
        <div className="silver-grad-border-wrapper rounded-md">
          <button
            onClick={() => setHistoryOpen((o) => !o)}
            className="menu-button-secondary items-center gap-1.5 hover:bg-slate-800 tracking-widest transition-colors"
          >
            <span>Recent</span>
            <span
              className={`transition-transform duration-300 ${historyOpen ? 'rotate-180' : 'rotate-0'}`}
            >
              ▾
            </span>
          </button>
        </div>

        {/* Collapsible list */}
        <div
          className={`flex flex-col gap-1 overflow-hidden transition-all duration-300 ease-in-out w-full justify-center ${
            historyOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          {history.length === 0 ? (
            <p className="flex justify-center text-zinc-200 text-xs px-3 py-1">No flips yet</p>
          ) : (
            history.slice(0, 10).map((entry) => {
              const won = entry.winAmount > 0;
              const net = won ? round2(entry.winAmount - entry.betAmount) : entry.betAmount;
              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-4 px-3 py-1 rounded text-xs font-semibold ${
                    won ? 'bg-green-950/80 text-green-300' : 'bg-red-950/80 text-red-300'
                  }`}
                >
                  <span className="uppercase font-bold">{entry.result[0]}</span>
                  <span>
                    {won ? '+' : '-'}${fmt(net)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Notification Bar */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-20 flex justify-center pb-[76px] pointer-events-none transition-all duration-300 ease-out ${
          gameShown && stakeError
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-3'
        }`}
      >
        <p className="text-red-500 text-base font-bold tracking-wide drop-shadow-lg">
          {stakeError}
        </p>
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
              <p className="text-white font-bold text-xl">${fmt(currentCash)}</p>
            </div>

            {/* Heads / Stake / Tails */}
            <div className="flex flex-row gap-6 flex-1 justify-center items-center">
              <div className="gold-grad-border-wrapper rounded-md">
                <button
                  onClick={() => handleFlip('heads')}
                  disabled={flipping}
                  className="menu-button-cta !bg-red-700 px-10 py-2 text-lg font-bold tracking-wide w-2xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Heads
                </button>
              </div>

              {/* Stake section with quick-select */}
              <div className="flex flex-col items-center gap-2">
                {/* Quick-select buttons */}
                <div className="flex flex-row justify-between w-full gap-1">
                  {(
                    [
                      { label: 'Min', action: 'min' },
                      { label: '½',   action: 'half' },
                      { label: '×2',  action: 'double' },
                      { label: 'Max', action: 'max' },
                    ] as const
                  ).map(({ label, action }) => (
                    <button
                      key={action}
                      disabled={flipping}
                      onClick={() => setQuickStake(action)}
                      className="quick-select-button"
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Stake input */}
                <div className="flex flex-row items-center gap-2">
                  <label className="text-zinc-200 text-sm font-bold tracking-widest uppercase">
                    Stake
                  </label>
                  <div
                    className={`rounded-md flex items-center px-3 gap-1 transition-colors duration-200 ${
                      stakeError ? 'bg-slate-900 ring-1 ring-red-500' : 'bg-slate-900'
                    }`}
                  >
                    <span className="text-zinc-400 text-base font-bold">$</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder="0.00"
                      value={stake}
                      disabled={flipping}
                      onChange={(e) => {
                        let v = e.target.value.replace(/[^0-9.]/g, '');
                        // Only one decimal point
                        const dotIdx = v.indexOf('.');
                        if (dotIdx !== -1) {
                          v = v.slice(0, dotIdx + 1) + v.slice(dotIdx + 1).replace(/\./g, '');
                        }
                        // Max 2 decimal places
                        if (dotIdx !== -1 && v.length - dotIdx > 3) {
                          v = v.slice(0, dotIdx + 3);
                        }
                        // No leading zeros before a digit (allow "0." but not "07")
                        if (v.length > 1 && v[0] === '0' && v[1] !== '.') {
                          v = v.replace(/^0+/, '') || '0';
                        }
                        // Ensure leading zero before decimal point (".4" → "0.4")
                        if (v[0] === '.') {
                          v = '0' + v;
                        }
                        setStake(v);
                        setStakeError(null);
                      }}
                      className="bg-transparent text-white font-bold text-md w-16 text-center outline-none disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>

              <div className="gold-grad-border-wrapper rounded-md">
                <button
                  onClick={() => handleFlip('tails')}
                  disabled={flipping}
                  className="menu-button-cta !bg-blue-700 px-10 py-2 text-lg font-bold tracking-wide w-2xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Tails
                </button>
              </div>
            </div>

            {/* Profit */}
            <div className="flex flex-col items-center min-w-[80px]">
              <p className="text-zinc-400 text-xs tracking-widest uppercase">Profit</p>
              <p
                className={`font-bold text-xl ${
                  currentProfit >= 0 ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {currentProfit >= 0 ? '+' : ''}${fmt(currentProfit)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Result Modal */}
      <div
        className={`absolute inset-0 z-50 flex items-center justify-center transition-all duration-500 ease-out ${
          showResult ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'
        }`}
      >
        {flipResult && (
          <div
            className={`${
              flipResult.won ? 'gold-grad-border-wrapper' : 'silver-grad-border-wrapper'
            } rounded-lg`}
          >
            <div className="bg-slate-950/95 px-14 py-10 rounded-lg flex flex-col items-center gap-4">
              <h2
                className={`text-4xl font-bold tracking-tight ${
                  flipResult.won ? 'text-yellow-400' : 'text-zinc-200'
                }`}
              >
                {flipResult.won ? 'Congratulations!' : 'Better Luck Next Time'}
              </h2>

              <p
                className={`text-3xl font-bold ${
                  flipResult.won ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {flipResult.won
                  ? `+$${fmt(round2(flipResult.payout - flipResult.betAmount))}`
                  : `-$${fmt(flipResult.betAmount)}`}
              </p>

              <p className="text-zinc-400 text-sm">
                The coin landed on{' '}
                <span className="text-white font-semibold capitalize">{flipResult.outcome}</span>
              </p>

              <p className="text-zinc-400 text-sm">
                New balance:{' '}
                <span className="text-white font-semibold">${fmt(flipResult.newBalance)}</span>
              </p>

              <div className="gold-grad-border-wrapper rounded-md mt-2">
                <button
                  onClick={handleDismissResult}
                  className="menu-button-cta px-10 py-2 text-base"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
