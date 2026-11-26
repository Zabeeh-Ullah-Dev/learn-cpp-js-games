import React, { useState } from 'react';
import { Car, Compass, Gamepad2, Play } from 'lucide-react';
import type { GameId, UserProgress } from '../types';
import { TurboRacerGame } from './games/TurboRacerGame';
import { CipherRunnerGame } from './games/CipherRunnerGame';

interface GamesSectionProps {
  activeGame: GameId | null;
  autoStartGame: boolean;
  progress: UserProgress;
  onSelectGame: (gameId: GameId | null) => void;
  onRecordGameScore: (gameId: GameId, score: number, xpGain: number) => void;
}

const GAME_CATALOG: {
  id: GameId;
  title: string;
  genre: string;
  scope: string;
  mechanic: string;
  description: string;
  image: string;
  accent: 'cyan' | 'amber';
}[] = [
  {
    id: 'turbo-racer',
    title: 'Turbo Code Racer',
    genre: 'High-Speed Cyber Highway Racing',
    scope: 'Beginner · Fundamentals · OOP (C++ & JS)',
    mechanic: '1-Line Code = Nitro Boost & Overtake',
    description:
      'Race a neon-lit cyber supercar across a 3-lane highway. Write a single line of Beginner, Fundamentals, or OOP code to fire Nitro Boost, blast past rival cars, and beat the 2,800m finish clock.',
    image: '/src/assets/images/game_turbo_racer_1795711333915.jpg',
    accent: 'cyan',
  },
  {
    id: 'cipher-runner',
    title: 'Cipher Runner',
    genre: 'Temple Run Endless Adventure',
    scope: 'Beginner · Fundamentals · OOP (C++ & JS)',
    mechanic: '1-Line Code = Jump, Slide & Rune Dash',
    description:
      'Sprint across an ancient twilight temple causeway. Write 1 line of C++ or JavaScript code to Jump glowing chasms, Slide under stone arches, and Dash through sealed rune gates while collecting golden relics.',
    image: '/src/assets/images/game_cipher_runner_1795711334626.jpg',
    accent: 'amber',
  },
];

export const GamesSection: React.FC<GamesSectionProps> = ({
  activeGame,
  autoStartGame,
  progress,
  onSelectGame,
  onRecordGameScore,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (activeGame === 'turbo-racer') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <TurboRacerGame
          bestScore={progress.gameBestScores['turbo-racer']}
          autoStart={autoStartGame}
          onExit={() => onSelectGame(null)}
          onScoreUpdate={(score) =>
            onRecordGameScore('turbo-racer', score, Math.min(250, Math.round(score / 12)))
          }
        />
      </div>
    );
  }

  if (activeGame === 'cipher-runner') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <CipherRunnerGame
          bestScore={progress.gameBestScores['cipher-runner']}
          autoStart={autoStartGame}
          onExit={() => onSelectGame(null)}
          onScoreUpdate={(score) =>
            onRecordGameScore('cipher-runner', score, Math.min(250, Math.round(score / 12)))
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-indigo-950/90 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Beginner · Fundamentals · OOP Arcade
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          One-Line Code Arcade Games
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Designed specifically for Beginners, Programming Fundamentals, and OOP—never heavy DSA.
          Write a single clean line of C++ or JavaScript to ignite nitro or clear temple obstacles.
        </p>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {GAME_CATALOG.map((game) => {
          const isCyan = game.accent === 'cyan';
          return (
            <article
              key={game.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-[#0E152B] transition ${
                isCyan
                  ? 'border-cyan-500/25 hover:border-cyan-400/60'
                  : 'border-amber-500/25 hover:border-amber-400/60'
              }`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-slate-800/80 bg-[#060918]">
                {!failedImages[game.id] ? (
                  <img
                    src={game.image}
                    alt={`${game.title} — ${game.genre}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [game.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950">
                    <Gamepad2 className="h-12 w-12 text-cyan-400" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                    {isCyan ? (
                      <Car className="h-4 w-4 text-cyan-400" />
                    ) : (
                      <Compass className="h-4 w-4 text-amber-400" />
                    )}
                    <span>{game.genre}</span>
                  </div>
                  <h2 className="mt-2 text-2xl font-bold text-white">{game.title}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {game.description}
                  </p>
                  <p
                    className={`mt-4 font-mono text-xs ${
                      isCyan ? 'text-cyan-300' : 'text-amber-300'
                    }`}
                  >
                    {game.scope} · {game.mechanic}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4">
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    Best Score:{' '}
                    <strong className="text-white">{progress.gameBestScores[game.id]}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectGame(game.id)}
                    className={`inline-flex h-10 items-center gap-2 rounded-xl px-5 text-xs font-bold text-slate-950 transition hover:brightness-110 whitespace-nowrap ${
                      isCyan
                        ? 'bg-gradient-to-r from-cyan-400 to-sky-500'
                        : 'bg-gradient-to-r from-amber-400 to-orange-500'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Play Now
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
